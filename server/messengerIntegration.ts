/**
 * Slack/Teams Integration for Real-time Compliance Alerts
 */

// Messenger Integration Service

export type MessengerType = 'slack' | 'teams' | 'discord';
export type AlertType = 'compliance_warning' | 'risk_change' | 'deadline' | 'certification' | 'system_status';

export interface MessengerConfig {
  id?: number;
  userId: number;
  type: MessengerType;
  webhookUrl: string;
  channelName?: string;
  enabled: boolean;
  alertTypes: AlertType[];
  createdAt?: Date;
}

export interface AlertPayload {
  type: AlertType;
  title: string;
  message: string;
  severity: 'info' | 'warning' | 'error' | 'success';
  systemName?: string;
  systemId?: number;
  actionUrl?: string;
  timestamp: Date;
}

// Slack message format
interface SlackMessage {
  text: string;
  blocks?: SlackBlock[];
  attachments?: SlackAttachment[];
}

interface SlackBlock {
  type: string;
  text?: { type: string; text: string; emoji?: boolean };
  elements?: Array<{ type: string; text?: string | { type: string; text: string }; url?: string }>;
  accessory?: { type: string; text: { type: string; text: string }; url: string };
}

interface SlackAttachment {
  color: string;
  blocks: SlackBlock[];
}

// Teams message format (Adaptive Card)
interface TeamsMessage {
  type: string;
  attachments: TeamsAttachment[];
}

interface TeamsAttachment {
  contentType: string;
  content: {
    type: string;
    version: string;
    body: Array<{ type: string; text?: string; size?: string; weight?: string; color?: string; wrap?: boolean; items?: Array<{ type: string; text: string }>; }>;
    actions?: Array<{ type: string; title: string; url: string }>;
  };
}

// Get severity color
function getSeverityColor(severity: AlertPayload['severity']): string {
  switch (severity) {
    case 'error': return '#dc2626';
    case 'warning': return '#f59e0b';
    case 'success': return '#22c55e';
    default: return '#3b82f6';
  }
}

// Get severity emoji
function getSeverityEmoji(severity: AlertPayload['severity']): string {
  switch (severity) {
    case 'error': return '🚨';
    case 'warning': return '⚠️';
    case 'success': return '✅';
    default: return 'ℹ️';
  }
}

// Get alert type name
export function getAlertTypeName(type: AlertType): string {
  const names: Record<AlertType, string> = {
    compliance_warning: 'Compliance-Warnung',
    risk_change: 'Risikostufen-Änderung',
    deadline: 'Frist-Erinnerung',
    certification: 'Zertifizierungs-Update',
    system_status: 'System-Status',
  };
  return names[type];
}

// Format Slack message
function formatSlackMessage(alert: AlertPayload): SlackMessage {
  const emoji = getSeverityEmoji(alert.severity);
  const color = getSeverityColor(alert.severity);
  
  const blocks: SlackBlock[] = [
    {
      type: 'header',
      text: {
        type: 'plain_text',
        text: `${emoji} ${alert.title}`,
        emoji: true,
      },
    },
    {
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: alert.message,
      },
    },
  ];
  
  if (alert.systemName) {
    blocks.push({
      type: 'section',
      text: {
        type: 'mrkdwn',
        text: `*System:* ${alert.systemName}`,
      },
    });
  }
  
  blocks.push({
    type: 'context',
    elements: [
      {
        type: 'mrkdwn',
        text: `📅 ${alert.timestamp.toLocaleString('de-DE')} | 🏷️ ${getAlertTypeName(alert.type)}`,
      },
    ],
  });
  
  if (alert.actionUrl) {
    blocks.push({
      type: 'actions',
      elements: [
        {
          type: 'button',
          text: {
            type: 'plain_text',
            text: 'Details anzeigen',
          },
          url: alert.actionUrl,
        },
      ],
    });
  }
  
  return {
    text: `${emoji} ${alert.title}`,
    attachments: [
      {
        color,
        blocks,
      },
    ],
  };
}

// Format Teams message (Adaptive Card)
function formatTeamsMessage(alert: AlertPayload): TeamsMessage {
  const emoji = getSeverityEmoji(alert.severity);
  const color = getSeverityColor(alert.severity);
  
  const body: TeamsMessage['attachments'][0]['content']['body'] = [
    {
      type: 'TextBlock',
      text: `${emoji} ${alert.title}`,
      size: 'Large',
      weight: 'Bolder',
      color: alert.severity === 'error' ? 'Attention' : alert.severity === 'warning' ? 'Warning' : 'Good',
    },
    {
      type: 'TextBlock',
      text: alert.message,
      wrap: true,
    },
  ];
  
  if (alert.systemName) {
    body.push({
      type: 'FactSet',
      items: [
        { type: 'TextBlock', text: `**System:** ${alert.systemName}` },
        { type: 'TextBlock', text: `**Typ:** ${getAlertTypeName(alert.type)}` },
        { type: 'TextBlock', text: `**Zeit:** ${alert.timestamp.toLocaleString('de-DE')}` },
      ],
    });
  }
  
  const actions: TeamsMessage['attachments'][0]['content']['actions'] = [];
  if (alert.actionUrl) {
    actions.push({
      type: 'Action.OpenUrl',
      title: 'Details anzeigen',
      url: alert.actionUrl,
    });
  }
  
  return {
    type: 'message',
    attachments: [
      {
        contentType: 'application/vnd.microsoft.card.adaptive',
        content: {
          type: 'AdaptiveCard',
          version: '1.4',
          body,
          actions: actions.length > 0 ? actions : undefined,
        },
      },
    ],
  };
}

// Format Discord message
function formatDiscordMessage(alert: AlertPayload): object {
  const emoji = getSeverityEmoji(alert.severity);
  const color = parseInt(getSeverityColor(alert.severity).replace('#', ''), 16);
  
  return {
    content: `${emoji} **${alert.title}**`,
    embeds: [
      {
        title: alert.title,
        description: alert.message,
        color,
        fields: [
          ...(alert.systemName ? [{ name: 'System', value: alert.systemName, inline: true }] : []),
          { name: 'Typ', value: getAlertTypeName(alert.type), inline: true },
          { name: 'Zeit', value: alert.timestamp.toLocaleString('de-DE'), inline: true },
        ],
        footer: {
          text: 'LOGIK SYSTEMS - EU AI Act Compliance',
        },
        timestamp: alert.timestamp.toISOString(),
      },
    ],
  };
}

// Send alert to messenger
export async function sendAlert(config: MessengerConfig, alert: AlertPayload): Promise<boolean> {
  if (!config.enabled) return false;
  if (!config.alertTypes.includes(alert.type)) return false;
  
  let payload: object;
  
  switch (config.type) {
    case 'slack':
      payload = formatSlackMessage(alert);
      break;
    case 'teams':
      payload = formatTeamsMessage(alert);
      break;
    case 'discord':
      payload = formatDiscordMessage(alert);
      break;
    default:
      return false;
  }
  
  try {
    const response = await fetch(config.webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });
    
    return response.ok;
  } catch (error) {
    console.error(`Failed to send ${config.type} alert:`, error);
    return false;
  }
}

// Send alert to all configured messengers for a user
export async function broadcastAlert(userId: number, alert: AlertPayload): Promise<{ sent: number; failed: number }> {
  // In a real implementation, this would fetch from database
  // For now, we'll return a mock result
  return { sent: 0, failed: 0 };
}

// Validate webhook URL
export function validateWebhookUrl(type: MessengerType, url: string): boolean {
  try {
    const parsed = new URL(url);
    
    switch (type) {
      case 'slack':
        return parsed.hostname === 'hooks.slack.com' && parsed.pathname.startsWith('/services/');
      case 'teams':
        return parsed.hostname.endsWith('.webhook.office.com') || parsed.hostname.includes('microsoft');
      case 'discord':
        return parsed.hostname === 'discord.com' && parsed.pathname.startsWith('/api/webhooks/');
      default:
        return false;
    }
  } catch {
    return false;
  }
}

// Test webhook connection
export async function testWebhook(config: MessengerConfig): Promise<boolean> {
  const testAlert: AlertPayload = {
    type: 'system_status',
    title: 'Webhook-Test erfolgreich',
    message: 'Die Verbindung zu LOGIK SYSTEMS wurde erfolgreich hergestellt. Sie erhalten ab jetzt Compliance-Benachrichtigungen.',
    severity: 'success',
    timestamp: new Date(),
  };
  
  return sendAlert(config, testAlert);
}

// Get messenger type display name
export function getMessengerTypeName(type: MessengerType): string {
  const names: Record<MessengerType, string> = {
    slack: 'Slack',
    teams: 'Microsoft Teams',
    discord: 'Discord',
  };
  return names[type];
}
