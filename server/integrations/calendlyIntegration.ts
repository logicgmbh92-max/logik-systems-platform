/**
 * Calendly Integration Service
 * 
 * Integrates with Calendly for:
 * - Generating meeting booking links
 * - Tracking scheduled meetings
 * - Automatic meeting creation for interested leads
 */

import { CRMLead, updateLeadStage } from "../crm/outreachCRM";
import { notifyOwner } from "../_core/notification";
import { notifySlackMeetingBooked } from "./slackIntegration";

// ============================================
// CONFIGURATION
// ============================================

// Get Calendly URL from environment (set via VITE_CALENDLY_URL)
const getCalendlyUrl = (): string => {
  return process.env.VITE_CALENDLY_URL || "https://calendly.com/logik-systems/demo";
};

// Get Calendly API token for webhook verification
const getCalendlyApiToken = (): string | null => {
  return process.env.CALENDLY_API_TOKEN || null;
};

// ============================================
// MEETING LINK GENERATION
// ============================================

export interface MeetingLinkOptions {
  leadId: string;
  company: string;
  email: string;
  name?: string;
  meetingType?: "demo" | "consultation" | "discovery";
  duration?: 15 | 30 | 45 | 60;
}

/**
 * Generate a personalized Calendly booking link
 */
export function generateMeetingLink(options: MeetingLinkOptions): string {
  const baseUrl = getCalendlyUrl();
  
  // Build UTM parameters for tracking
  const params = new URLSearchParams({
    email: options.email,
    name: options.name || options.company,
    a1: options.leadId, // Custom field for lead tracking
    a2: options.company,
    utm_source: "outreach",
    utm_medium: "email",
    utm_campaign: "enterprise_outreach",
  });
  
  return `${baseUrl}?${params.toString()}`;
}

/**
 * Generate meeting link for a CRM lead
 */
export function generateLeadMeetingLink(lead: CRMLead): string {
  return generateMeetingLink({
    leadId: lead.id,
    company: lead.company,
    email: lead.contactEmail,
    name: lead.contactName || undefined,
    meetingType: "demo",
  });
}

// ============================================
// MEETING TRACKING
// ============================================

interface ScheduledMeeting {
  id: string;
  leadId: string;
  company: string;
  email: string;
  scheduledAt: Date;
  duration: number;
  calendlyEventId: string | null;
  calendlyEventUrl: string | null;
  status: "scheduled" | "completed" | "cancelled" | "no_show";
  createdAt: Date;
}

// In-memory meeting store
const scheduledMeetings: Map<string, ScheduledMeeting> = new Map();

/**
 * Record a scheduled meeting
 */
export function recordScheduledMeeting(data: {
  leadId: string;
  company: string;
  email: string;
  scheduledAt: Date;
  duration?: number;
  calendlyEventId?: string;
  calendlyEventUrl?: string;
}): ScheduledMeeting {
  const id = `meeting_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  const meeting: ScheduledMeeting = {
    id,
    leadId: data.leadId,
    company: data.company,
    email: data.email,
    scheduledAt: data.scheduledAt,
    duration: data.duration || 30,
    calendlyEventId: data.calendlyEventId || null,
    calendlyEventUrl: data.calendlyEventUrl || null,
    status: "scheduled",
    createdAt: new Date(),
  };
  
  scheduledMeetings.set(id, meeting);
  console.log(`[Calendly] ✅ Meeting scheduled: ${data.company} at ${data.scheduledAt.toLocaleString('de-DE')}`);
  
  return meeting;
}

/**
 * Update meeting status
 */
export function updateMeetingStatus(
  meetingId: string,
  status: "scheduled" | "completed" | "cancelled" | "no_show"
): boolean {
  const meeting = scheduledMeetings.get(meetingId);
  if (!meeting) return false;
  
  meeting.status = status;
  console.log(`[Calendly] 📊 Meeting ${meetingId} status: ${status}`);
  
  return true;
}

/**
 * Get all meetings for a lead
 */
export function getMeetingsForLead(leadId: string): ScheduledMeeting[] {
  return Array.from(scheduledMeetings.values()).filter(m => m.leadId === leadId);
}

/**
 * Get upcoming meetings
 */
export function getUpcomingMeetings(): ScheduledMeeting[] {
  const now = new Date();
  return Array.from(scheduledMeetings.values())
    .filter(m => m.status === "scheduled" && m.scheduledAt > now)
    .sort((a, b) => a.scheduledAt.getTime() - b.scheduledAt.getTime());
}

// ============================================
// WEBHOOK HANDLING
// ============================================

export interface CalendlyWebhookPayload {
  event: "invitee.created" | "invitee.canceled";
  payload: {
    event_type: {
      uuid: string;
      name: string;
    };
    event: {
      uuid: string;
      start_time: string;
      end_time: string;
      location?: {
        type: string;
        location?: string;
      };
    };
    invitee: {
      uuid: string;
      email: string;
      name: string;
      timezone: string;
      questions_and_answers?: Array<{
        question: string;
        answer: string;
      }>;
    };
    tracking?: {
      utm_source?: string;
      utm_medium?: string;
      utm_campaign?: string;
    };
  };
}

/**
 * Handle Calendly webhook event
 */
export async function handleCalendlyWebhook(payload: CalendlyWebhookPayload): Promise<void> {
  console.log(`[Calendly] 📥 Webhook received: ${payload.event}`);
  
  const { event, payload: data } = payload;
  
  if (event === "invitee.created") {
    // New meeting scheduled
    const meeting = recordScheduledMeeting({
      leadId: extractLeadIdFromPayload(data),
      company: extractCompanyFromPayload(data),
      email: data.invitee.email,
      scheduledAt: new Date(data.event.start_time),
      calendlyEventId: data.event.uuid,
      calendlyEventUrl: `https://calendly.com/events/${data.event.uuid}`,
    });
    
    // Update lead stage to "meeting"
    if (meeting.leadId) {
      updateLeadStage(meeting.leadId, "meeting", `Meeting scheduled: ${meeting.scheduledAt.toLocaleString('de-DE')}`);
    }
    
    // Notify owner
    await notifyOwner({
      title: `📅 Meeting gebucht: ${meeting.company}`,
      content: `
Neues Meeting wurde gebucht!

📧 Kontakt: ${data.invitee.name} (${data.invitee.email})
🏢 Unternehmen: ${meeting.company}
📅 Datum: ${meeting.scheduledAt.toLocaleDateString('de-DE')}
🕐 Uhrzeit: ${meeting.scheduledAt.toLocaleTimeString('de-DE')}
⏱️ Dauer: ${meeting.duration} Minuten

Calendly Event: ${meeting.calendlyEventUrl || "N/A"}
      `,
    });
    
    // Notify Slack
    await notifySlackMeetingBooked(
      { company: meeting.company, contactEmail: meeting.email } as CRMLead,
      meeting.scheduledAt,
      meeting.calendlyEventUrl || getCalendlyUrl()
    );
    
  } else if (event === "invitee.canceled") {
    // Meeting cancelled
    const meeting = Array.from(scheduledMeetings.values())
      .find(m => m.calendlyEventId === data.event.uuid);
    
    if (meeting) {
      updateMeetingStatus(meeting.id, "cancelled");
      
      await notifyOwner({
        title: `❌ Meeting abgesagt: ${meeting.company}`,
        content: `Das Meeting mit ${meeting.company} wurde abgesagt.`,
      });
    }
  }
}

/**
 * Extract lead ID from webhook payload
 */
function extractLeadIdFromPayload(data: CalendlyWebhookPayload["payload"]): string {
  // Try to get from custom questions
  const leadIdAnswer = data.invitee.questions_and_answers?.find(
    q => q.question.toLowerCase().includes("lead") || q.question.toLowerCase().includes("id")
  );
  
  if (leadIdAnswer) return leadIdAnswer.answer;
  
  // Try to get from UTM parameters (we pass it as a1)
  if (data.tracking?.utm_campaign) {
    return `lead_from_${data.tracking.utm_campaign}`;
  }
  
  return `unknown_${Date.now()}`;
}

/**
 * Extract company from webhook payload
 */
function extractCompanyFromPayload(data: CalendlyWebhookPayload["payload"]): string {
  // Try to get from custom questions
  const companyAnswer = data.invitee.questions_and_answers?.find(
    q => q.question.toLowerCase().includes("company") || q.question.toLowerCase().includes("unternehmen")
  );
  
  if (companyAnswer) return companyAnswer.answer;
  
  // Extract from email domain
  const domain = data.invitee.email.split("@")[1];
  return domain.split(".")[0].charAt(0).toUpperCase() + domain.split(".")[0].slice(1);
}

// ============================================
// EMAIL TEMPLATES WITH CALENDLY
// ============================================

/**
 * Generate email content with Calendly link for interested leads
 */
export function generateMeetingInviteEmail(lead: CRMLead): { subject: string; html: string } {
  const meetingLink = generateLeadMeetingLink(lead);
  
  return {
    subject: `Persönlicher Demo-Termin für ${lead.company} - EU AI Act Compliance`,
    html: `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: 'Segoe UI', Arial, sans-serif; line-height: 1.8; color: #1a1a1a; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .cta-button { 
      display: inline-block; 
      background: #2563eb; 
      color: white !important; 
      padding: 14px 28px; 
      border-radius: 8px; 
      text-decoration: none; 
      font-weight: 600;
      margin: 20px 0;
    }
    .cta-button:hover { background: #1d4ed8; }
  </style>
</head>
<body>
  <div class="container">
    <p>Guten Tag,</p>
    
    <p>vielen Dank für Ihr Interesse an LOGIK SYSTEMS!</p>
    
    <p>Ich würde Ihnen gerne in einem persönlichen Gespräch zeigen, wie ${lead.company} 
    mit unserer Plattform die EU AI Act Compliance für Ihre ${lead.aiSystems} KI-Systeme 
    effizient umsetzen kann.</p>
    
    <p><strong>Buchen Sie jetzt Ihren kostenlosen Demo-Termin:</strong></p>
    
    <p style="text-align: center;">
      <a href="${meetingLink}" class="cta-button">
        📅 Demo-Termin buchen
      </a>
    </p>
    
    <p>Im 30-minütigen Gespräch zeige ich Ihnen:</p>
    <ul>
      <li>Wie Sie Ihre KI-Systeme automatisch klassifizieren</li>
      <li>Welche Compliance-Anforderungen für ${lead.company} relevant sind</li>
      <li>Wie Sie bis zu 90% Zeit bei der Dokumentation sparen</li>
    </ul>
    
    <p>Ich freue mich auf unser Gespräch!</p>
    
    <p>Mit freundlichen Grüßen,<br>
    <strong>Ihr LOGIK SYSTEMS Team</strong></p>
  </div>
</body>
</html>
    `,
  };
}

// ============================================
// ANALYTICS
// ============================================

export interface CalendlyAnalytics {
  totalMeetings: number;
  scheduled: number;
  completed: number;
  cancelled: number;
  noShow: number;
  conversionRate: number;
  avgMeetingsPerWeek: number;
}

/**
 * Get Calendly analytics
 */
export function getCalendlyAnalytics(): CalendlyAnalytics {
  const meetings = Array.from(scheduledMeetings.values());
  
  const scheduled = meetings.filter(m => m.status === "scheduled").length;
  const completed = meetings.filter(m => m.status === "completed").length;
  const cancelled = meetings.filter(m => m.status === "cancelled").length;
  const noShow = meetings.filter(m => m.status === "no_show").length;
  
  // Calculate weeks since first meeting
  const firstMeeting = meetings.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())[0];
  const weeksSinceFirst = firstMeeting 
    ? Math.max(1, (Date.now() - firstMeeting.createdAt.getTime()) / (7 * 24 * 60 * 60 * 1000))
    : 1;
  
  return {
    totalMeetings: meetings.length,
    scheduled,
    completed,
    cancelled,
    noShow,
    conversionRate: meetings.length > 0 ? (completed / meetings.length) * 100 : 0,
    avgMeetingsPerWeek: meetings.length / weeksSinceFirst,
  };
}

/**
 * Check if Calendly is configured
 */
export function isCalendlyConfigured(): boolean {
  return !!getCalendlyUrl();
}
