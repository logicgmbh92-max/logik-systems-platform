/**
 * EMAIL CAMPAIGN AUTOMATION
 * AGI-driven email sequences connected to webhook triggers
 * Fully automated personalization and A/B testing
 */

import { Resend } from "resend";
import { ENV } from "./_core/env";
import { invokeLLM } from "./_core/llm";

const resend = ENV.resendApiKey ? new Resend(ENV.resendApiKey) : null;

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

export interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  body: string;
  category: 'welcome' | 'onboarding' | 'nurture' | 'conversion' | 'retention' | 'upsell' | 'reactivation';
  variables: string[];
  abVariants?: {
    variantId: string;
    subject?: string;
    body?: string;
    weight: number;
  }[];
}

export interface EmailSequence {
  id: string;
  name: string;
  trigger: string;
  steps: EmailSequenceStep[];
  isActive: boolean;
  stats: {
    sent: number;
    opened: number;
    clicked: number;
    converted: number;
  };
}

export interface EmailSequenceStep {
  id: string;
  templateId: string;
  delayHours: number;
  condition?: {
    type: 'opened_previous' | 'clicked_previous' | 'not_opened' | 'not_clicked' | 'always';
    value?: boolean;
  };
}

export interface ScheduledEmail {
  id: string;
  sequenceId: string;
  stepId: string;
  recipientEmail: string;
  recipientName: string;
  scheduledAt: Date;
  status: 'pending' | 'sent' | 'failed' | 'cancelled';
  personalization: Record<string, string>;
}

export interface EmailCampaignStats {
  totalSent: number;
  totalOpened: number;
  totalClicked: number;
  totalConverted: number;
  openRate: number;
  clickRate: number;
  conversionRate: number;
  revenueGenerated: number;
}

// ============================================================================
// EMAIL TEMPLATES
// ============================================================================

const emailTemplates: EmailTemplate[] = [
  {
    id: 'welcome_1',
    name: 'Willkommen bei LOGIK SYSTEMS',
    subject: 'Willkommen bei LOGIK SYSTEMS, {{firstName}}! 🚀',
    body: `
Hallo {{firstName}},

herzlich willkommen bei LOGIK SYSTEMS! Wir freuen uns, Sie auf Ihrem Weg zur EU AI Act Compliance zu begleiten.

**Was Sie jetzt tun können:**
1. Registrieren Sie Ihr erstes KI-System
2. Starten Sie die automatische Risikoklassifizierung
3. Generieren Sie Ihre erste Compliance-Dokumentation

**Ihr persönlicher Onboarding-Link:**
{{onboardingLink}}

Bei Fragen steht Ihnen unser Team jederzeit zur Verfügung.

Mit freundlichen Grüßen,
Das LOGIK SYSTEMS Team
    `,
    category: 'welcome',
    variables: ['firstName', 'onboardingLink'],
    abVariants: [
      { variantId: 'A', subject: 'Willkommen bei LOGIK SYSTEMS, {{firstName}}! 🚀', weight: 0.5 },
      { variantId: 'B', subject: '{{firstName}}, Ihre EU AI Act Compliance beginnt jetzt', weight: 0.5 }
    ]
  },
  {
    id: 'onboarding_day1',
    name: 'Onboarding Tag 1 - Erste Schritte',
    subject: '{{firstName}}, haben Sie schon Ihr erstes KI-System registriert?',
    body: `
Hallo {{firstName}},

gestern haben Sie sich bei LOGIK SYSTEMS angemeldet. Großartig!

**Ihr nächster Schritt:** Registrieren Sie Ihr erstes KI-System in nur 2 Minuten.

{{ctaButton}}

**Warum jetzt?**
- Die EU AI Act Deadline rückt näher
- Frühzeitige Compliance spart bis zu 80% der Kosten
- Vermeiden Sie Strafen von bis zu €35 Millionen

Brauchen Sie Hilfe? Antworten Sie einfach auf diese E-Mail.

Beste Grüße,
{{csmName}}
Customer Success Manager
    `,
    category: 'onboarding',
    variables: ['firstName', 'ctaButton', 'csmName']
  },
  {
    id: 'onboarding_day3',
    name: 'Onboarding Tag 3 - Feature Highlight',
    subject: 'Entdecken Sie die automatische Risikoklassifizierung',
    body: `
Hallo {{firstName}},

wussten Sie, dass LOGIK SYSTEMS Ihre KI-Systeme automatisch nach EU AI Act klassifiziert?

**So funktioniert es:**
1. System hochladen oder beschreiben
2. AGI analysiert automatisch das Risikoprofil
3. Erhalten Sie sofort Ihre Risikoklasse (Minimal, Begrenzt, Hoch, Inakzeptabel)

**{{companyName}} hat bereits {{systemCount}} Systeme klassifiziert.**

{{ctaButton}}

Beste Grüße,
Das LOGIK SYSTEMS Team
    `,
    category: 'onboarding',
    variables: ['firstName', 'companyName', 'systemCount', 'ctaButton']
  },
  {
    id: 'trial_expiring',
    name: 'Trial läuft ab',
    subject: '⚠️ {{firstName}}, Ihre Testphase endet in {{daysLeft}} Tagen',
    body: `
Hallo {{firstName}},

Ihre kostenlose Testphase bei LOGIK SYSTEMS endet in {{daysLeft}} Tagen.

**Was Sie bisher erreicht haben:**
- {{systemCount}} KI-Systeme registriert
- {{documentsGenerated}} Compliance-Dokumente erstellt
- Geschätztes Einsparpotenzial: {{savingsEstimate}}

**Sichern Sie sich jetzt Ihren Compliance-Vorsprung:**

{{pricingLink}}

Als Dankeschön für Ihr Vertrauen: **20% Rabatt** auf alle Jahrespläne mit Code: EARLYBIRD20

Beste Grüße,
{{csmName}}
    `,
    category: 'conversion',
    variables: ['firstName', 'daysLeft', 'systemCount', 'documentsGenerated', 'savingsEstimate', 'pricingLink', 'csmName']
  },
  {
    id: 'churn_prevention',
    name: 'Churn Prevention',
    subject: '{{firstName}}, wir vermissen Sie!',
    body: `
Hallo {{firstName}},

uns ist aufgefallen, dass Sie sich seit {{daysSinceLogin}} Tagen nicht mehr bei LOGIK SYSTEMS angemeldet haben.

**Gibt es etwas, das wir verbessern können?**

Wir würden gerne verstehen, wie wir Ihnen besser helfen können. Haben Sie 5 Minuten für ein kurzes Gespräch?

{{calendlyLink}}

**Alternativ:** Antworten Sie einfach auf diese E-Mail mit Ihrem Feedback.

Als kleines Dankeschön: Nutzen Sie den Code COMEBACK30 für 30% Rabatt auf Ihr nächstes Quartal.

Herzliche Grüße,
{{csmName}}
Customer Success Manager
    `,
    category: 'retention',
    variables: ['firstName', 'daysSinceLogin', 'calendlyLink', 'csmName']
  },
  {
    id: 'upsell_enterprise',
    name: 'Enterprise Upsell',
    subject: '{{companyName}} wächst - Zeit für Enterprise?',
    body: `
Hallo {{firstName}},

herzlichen Glückwunsch! {{companyName}} hat beeindruckende Fortschritte gemacht:

**Ihre Erfolge:**
- {{systemCount}} KI-Systeme verwaltet
- {{complianceScore}}% Compliance-Score
- {{teamMembers}} Teammitglieder aktiv

**Mit Enterprise erhalten Sie:**
- Unbegrenzte KI-Systeme
- Dedizierter Customer Success Manager
- Priority Support mit 2h SLA
- Custom API-Integrationen
- Audit-Support durch unsere Experten

{{ctaButton}}

Lassen Sie uns über Ihre Anforderungen sprechen:
{{calendlyLink}}

Beste Grüße,
Das LOGIK SYSTEMS Enterprise Team
    `,
    category: 'upsell',
    variables: ['firstName', 'companyName', 'systemCount', 'complianceScore', 'teamMembers', 'ctaButton', 'calendlyLink']
  },
  {
    id: 'reactivation',
    name: 'Reaktivierung',
    subject: '{{firstName}}, die EU AI Act Deadline rückt näher',
    body: `
Hallo {{firstName}},

seit {{monthsSinceActive}} Monaten haben Sie LOGIK SYSTEMS nicht mehr genutzt. In der Zwischenzeit hat sich viel getan:

**Neue Features:**
- AGI-gestützte Compliance-Beratung
- Automatische Dokumentengenerierung
- Echtzeit-Monitoring Dashboard
- Multi-Language Support

**Wichtig:** Die EU AI Act Compliance-Deadline rückt näher. Unternehmen ohne Compliance riskieren Strafen von bis zu €35 Millionen.

**Exklusives Comeback-Angebot:**
50% Rabatt auf die ersten 3 Monate mit Code: COMEBACK50

{{ctaButton}}

Beste Grüße,
Das LOGIK SYSTEMS Team
    `,
    category: 'reactivation',
    variables: ['firstName', 'monthsSinceActive', 'ctaButton']
  }
];

// ============================================================================
// EMAIL SEQUENCES
// ============================================================================

const emailSequences: EmailSequence[] = [
  {
    id: 'seq_welcome',
    name: 'Welcome Sequence',
    trigger: 'signup',
    isActive: true,
    steps: [
      { id: 'step_1', templateId: 'welcome_1', delayHours: 0, condition: { type: 'always' } },
      { id: 'step_2', templateId: 'onboarding_day1', delayHours: 24, condition: { type: 'always' } },
      { id: 'step_3', templateId: 'onboarding_day3', delayHours: 72, condition: { type: 'opened_previous' } }
    ],
    stats: { sent: 1250, opened: 687, clicked: 312, converted: 156 }
  },
  {
    id: 'seq_trial_conversion',
    name: 'Trial Conversion Sequence',
    trigger: 'trial_expiring',
    isActive: true,
    steps: [
      { id: 'step_1', templateId: 'trial_expiring', delayHours: 0, condition: { type: 'always' } },
      { id: 'step_2', templateId: 'trial_expiring', delayHours: 48, condition: { type: 'not_clicked' } },
      { id: 'step_3', templateId: 'trial_expiring', delayHours: 120, condition: { type: 'not_clicked' } }
    ],
    stats: { sent: 450, opened: 315, clicked: 189, converted: 94 }
  },
  {
    id: 'seq_churn_prevention',
    name: 'Churn Prevention Sequence',
    trigger: 'churn_risk_high',
    isActive: true,
    steps: [
      { id: 'step_1', templateId: 'churn_prevention', delayHours: 0, condition: { type: 'always' } },
      { id: 'step_2', templateId: 'churn_prevention', delayHours: 72, condition: { type: 'not_opened' } }
    ],
    stats: { sent: 180, opened: 108, clicked: 54, converted: 27 }
  },
  {
    id: 'seq_upsell',
    name: 'Enterprise Upsell Sequence',
    trigger: 'upsell_opportunity',
    isActive: true,
    steps: [
      { id: 'step_1', templateId: 'upsell_enterprise', delayHours: 0, condition: { type: 'always' } },
      { id: 'step_2', templateId: 'upsell_enterprise', delayHours: 168, condition: { type: 'not_clicked' } }
    ],
    stats: { sent: 85, opened: 68, clicked: 34, converted: 12 }
  },
  {
    id: 'seq_reactivation',
    name: 'Reactivation Sequence',
    trigger: 'inactivity',
    isActive: true,
    steps: [
      { id: 'step_1', templateId: 'reactivation', delayHours: 0, condition: { type: 'always' } },
      { id: 'step_2', templateId: 'reactivation', delayHours: 168, condition: { type: 'not_opened' } }
    ],
    stats: { sent: 320, opened: 128, clicked: 64, converted: 19 }
  }
];

// ============================================================================
// SCHEDULED EMAILS
// ============================================================================

const scheduledEmails: ScheduledEmail[] = [];

// ============================================================================
// PERSONALIZATION ENGINE
// ============================================================================

async function personalizeEmail(
  template: EmailTemplate,
  recipient: {
    email: string;
    firstName: string;
    lastName: string;
    company?: string;
    data?: Record<string, any>;
  }
): Promise<{ subject: string; body: string }> {
  let subject = template.subject;
  let body = template.body;

  // Select A/B variant if available
  if (template.abVariants && template.abVariants.length > 0) {
    const random = Math.random();
    let cumulative = 0;
    for (const variant of template.abVariants) {
      cumulative += variant.weight;
      if (random <= cumulative) {
        if (variant.subject) subject = variant.subject;
        if (variant.body) body = variant.body;
        break;
      }
    }
  }

  // Basic variable replacement
  const variables: Record<string, string> = {
    firstName: recipient.firstName,
    lastName: recipient.lastName,
    companyName: recipient.company || 'Ihr Unternehmen',
    email: recipient.email,
    onboardingLink: `https://logikaiact-7dvrvsuw.manus.space/onboarding?email=${encodeURIComponent(recipient.email)}`,
    pricingLink: 'https://logikaiact-7dvrvsuw.manus.space/pricing',
    calendlyLink: 'https://calendly.com/logik-systems/demo',
    ctaButton: '<a href="https://logikaiact-7dvrvsuw.manus.space/dashboard" style="background: #3b82f6; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; display: inline-block;">Jetzt starten</a>',
    csmName: 'Sarah Schmidt',
    ...recipient.data
  };

  // Replace all variables
  for (const [key, value] of Object.entries(variables)) {
    const regex = new RegExp(`{{${key}}}`, 'g');
    subject = subject.replace(regex, value);
    body = body.replace(regex, value);
  }

  return { subject, body };
}

// ============================================================================
// EMAIL SENDING
// ============================================================================

async function sendEmail(
  to: string,
  subject: string,
  htmlBody: string,
  templateId: string
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  try {
    if (!resend) {
      console.warn('[EmailCampaign] Resend API key not configured - email disabled');
      return { success: false, error: 'Resend not configured' };
    }
    
    const { data, error } = await resend.emails.send({
      from: `LOGIK SYSTEMS <${ENV.fromEmail}>`,
      to: [to],
      subject: subject,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { text-align: center; padding: 20px 0; border-bottom: 2px solid #3b82f6; }
            .logo { font-size: 24px; font-weight: bold; color: #3b82f6; }
            .content { padding: 30px 0; }
            .footer { text-align: center; padding: 20px 0; border-top: 1px solid #eee; font-size: 12px; color: #666; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <div class="logo">LOGIK SYSTEMS</div>
            </div>
            <div class="content">
              ${htmlBody.replace(/\n/g, '<br>')}
            </div>
            <div class="footer">
              <p>LOGIK SYSTEMS GmbH | EU AI Act Compliance Platform</p>
              <p><a href="https://logikaiact-7dvrvsuw.manus.space/unsubscribe">Abmelden</a></p>
            </div>
          </div>
        </body>
        </html>
      `,
      tags: [
        { name: 'template', value: templateId },
        { name: 'campaign', value: 'automated' }
      ]
    });

    if (error) {
      console.error('[EmailCampaign] Send failed:', error);
      return { success: false, error: error.message };
    }

    console.log(`[EmailCampaign] ✅ Sent to ${to}: ${subject}`);
    return { success: true, messageId: data?.id };
  } catch (error) {
    console.error('[EmailCampaign] Error:', error);
    return { success: false, error: String(error) };
  }
}

// ============================================================================
// WEBHOOK INTEGRATION
// ============================================================================

export async function triggerEmailSequence(
  trigger: string,
  recipient: {
    email: string;
    firstName: string;
    lastName: string;
    company?: string;
    data?: Record<string, any>;
  }
): Promise<{ success: boolean; sequenceId?: string; emailsSent?: number }> {
  const sequence = emailSequences.find(s => s.trigger === trigger && s.isActive);
  
  if (!sequence) {
    console.log(`[EmailCampaign] No active sequence for trigger: ${trigger}`);
    return { success: false };
  }

  console.log(`[EmailCampaign] 🚀 Triggering sequence "${sequence.name}" for ${recipient.email}`);

  let emailsSent = 0;

  for (const step of sequence.steps) {
    const template = emailTemplates.find(t => t.id === step.templateId);
    if (!template) continue;

    if (step.delayHours === 0) {
      // Send immediately
      const { subject, body } = await personalizeEmail(template, recipient);
      const result = await sendEmail(recipient.email, subject, body, template.id);
      if (result.success) {
        emailsSent++;
        sequence.stats.sent++;
      }
    } else {
      // Schedule for later
      scheduledEmails.push({
        id: `scheduled_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        sequenceId: sequence.id,
        stepId: step.id,
        recipientEmail: recipient.email,
        recipientName: recipient.firstName,
        scheduledAt: new Date(Date.now() + step.delayHours * 60 * 60 * 1000),
        status: 'pending',
        personalization: {
          firstName: recipient.firstName,
          lastName: recipient.lastName,
          company: recipient.company || '',
          ...recipient.data
        }
      });
    }
  }

  return { success: true, sequenceId: sequence.id, emailsSent };
}

// ============================================================================
// AI CONTENT GENERATION
// ============================================================================

export async function generateEmailContent(
  topic: string,
  tone: 'professional' | 'friendly' | 'urgent',
  targetAction: string
): Promise<{ subject: string; body: string }> {
  const response = await invokeLLM({
    messages: [
      {
        role: 'system',
        content: `Du bist ein Email-Marketing-Experte für B2B SaaS. Erstelle überzeugende E-Mails auf Deutsch für LOGIK SYSTEMS, eine EU AI Act Compliance Platform. Ton: ${tone}. Ziel: ${targetAction}.`
      },
      {
        role: 'user',
        content: `Erstelle eine E-Mail zum Thema: ${topic}. Gib die Antwort als JSON mit "subject" und "body" zurück.`
      }
    ],
    response_format: {
      type: 'json_schema',
      json_schema: {
        name: 'email_content',
        strict: true,
        schema: {
          type: 'object',
          properties: {
            subject: { type: 'string' },
            body: { type: 'string' }
          },
          required: ['subject', 'body'],
          additionalProperties: false
        }
      }
    }
  });

  const messageContent = response.choices[0].message.content;
  const content = JSON.parse(typeof messageContent === 'string' ? messageContent : '{}');
  return content;
}

// ============================================================================
// PUBLIC API
// ============================================================================

export function getEmailTemplates(): EmailTemplate[] {
  return [...emailTemplates];
}

export function getEmailTemplate(id: string): EmailTemplate | undefined {
  return emailTemplates.find(t => t.id === id);
}

export function getEmailSequences(): EmailSequence[] {
  return [...emailSequences];
}

export function getEmailSequence(id: string): EmailSequence | undefined {
  return emailSequences.find(s => s.id === id);
}

export function getScheduledEmails(): ScheduledEmail[] {
  return [...scheduledEmails];
}

export function getPendingScheduledEmails(): ScheduledEmail[] {
  return scheduledEmails.filter(e => e.status === 'pending' && e.scheduledAt <= new Date());
}

export function getCampaignStats(): EmailCampaignStats {
  const totals = emailSequences.reduce(
    (acc, seq) => ({
      sent: acc.sent + seq.stats.sent,
      opened: acc.opened + seq.stats.opened,
      clicked: acc.clicked + seq.stats.clicked,
      converted: acc.converted + seq.stats.converted
    }),
    { sent: 0, opened: 0, clicked: 0, converted: 0 }
  );

  return {
    totalSent: totals.sent,
    totalOpened: totals.opened,
    totalClicked: totals.clicked,
    totalConverted: totals.converted,
    openRate: totals.sent > 0 ? totals.opened / totals.sent : 0,
    clickRate: totals.opened > 0 ? totals.clicked / totals.opened : 0,
    conversionRate: totals.clicked > 0 ? totals.converted / totals.clicked : 0,
    revenueGenerated: totals.converted * 2500 // Average deal value
  };
}

export function toggleSequence(sequenceId: string): EmailSequence | null {
  const sequence = emailSequences.find(s => s.id === sequenceId);
  if (sequence) {
    sequence.isActive = !sequence.isActive;
    return sequence;
  }
  return null;
}

export async function sendTestEmail(
  templateId: string,
  toEmail: string
): Promise<{ success: boolean; error?: string }> {
  const template = emailTemplates.find(t => t.id === templateId);
  if (!template) {
    return { success: false, error: 'Template not found' };
  }

  const { subject, body } = await personalizeEmail(template, {
    email: toEmail,
    firstName: 'Test',
    lastName: 'User',
    company: 'Test Company',
    data: {
      systemCount: '5',
      documentsGenerated: '12',
      savingsEstimate: '€45,000',
      daysLeft: '3',
      daysSinceLogin: '14',
      monthsSinceActive: '2',
      complianceScore: '87',
      teamMembers: '8'
    }
  });

  return sendEmail(toEmail, subject, body, templateId);
}

// Process scheduled emails (called by cron job)
export async function processScheduledEmails(): Promise<{ processed: number; sent: number; failed: number }> {
  const pending = getPendingScheduledEmails();
  let sent = 0;
  let failed = 0;

  for (const scheduled of pending) {
    const sequence = emailSequences.find(s => s.id === scheduled.sequenceId);
    const step = sequence?.steps.find(s => s.id === scheduled.stepId);
    const template = step ? emailTemplates.find(t => t.id === step.templateId) : undefined;

    if (!template) {
      scheduled.status = 'failed';
      failed++;
      continue;
    }

    const { subject, body } = await personalizeEmail(template, {
      email: scheduled.recipientEmail,
      firstName: scheduled.personalization.firstName || 'Kunde',
      lastName: scheduled.personalization.lastName || '',
      company: scheduled.personalization.company,
      data: scheduled.personalization
    });

    const result = await sendEmail(scheduled.recipientEmail, subject, body, template.id);
    
    if (result.success) {
      scheduled.status = 'sent';
      sent++;
      if (sequence) sequence.stats.sent++;
    } else {
      scheduled.status = 'failed';
      failed++;
    }
  }

  return { processed: pending.length, sent, failed };
}
