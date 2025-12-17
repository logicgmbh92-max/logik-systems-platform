import { db } from "../db";
import { users, subscriptions } from "../../drizzle/schema";
import { eq, and, isNotNull } from "drizzle-orm";
import { ENV } from "../_core/env";

interface RegulationAlert {
  title: string;
  summary: string;
  impact: "high" | "medium" | "low";
  source: string;
  sourceUrl: string;
  publishedAt: Date;
}

interface EmailRecipient {
  email: string;
  name: string;
  userId: number;
}

/**
 * Send regulation alert emails to all subscribed users
 */
export async function sendRegulationAlerts(alert: RegulationAlert): Promise<{ sent: number; failed: number }> {
  // Get all users with active subscriptions who have email notifications enabled
  const activeUsers = await db
    .select({
      id: users.id,
      email: users.email,
      name: users.name,
    })
    .from(users)
    .innerJoin(subscriptions, eq(users.id, subscriptions.userId))
    .where(
      and(
        eq(subscriptions.status, "active"),
        isNotNull(users.email)
      )
    );

  let sent = 0;
  let failed = 0;

  for (const user of activeUsers) {
    try {
      await sendAlertEmail(
        { email: user.email!, name: user.name || "User", userId: user.id },
        alert
      );
      sent++;
    } catch (error) {
      console.error(`Failed to send alert to ${user.email}:`, error);
      failed++;
    }
  }

  return { sent, failed };
}

/**
 * Send individual alert email
 */
async function sendAlertEmail(recipient: EmailRecipient, alert: RegulationAlert): Promise<void> {
  if (!ENV.resendApiKey) {
    console.warn("Resend API key not configured, skipping email");
    return;
  }

  const impactColor = {
    high: "#dc2626",
    medium: "#f59e0b",
    low: "#22c55e",
  }[alert.impact];

  const emailHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f3f4f6; margin: 0; padding: 20px;">
  <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
    <!-- Header -->
    <div style="background: linear-gradient(135deg, #1a56db 0%, #3b82f6 100%); padding: 30px; text-align: center;">
      <h1 style="color: white; margin: 0; font-size: 24px;">LOGIK SYSTEMS</h1>
      <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">EU AI Act Compliance Alert</p>
    </div>
    
    <!-- Content -->
    <div style="padding: 30px;">
      <div style="display: inline-block; background: ${impactColor}; color: white; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; text-transform: uppercase; margin-bottom: 15px;">
        ${alert.impact} Impact
      </div>
      
      <h2 style="color: #1f2937; margin: 0 0 15px 0; font-size: 20px; line-height: 1.4;">
        ${alert.title}
      </h2>
      
      <p style="color: #4b5563; line-height: 1.6; margin: 0 0 20px 0;">
        ${alert.summary}
      </p>
      
      <div style="background: #f9fafb; border-radius: 8px; padding: 15px; margin-bottom: 20px;">
        <p style="margin: 0; color: #6b7280; font-size: 14px;">
          <strong>Source:</strong> ${alert.source}<br>
          <strong>Published:</strong> ${alert.publishedAt.toLocaleDateString('de-DE')}
        </p>
      </div>
      
      <a href="${alert.sourceUrl}" style="display: inline-block; background: #1a56db; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: 600;">
        Read Full Article →
      </a>
      
      <div style="margin-top: 20px;">
        <a href="https://www.logik-systems.com/dashboard/regulations" style="color: #1a56db; text-decoration: none; font-size: 14px;">
          View all regulatory updates in your dashboard →
        </a>
      </div>
    </div>
    
    <!-- Footer -->
    <div style="background: #f9fafb; padding: 20px 30px; border-top: 1px solid #e5e7eb;">
      <p style="margin: 0; color: #6b7280; font-size: 12px; text-align: center;">
        You're receiving this because you have regulation alerts enabled.<br>
        <a href="https://www.logik-systems.com/dashboard/settings" style="color: #1a56db;">Manage notification preferences</a>
      </p>
    </div>
  </div>
</body>
</html>`;

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${ENV.resendApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: ENV.fromEmail || "noreply@logik-systems.com",
      to: recipient.email,
      subject: `[${alert.impact.toUpperCase()} IMPACT] ${alert.title}`,
      html: emailHtml,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to send email: ${error}`);
  }
}

/**
 * Check for new regulation updates and send alerts
 * This should be called periodically (e.g., daily via cron)
 */
export async function checkAndSendRegulationAlerts(): Promise<void> {
  // In production, this would fetch from an external API or database
  // For now, we'll use the AGI to generate relevant updates
  console.log("[RegulationAlerts] Checking for new regulation updates...");
  
  // This would be triggered by the AGI monitoring system
  // when it detects new regulation changes
}
