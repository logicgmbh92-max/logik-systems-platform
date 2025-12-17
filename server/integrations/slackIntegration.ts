/**
 * Slack Integration Service
 * 
 * Sends notifications to Slack channels for:
 * - Hot lead alerts
 * - Lead stage changes
 * - Meeting bookings
 * - Daily summaries
 */

import { LeadScore } from "../crm/leadScoring";
import { CRMLead } from "../crm/outreachCRM";

// ============================================
// CONFIGURATION
// ============================================

// Slack webhook URL from environment
const getSlackWebhookUrl = (): string | null => {
  return process.env.SLACK_WEBHOOK_URL || null;
};

// ============================================
// MESSAGE FORMATTING
// ============================================

interface SlackBlock {
  type: string;
  text?: {
    type: string;
    text: string;
    emoji?: boolean;
  };
  fields?: Array<{
    type: string;
    text: string;
  }>;
  elements?: Array<{
    type: string;
    text?: {
      type: string;
      text: string;
      emoji?: boolean;
    };
    url?: string;
    style?: string;
  }>;
  accessory?: {
    type: string;
    text: {
      type: string;
      text: string;
      emoji?: boolean;
    };
    url?: string;
  };
}

interface SlackMessage {
  text: string;
  blocks?: SlackBlock[];
  attachments?: Array<{
    color: string;
    blocks: SlackBlock[];
  }>;
}

/**
 * Format hot lead alert message
 */
function formatHotLeadAlert(lead: CRMLead, score: LeadScore): SlackMessage {
  const priorityEmoji = {
    critical: "🔥",
    high: "⚡",
    medium: "📊",
    low: "📝",
  };

  const gradeColor = {
    A: "#22c55e",
    B: "#3b82f6",
    C: "#eab308",
    D: "#f97316",
    F: "#ef4444",
  };

  return {
    text: `🎯 Hot Lead Alert: ${lead.company}`,
    blocks: [
      {
        type: "header",
        text: {
          type: "plain_text",
          text: `${priorityEmoji[score.priority]} HOT LEAD: ${lead.company}`,
          emoji: true,
        },
      },
      {
        type: "section",
        fields: [
          {
            type: "mrkdwn",
            text: `*Score:*\n${score.totalScore}/100 (Grade ${score.grade})`,
          },
          {
            type: "mrkdwn",
            text: `*Priority:*\n${score.priority.toUpperCase()}`,
          },
          {
            type: "mrkdwn",
            text: `*Industry:*\n${lead.industry}`,
          },
          {
            type: "mrkdwn",
            text: `*AI Systems:*\n${lead.aiSystems}`,
          },
          {
            type: "mrkdwn",
            text: `*Est. Value:*\n€${lead.estimatedValue.toLocaleString('de-DE')}`,
          },
          {
            type: "mrkdwn",
            text: `*Stage:*\n${lead.stage}`,
          },
        ],
      },
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: `*Next Action:* ${score.nextAction}`,
        },
      },
      {
        type: "context",
        elements: [
          {
            type: "mrkdwn",
            text: {
              type: "mrkdwn",
              text: `📧 ${lead.contactEmail} | 📅 ${new Date().toLocaleString('de-DE')}`,
            },
          },
        ],
      },
      {
        type: "actions",
        elements: [
          {
            type: "button",
            text: {
              type: "plain_text",
              text: "View in Dashboard",
              emoji: true,
            },
            url: `https://logikaiact-7dvrvsuw.manus.space/admin/outreach`,
            style: "primary",
          },
        ],
      },
    ],
    attachments: [
      {
        color: gradeColor[score.grade],
        blocks: [],
      },
    ],
  };
}

/**
 * Format lead stage change message
 */
function formatStageChangeAlert(
  lead: CRMLead,
  oldStage: string,
  newStage: string,
  note?: string
): SlackMessage {
  const stageEmoji: Record<string, string> = {
    new: "🆕",
    contacted: "📧",
    followup1: "📨",
    followup2: "📬",
    replied: "💬",
    interested: "👀",
    meeting: "📅",
    proposal: "📄",
    negotiation: "🤝",
    closed_won: "🎉",
    closed_lost: "❌",
  };

  return {
    text: `📊 Lead Update: ${lead.company}`,
    blocks: [
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: `*${lead.company}* moved from *${oldStage}* to *${newStage}* ${stageEmoji[newStage] || ""}`,
        },
      },
      ...(note ? [{
        type: "context",
        elements: [
          {
            type: "mrkdwn",
            text: {
              type: "mrkdwn",
              text: `📝 ${note}`,
            },
          },
        ],
      }] : []),
    ],
  };
}

/**
 * Format reply received message
 */
function formatReplyAlert(lead: CRMLead, replyPreview: string): SlackMessage {
  return {
    text: `📧 Reply Received: ${lead.company}`,
    blocks: [
      {
        type: "header",
        text: {
          type: "plain_text",
          text: "📧 NEW REPLY RECEIVED",
          emoji: true,
        },
      },
      {
        type: "section",
        fields: [
          {
            type: "mrkdwn",
            text: `*Company:*\n${lead.company}`,
          },
          {
            type: "mrkdwn",
            text: `*From:*\n${lead.contactEmail}`,
          },
        ],
      },
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: `*Preview:*\n>${replyPreview.substring(0, 200)}${replyPreview.length > 200 ? "..." : ""}`,
        },
      },
      {
        type: "actions",
        elements: [
          {
            type: "button",
            text: {
              type: "plain_text",
              text: "View Lead",
              emoji: true,
            },
            url: `https://logikaiact-7dvrvsuw.manus.space/admin/outreach`,
            style: "primary",
          },
        ],
      },
    ],
  };
}

/**
 * Format meeting booked message
 */
function formatMeetingBookedAlert(
  lead: CRMLead,
  meetingTime: Date,
  calendlyLink: string
): SlackMessage {
  return {
    text: `📅 Meeting Booked: ${lead.company}`,
    blocks: [
      {
        type: "header",
        text: {
          type: "plain_text",
          text: "📅 MEETING BOOKED!",
          emoji: true,
        },
      },
      {
        type: "section",
        fields: [
          {
            type: "mrkdwn",
            text: `*Company:*\n${lead.company}`,
          },
          {
            type: "mrkdwn",
            text: `*Contact:*\n${lead.contactEmail}`,
          },
          {
            type: "mrkdwn",
            text: `*Date/Time:*\n${meetingTime.toLocaleString('de-DE')}`,
          },
          {
            type: "mrkdwn",
            text: `*Est. Value:*\n€${lead.estimatedValue.toLocaleString('de-DE')}`,
          },
        ],
      },
      {
        type: "actions",
        elements: [
          {
            type: "button",
            text: {
              type: "plain_text",
              text: "View Calendly Event",
              emoji: true,
            },
            url: calendlyLink,
          },
        ],
      },
    ],
  };
}

/**
 * Format daily summary message
 */
function formatDailySummary(stats: {
  totalLeads: number;
  newLeads: number;
  emailsSent: number;
  replies: number;
  meetings: number;
  pipelineValue: number;
}): SlackMessage {
  return {
    text: "📊 Daily Outreach Summary",
    blocks: [
      {
        type: "header",
        text: {
          type: "plain_text",
          text: "📊 DAILY OUTREACH SUMMARY",
          emoji: true,
        },
      },
      {
        type: "section",
        fields: [
          {
            type: "mrkdwn",
            text: `*Total Leads:*\n${stats.totalLeads}`,
          },
          {
            type: "mrkdwn",
            text: `*New Today:*\n${stats.newLeads}`,
          },
          {
            type: "mrkdwn",
            text: `*Emails Sent:*\n${stats.emailsSent}`,
          },
          {
            type: "mrkdwn",
            text: `*Replies:*\n${stats.replies}`,
          },
          {
            type: "mrkdwn",
            text: `*Meetings:*\n${stats.meetings}`,
          },
          {
            type: "mrkdwn",
            text: `*Pipeline:*\n€${stats.pipelineValue.toLocaleString('de-DE')}`,
          },
        ],
      },
      {
        type: "context",
        elements: [
          {
            type: "mrkdwn",
            text: {
              type: "mrkdwn",
              text: `Generated at ${new Date().toLocaleString('de-DE')}`,
            },
          },
        ],
      },
    ],
  };
}

// ============================================
// SEND FUNCTIONS
// ============================================

/**
 * Send message to Slack
 */
async function sendToSlack(message: SlackMessage): Promise<boolean> {
  const webhookUrl = getSlackWebhookUrl();
  
  if (!webhookUrl) {
    console.log("[Slack] No webhook URL configured, skipping notification");
    return false;
  }
  
  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(message),
    });
    
    if (response.ok) {
      console.log("[Slack] ✅ Message sent successfully");
      return true;
    } else {
      console.error("[Slack] ❌ Failed to send message:", response.statusText);
      return false;
    }
  } catch (error) {
    console.error("[Slack] ❌ Error sending message:", error);
    return false;
  }
}

// ============================================
// PUBLIC API
// ============================================

/**
 * Send hot lead alert to Slack
 */
export async function notifySlackHotLead(lead: CRMLead, score: LeadScore): Promise<boolean> {
  const message = formatHotLeadAlert(lead, score);
  return sendToSlack(message);
}

/**
 * Send stage change alert to Slack
 */
export async function notifySlackStageChange(
  lead: CRMLead,
  oldStage: string,
  newStage: string,
  note?: string
): Promise<boolean> {
  const message = formatStageChangeAlert(lead, oldStage, newStage, note);
  return sendToSlack(message);
}

/**
 * Send reply alert to Slack
 */
export async function notifySlackReply(lead: CRMLead, replyPreview: string): Promise<boolean> {
  const message = formatReplyAlert(lead, replyPreview);
  return sendToSlack(message);
}

/**
 * Send meeting booked alert to Slack
 */
export async function notifySlackMeetingBooked(
  lead: CRMLead,
  meetingTime: Date,
  calendlyLink: string
): Promise<boolean> {
  const message = formatMeetingBookedAlert(lead, meetingTime, calendlyLink);
  return sendToSlack(message);
}

/**
 * Send daily summary to Slack
 */
export async function sendSlackDailySummary(stats: {
  totalLeads: number;
  newLeads: number;
  emailsSent: number;
  replies: number;
  meetings: number;
  pipelineValue: number;
}): Promise<boolean> {
  const message = formatDailySummary(stats);
  return sendToSlack(message);
}

/**
 * Test Slack connection
 */
export async function testSlackConnection(): Promise<boolean> {
  const message = {
    text: "🔔 LOGIK SYSTEMS Slack Integration Test",
    blocks: [
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: "✅ *Slack Integration erfolgreich verbunden!*\n\nSie erhalten ab jetzt Benachrichtigungen für:\n• 🔥 Hot Lead Alerts\n• 📊 Lead Stage Changes\n• 📧 Reply Notifications\n• 📅 Meeting Bookings",
        },
      },
    ],
  };
  
  return sendToSlack(message as SlackMessage);
}

/**
 * Check if Slack is configured
 */
export function isSlackConfigured(): boolean {
  return !!getSlackWebhookUrl();
}
