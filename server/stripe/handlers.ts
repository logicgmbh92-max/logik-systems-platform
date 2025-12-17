import Stripe from "stripe";
import { Request, Response } from "express";
import { getTierByPriceId, getTierConfig, SubscriptionTier } from "./products";
import * as db from "../db";
import { updateSubscription } from "../db";
import { sendSubscriptionConfirmation } from "../email";
import { sendFailedPaymentNotification } from "../paymentReminderService";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
  apiVersion: "2025-11-17.clover",
});

/**
 * Create Stripe Checkout Session for subscription purchase
 */
export async function createCheckoutSession(
  userId: number,
  userEmail: string,
  userName: string,
  tier: SubscriptionTier,
  billingPeriod: "monthly" | "yearly",
  origin: string
): Promise<string> {
  const tierConfig = getTierConfig(tier);
  
  const priceId =
    billingPeriod === "monthly"
      ? tierConfig.stripePriceIdMonthly
      : tierConfig.stripePriceIdYearly;
  
  if (!priceId) {
    throw new Error(`No Stripe Price ID configured for ${tier} ${billingPeriod}`);
  }
  
  const tierDisplayName = {
    starter: "Starter",
    professional: "Professional",
    enterprise: "Enterprise",
    ultimate: "Ultimate",
  }[tier];
  
  const billingDisplayName = billingPeriod === "monthly" ? "Monatlich" : "Jährlich";
  const description = `LOGIK SYSTEMS ${tierDisplayName} Plan - EU AI Act Compliance Platform (${billingDisplayName})`;
  
  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    payment_method_types: ["card"],
    line_items: [
      {
        price: priceId,
        quantity: 1,
      },
    ],
    customer_email: userEmail,
    client_reference_id: userId.toString(),
    metadata: {
      user_id: userId.toString(),
      customer_email: userEmail,
      customer_name: userName,
      tier,
      billing_period: billingPeriod,
    },
    subscription_data: {
      description: description,
      metadata: {
        user_id: userId.toString(),
        tier,
        billing_period: billingPeriod,
      },
    },
    success_url: `${origin}/dashboard?payment=success`,
    cancel_url: `${origin}/pricing?payment=cancelled`,
    allow_promotion_codes: true,
  });
  
  return session.url || "";
}

/**
 * Handle Stripe Webhook Events
 */
export async function handleWebhook(req: Request, res: Response): Promise<void> {
  const sig = req.headers["stripe-signature"];
  
  if (!sig) {
    res.status(400).send("No signature");
    return;
  }
  
  let event: Stripe.Event;
  
  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET || ""
    );
  } catch (err: any) {
    console.error("[Webhook] Signature verification failed:", err.message);
    res.status(400).send(`Webhook Error: ${err.message}`);
    return;
  }
  
  // Handle test events
  if (event.id.startsWith("evt_test_")) {
    console.log("[Webhook] Test event detected, returning verification response");
    res.json({ verified: true });
    return;
  }
  
  console.log(`[Webhook] Received event: ${event.type} (${event.id})`);
  
  try {
    switch (event.type) {
      case "checkout.session.completed":
        await handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session);
        break;
      
      case "customer.subscription.created":
        await handleSubscriptionCreated(event.data.object as Stripe.Subscription);
        break;
      
      case "customer.subscription.updated":
        await handleSubscriptionUpdated(event.data.object as Stripe.Subscription);
        break;
      
      case "customer.subscription.deleted":
        await handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
        break;
      
      case "invoice.paid":
        await handleInvoicePaid(event.data.object as Stripe.Invoice);
        break;
      
      case "invoice.payment_failed":
        await handleInvoicePaymentFailed(event.data.object as Stripe.Invoice);
        break;
      
      case "payment_intent.succeeded":
        console.log("[Webhook] Payment succeeded:", event.data.object.id);
        break;
      
      case "payment_intent.payment_failed":
        console.log("[Webhook] Payment failed:", event.data.object.id);
        break;
      
      default:
        console.log(`[Webhook] Unhandled event type: ${event.type}`);
    }
    
    res.json({ received: true });
  } catch (error: any) {
    console.error(`[Webhook] Error processing ${event.type}:`, error);
    res.status(500).json({ error: error.message });
  }
}

async function handleCheckoutCompleted(session: Stripe.Checkout.Session): Promise<void> {
  console.log("[Webhook] Checkout completed:", session.id);
  
  const userId = parseInt(session.metadata?.user_id || "0");
  const tier = (session.metadata?.tier?.toLowerCase() || "") as SubscriptionTier;
  const billingPeriod = session.metadata?.billing_period as "monthly" | "yearly";
  
  if (!userId || !tier) {
    console.error("[Webhook] Missing user_id or tier in metadata");
    return;
  }
  
  // Define max AI systems per tier
  const tierLimits = {
    starter: 5,
    professional: 25,
    enterprise: 100,
    ultimate: 999999, // unlimited
  };

  // Get tier pricing
  const tierConfig = getTierConfig(tier);
  const amount = billingPeriod === "monthly" 
    ? tierConfig.priceMonthly * 100 
    : tierConfig.priceYearly * 100;
  const interval = billingPeriod === "monthly" ? "month" : "year";
  
  // Create subscription record
  await db.createSubscription({
    userId,
    tier,
    status: "active",
    maxAiSystems: tierLimits[tier],
    stripeCustomerId: session.customer as string,
    stripeSubscriptionId: session.subscription as string,
    amount,
    interval,
    currentPeriodStart: new Date(),
    currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
  });
  
  console.log(`[Webhook] Created subscription for user ${userId}: ${tier} (${billingPeriod})`);
  
  // Send confirmation email
  const userEmail = session.customer_email || session.metadata?.customer_email;
  if (userEmail) {
    const tierConfig = getTierConfig(tier);
    const amount = billingPeriod === "monthly" ? tierConfig.priceMonthly * 100 : tierConfig.priceYearly * 100;
    await sendSubscriptionConfirmation(userEmail, tier, amount);
    console.log(`[Webhook] Sent confirmation email to ${userEmail}`);
  }
}

async function handleSubscriptionCreated(subscription: Stripe.Subscription): Promise<void> {
  console.log("[Webhook] Subscription created:", subscription.id);
  
  const userId = parseInt(subscription.metadata?.user_id || "0");
  const tier = (subscription.metadata?.tier?.toLowerCase() || "") as SubscriptionTier;
  
  if (!userId || !tier) {
    console.error("[Webhook] Missing metadata in subscription");
    return;
  }
  
  // Subscription already created in checkout.session.completed
  // This is a confirmation event
}

async function handleSubscriptionUpdated(subscription: Stripe.Subscription): Promise<void> {
  console.log("[Webhook] Subscription updated:", subscription.id);
  
  const userId = parseInt(subscription.metadata?.user_id || "0");
  
  if (!userId) {
    console.error("[Webhook] Missing user_id in subscription metadata");
    return;
  }
  
  // Get subscription from database by Stripe subscription ID
  const dbSubscription = await db.getSubscriptionByStripeId(subscription.id);
  if (!dbSubscription) {
    console.error("[Webhook] Subscription not found in database:", subscription.id);
    return;
  }
  
  // Update subscription status
  await updateSubscription(dbSubscription.id, {
    status: subscription.status === "canceled" ? "cancelled" : (subscription.status as "active" | "past_due" | "trialing"),
  });
  
  console.log(`[Webhook] Updated subscription ${subscription.id} status: ${subscription.status}`);
}

async function handleSubscriptionDeleted(subscription: Stripe.Subscription): Promise<void> {
  console.log("[Webhook] Subscription deleted:", subscription.id);
  
  // Get subscription from database by Stripe subscription ID
  const dbSubscription = await db.getSubscriptionByStripeId(subscription.id);
  if (!dbSubscription) {
    console.error("[Webhook] Subscription not found in database:", subscription.id);
    return;
  }
  
  // Update subscription status to canceled
  await updateSubscription(dbSubscription.id, {
    status: "cancelled",
  });
  
  console.log(`[Webhook] Canceled subscription ${subscription.id}`);
}

async function handleInvoicePaid(invoice: any): Promise<void> {
  console.log("[Webhook] Invoice paid:", invoice.id);
  
  // Create payment record for cashflow tracking
  try {
    const subscriptionId = invoice.subscription as string | undefined;
    if (subscriptionId) {
      const stripeSubscription = await stripe.subscriptions.retrieve(subscriptionId);
      const userId = parseInt(stripeSubscription.metadata?.user_id || "0");
      
      if (userId) {
        // Find subscription in database
        const dbSubscription = await db.getSubscriptionByStripeId(subscriptionId);
        
        if (dbSubscription) {
          // Create payment record
          await db.createPayment({
            userId,
            subscriptionId: dbSubscription.id,
            stripePaymentIntentId: invoice.payment_intent as string,
            stripeCustomerId: invoice.customer as string,
            amount: invoice.amount_paid,
            currency: invoice.currency,
            status: "succeeded",
            paymentDate: new Date(invoice.status_transitions.paid_at! * 1000),
          });
          
          console.log(`[Webhook] Created payment record for user ${userId}: ${invoice.amount_paid / 100} ${invoice.currency}`);
        }
      }
    }
  } catch (error) {
    console.error("[Webhook] Error creating payment record:", error);
  }
}

async function handleInvoicePaymentFailed(invoice: any): Promise<void> {
  console.log("[Webhook] Invoice payment failed:", invoice.id);
  
  // Payment failed - Stripe will retry automatically
  // Subscription status will be updated via subscription.updated event
  
  // Send failed payment notification to customer
  try {
    const subscriptionId = invoice.subscription as string | undefined;
    if (subscriptionId) {
      const stripeSubscription = await stripe.subscriptions.retrieve(subscriptionId);
      const userId = parseInt(stripeSubscription.metadata?.user_id || "0");
      
      if (userId) {
        const amount = invoice.amount_due || 0;
        const failureReason = invoice.last_finalization_error?.message || "Payment method declined";
        
        await sendFailedPaymentNotification(userId, subscriptionId, amount, failureReason);
        console.log(`[Webhook] Sent failed payment notification to user ${userId}`);
      }
    }
  } catch (error) {
    console.error("[Webhook] Error sending failed payment notification:", error);
  }
}

/**
 * Get Stripe Customer Portal URL
 */
export async function createCustomerPortalSession(
  stripeCustomerId: string,
  returnUrl: string
): Promise<string> {
  const session = await stripe.billingPortal.sessions.create({
    customer: stripeCustomerId,
    return_url: returnUrl,
  });
  
  return session.url;
}
