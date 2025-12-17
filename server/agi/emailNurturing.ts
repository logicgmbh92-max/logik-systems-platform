/**
 * Automated Email Nurturing Service
 * 
 * Behavior-triggered email sequences for lead nurturing
 */

import { invokeLLM } from "../_core/llm";
import { sendEmail } from "../email";

export interface NurturingSequence {
  id: string;
  name: string;
  trigger: "signup" | "trial_start" | "trial_expiring" | "inactive" | "hot_lead" | "abandoned_cart";
  delay: number; // Minutes after trigger
  emailCount: number;
  active: boolean;
}

export interface EmailTemplate {
  sequenceId: string;
  emailIndex: number;
  subject: string;
  body: string;
  delay: number; // Minutes after previous email
}

export interface ScheduledEmail {
  id: string;
  leadId: string;
  sequenceId: string;
  emailIndex: number;
  scheduledFor: Date;
  sent: boolean;
  opened: boolean;
  clicked: boolean;
}

/**
 * Predefined nurturing sequences
 */
export const NURTURING_SEQUENCES: NurturingSequence[] = [
  {
    id: "welcome_sequence",
    name: "Welcome & Onboarding",
    trigger: "signup",
    delay: 0,
    emailCount: 5,
    active: true,
  },
  {
    id: "trial_activation",
    name: "Trial Activation",
    trigger: "trial_start",
    delay: 0,
    emailCount: 7,
    active: true,
  },
  {
    id: "trial_expiring",
    name: "Trial Expiring Soon",
    trigger: "trial_expiring",
    delay: 0,
    emailCount: 3,
    active: true,
  },
  {
    id: "reactivation",
    name: "Inactive User Reactivation",
    trigger: "inactive",
    delay: 10080, // 7 days
    emailCount: 4,
    active: true,
  },
  {
    id: "hot_lead_nurture",
    name: "Hot Lead Fast Track",
    trigger: "hot_lead",
    delay: 0,
    emailCount: 3,
    active: true,
  },
];

// In-memory storage (replace with database in production)
const scheduledEmails: ScheduledEmail[] = [];
let emailIdCounter = 0;

/**
 * Generate personalized email content using AI
 */
async function generatePersonalizedEmail(
  leadEmail: string,
  leadName: string,
  sequenceId: string,
  emailIndex: number,
  leadContext: {
    score?: number;
    qualification?: string;
    recentActivity?: string[];
    companySize?: string;
    industry?: string;
  }
): Promise<{ subject: string; body: string }> {
  const sequence = NURTURING_SEQUENCES.find((s) => s.id === sequenceId);
  if (!sequence) {
    throw new Error(`Sequence ${sequenceId} not found`);
  }

  const prompt = `Generate a personalized email for a lead nurturing sequence.

Sequence: ${sequence.name}
Email ${emailIndex + 1} of ${sequence.emailCount}
Lead Name: ${leadName}
Lead Email: ${leadEmail}
Lead Score: ${leadContext.score || "Unknown"}
Qualification: ${leadContext.qualification || "Unknown"}
Company Size: ${leadContext.companySize || "Unknown"}
Industry: ${leadContext.industry || "Unknown"}
Recent Activity: ${leadContext.recentActivity?.join(", ") || "None"}

Context:
- Product: LOGIK SYSTEMS - EU AI Act Compliance Platform
- Value Proposition: Automated risk assessment, compliance monitoring, and audit-ready documentation

Requirements:
1. Write a compelling subject line (max 60 characters)
2. Write email body in professional but friendly tone
3. Include specific value based on lead context
4. Add clear call-to-action
5. Keep email concise (max 200 words)
6. Personalize based on lead's industry and company size

Return JSON with "subject" and "body" fields.`;

  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content:
            "You are an expert email copywriter specializing in B2B SaaS lead nurturing. Write high-converting, personalized emails.",
        },
        { role: "user", content: prompt },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "email_content",
          strict: true,
          schema: {
            type: "object",
            properties: {
              subject: { type: "string", description: "Email subject line" },
              body: { type: "string", description: "Email body content" },
            },
            required: ["subject", "body"],
            additionalProperties: false,
          },
        },
      },
    });

    const messageContent = response.choices[0].message.content;
    const contentString = typeof messageContent === "string" ? messageContent : "{}";
    const content = JSON.parse(contentString);
    return {
      subject: content.subject || "Welcome to LOGIK SYSTEMS",
      body: content.body || "Thank you for signing up!",
    };
  } catch (error) {
    console.error("[EmailNurturing] AI generation failed:", error);

    // Fallback to template
    return {
      subject: `${sequence.name} - Email ${emailIndex + 1}`,
      body: `Hi ${leadName},\n\nThank you for your interest in LOGIK SYSTEMS.\n\nBest regards,\nLOGIK SYSTEMS Team`,
    };
  }
}

/**
 * Trigger nurturing sequence for a lead
 */
export async function triggerNurturingSequence(
  leadId: string,
  leadEmail: string,
  leadName: string,
  trigger: NurturingSequence["trigger"],
  leadContext?: {
    score?: number;
    qualification?: string;
    recentActivity?: string[];
    companySize?: string;
    industry?: string;
  }
): Promise<{ success: boolean; scheduledCount: number }> {
  const sequence = NURTURING_SEQUENCES.find(
    (s) => s.trigger === trigger && s.active
  );

  if (!sequence) {
    console.log(`[EmailNurturing] No active sequence for trigger: ${trigger}`);
    return { success: false, scheduledCount: 0 };
  }

  console.log(
    `[EmailNurturing] 🚀 Triggering sequence "${sequence.name}" for ${leadEmail}`
  );

  // Schedule all emails in the sequence
  let scheduledCount = 0;
  const now = new Date();

  for (let i = 0; i < sequence.emailCount; i++) {
    const delayMinutes = sequence.delay + i * 1440; // 24 hours between emails
    const scheduledFor = new Date(now.getTime() + delayMinutes * 60000);

    const scheduledEmail: ScheduledEmail = {
      id: `email_${Date.now()}_${emailIdCounter++}`,
      leadId,
      sequenceId: sequence.id,
      emailIndex: i,
      scheduledFor,
      sent: false,
      opened: false,
      clicked: false,
    };

    scheduledEmails.push(scheduledEmail);
    scheduledCount++;

    console.log(
      `[EmailNurturing] 📅 Scheduled email ${i + 1}/${sequence.emailCount} for ${scheduledFor.toISOString()}`
    );
  }

  return { success: true, scheduledCount };
}

/**
 * Process scheduled emails (run this periodically)
 */
export async function processScheduledEmails(): Promise<{
  sent: number;
  failed: number;
}> {
  const now = new Date();
  const dueEmails = scheduledEmails.filter(
    (email) => !email.sent && email.scheduledFor <= now
  );

  if (dueEmails.length === 0) {
    return { sent: 0, failed: 0 };
  }

  console.log(`[EmailNurturing] 📬 Processing ${dueEmails.length} due emails`);

  let sent = 0;
  let failed = 0;

  for (const scheduledEmail of dueEmails) {
    try {
      // Generate personalized content
      const { subject, body } = await generatePersonalizedEmail(
        `lead_${scheduledEmail.leadId}@example.com`, // TODO: Get real email from lead DB
        `Lead ${scheduledEmail.leadId}`,
        scheduledEmail.sequenceId,
        scheduledEmail.emailIndex,
        {} // TODO: Get lead context from DB
      );

      // Send email (using sendContactFormConfirmation as template)
      // TODO: Create dedicated nurturing email sender
      const success = true; // Placeholder - implement actual email sending
      console.log(`[EmailNurturing] Would send: ${subject} to lead_${scheduledEmail.leadId}@example.com`);

      if (success) {
        scheduledEmail.sent = true;
        sent++;
        console.log(
          `[EmailNurturing] ✅ Sent email ${scheduledEmail.emailIndex + 1} to ${scheduledEmail.leadId}`
        );
      } else {
        failed++;
        console.error(
          `[EmailNurturing] ❌ Failed to send email to ${scheduledEmail.leadId}`
        );
      }
    } catch (error) {
      failed++;
      console.error(
        `[EmailNurturing] ❌ Error processing email ${scheduledEmail.id}:`,
        error
      );
    }
  }

  return { sent, failed };
}

/**
 * Get scheduled emails for a lead
 */
export function getScheduledEmailsForLead(leadId: string): ScheduledEmail[] {
  return scheduledEmails.filter((email) => email.leadId === leadId);
}

/**
 * Get nurturing statistics
 */
export function getNurturingStats(): {
  totalScheduled: number;
  totalSent: number;
  totalPending: number;
  openRate: number;
  clickRate: number;
  sequenceStats: Array<{
    sequenceId: string;
    name: string;
    scheduled: number;
    sent: number;
    opened: number;
    clicked: number;
  }>;
} {
  const totalScheduled = scheduledEmails.length;
  const totalSent = scheduledEmails.filter((e) => e.sent).length;
  const totalPending = scheduledEmails.filter((e) => !e.sent).length;
  const totalOpened = scheduledEmails.filter((e) => e.opened).length;
  const totalClicked = scheduledEmails.filter((e) => e.clicked).length;

  const openRate = totalSent > 0 ? (totalOpened / totalSent) * 100 : 0;
  const clickRate = totalSent > 0 ? (totalClicked / totalSent) * 100 : 0;

  const sequenceStats = NURTURING_SEQUENCES.map((sequence) => {
    const sequenceEmails = scheduledEmails.filter(
      (e) => e.sequenceId === sequence.id
    );
    return {
      sequenceId: sequence.id,
      name: sequence.name,
      scheduled: sequenceEmails.length,
      sent: sequenceEmails.filter((e) => e.sent).length,
      opened: sequenceEmails.filter((e) => e.opened).length,
      clicked: sequenceEmails.filter((e) => e.clicked).length,
    };
  });

  return {
    totalScheduled,
    totalSent,
    totalPending,
    openRate,
    clickRate,
    sequenceStats,
  };
}

/**
 * Cancel scheduled emails for a lead
 */
export function cancelScheduledEmails(leadId: string): number {
  const initialLength = scheduledEmails.length;
  const filtered = scheduledEmails.filter(
    (email) => email.leadId !== leadId || email.sent
  );
  const removed = initialLength - filtered.length;

  scheduledEmails.length = 0;
  scheduledEmails.push(...filtered);

  console.log(`[EmailNurturing] 🗑️ Cancelled ${removed} emails for lead ${leadId}`);
  return removed;
}

console.log(
  "[EmailNurturing] ✅ Service initialized with",
  NURTURING_SEQUENCES.length,
  "sequences"
);
