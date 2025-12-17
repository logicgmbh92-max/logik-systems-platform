/**
 * Follow-up Reminder Scheduler
 * 
 * Automatically sends reminders for unanswered contact inquiries:
 * - 24h reminder: First gentle reminder
 * - 48h reminder: Urgent follow-up
 * - 72h reminder: Escalation to admin
 */

import { getDb } from "./db";
import { contactInquiries, users } from "../drizzle/schema";
import { eq, and, lt, isNull, or } from "drizzle-orm";
import { sendEmail } from "./email";

interface FollowUpReminder {
  inquiryId: number;
  firstName: string;
  lastName: string;
  email: string;
  company: string;
  reason: string;
  createdAt: Date;
  hoursOverdue: number;
  assignedToEmail?: string;
  assignedToName?: string;
}

// Get inquiries that need follow-up reminders
async function getOverdueInquiries(): Promise<{
  reminder24h: FollowUpReminder[];
  reminder48h: FollowUpReminder[];
  reminder72h: FollowUpReminder[];
}> {
  const db = await getDb();
  if (!db) return { reminder24h: [], reminder48h: [], reminder72h: [] };

  const now = new Date();
  const hours24Ago = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const hours48Ago = new Date(now.getTime() - 48 * 60 * 60 * 1000);
  const hours72Ago = new Date(now.getTime() - 72 * 60 * 60 * 1000);
  const hours96Ago = new Date(now.getTime() - 96 * 60 * 60 * 1000);

  // Get all new inquiries that haven't been contacted
  const overdueInquiries = await db
    .select({
      id: contactInquiries.id,
      firstName: contactInquiries.firstName,
      lastName: contactInquiries.lastName,
      email: contactInquiries.email,
      company: contactInquiries.company,
      reason: contactInquiries.reason,
      createdAt: contactInquiries.createdAt,
      assignedTo: contactInquiries.assignedTo,
    })
    .from(contactInquiries)
    .where(
      and(
        eq(contactInquiries.status, "new"),
        lt(contactInquiries.createdAt, hours24Ago)
      )
    );

  // Get assigned user emails
  const assignedUserIds = overdueInquiries
    .filter((i) => i.assignedTo)
    .map((i) => i.assignedTo!);
  
  const assignedUsers = assignedUserIds.length > 0
    ? await db
        .select({ id: users.id, email: users.email, name: users.name })
        .from(users)
    : [];
  
  const userMap = new Map(assignedUsers.map((u) => [u.id, u]));

  // Categorize by overdue time
  const reminder24h: FollowUpReminder[] = [];
  const reminder48h: FollowUpReminder[] = [];
  const reminder72h: FollowUpReminder[] = [];

  for (const inquiry of overdueInquiries) {
    const createdAt = new Date(inquiry.createdAt);
    const hoursOverdue = Math.floor((now.getTime() - createdAt.getTime()) / (60 * 60 * 1000));
    
    const assignedUser = inquiry.assignedTo ? userMap.get(inquiry.assignedTo) : undefined;
    
    const reminder: FollowUpReminder = {
      inquiryId: inquiry.id,
      firstName: inquiry.firstName,
      lastName: inquiry.lastName,
      email: inquiry.email,
      company: inquiry.company,
      reason: inquiry.reason,
      createdAt,
      hoursOverdue,
      assignedToEmail: assignedUser?.email || undefined,
      assignedToName: assignedUser?.name || undefined,
    };

    if (createdAt >= hours48Ago && createdAt < hours24Ago) {
      reminder24h.push(reminder);
    } else if (createdAt >= hours72Ago && createdAt < hours48Ago) {
      reminder48h.push(reminder);
    } else if (createdAt >= hours96Ago && createdAt < hours72Ago) {
      reminder72h.push(reminder);
    }
  }

  return { reminder24h, reminder48h, reminder72h };
}

// Send 24h follow-up reminder
async function send24hReminder(reminder: FollowUpReminder): Promise<boolean> {
  const recipientEmail = reminder.assignedToEmail || process.env.FROM_EMAIL;
  if (!recipientEmail) return false;

  const reasonLabels: Record<string, string> = {
    demo: "Demo-Anfrage",
    enterprise: "Enterprise-Anfrage",
    partnership: "Partnerschaftsanfrage",
    support: "Support-Anfrage",
    press: "Presseanfrage",
    other: "Allgemeine Anfrage",
  };

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #3b82f6 0%, #6366f1 100%); padding: 30px; border-radius: 12px 12px 0 0;">
        <h1 style="color: white; margin: 0; font-size: 24px;">⏰ Follow-up Erinnerung</h1>
        <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">24 Stunden überfällig</p>
      </div>
      
      <div style="background: #f8fafc; padding: 30px; border: 1px solid #e2e8f0; border-top: none;">
        <p style="color: #475569; font-size: 16px; line-height: 1.6;">
          Die folgende Anfrage wartet seit <strong>24 Stunden</strong> auf eine Antwort:
        </p>
        
        <div style="background: white; border-radius: 8px; padding: 20px; margin: 20px 0; border: 1px solid #e2e8f0;">
          <h3 style="margin: 0 0 15px 0; color: #1e293b;">${reminder.firstName} ${reminder.lastName}</h3>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; color: #64748b; width: 120px;">Unternehmen:</td>
              <td style="padding: 8px 0; color: #1e293b; font-weight: 500;">${reminder.company}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #64748b;">E-Mail:</td>
              <td style="padding: 8px 0;"><a href="mailto:${reminder.email}" style="color: #3b82f6;">${reminder.email}</a></td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #64748b;">Anliegen:</td>
              <td style="padding: 8px 0; color: #1e293b;">${reasonLabels[reminder.reason] || reminder.reason}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #64748b;">Eingegangen:</td>
              <td style="padding: 8px 0; color: #1e293b;">${reminder.createdAt.toLocaleString("de-DE")}</td>
            </tr>
          </table>
        </div>
        
        <div style="text-align: center; margin-top: 25px;">
          <a href="${process.env.VITE_OAUTH_PORTAL_URL?.replace('/oauth', '')}/admin/contact-inquiries" 
             style="display: inline-block; background: #3b82f6; color: white; padding: 12px 30px; border-radius: 8px; text-decoration: none; font-weight: 600;">
            Anfrage bearbeiten
          </a>
        </div>
      </div>
      
      <div style="background: #f1f5f9; padding: 20px; border-radius: 0 0 12px 12px; text-align: center;">
        <p style="color: #64748b; font-size: 12px; margin: 0;">
          LOGIK SYSTEMS - EU AI Act Compliance Platform
        </p>
      </div>
    </div>
  `;

  return sendEmail({
    to: recipientEmail,
    subject: `⏰ Follow-up: ${reminder.firstName} ${reminder.lastName} (${reminder.company}) - 24h überfällig`,
    html,
  });
}

// Send 48h urgent follow-up reminder
async function send48hReminder(reminder: FollowUpReminder): Promise<boolean> {
  const recipientEmail = reminder.assignedToEmail || process.env.FROM_EMAIL;
  if (!recipientEmail) return false;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #f59e0b 0%, #ef4444 100%); padding: 30px; border-radius: 12px 12px 0 0;">
        <h1 style="color: white; margin: 0; font-size: 24px;">🔥 Dringende Follow-up Erinnerung</h1>
        <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">48 Stunden überfällig - Sofortige Aktion erforderlich</p>
      </div>
      
      <div style="background: #fef3c7; padding: 30px; border: 1px solid #fcd34d; border-top: none;">
        <p style="color: #92400e; font-size: 16px; line-height: 1.6;">
          <strong>⚠️ Diese Anfrage ist seit 48 Stunden unbeantwortet!</strong><br>
          Bitte kontaktieren Sie den Interessenten umgehend.
        </p>
        
        <div style="background: white; border-radius: 8px; padding: 20px; margin: 20px 0; border: 2px solid #f59e0b;">
          <h3 style="margin: 0 0 15px 0; color: #1e293b;">${reminder.firstName} ${reminder.lastName}</h3>
          <p style="margin: 0; color: #64748b;">
            <strong>Unternehmen:</strong> ${reminder.company}<br>
            <strong>E-Mail:</strong> <a href="mailto:${reminder.email}" style="color: #3b82f6;">${reminder.email}</a><br>
            <strong>Überfällig seit:</strong> ${reminder.hoursOverdue} Stunden
          </p>
        </div>
        
        <div style="text-align: center; margin-top: 25px;">
          <a href="${process.env.VITE_OAUTH_PORTAL_URL?.replace('/oauth', '')}/admin/contact-inquiries" 
             style="display: inline-block; background: #ef4444; color: white; padding: 14px 35px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 16px;">
            Jetzt bearbeiten
          </a>
        </div>
      </div>
    </div>
  `;

  return sendEmail({
    to: recipientEmail,
    subject: `🔥 DRINGEND: ${reminder.firstName} ${reminder.lastName} (${reminder.company}) - 48h überfällig!`,
    html,
  });
}

// Send 72h escalation reminder to admin
async function send72hEscalation(reminder: FollowUpReminder): Promise<boolean> {
  const adminEmail = process.env.FROM_EMAIL;
  if (!adminEmail) return false;

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <div style="background: linear-gradient(135deg, #dc2626 0%, #7f1d1d 100%); padding: 30px; border-radius: 12px 12px 0 0;">
        <h1 style="color: white; margin: 0; font-size: 24px;">🚨 ESKALATION: Unbeantwortete Anfrage</h1>
        <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">72+ Stunden ohne Antwort - Management-Eingriff erforderlich</p>
      </div>
      
      <div style="background: #fef2f2; padding: 30px; border: 2px solid #dc2626; border-top: none;">
        <div style="background: #dc2626; color: white; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
          <p style="margin: 0; font-weight: bold;">
            ⚠️ Diese Anfrage wurde seit über 72 Stunden nicht bearbeitet!<br>
            Potentieller Umsatzverlust möglich.
          </p>
        </div>
        
        <div style="background: white; border-radius: 8px; padding: 20px; border: 1px solid #fecaca;">
          <h3 style="margin: 0 0 15px 0; color: #1e293b;">${reminder.firstName} ${reminder.lastName}</h3>
          <table style="width: 100%; border-collapse: collapse;">
            <tr>
              <td style="padding: 8px 0; color: #64748b; width: 140px;">Unternehmen:</td>
              <td style="padding: 8px 0; color: #1e293b; font-weight: 600;">${reminder.company}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #64748b;">E-Mail:</td>
              <td style="padding: 8px 0;"><a href="mailto:${reminder.email}" style="color: #3b82f6;">${reminder.email}</a></td>
            </tr>
            <tr>
              <td style="padding: 8px 0; color: #64748b;">Überfällig seit:</td>
              <td style="padding: 8px 0; color: #dc2626; font-weight: 600;">${reminder.hoursOverdue} Stunden</td>
            </tr>
            ${reminder.assignedToName ? `
            <tr>
              <td style="padding: 8px 0; color: #64748b;">Zugewiesen an:</td>
              <td style="padding: 8px 0; color: #1e293b;">${reminder.assignedToName}</td>
            </tr>
            ` : ''}
          </table>
        </div>
        
        <div style="text-align: center; margin-top: 25px;">
          <a href="${process.env.VITE_OAUTH_PORTAL_URL?.replace('/oauth', '')}/admin/contact-inquiries" 
             style="display: inline-block; background: #dc2626; color: white; padding: 14px 35px; border-radius: 8px; text-decoration: none; font-weight: 600; font-size: 16px;">
            Sofort bearbeiten
          </a>
        </div>
      </div>
    </div>
  `;

  return sendEmail({
    to: adminEmail,
    subject: `🚨 ESKALATION: ${reminder.company} - ${reminder.hoursOverdue}h ohne Antwort!`,
    html,
  });
}

// Main scheduler function - runs every hour
export async function runFollowUpScheduler(): Promise<void> {
  console.log("[FollowUpScheduler] Checking for overdue inquiries...");
  
  try {
    const { reminder24h, reminder48h, reminder72h } = await getOverdueInquiries();
    
    let sent24h = 0;
    let sent48h = 0;
    let sent72h = 0;
    
    // Send 24h reminders
    for (const reminder of reminder24h) {
      const success = await send24hReminder(reminder);
      if (success) sent24h++;
    }
    
    // Send 48h reminders
    for (const reminder of reminder48h) {
      const success = await send48hReminder(reminder);
      if (success) sent48h++;
    }
    
    // Send 72h escalations
    for (const reminder of reminder72h) {
      const success = await send72hEscalation(reminder);
      if (success) sent72h++;
    }
    
    console.log(`[FollowUpScheduler] Sent ${sent24h} 24h reminders, ${sent48h} 48h reminders, ${sent72h} 72h escalations`);
  } catch (error) {
    console.error("[FollowUpScheduler] Error:", error);
  }
}

// Start the scheduler (runs every hour)
let schedulerInterval: NodeJS.Timeout | null = null;

export function startFollowUpScheduler(): void {
  if (schedulerInterval) {
    console.log("[FollowUpScheduler] Already running");
    return;
  }
  
  console.log("[FollowUpScheduler] Starting scheduler (runs every hour)");
  
  // Run immediately on start
  runFollowUpScheduler();
  
  // Then run every hour
  schedulerInterval = setInterval(runFollowUpScheduler, 60 * 60 * 1000);
}

export function stopFollowUpScheduler(): void {
  if (schedulerInterval) {
    clearInterval(schedulerInterval);
    schedulerInterval = null;
    console.log("[FollowUpScheduler] Stopped");
  }
}
