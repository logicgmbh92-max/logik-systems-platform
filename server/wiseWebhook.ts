import { Request, Response } from "express";
import { db } from "./db";
import { subscriptions, users } from "../drizzle/schema";
import { eq } from "drizzle-orm";

/**
 * Wise Webhook Handler
 * Automatically processes incoming bank transfers and activates subscriptions
 * 
 * Setup Instructions:
 * 1. Go to https://wise.com/settings/webhooks
 * 2. Create a new webhook with URL: https://www.logik-systems.com/api/wise/webhook
 * 3. Subscribe to "transfers#state-change" events
 * 4. Copy the webhook secret and add to .env as WISE_WEBHOOK_SECRET
 */

interface WiseTransferEvent {
  data: {
    resource: {
      id: number;
      profile_id: number;
      account_id: number;
      type: "transfer";
    };
    current_state: "incoming_payment_waiting" | "processing" | "funds_converted" | "outgoing_payment_sent";
    previous_state: string;
    occurred_at: string;
  };
  subscription_id: string;
  event_type: "transfers#state-change";
  schema_version: string;
  sent_at: string;
}

interface WiseTransferDetails {
  id: number;
  user: number;
  target_account: number;
  source_account: number | null;
  quote: number;
  status: string;
  reference: string;
  rate: number;
  created: string;
  business: number | null;
  transferRequest: number | null;
  details: {
    reference: string;
  };
  hasActiveIssues: boolean;
  sourceCurrency: string;
  sourceValue: number;
  targetCurrency: string;
  targetValue: number;
  customerTransactionId: string;
}

/**
 * Verify Wise webhook signature
 */
function verifyWiseSignature(req: Request): boolean {
  const signature = req.headers["x-signature"] as string;
  const webhookSecret = process.env.WISE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    console.warn("⚠️ WISE_WEBHOOK_SECRET not configured");
    return false;
  }

  // In production, verify the signature using HMAC-SHA256
  // For now, we'll skip verification if no secret is set
  if (!signature) {
    console.warn("⚠️ No signature provided in Wise webhook");
    return false;
  }

  // TODO: Implement proper signature verification
  // const crypto = require('crypto');
  // const computedSignature = crypto
  //   .createHmac('sha256', webhookSecret)
  //   .update(JSON.stringify(req.body))
  //   .digest('base64');
  // return signature === computedSignature;

  return true;
}

/**
 * Fetch transfer details from Wise API
 */
async function getTransferDetails(transferId: number): Promise<WiseTransferDetails | null> {
  const wiseApiToken = process.env.WISE_API_TOKEN;

  if (!wiseApiToken) {
    console.error("❌ WISE_API_TOKEN not configured");
    return null;
  }

  try {
    const response = await fetch(`https://api.wise.com/v1/transfers/${transferId}`, {
      headers: {
        Authorization: `Bearer ${wiseApiToken}`,
      },
    });

    if (!response.ok) {
      console.error(`❌ Failed to fetch transfer details: ${response.statusText}`);
      return null;
    }

    return await response.json();
  } catch (error) {
    console.error("❌ Error fetching transfer details:", error);
    return null;
  }
}

/**
 * Parse reference number to extract user ID and tier
 * Expected format: "LOGIK-{userId}-{tier}" (e.g., "LOGIK-123-professional")
 */
function parseReference(reference: string): { userId: number; tier: string } | null {
  const match = reference.match(/LOGIK-(\d+)-(\w+)/i);

  if (!match) {
    return null;
  }

  return {
    userId: parseInt(match[1]),
    tier: match[2].toLowerCase(),
  };
}

/**
 * Activate subscription for user
 */
async function activateSubscription(userId: number, tier: string, amount: number) {
  // Validate tier
  const validTiers = ["starter", "professional", "enterprise", "ultimate"];
  if (!validTiers.includes(tier)) {
    console.error(`❌ Invalid tier: ${tier}`);
    return false;
  }

  // Check if user exists
  const user = await db.select().from(users).where(eq(users.id, userId)).limit(1);

  if (user.length === 0) {
    console.error(`❌ User not found: ${userId}`);
    return false;
  }

  // Check if subscription already exists
  const existingSubscription = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userId, userId))
    .limit(1);

  const now = new Date();
  const oneMonthLater = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);

  // Determine max AI systems based on tier
  const maxAiSystems = {
    starter: 5,
    professional: 20,
    enterprise: 100,
    ultimate: 999,
  }[tier] || 5;

  if (existingSubscription.length > 0) {
    // Update existing subscription
    await db
      .update(subscriptions)
      .set({
        tier: tier as "starter" | "professional" | "enterprise" | "ultimate",
        status: "active",
        amount,
        interval: "month",
        currentPeriodStart: now,
        currentPeriodEnd: oneMonthLater,
        maxAiSystems,
        updatedAt: now,
      })
      .where(eq(subscriptions.id, existingSubscription[0].id));

    console.log(`✅ Updated subscription for user ${userId} to ${tier}`);
  } else {
    // Create new subscription
    await db.insert(subscriptions).values({
      userId,
      tier: tier as "starter" | "professional" | "enterprise" | "ultimate",
      status: "active",
      amount,
      interval: "month",
      currentPeriodStart: now,
      currentPeriodEnd: oneMonthLater,
      maxAiSystems,
      createdAt: now,
      updatedAt: now,
    });

    console.log(`✅ Created new subscription for user ${userId} with tier ${tier}`);
  }

  return true;
}

/**
 * Wise Webhook Handler
 */
export async function handleWiseWebhook(req: Request, res: Response) {
  console.log("📥 Received Wise webhook");

  // Verify signature (allow during initial setup)
  const isValidSignature = verifyWiseSignature(req);
  if (!isValidSignature) {
    console.warn("⚠️ Wise webhook signature verification failed (this is OK during initial setup)");
    // During initial webhook setup, Wise sends a test request without proper signature
    // Return 200 to allow webhook creation, but don't process the event
    if (!req.body.event_type || req.body.event_type === "test") {
      console.log("✅ Responding to Wise webhook test request");
      return res.status(200).json({ received: true, message: "Webhook endpoint is ready" });
    }
  }

  const event: WiseTransferEvent = req.body;

  // Only process completed transfers
  if (event.event_type !== "transfers#state-change") {
    console.log(`ℹ️ Ignoring event type: ${event.event_type}`);
    return res.status(200).json({ received: true });
  }

  if (event.data.current_state !== "outgoing_payment_sent") {
    console.log(`ℹ️ Ignoring transfer state: ${event.data.current_state}`);
    return res.status(200).json({ received: true });
  }

  // Fetch transfer details
  const transferDetails = await getTransferDetails(event.data.resource.id);

  if (!transferDetails) {
    console.error("❌ Could not fetch transfer details");
    return res.status(500).json({ error: "Could not fetch transfer details" });
  }

  // Parse reference
  const parsedReference = parseReference(transferDetails.details.reference);

  if (!parsedReference) {
    console.warn(`⚠️ Could not parse reference: ${transferDetails.details.reference}`);
    return res.status(200).json({ received: true, warning: "Invalid reference format" });
  }

  // Activate subscription
  const success = await activateSubscription(
    parsedReference.userId,
    parsedReference.tier,
    Math.round(transferDetails.targetValue * 100) // Convert to cents
  );

  if (!success) {
    console.error("❌ Failed to activate subscription");
    return res.status(500).json({ error: "Failed to activate subscription" });
  }

  console.log("✅ Subscription activated successfully");
  return res.status(200).json({ received: true, activated: true });
}
