/**
 * Live Webhook Automation System
 * 
 * Connects all webhook triggers to real autonomous actions.
 * Enables event-driven execution without human intervention.
 */

import { isAutonomous, isActionAllowed, recordAction } from "./autonomousSelfRunningMode";
import { generateDecision, executeDecision } from "./autonomousDecisionEngine";
import { sendOwnerAlert } from "../ownerAlerts";
import { db } from "../db";
import { aiSystems, users, subscriptions } from "../../drizzle/schema";
import { eq } from "drizzle-orm";

// Webhook event types
export type WebhookEvent =
  | "subscription.created"
  | "subscription.updated"
  | "subscription.cancelled"
  | "payment.succeeded"
  | "payment.failed"
  | "trial.ending"
  | "user.signup"
  | "user.inactive"
  | "lead.hot"
  | "lead.cold"
  | "competitor.detected"
  | "regulation.changed";

// Webhook handler interface
interface WebhookHandler {
  event: WebhookEvent;
  handler: (data: any) => Promise<void>;
  autoExecute: boolean;
}

// Webhook handlers registry
const webhookHandlers: WebhookHandler[] = [];

/**
 * Register webhook handler
 */
export function registerWebhookHandler(
  event: WebhookEvent,
  handler: (data: any) => Promise<void>,
  autoExecute: boolean = true
): void {
  webhookHandlers.push({
    event,
    handler,
    autoExecute,
  });
  
  console.log(`✅ Webhook handler registered: ${event} (auto-execute: ${autoExecute})`);
}

/**
 * Process webhook event
 */
export async function processWebhookEvent(event: WebhookEvent, data: any): Promise<void> {
  console.log(`📨 Processing webhook event: ${event}`);
  
  const handlers = webhookHandlers.filter((h) => h.event === event);
  
  if (handlers.length === 0) {
    console.log(`⚠️  No handlers registered for event: ${event}`);
    return;
  }
  
  for (const handler of handlers) {
    try {
      // Check if auto-execute is enabled and autonomous mode is active
      if (handler.autoExecute && isAutonomous()) {
        console.log(`🤖 Auto-executing handler for ${event}`);
        await handler.handler(data);
      } else if (!handler.autoExecute) {
        console.log(`⏸️  Handler for ${event} requires manual approval`);
      } else {
        console.log(`⏸️  Autonomous mode inactive, skipping auto-execution for ${event}`);
      }
    } catch (error) {
      console.error(`❌ Webhook handler failed for ${event}:`, error);
      
      recordAction({
        type: "decision",
        success: false,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }
}

/**
 * Initialize all webhook automation handlers
 */
export function initializeWebhookAutomation(): void {
  console.log("🔗 Initializing webhook automation handlers...");
  
  // Subscription created → Welcome email + onboarding trigger
  registerWebhookHandler("subscription.created", async (data) => {
    console.log("💳 New subscription created, triggering welcome sequence...");
    
    const decision = await generateDecision({
      type: "upsell_trigger",
      data: {
        event: "subscription.created",
        userId: data.userId,
        tier: data.tier,
        context: "New customer - prime for upsell after 7 days",
      },
    });
    
    // Schedule upsell decision for 7 days later
    setTimeout(async () => {
      if (isAutonomous()) {
        await executeDecision(decision.id);
      }
    }, 7 * 24 * 60 * 60 * 1000);
    
    await sendOwnerAlert(
      "new_subscription",
      "💳 New Subscription + Upsell Scheduled",
      `Neue Subscription erstellt!\n\nUser: ${data.userId}\nTier: ${data.tier}\n\nAGI hat automatisch einen Upsell für Tag 7 geplant.`
    );
  });
  
  // Subscription cancelled → Retention campaign
  registerWebhookHandler("subscription.cancelled", async (data) => {
    console.log("❌ Subscription cancelled, triggering retention campaign...");
    
    const decision = await generateDecision({
      type: "retention_action",
      data: {
        event: "subscription.cancelled",
        userId: data.userId,
        tier: data.tier,
        cancellationReason: data.reason,
        context: "Immediate win-back campaign required",
      },
    });
    
    // Execute immediately
    if (isAutonomous()) {
      await executeDecision(decision.id);
    }
    
    await sendOwnerAlert(
      "subscription_cancelled",
      "❌ Subscription Cancelled - Retention Active",
      `Subscription gekündigt!\n\nUser: ${data.userId}\nTier: ${data.tier}\nReason: ${data.reason}\n\nAGI hat automatisch Retention-Kampagne gestartet.`
    );
  });
  
  // Payment failed → Recovery sequence
  registerWebhookHandler("payment.failed", async (data) => {
    console.log("💳 Payment failed, triggering recovery sequence...");
    
    const decision = await generateDecision({
      type: "retention_action",
      data: {
        event: "payment.failed",
        userId: data.userId,
        amount: data.amount,
        context: "Payment recovery - update payment method",
      },
    });
    
    if (isAutonomous()) {
      await executeDecision(decision.id);
    }
    
    await sendOwnerAlert(
      "payment_failed",
      "💳 Payment Failed - Recovery Started",
      `Zahlung fehlgeschlagen!\n\nUser: ${data.userId}\nAmount: €${data.amount}\n\nAGI hat automatisch Recovery-Sequenz gestartet.`
    );
  });
  
  // Trial ending → Conversion push
  registerWebhookHandler("trial.ending", async (data) => {
    console.log("⏰ Trial ending, triggering conversion push...");
    
    const decision = await generateDecision({
      type: "upsell_trigger",
      data: {
        event: "trial.ending",
        userId: data.userId,
        daysLeft: data.daysLeft,
        context: "Trial ending - aggressive conversion push",
      },
    });
    
    if (isAutonomous()) {
      await executeDecision(decision.id);
    }
  });
  
  // User signup → Onboarding + nurture
  registerWebhookHandler("user.signup", async (data) => {
    console.log("👤 New user signup, triggering onboarding...");
    
    const decision = await generateDecision({
      type: "content_creation",
      data: {
        event: "user.signup",
        userId: data.userId,
        source: data.source,
        context: "New user - personalized onboarding sequence",
      },
    });
    
    if (isAutonomous()) {
      await executeDecision(decision.id);
    }
  });
  
  // User inactive → Re-engagement
  registerWebhookHandler("user.inactive", async (data) => {
    console.log("😴 User inactive, triggering re-engagement...");
    
    const decision = await generateDecision({
      type: "retention_action",
      data: {
        event: "user.inactive",
        userId: data.userId,
        lastActive: data.lastActive,
        context: "User inactive for 7+ days - re-engagement campaign",
      },
    });
    
    if (isAutonomous()) {
      await executeDecision(decision.id);
    }
  });
  
  // Hot lead → Immediate outreach
  registerWebhookHandler("lead.hot", async (data) => {
    console.log("🔥 Hot lead detected, triggering immediate outreach...");
    
    const emailCheck = isActionAllowed({ type: "email" });
    
    if (emailCheck.allowed && isAutonomous()) {
      const decision = await generateDecision({
        type: "outreach_target",
        data: {
          event: "lead.hot",
          leadId: data.leadId,
          score: data.score,
          context: "Hot lead - immediate personalized outreach",
        },
      });
      
      await executeDecision(decision.id);
      
      recordAction({
        type: "email",
        success: true,
      });
    }
  });
  
  // Cold lead → Nurture sequence
  registerWebhookHandler("lead.cold", async (data) => {
    console.log("❄️  Cold lead detected, triggering nurture sequence...");
    
    const decision = await generateDecision({
      type: "content_creation",
      data: {
        event: "lead.cold",
        leadId: data.leadId,
        score: data.score,
        context: "Cold lead - long-term nurture sequence",
      },
    });
    
    if (isAutonomous()) {
      await executeDecision(decision.id);
    }
  });
  
  // Competitor detected → Competitive response
  registerWebhookHandler("competitor.detected", async (data) => {
    console.log("⚔️  Competitor detected, triggering competitive response...");
    
    const decision = await generateDecision({
      type: "competitive_response",
      data: {
        event: "competitor.detected",
        competitor: data.competitor,
        action: data.action,
        context: "Competitive threat - immediate response required",
      },
    });
    
    if (isAutonomous()) {
      await executeDecision(decision.id);
    }
    
    await sendOwnerAlert(
      "security_alert",
      "⚔️  Competitor Detected - Response Active",
      `Wettbewerber erkannt!\n\nCompetitor: ${data.competitor}\nAction: ${data.action}\n\nAGI hat automatisch Gegenmaßnahmen eingeleitet.`
    );
  });
  
  // Regulation changed → Compliance update
  registerWebhookHandler("regulation.changed", async (data) => {
    console.log("📜 Regulation changed, triggering compliance update...");
    
    const decision = await generateDecision({
      type: "content_creation",
      data: {
        event: "regulation.changed",
        regulation: data.regulation,
        changes: data.changes,
        context: "Regulatory change - update all affected customers",
      },
    });
    
    if (isAutonomous()) {
      await executeDecision(decision.id);
    }
    
    await sendOwnerAlert(
      "system_error",
      "📜 Regulation Changed - Compliance Update",
      `Regulierung geändert!\n\nRegulation: ${data.regulation}\n\nAGI aktualisiert automatisch alle betroffenen Kunden.`
    );
  });
  
  console.log(`✅ ${webhookHandlers.length} webhook automation handlers initialized`);
}

/**
 * Trigger webhook event manually (for testing)
 */
export async function triggerWebhookEvent(event: WebhookEvent, data: any): Promise<void> {
  console.log(`🧪 Manually triggering webhook event: ${event}`);
  await processWebhookEvent(event, data);
}

/**
 * Get registered webhook handlers
 */
export function getWebhookHandlers(): WebhookHandler[] {
  return [...webhookHandlers];
}

/**
 * Start webhook automation system
 */
export function startWebhookAutomation(): void {
  console.log("🔗 Starting Live Webhook Automation System...");
  
  initializeWebhookAutomation();
  
  console.log("✅ Live Webhook Automation System started");
  console.log(`   ${webhookHandlers.length} event handlers active`);
  console.log(`   Auto-execution: ${isAutonomous() ? "ENABLED" : "DISABLED"}`);
}
