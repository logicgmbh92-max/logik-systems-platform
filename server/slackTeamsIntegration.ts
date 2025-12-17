/**
 * Slack & Microsoft Teams Integration Service
 * 
 * Real-time alerts for:
 * - High-risk churn customers
 * - Upsell opportunities
 * - Revenue milestones
 * - Payment failures
 */

import { db } from './db';
import { eq } from 'drizzle-orm';

// Alert types
export type AlertType = 
  | 'churn_high_risk'
  | 'churn_medium_risk'
  | 'upsell_opportunity'
  | 'payment_failed'
  | 'revenue_milestone'
  | 'new_subscription'
  | 'subscription_cancelled';

export interface AlertPayload {
  type: AlertType;
  title: string;
  message: string;
  customer?: {
    name: string;
    email: string;
    tier: string;
    mrr: number;
  };
  urgency: 'critical' | 'high' | 'medium' | 'low';
  actionUrl?: string;
  metadata?: Record<string, any>;
}

// Slack message formatting
interface SlackBlock {
  type: string;
  text?: { type: string; text: string; emoji?: boolean };
  elements?: any[];
  accessory?: any;
  fields?: any[];
}

/**
 * Send alert to Slack webhook
 */
export async function sendSlackAlert(
  webhookUrl: string,
  payload: AlertPayload
): Promise<{ success: boolean; error?: string }> {
  try {
    const blocks = formatSlackMessage(payload);
    
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: `${getUrgencyEmoji(payload.urgency)} ${payload.title}`,
        blocks,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('[SlackIntegration] Failed to send alert:', error);
      return { success: false, error };
    }

    console.log(`[SlackIntegration] Alert sent: ${payload.type}`);
    return { success: true };
  } catch (error) {
    console.error('[SlackIntegration] Error sending alert:', error);
    return { success: false, error: String(error) };
  }
}

/**
 * Send alert to Microsoft Teams webhook
 */
export async function sendTeamsAlert(
  webhookUrl: string,
  payload: AlertPayload
): Promise<{ success: boolean; error?: string }> {
  try {
    const card = formatTeamsMessage(payload);
    
    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(card),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('[TeamsIntegration] Failed to send alert:', error);
      return { success: false, error };
    }

    console.log(`[TeamsIntegration] Alert sent: ${payload.type}`);
    return { success: true };
  } catch (error) {
    console.error('[TeamsIntegration] Error sending alert:', error);
    return { success: false, error: String(error) };
  }
}

/**
 * Format Slack message blocks
 */
function formatSlackMessage(payload: AlertPayload): SlackBlock[] {
  const blocks: SlackBlock[] = [
    {
      type: 'header',
      text: {
        type: 'plain_text',
        text: `${getUrgencyEmoji(payload.urgency)} ${payload.title}`,
        emoji: true,
      },
    },
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: payload.message,
      },
    },
  ];

  // Add customer info if available
  if (payload.customer) {
    blocks.push({
      type: 'section',
      fields: [
        {
          type: 'mrkdwn',
          text: `*Kunde:*\n${payload.customer.name}`,
        },
        {
          type: 'mrkdwn',
          text: `*E-Mail:*\n${payload.customer.email}`,
        },
        {
          type: 'mrkdwn',
          text: `*Plan:*\n${payload.customer.tier.toUpperCase()}`,
        },
        {
          type: 'mrkdwn',
          text: `*MRR:*\n€${payload.customer.mrr.toFixed(2)}`,
        },
      ],
    });
  }

  // Add action button if URL provided
  if (payload.actionUrl) {
    blocks.push({
      type: 'actions',
      elements: [
        {
          type: 'button',
          text: {
            type: 'plain_text',
            text: getActionButtonText(payload.type),
            emoji: true,
          },
          url: payload.actionUrl,
          style: payload.urgency === 'critical' ? 'danger' : 'primary',
        },
      ],
    });
  }

  // Add urgency context
  blocks.push({
    type: 'context',
    elements: [
      {
        type: 'mrkdwn',
        text: `Dringlichkeit: *${getUrgencyLabel(payload.urgency)}* | ${new Date().toLocaleString('de-DE')}`,
      },
    ],
  });

  return blocks;
}

/**
 * Format Microsoft Teams Adaptive Card
 */
function formatTeamsMessage(payload: AlertPayload): object {
  const facts: { title: string; value: string }[] = [];
  
  if (payload.customer) {
    facts.push(
      { title: 'Kunde', value: payload.customer.name },
      { title: 'E-Mail', value: payload.customer.email },
      { title: 'Plan', value: payload.customer.tier.toUpperCase() },
      { title: 'MRR', value: `€${payload.customer.mrr.toFixed(2)}` }
    );
  }

  const card = {
    '@type': 'MessageCard',
    '@context': 'http://schema.org/extensions',
    themeColor: getUrgencyColor(payload.urgency),
    summary: payload.title,
    sections: [
      {
        activityTitle: `${getUrgencyEmoji(payload.urgency)} ${payload.title}`,
        activitySubtitle: `Dringlichkeit: ${getUrgencyLabel(payload.urgency)}`,
        facts,
        text: payload.message,
        markdown: true,
      },
    ],
    potentialAction: payload.actionUrl
      ? [
          {
            '@type': 'OpenUri',
            name: getActionButtonText(payload.type),
            targets: [{ os: 'default', uri: payload.actionUrl }],
          },
        ]
      : [],
  };

  return card;
}

/**
 * Get emoji for urgency level
 */
function getUrgencyEmoji(urgency: AlertPayload['urgency']): string {
  switch (urgency) {
    case 'critical': return '🚨';
    case 'high': return '⚠️';
    case 'medium': return '📢';
    case 'low': return 'ℹ️';
  }
}

/**
 * Get German label for urgency
 */
function getUrgencyLabel(urgency: AlertPayload['urgency']): string {
  switch (urgency) {
    case 'critical': return 'KRITISCH';
    case 'high': return 'HOCH';
    case 'medium': return 'MITTEL';
    case 'low': return 'NIEDRIG';
  }
}

/**
 * Get color for urgency (Teams)
 */
function getUrgencyColor(urgency: AlertPayload['urgency']): string {
  switch (urgency) {
    case 'critical': return 'FF0000';
    case 'high': return 'FFA500';
    case 'medium': return 'FFD700';
    case 'low': return '0078D4';
  }
}

/**
 * Get action button text based on alert type
 */
function getActionButtonText(type: AlertType): string {
  switch (type) {
    case 'churn_high_risk':
    case 'churn_medium_risk':
      return '👤 Kunde ansehen';
    case 'upsell_opportunity':
      return '📈 Upsell starten';
    case 'payment_failed':
      return '💳 Zahlung prüfen';
    case 'revenue_milestone':
      return '📊 Dashboard öffnen';
    case 'new_subscription':
      return '🎉 Details ansehen';
    case 'subscription_cancelled':
      return '📞 Kunde kontaktieren';
    default:
      return 'Details ansehen';
  }
}

// ============================================
// HIGH-LEVEL ALERT FUNCTIONS
// ============================================

/**
 * Send churn risk alert
 */
export async function sendChurnAlert(
  customer: { name: string; email: string; tier: string; mrr: number; userId: number },
  riskScore: number,
  riskLevel: 'high' | 'medium',
  reasons: string[]
): Promise<void> {
  const payload: AlertPayload = {
    type: riskLevel === 'high' ? 'churn_high_risk' : 'churn_medium_risk',
    title: riskLevel === 'high' 
      ? '🚨 KRITISCH: Kunde mit hohem Kündigungsrisiko!'
      : '⚠️ Kunde mit erhöhtem Kündigungsrisiko',
    message: `*Risiko-Score: ${riskScore}/100*\n\n*Gründe:*\n${reasons.map(r => `• ${r}`).join('\n')}`,
    customer,
    urgency: riskLevel === 'high' ? 'critical' : 'high',
    actionUrl: `https://logikaiact-7dvrvsuw.manus.space/admin/churn`,
  };

  await broadcastAlert(payload);
}

/**
 * Send upsell opportunity alert
 */
export async function sendUpsellAlert(
  customer: { name: string; email: string; tier: string; mrr: number },
  recommendedTier: string,
  potentialValue: number,
  reasons: string[]
): Promise<void> {
  const payload: AlertPayload = {
    type: 'upsell_opportunity',
    title: '📈 Upsell-Opportunity erkannt!',
    message: `*Empfohlenes Upgrade:* ${customer.tier.toUpperCase()} → ${recommendedTier.toUpperCase()}\n*Potenzial:* €${potentialValue}/Jahr\n\n*Gründe:*\n${reasons.map(r => `• ${r}`).join('\n')}`,
    customer,
    urgency: 'medium',
    actionUrl: `https://logikaiact-7dvrvsuw.manus.space/admin/upsell`,
  };

  await broadcastAlert(payload);
}

/**
 * Send payment failure alert
 */
export async function sendPaymentFailedAlert(
  customer: { name: string; email: string; tier: string; mrr: number },
  amount: number,
  failureReason: string
): Promise<void> {
  const payload: AlertPayload = {
    type: 'payment_failed',
    title: '💳 Zahlungsfehler!',
    message: `*Betrag:* €${amount.toFixed(2)}\n*Grund:* ${failureReason}`,
    customer,
    urgency: 'high',
    actionUrl: `https://logikaiact-7dvrvsuw.manus.space/admin/cashflow`,
  };

  await broadcastAlert(payload);
}

/**
 * Send revenue milestone alert
 */
export async function sendRevenueMilestoneAlert(
  milestone: string,
  currentMrr: number,
  growth: number
): Promise<void> {
  const payload: AlertPayload = {
    type: 'revenue_milestone',
    title: `🎉 Revenue-Meilenstein erreicht: ${milestone}!`,
    message: `*Aktueller MRR:* €${currentMrr.toFixed(2)}\n*Wachstum:* +${growth.toFixed(1)}%`,
    urgency: 'low',
    actionUrl: `https://logikaiact-7dvrvsuw.manus.space/admin/revenue`,
  };

  await broadcastAlert(payload);
}

/**
 * Send new subscription alert
 */
export async function sendNewSubscriptionAlert(
  customer: { name: string; email: string; tier: string; mrr: number }
): Promise<void> {
  const payload: AlertPayload = {
    type: 'new_subscription',
    title: '🎉 Neuer Kunde!',
    message: `Ein neuer Kunde hat sich für den *${customer.tier.toUpperCase()}*-Plan angemeldet!`,
    customer,
    urgency: 'low',
    actionUrl: `https://logikaiact-7dvrvsuw.manus.space/admin`,
  };

  await broadcastAlert(payload);
}

/**
 * Send subscription cancelled alert
 */
export async function sendSubscriptionCancelledAlert(
  customer: { name: string; email: string; tier: string; mrr: number },
  reason?: string
): Promise<void> {
  const payload: AlertPayload = {
    type: 'subscription_cancelled',
    title: '😢 Kündigung eingegangen',
    message: reason 
      ? `*Kündigungsgrund:* ${reason}`
      : 'Keine Begründung angegeben.',
    customer,
    urgency: 'high',
    actionUrl: `https://logikaiact-7dvrvsuw.manus.space/admin/churn`,
  };

  await broadcastAlert(payload);
}

// ============================================
// WEBHOOK CONFIGURATION
// ============================================

// In-memory config (in production, store in database)
let webhookConfig = {
  slack: {
    enabled: false,
    webhookUrl: process.env.SLACK_WEBHOOK_URL || '',
    alertTypes: ['churn_high_risk', 'payment_failed', 'subscription_cancelled'] as AlertType[],
  },
  teams: {
    enabled: false,
    webhookUrl: process.env.TEAMS_WEBHOOK_URL || '',
    alertTypes: ['churn_high_risk', 'payment_failed', 'subscription_cancelled'] as AlertType[],
  },
};

/**
 * Get current webhook configuration
 */
export function getWebhookConfig() {
  return webhookConfig;
}

/**
 * Update webhook configuration
 */
export function updateWebhookConfig(config: Partial<typeof webhookConfig>) {
  webhookConfig = { ...webhookConfig, ...config };
  console.log('[SlackTeamsIntegration] Webhook config updated');
  return webhookConfig;
}

/**
 * Broadcast alert to all configured channels
 */
async function broadcastAlert(payload: AlertPayload): Promise<void> {
  const promises: Promise<any>[] = [];

  // Send to Slack if enabled and alert type is configured
  if (webhookConfig.slack.enabled && 
      webhookConfig.slack.webhookUrl && 
      webhookConfig.slack.alertTypes.includes(payload.type)) {
    promises.push(sendSlackAlert(webhookConfig.slack.webhookUrl, payload));
  }

  // Send to Teams if enabled and alert type is configured
  if (webhookConfig.teams.enabled && 
      webhookConfig.teams.webhookUrl && 
      webhookConfig.teams.alertTypes.includes(payload.type)) {
    promises.push(sendTeamsAlert(webhookConfig.teams.webhookUrl, payload));
  }

  await Promise.allSettled(promises);
}

/**
 * Test webhook connection
 */
export async function testWebhook(
  platform: 'slack' | 'teams',
  webhookUrl: string
): Promise<{ success: boolean; error?: string }> {
  const testPayload: AlertPayload = {
    type: 'revenue_milestone',
    title: '✅ Webhook-Test erfolgreich!',
    message: 'Die Verbindung zu LOGIK SYSTEMS wurde erfolgreich hergestellt.',
    urgency: 'low',
  };

  if (platform === 'slack') {
    return sendSlackAlert(webhookUrl, testPayload);
  } else {
    return sendTeamsAlert(webhookUrl, testPayload);
  }
}

// ============================================
// AUTOMATED CHURN ALERT SCHEDULER
// ============================================

import * as churnPrevention from './churnPrevention';

/**
 * Run automated churn alert check
 * Called periodically to detect and alert on high-risk customers
 */
export async function runChurnAlertCheck(): Promise<void> {
  console.log('[ChurnAlerts] Running automated check...');
  
  try {
    const highRiskUsers = await churnPrevention.getHighRiskUsers();
    
    for (const user of highRiskUsers) {
      // Only alert for truly high-risk users (score >= 70)
      if (user.score >= 70) {
        await sendChurnAlert(
          {
            name: user.userName,
            email: user.email,
            tier: user.tier,
            mrr: user.mrr,
            userId: user.userId,
          },
          user.score,
          'high',
          [user.recommendedAction]
        );
      }
    }

    console.log(`[ChurnAlerts] Check complete. ${highRiskUsers.length} high-risk users found.`);
  } catch (error) {
    console.error('[ChurnAlerts] Error in automated check:', error);
  }
}

console.log('[SlackTeamsIntegration] Service initialized');
