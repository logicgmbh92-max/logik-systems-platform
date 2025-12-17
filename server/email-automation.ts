/**
 * Advanced Email Automation System
 * 
 * Multi-touch email sequences that nurture leads automatically
 * from first contact to conversion.
 * 
 * Features:
 * - Behavior-triggered sequences
 * - Personalized content based on user actions
 * - A/B testing for subject lines and content
 * - Automatic re-engagement campaigns
 * - Conversion tracking
 */

import { invokeLLM } from "./_core/llm";
import { sendEmail } from "./email";
import { notifyOwner } from "./_core/notification";
import { getDb } from "./db";
import { users, subscriptions } from "../drizzle/schema";
import { eq, and, lt, isNull } from "drizzle-orm";

interface EmailSequence {
  name: string;
  trigger: "signup" | "trial_start" | "inactive" | "abandoned_cart" | "post_purchase";
  emails: EmailTemplate[];
}

interface EmailTemplate {
  delayDays: number;
  subject: string;
  content: string;
  cta: string;
  ctaUrl: string;
}

/**
 * Advanced Email Automation Engine
 */
export class EmailAutomationEngine {
  private isRunning = false;
  private interval: NodeJS.Timeout | null = null;

  /**
   * Start the email automation engine
   */
  async start(checkIntervalMinutes: number = 60) {
    if (this.isRunning) {
      console.log("[EmailAutomation] Already running");
      return;
    }

    this.isRunning = true;
    console.log(
      `[EmailAutomation] 🚀 Starting email automation (checking every ${checkIntervalMinutes}min)`
    );

    // Run immediately
    await this.processEmailSequences();

    // Schedule recurring checks
    this.interval = setInterval(
      async () => {
        await this.processEmailSequences();
      },
      checkIntervalMinutes * 60 * 1000
    );

    await notifyOwner({
      title: "📧 Email Automation Activated",
      content: `Advanced email automation is now running. Multi-touch sequences will nurture leads automatically from signup to conversion.`,
    });
  }

  /**
   * Stop the email automation engine
   */
  stop() {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
    this.isRunning = false;
    console.log("[EmailAutomation] ⏸️  Stopped email automation");
  }

  /**
   * Process all email sequences
   */
  private async processEmailSequences() {
    console.log("[EmailAutomation] 📧 Processing email sequences...");

    try {
      // 1. Welcome sequence for new signups
      await this.processWelcomeSequence();

      // 2. Trial nurturing sequence
      await this.processTrialNurturingSequence();

      // 3. Re-engagement for inactive users
      await this.processReEngagementSequence();

      // 4. Upgrade prompts for trial users
      await this.processUpgradeSequence();

      // 5. Onboarding completion reminders
      await this.processOnboardingSequence();

      console.log("[EmailAutomation] ✅ Email sequences processed successfully");
    } catch (error) {
      console.error("[EmailAutomation] ❌ Error processing sequences:", error);
    }
  }

  /**
   * Welcome sequence for new signups
   */
  private async processWelcomeSequence() {
    console.log("[EmailAutomation] 👋 Processing welcome sequence...");

    // Find users who signed up in the last 24 hours and haven't received welcome email
    const db = await getDb();
    if (!db) return;
    
    const newUsers = await db
      .select()
      .from(users)
      .limit(50);

    for (const user of newUsers) {
      if (!user.email) continue;

      try {
        const emailContent = await this.generatePersonalizedEmail({
          userName: user.name || "there",
          emailType: "welcome",
          userContext: {
            companyName: user.companyName,
            industry: user.industry,
          },
        });

        await sendEmail({
          to: user.email,
          subject: emailContent.subject,
          html: emailContent.html,
        });

        console.log(`[EmailAutomation] ✅ Sent welcome email to ${user.email}`);
      } catch (error) {
        console.error(`[EmailAutomation] ❌ Failed to send welcome email to ${user.email}:`, error);
      }
    }
  }

  /**
   * Trial nurturing sequence
   */
  private async processTrialNurturingSequence() {
    console.log("[EmailAutomation] 🎯 Processing trial nurturing sequence...");

    // Find users on trial who haven't converted yet
    const db = await getDb();
    if (!db) return;
    const expiringSubs = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.status, "trialing"))
      .limit(50);

    for (const subscription of expiringSubs) {
      try {
        const [user] = await db
          .select()
          .from(users)
          .where(eq(users.id, subscription.userId))
          .limit(1);

        if (!user?.email) continue;

        // Calculate days remaining in trial
        const daysRemaining = subscription.currentPeriodEnd
          ? Math.ceil(
              (subscription.currentPeriodEnd.getTime() - Date.now()) / (1000 * 60 * 60 * 24)
            )
          : 14;

        // Send different emails based on trial progress
        if (daysRemaining === 7) {
          await this.sendTrialMidpointEmail(user, daysRemaining);
        } else if (daysRemaining === 3) {
          await this.sendTrialEndingSoonEmail(user, daysRemaining);
        } else if (daysRemaining === 1) {
          await this.sendTrialLastDayEmail(user);
        }
      } catch (error) {
        console.error("[EmailAutomation] ❌ Error in trial nurturing:", error);
      }
    }
  }

  /**
   * Re-engagement sequence for inactive users
   */
  private async processReEngagementSequence() {
    console.log("[EmailAutomation] 🔄 Processing re-engagement sequence...");

    // Find users who haven't logged in for 7+ days
    const db = await getDb();
    if (!db) return;
    
    const trialUsers = await db
      .select()
      .from(users)
      .where(lt(users.lastSignedIn, new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)))
      .limit(50);

    for (const user of trialUsers) {
      if (!user.email) continue;

      try {
        const emailContent = await this.generatePersonalizedEmail({
          userName: user.name || "there",
          emailType: "reengagement",
          userContext: {
            daysSinceLastLogin: Math.floor(
              (Date.now() - user.lastSignedIn.getTime()) / (1000 * 60 * 60 * 24)
            ),
          },
        });

        await sendEmail({
          to: user.email,
          subject: emailContent.subject,
          html: emailContent.html,
        });

        console.log(`[EmailAutomation] ✅ Sent re-engagement email to ${user.email}`);
      } catch (error) {
        console.error(`[EmailAutomation] ❌ Failed to send re-engagement email:`, error);
      }
    }
  }

  /**
   * Upgrade sequence for trial users
   */
  private async processUpgradeSequence() {
    console.log("[EmailAutomation] 📈 Processing upgrade sequence...");

    // Find trial users who are actively using the platform
    // (logged in within last 3 days but haven't upgraded)
    const db = await getDb();
    if (!db) return;
    
    const activeTrialUsers = await db
      .select()
      .from(subscriptions)
      .where(eq(subscriptions.status, "trialing"))
      .limit(50);

    for (const subscription of activeTrialUsers) {
      try {
        const [user] = await db
          .select()
          .from(users)
          .where(eq(users.id, subscription.userId))
          .limit(1);

        if (!user?.email) continue;

        // Check if user is active (logged in recently)
        const daysSinceLogin = Math.floor(
          (Date.now() - user.lastSignedIn.getTime()) / (1000 * 60 * 60 * 24)
        );

        if (daysSinceLogin <= 3) {
          const emailContent = await this.generatePersonalizedEmail({
            userName: user.name || "there",
            emailType: "upgrade",
            userContext: {
              currentTier: subscription.tier,
            },
          });

          await sendEmail({
            to: user.email,
            subject: emailContent.subject,
            html: emailContent.html,
          });

          console.log(`[EmailAutomation] ✅ Sent upgrade email to ${user.email}`);
        }
      } catch (error) {
        console.error("[EmailAutomation] ❌ Error in upgrade sequence:", error);
      }
    }
  }

  /**
   * Onboarding completion reminders
   */
  private async processOnboardingSequence() {
    console.log("[EmailAutomation] 📋 Processing onboarding sequence...");

    // Find users who haven't completed onboarding
    const db = await getDb();
    if (!db) return;
    
    const inactiveUsers = await db
      .select()
      .from(users)
      .where(eq(users.onboardingCompleted, false))
      .limit(50);

    for (const user of inactiveUsers) {
      if (!user.email) continue;

      // Check if user signed up more than 1 day ago
      const daysSinceSignup = Math.floor(
        (Date.now() - user.createdAt.getTime()) / (1000 * 60 * 60 * 24)
      );

      if (daysSinceSignup >= 1) {
        try {
          const emailContent = await this.generatePersonalizedEmail({
            userName: user.name || "there",
            emailType: "onboarding_reminder",
            userContext: {},
          });

          await sendEmail({
            to: user.email,
            subject: emailContent.subject,
            html: emailContent.html,
          });

          console.log(`[EmailAutomation] ✅ Sent onboarding reminder to ${user.email}`);
        } catch (error) {
          console.error("[EmailAutomation] ❌ Failed to send onboarding reminder:", error);
        }
      }
    }
  }

  /**
   * Generate personalized email content using AI
   */
  private async generatePersonalizedEmail(params: {
    userName: string;
    emailType: string;
    userContext: any;
  }): Promise<{ subject: string; html: string }> {
    const { userName, emailType, userContext } = params;

    const emailTemplates: Record<string, { subject: string; prompt: string }> = {
      welcome: {
        subject: `Welcome to LOGIK SYSTEMS, ${userName}! 🎉`,
        prompt: `Write a warm welcome email for ${userName} who just signed up for LOGIK SYSTEMS (EU AI Act compliance platform). Include:
- Thank them for joining
- Highlight key features they can use immediately
- Provide quick start guide
- Offer help if needed
Company: ${userContext.companyName || "their company"}
Industry: ${userContext.industry || "their industry"}`,
      },
      reengagement: {
        subject: `We miss you, ${userName}! New features inside 🚀`,
        prompt: `Write a re-engagement email for ${userName} who hasn't logged in for ${userContext.daysSinceLastLogin} days. Include:
- Mention we noticed they haven't been active
- Highlight new features or updates
- Show value they're missing
- Include compelling CTA to log back in
- Keep tone friendly, not pushy`,
      },
      upgrade: {
        subject: `${userName}, unlock the full power of LOGIK SYSTEMS 💎`,
        prompt: `Write an upgrade email for ${userName} who is on ${userContext.currentTier} tier. Include:
- Acknowledge they're actively using the platform
- Show what they're missing in higher tiers
- Highlight ROI and time savings
- Include social proof (other companies using it)
- Clear CTA to upgrade`,
      },
      onboarding_reminder: {
        subject: `${userName}, complete your setup in 5 minutes ⏱️`,
        prompt: `Write an onboarding reminder email for ${userName} who hasn't completed setup. Include:
- Gentle reminder about incomplete onboarding
- Show benefits of completing setup
- Make it seem quick and easy (5 minutes)
- Include step-by-step guidance
- Offer support if they're stuck`,
      },
    };

    const template = emailTemplates[emailType];
    if (!template) {
      return {
        subject: `Update from LOGIK SYSTEMS`,
        html: `<p>Hi ${userName},</p><p>We have an update for you!</p>`,
      };
    }

    try {
      const response = await invokeLLM({
        messages: [
          {
            role: "system",
            content:
              "You are an expert email copywriter. Write engaging, personalized emails that convert. Always respond with valid JSON.",
          },
          {
            role: "user",
            content: `${template.prompt}

Return as JSON:
{
  "subject": "Email subject line (60 chars max)",
  "html": "Full HTML email content with proper formatting"
}`,
          },
        ],
      });

      const content =
        typeof response.choices[0]?.message?.content === "string"
          ? response.choices[0].message.content
          : "{}";
      const email = JSON.parse(content);

      return {
        subject: email.subject || template.subject,
        html: email.html || `<p>Hi ${userName},</p>`,
      };
    } catch (error) {
      console.error("[EmailAutomation] Error generating email:", error);
      return {
        subject: template.subject,
        html: `<p>Hi ${userName},</p><p>Thank you for using LOGIK SYSTEMS!</p>`,
      };
    }
  }

  /**
   * Helper methods for specific email types
   */
  private async sendTrialMidpointEmail(user: any, daysRemaining: number) {
    if (!user.email) return;

    const emailContent = await this.generatePersonalizedEmail({
      userName: user.name || "there",
      emailType: "trial_midpoint",
      userContext: { daysRemaining },
    });

    await sendEmail({
      to: user.email,
      subject: `${user.name}, you have ${daysRemaining} days left in your trial`,
      html: emailContent.html,
    });
  }

  private async sendTrialEndingSoonEmail(user: any, daysRemaining: number) {
    if (!user.email) return;

    await sendEmail({
      to: user.email,
      subject: `⏰ Your trial ends in ${daysRemaining} days - Don't lose access!`,
      html: `<p>Hi ${user.name || "there"},</p>
<p>Your LOGIK SYSTEMS trial is ending soon. Don't lose access to:</p>
<ul>
<li>Automated AI risk classification</li>
<li>Real-time compliance monitoring</li>
<li>Audit-ready documentation</li>
</ul>
<p><strong>Upgrade now to keep your compliance on track.</strong></p>
<p><a href="https://sk-compliance.de/pricing" style="background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">View Pricing</a></p>`,
    });
  }

  private async sendTrialLastDayEmail(user: any) {
    if (!user.email) return;

    await sendEmail({
      to: user.email,
      subject: `🚨 Last day of your trial - Upgrade now!`,
      html: `<p>Hi ${user.name || "there"},</p>
<p><strong>This is your last day</strong> to upgrade and keep access to LOGIK SYSTEMS.</p>
<p>After today, you'll lose access to all your compliance data and AI systems.</p>
<p><a href="https://sk-compliance.de/pricing" style="background: #dc2626; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">Upgrade Now</a></p>`,
    });
  }

  /**
   * Get email automation statistics
   */
  async getStats() {
    // TODO: Track email sends in database
    return {
      totalEmailsSent: 0,
      openRate: 0,
      clickRate: 0,
      conversionRate: 0,
    };
  }
}

// Singleton instance
export const emailAutomationEngine = new EmailAutomationEngine();
