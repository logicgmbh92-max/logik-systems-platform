import Stripe from "stripe";
import { sendEmail } from "./email";
import { getAdvanceReminderTemplate, getFailedPaymentTemplate } from "./paymentReminderTemplates";
import * as db from "./db";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
  apiVersion: "2025-11-17.clover",
});

/**
 * Check for upcoming payments and send reminders
 * Should be run daily via cron job
 */
export async function sendUpcomingPaymentReminders(): Promise<void> {
  console.log("[PaymentReminder] Checking for upcoming payments...");
  
  try {
    // Get all active subscriptions from database
    const subscriptions = await db.getAllActiveSubscriptions();
    
    let remindersSent = 0;
    
    for (const subscription of subscriptions) {
      if (!subscription.stripeSubscriptionId) continue;
      
      try {
        // Get subscription from Stripe
        const stripeSubscription = await stripe.subscriptions.retrieve(
          subscription.stripeSubscriptionId
        );
        
        // Get next billing date from subscription
        const nextBillingDate = new Date(((stripeSubscription as any).current_period_end || 0) * 1000);
        const threeDaysFromNow = new Date();
        threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);
        
        const isDueInThreeDays =
          nextBillingDate.toDateString() === threeDaysFromNow.toDateString();
        
        if (isDueInThreeDays) {
          // Get latest invoice for amount
          const invoices = await stripe.invoices.list({
            subscription: subscription.stripeSubscriptionId,
            limit: 1,
          });
          
          const latestInvoice = invoices.data[0];
          if (!latestInvoice) continue;
          // Get user info
          const user = await db.getUserById(subscription.userId);
          if (!user) continue;
          
          // Format amount
          const amount = new Intl.NumberFormat("de-DE", {
            style: "currency",
            currency: "EUR",
          }).format((latestInvoice.amount_due || 0) / 100);
          
          // Format due date
          const dueDateStr = nextBillingDate.toLocaleDateString("de-DE", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
          });
          
          // Send reminder email
          if (!user.email) {
            console.warn(`[PaymentReminder] User ${user.id} has no email address`);
            continue;
          }
          
          const template = getAdvanceReminderTemplate({
            userName: user.name || "Kunde",
            tier: subscription.tier ? subscription.tier.charAt(0).toUpperCase() + subscription.tier.slice(1) : "Unknown",
            amount,
            dueDate: dueDateStr,
            invoiceUrl: latestInvoice.hosted_invoice_url || "#",
            dashboardUrl: `${process.env.VITE_OAUTH_PORTAL_URL || "https://app.logik-systems.com"}/dashboard`,
          });
          
          await sendEmail({
            to: user.email,
            subject: template.subject,
            html: template.html,
          });
          
          remindersSent++;
          console.log(`[PaymentReminder] Sent reminder to ${user.email} for subscription ${subscription.id}`);
        }
      } catch (error: any) {
        console.error(
          `[PaymentReminder] Error processing subscription ${subscription.id}:`,
          error.message
        );
      }
    }
    
    console.log(`[PaymentReminder] Sent ${remindersSent} payment reminders`);
  } catch (error: any) {
    console.error("[PaymentReminder] Error in sendUpcomingPaymentReminders:", error.message);
  }
}

/**
 * Send failed payment notification
 * Called from webhook handler when payment fails
 */
export async function sendFailedPaymentNotification(
  userId: number,
  subscriptionId: string,
  amount: number,
  failureReason: string
): Promise<void> {
  try {
    // Get user info
    const user = await db.getUserById(userId);
    if (!user) {
      console.error(`[PaymentReminder] User ${userId} not found`);
      return;
    }
    
    // Get subscription info
    const subscription = await db.getSubscriptionByStripeId(subscriptionId);
    if (!subscription) {
      console.error(`[PaymentReminder] Subscription ${subscriptionId} not found in database`);
      return;
    }
    
    // Format amount
    const amountStr = new Intl.NumberFormat("de-DE", {
      style: "currency",
      currency: "EUR",
    }).format(amount / 100);
    
    // Get customer portal URL for updating payment method
    const stripeSubscription = await stripe.subscriptions.retrieve(subscriptionId);
    const portalSession = await stripe.billingPortal.sessions.create({
      customer: stripeSubscription.customer as string,
      return_url: `${process.env.VITE_OAUTH_PORTAL_URL || "https://app.logik-systems.com"}/dashboard`,
    });
    
    // Send failed payment email
    if (!user.email) {
      console.warn(`[PaymentReminder] User ${user.id} has no email address`);
      return;
    }
    
    const template = getFailedPaymentTemplate({
      userName: user.name || "Kunde",
      tier: subscription.tier ? subscription.tier.charAt(0).toUpperCase() + subscription.tier.slice(1) : "Unknown",
      amount: amountStr,
      failureReason: failureReason || "Unbekannter Grund",
      retryUrl: portalSession.url,
      supportEmail: process.env.FROM_EMAIL || "support@logik-systems.com",
    });
    
    await sendEmail({
      to: user.email,
      subject: template.subject,
      html: template.html,
    });
    
    console.log(`[PaymentReminder] Sent failed payment notification to ${user.email}`);
  } catch (error: any) {
    console.error("[PaymentReminder] Error in sendFailedPaymentNotification:", error.message);
  }
}

/**
 * Initialize payment reminder scheduler
 * Run this once when server starts
 */
export function initializePaymentReminderScheduler(): void {
  // Run daily at 9:00 AM
  const now = new Date();
  const scheduledTime = new Date();
  scheduledTime.setHours(9, 0, 0, 0);
  
  // If it's already past 9 AM today, schedule for tomorrow
  if (now > scheduledTime) {
    scheduledTime.setDate(scheduledTime.getDate() + 1);
  }
  
  const timeUntilFirstRun = scheduledTime.getTime() - now.getTime();
  
  // Schedule first run
  setTimeout(() => {
    sendUpcomingPaymentReminders();
    
    // Then run every 24 hours
    setInterval(() => {
      sendUpcomingPaymentReminders();
    }, 24 * 60 * 60 * 1000);
  }, timeUntilFirstRun);
  
  console.log(`[PaymentReminder] Scheduler initialized. First run at ${scheduledTime.toLocaleString()}`);
}
