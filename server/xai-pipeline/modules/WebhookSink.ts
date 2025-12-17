/**
 * XAI Datenpipeline - Webhook Sink Module
 * 
 * Sendet Pipeline-Ergebnisse an externe Systeme (Slack, Teams, Email)
 */

import type { PipelineModule, ModuleConfig, PipelineData, XAIExplanation } from '../types';
// Email notification uses process.env directly

interface WebhookConfig {
  slack?: {
    webhookUrl: string;
    channel?: string;
  };
  teams?: {
    webhookUrl: string;
  };
  email?: {
    to: string[];
    subject: string;
  };
  triggers?: {
    onCritical?: boolean;
    onHigh?: boolean;
    onMedium?: boolean;
    onLow?: boolean;
  };
}

export class WebhookSink implements PipelineModule {
  readonly config: ModuleConfig = {
    id: 'webhook-sink',
    name: 'Webhook Sink',
    type: 'sink',
    version: '1.0.0',
    enabled: true,
    config: {},
    dependencies: ['compliance-recommender'],
  };

  private webhookConfig: WebhookConfig = {};

  async initialize(config: Record<string, any>): Promise<void> {
    this.config.config = config;
    this.webhookConfig = config as WebhookConfig;
    console.log(`[WebhookSink] Initialized with config:`, config);
  }

  async process(data: PipelineData): Promise<PipelineData> {
    const { recommendations } = data.payload;

    if (!Array.isArray(recommendations)) {
      throw new Error('recommendations must be an array');
    }

    // Check if we should trigger notifications
    const shouldNotify = this.shouldTriggerNotification(recommendations);

    if (!shouldNotify) {
      console.log('[WebhookSink] No critical issues detected, skipping notifications');
      return data;
    }

    // Send notifications
    const notifications: Array<{ type: string; status: string; error?: string }> = [];

    // Slack notification
    if (this.webhookConfig.slack?.webhookUrl) {
      try {
        await this.sendSlackNotification(recommendations, data);
        notifications.push({ type: 'slack', status: 'sent' });
      } catch (error) {
        notifications.push({
          type: 'slack',
          status: 'failed',
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    }

    // Teams notification
    if (this.webhookConfig.teams?.webhookUrl) {
      try {
        await this.sendTeamsNotification(recommendations, data);
        notifications.push({ type: 'teams', status: 'sent' });
      } catch (error) {
        notifications.push({
          type: 'teams',
          status: 'failed',
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    }

    // Email notification
    if (this.webhookConfig.email?.to && this.webhookConfig.email.to.length > 0) {
      try {
        await this.sendEmailNotification(recommendations, data);
        notifications.push({ type: 'email', status: 'sent' });
      } catch (error) {
        notifications.push({
          type: 'email',
          status: 'failed',
          error: error instanceof Error ? error.message : 'Unknown error',
        });
      }
    }

    return {
      ...data,
      payload: {
        ...data.payload,
        notifications,
        notificationsSent: notifications.filter((n) => n.status === 'sent').length,
      },
      metadata: {
        ...data.metadata,
        notificationsSent: notifications.filter((n) => n.status === 'sent').length,
      },
    };
  }

  private shouldTriggerNotification(recommendations: any[]): boolean {
    const triggers = this.webhookConfig.triggers || {
      onCritical: true,
      onHigh: true,
      onMedium: false,
      onLow: false,
    };

    for (const rec of recommendations) {
      if (rec.priority === 'critical' && triggers.onCritical) return true;
      if (rec.priority === 'high' && triggers.onHigh) return true;
      if (rec.priority === 'medium' && triggers.onMedium) return true;
      if (rec.priority === 'low' && triggers.onLow) return true;
    }

    return false;
  }

  private async sendSlackNotification(recommendations: any[], data: PipelineData): Promise<void> {
    const webhookUrl = this.webhookConfig.slack!.webhookUrl;

    const criticalRecs = recommendations.filter((r) => r.priority === 'critical');
    const highRecs = recommendations.filter((r) => r.priority === 'high');

    const message = {
      text: '🚨 EU AI Act Compliance Alert',
      blocks: [
        {
          type: 'header',
          text: {
            type: 'plain_text',
            text: '🚨 EU AI Act Compliance Alert',
          },
        },
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `*${criticalRecs.length + highRecs.length}* kritische Compliance-Probleme erkannt`,
          },
        },
        {
          type: 'divider',
        },
        ...criticalRecs.slice(0, 3).map((rec: any) => ({
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `*🔴 ${rec.title}*\n${rec.description}`,
          },
        })),
        ...highRecs.slice(0, 2).map((rec: any) => ({
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `*🟠 ${rec.title}*\n${rec.description}`,
          },
        })),
        {
          type: 'context',
          elements: [
            {
              type: 'mrkdwn',
              text: `Pipeline ID: ${data.id} | Timestamp: ${new Date(data.timestamp).toLocaleString()}`,
            },
          ],
        },
      ],
    };

    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(message),
    });

    if (!response.ok) {
      throw new Error(`Slack webhook failed: ${response.statusText}`);
    }
  }

  private async sendTeamsNotification(recommendations: any[], data: PipelineData): Promise<void> {
    const webhookUrl = this.webhookConfig.teams!.webhookUrl;

    const criticalRecs = recommendations.filter((r) => r.priority === 'critical');
    const highRecs = recommendations.filter((r) => r.priority === 'high');

    const message = {
      '@type': 'MessageCard',
      '@context': 'https://schema.org/extensions',
      summary: 'EU AI Act Compliance Alert',
      themeColor: '0078D4',
      title: '🚨 EU AI Act Compliance Alert',
      sections: [
        {
          activityTitle: `${criticalRecs.length + highRecs.length} kritische Compliance-Probleme erkannt`,
          facts: [
            {
              name: 'Critical Issues',
              value: criticalRecs.length.toString(),
            },
            {
              name: 'High Priority Issues',
              value: highRecs.length.toString(),
            },
            {
              name: 'Pipeline ID',
              value: data.id,
            },
          ],
        },
        ...criticalRecs.slice(0, 3).map((rec: any) => ({
          activityTitle: `🔴 ${rec.title}`,
          text: rec.description,
        })),
      ],
    };

    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(message),
    });

    if (!response.ok) {
      throw new Error(`Teams webhook failed: ${response.statusText}`);
    }
  }

  private async sendEmailNotification(recommendations: any[], data: PipelineData): Promise<void> {
    const { Resend } = await import('resend');
    const resend = new Resend(process.env.RESEND_API_KEY || '');

    const criticalRecs = recommendations.filter((r) => r.priority === 'critical');
    const highRecs = recommendations.filter((r) => r.priority === 'high');

    const html = `
      <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .header { background: #dc2626; color: white; padding: 20px; }
            .content { padding: 20px; }
            .issue { margin: 20px 0; padding: 15px; border-left: 4px solid #dc2626; background: #fef2f2; }
            .issue.high { border-left-color: #f59e0b; background: #fffbeb; }
            .footer { padding: 20px; background: #f3f4f6; font-size: 12px; color: #6b7280; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>🚨 EU AI Act Compliance Alert</h1>
          </div>
          <div class="content">
            <p><strong>${criticalRecs.length + highRecs.length}</strong> kritische Compliance-Probleme wurden erkannt.</p>
            
            ${criticalRecs
              .map(
                (rec: any) => `
              <div class="issue">
                <h3>🔴 ${rec.title}</h3>
                <p>${rec.description}</p>
                <ul>
                  ${rec.actionItems.map((item: string) => `<li>${item}</li>`).join('')}
                </ul>
              </div>
            `
              )
              .join('')}
            
            ${highRecs
              .map(
                (rec: any) => `
              <div class="issue high">
                <h3>🟠 ${rec.title}</h3>
                <p>${rec.description}</p>
                <ul>
                  ${rec.actionItems.map((item: string) => `<li>${item}</li>`).join('')}
                </ul>
              </div>
            `
              )
              .join('')}
          </div>
          <div class="footer">
            <p>Pipeline ID: ${data.id} | Timestamp: ${new Date(data.timestamp).toLocaleString()}</p>
            <p>This is an automated message from LOGIK SYSTEMS EU AI Act Compliance Platform.</p>
          </div>
        </body>
      </html>
    `;

    await resend.emails.send({
      from: process.env.FROM_EMAIL || 'noreply@logik-systems.com',
      to: this.webhookConfig.email!.to,
      subject: this.webhookConfig.email!.subject || '🚨 EU AI Act Compliance Alert',
      html,
    });
  }

  async validate(data: PipelineData): Promise<boolean> {
    return Array.isArray(data.payload.recommendations);
  }

  async explain(data: PipelineData): Promise<XAIExplanation> {
    const { recommendations } = data.payload;
    const criticalCount = Array.isArray(recommendations)
      ? recommendations.filter((r: any) => r.priority === 'critical').length
      : 0;

    return {
      decision: 'Send compliance alerts to configured channels',
      confidence: 0.98,
      factors: [
        {
          factor: 'Critical Issues',
          impact: criticalCount > 0 ? 1.0 : 0.3,
          description: `${criticalCount} critical compliance issues detected`,
        },
        {
          factor: 'Notification Channels',
          impact: 0.8,
          description: `Configured channels: ${Object.keys(this.webhookConfig).filter((k) => k !== 'triggers').join(', ')}`,
        },
      ],
    };
  }

  async destroy(): Promise<void> {
    console.log('[WebhookSink] Destroyed');
  }

  async healthCheck(): Promise<{ healthy: boolean; message?: string }> {
    // Check if at least one notification channel is configured
    const hasChannel =
      !!this.webhookConfig.slack?.webhookUrl ||
      !!this.webhookConfig.teams?.webhookUrl ||
      (!!this.webhookConfig.email?.to && this.webhookConfig.email.to.length > 0);

    if (!hasChannel) {
      return {
        healthy: false,
        message: 'No notification channels configured',
      };
    }

    return { healthy: true };
  }
}
