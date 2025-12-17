/**
 * Autonomous Notification Hub
 * 
 * Centralized notification system that works WITHOUT external credentials.
 * Uses the built-in owner notification system for all alerts.
 * 
 * Features:
 * - Hot Lead Alerts
 * - Reply Notifications
 * - Meeting Bookings
 * - Daily Summaries
 * - Stage Changes
 */

import { notifyOwner } from "../_core/notification";
import { CRMLead, getAllLeads, getCRMAnalytics } from "../crm/outreachCRM";
import { LeadScore, scoreAllLeads, getTopPriorityLeads } from "../crm/leadScoring";
import { getCalendlyAnalytics, getUpcomingMeetings, generateLeadMeetingLink } from "./calendlyIntegration";

// ============================================
// NOTIFICATION QUEUE
// ============================================

interface QueuedNotification {
  id: string;
  type: "hot_lead" | "reply" | "meeting" | "stage_change" | "daily_summary";
  priority: "critical" | "high" | "medium" | "low";
  title: string;
  content: string;
  data?: Record<string, unknown>;
  createdAt: Date;
  sentAt: Date | null;
}

const notificationQueue: Map<string, QueuedNotification> = new Map();
const sentNotifications: Set<string> = new Set();

// ============================================
// HOT LEAD NOTIFICATIONS
// ============================================

/**
 * Send hot lead alert via built-in notification system
 */
export async function notifyHotLead(lead: CRMLead, score: LeadScore): Promise<boolean> {
  const notificationKey = `hot_lead_${lead.id}_${score.grade}`;
  
  // Prevent duplicate notifications
  if (sentNotifications.has(notificationKey)) {
    return false;
  }
  
  const meetingLink = generateLeadMeetingLink(lead);
  
  const title = `🔥 HOT LEAD: ${lead.company} (Score: ${score.totalScore})`;
  const content = `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎯 NEUER HOT LEAD IDENTIFIZIERT
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🏢 Unternehmen: ${lead.company}
📧 Kontakt: ${lead.contactEmail}
🏭 Branche: ${lead.industry}
🤖 KI-Systeme: ${lead.aiSystems}
💰 Geschätzter Wert: €${lead.estimatedValue.toLocaleString('de-DE')}

📊 LEAD SCORE
━━━━━━━━━━━━━━━━━━
• Gesamtscore: ${score.totalScore}/100
• Grade: ${score.grade}
• Priorität: ${score.priority.toUpperCase()}

📈 SCORE BREAKDOWN
━━━━━━━━━━━━━━━━━━
• Engagement: ${score.engagementScore}
• Company Fit: ${score.companyScore}
• Timing: ${score.timingScore}
• Behavior: ${score.behaviorScore}

✅ STÄRKEN
${score.strengths.map(s => `• ${s}`).join('\n')}

⚠️ SCHWÄCHEN
${score.weaknesses.map(w => `• ${w}`).join('\n')}

🎯 NÄCHSTE AKTION
${score.nextAction}

📅 MEETING BUCHEN
${meetingLink}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  `;
  
  const success = await notifyOwner({ title, content });
  
  if (success) {
    sentNotifications.add(notificationKey);
    console.log(`[AutoNotify] ✅ Hot lead notification sent: ${lead.company}`);
  }
  
  return success;
}

// ============================================
// REPLY NOTIFICATIONS
// ============================================

/**
 * Send reply notification
 */
export async function notifyReply(lead: CRMLead, replyPreview: string): Promise<boolean> {
  const title = `📧 ANTWORT: ${lead.company}`;
  const content = `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📧 NEUE ANTWORT ERHALTEN!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🏢 Unternehmen: ${lead.company}
📧 Von: ${lead.contactEmail}
📅 Zeitpunkt: ${new Date().toLocaleString('de-DE')}

💬 VORSCHAU
━━━━━━━━━━━━━━━━━━
${replyPreview.substring(0, 500)}${replyPreview.length > 500 ? '...' : ''}

🎯 EMPFOHLENE AKTION
━━━━━━━━━━━━━━━━━━
Bitte antworten Sie innerhalb von 2 Stunden für beste Conversion-Rate.

📅 Meeting-Link für schnelle Terminbuchung:
${generateLeadMeetingLink(lead)}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  `;
  
  return notifyOwner({ title, content });
}

// ============================================
// MEETING NOTIFICATIONS
// ============================================

/**
 * Send meeting booked notification
 */
export async function notifyMeetingBooked(
  lead: CRMLead,
  meetingTime: Date,
  duration: number = 30
): Promise<boolean> {
  const title = `📅 MEETING GEBUCHT: ${lead.company}`;
  const content = `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📅 NEUES MEETING GEBUCHT!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🏢 Unternehmen: ${lead.company}
📧 Kontakt: ${lead.contactEmail}
📅 Datum: ${meetingTime.toLocaleDateString('de-DE')}
🕐 Uhrzeit: ${meetingTime.toLocaleTimeString('de-DE')}
⏱️ Dauer: ${duration} Minuten

💰 DEAL POTENZIAL
━━━━━━━━━━━━━━━━━━
• Geschätzter Wert: €${lead.estimatedValue.toLocaleString('de-DE')}
• Wahrscheinlichkeit: ${lead.probability}%
• Gewichteter Wert: €${Math.round(lead.estimatedValue * lead.probability / 100).toLocaleString('de-DE')}

📋 VORBEREITUNG
━━━━━━━━━━━━━━━━━━
• Branche: ${lead.industry}
• KI-Systeme: ${lead.aiSystems}
• Bisherige Interaktionen: ${lead.emailsSent} E-Mails, ${lead.repliesReceived} Antworten

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  `;
  
  return notifyOwner({ title, content });
}

// ============================================
// STAGE CHANGE NOTIFICATIONS
// ============================================

/**
 * Send stage change notification for important transitions
 */
export async function notifyStageChange(
  lead: CRMLead,
  oldStage: string,
  newStage: string,
  note?: string
): Promise<boolean> {
  // Only notify on important stage changes
  const importantStages = ["replied", "interested", "meeting", "proposal", "negotiation", "closed_won", "closed_lost"];
  if (!importantStages.includes(newStage)) {
    return false;
  }
  
  const stageEmoji: Record<string, string> = {
    replied: "💬",
    interested: "👀",
    meeting: "📅",
    proposal: "📄",
    negotiation: "🤝",
    closed_won: "🎉",
    closed_lost: "❌",
  };
  
  const emoji = stageEmoji[newStage] || "📊";
  const title = `${emoji} ${lead.company}: ${oldStage} → ${newStage}`;
  const content = `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📊 LEAD STATUS UPDATE
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🏢 Unternehmen: ${lead.company}
📧 Kontakt: ${lead.contactEmail}

📈 STATUS ÄNDERUNG
━━━━━━━━━━━━━━━━━━
• Vorher: ${oldStage}
• Jetzt: ${newStage}
• Wahrscheinlichkeit: ${lead.probability}%

${note ? `📝 NOTIZ\n${note}` : ''}

💰 DEAL INFO
━━━━━━━━━━━━━━━━━━
• Wert: €${lead.estimatedValue.toLocaleString('de-DE')}
• Gewichtet: €${Math.round(lead.estimatedValue * lead.probability / 100).toLocaleString('de-DE')}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  `;
  
  return notifyOwner({ title, content });
}

// ============================================
// DAILY SUMMARY
// ============================================

/**
 * Send daily outreach summary
 */
export async function sendDailySummary(): Promise<boolean> {
  const analytics = getCRMAnalytics();
  const scores = scoreAllLeads();
  const topLeads = getTopPriorityLeads(5);
  const meetings = getUpcomingMeetings();
  const calendlyStats = getCalendlyAnalytics();
  
  const gradeCount = { A: 0, B: 0, C: 0, D: 0, F: 0 };
  scores.forEach(s => gradeCount[s.grade]++);
  
  const priorityCount = { critical: 0, high: 0, medium: 0, low: 0 };
  scores.forEach(s => priorityCount[s.priority]++);
  
  const title = `📊 TÄGLICHER OUTREACH REPORT - ${new Date().toLocaleDateString('de-DE')}`;
  const content = `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📊 TÄGLICHER OUTREACH REPORT
${new Date().toLocaleDateString('de-DE', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

💼 PIPELINE ÜBERSICHT
━━━━━━━━━━━━━━━━━━
• Gesamt Leads: ${analytics.totalLeads}
• Pipeline-Wert: €${analytics.totalPipelineValue.toLocaleString('de-DE')}
• Gewichteter Wert: €${analytics.weightedPipelineValue.toLocaleString('de-DE')}
• Conversion Rate: ${analytics.conversionRate.toFixed(1)}%

📧 OUTREACH PERFORMANCE
━━━━━━━━━━━━━━━━━━
• E-Mails gesendet: ${analytics.totalEmailsSent}
• Open Rate: ${analytics.overallOpenRate.toFixed(1)}%
• Click Rate: ${analytics.overallClickRate.toFixed(1)}%
• Reply Rate: ${analytics.overallReplyRate.toFixed(1)}%
• Antworten: ${analytics.totalReplies}

🎯 LEAD SCORING
━━━━━━━━━━━━━━━━━━
Grade Verteilung:
• A: ${gradeCount.A} | B: ${gradeCount.B} | C: ${gradeCount.C} | D: ${gradeCount.D} | F: ${gradeCount.F}

Priorität:
• Critical: ${priorityCount.critical}
• High: ${priorityCount.high}
• Medium: ${priorityCount.medium}
• Low: ${priorityCount.low}

📅 MEETINGS
━━━━━━━━━━━━━━━━━━
• Geplant: ${calendlyStats.scheduled}
• Abgeschlossen: ${calendlyStats.completed}
• Conversion: ${calendlyStats.conversionRate.toFixed(1)}%

🏆 TOP 5 LEADS
━━━━━━━━━━━━━━━━━━
${topLeads.map((lead, i) => `${i + 1}. ${lead.company}
   Score: ${lead.totalScore} (${lead.grade}) | ${lead.priority}
   Nächste Aktion: ${lead.nextAction}`).join('\n\n')}

🎯 A/B TESTING
━━━━━━━━━━━━━━━━━━
• Beste Variante: ${analytics.bestVariant}
• Varianten getestet: ${analytics.variantPerformance.length}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Automatisch generiert von LOGIK SYSTEMS AGI
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  `;
  
  return notifyOwner({ title, content });
}

// ============================================
// AUTONOMOUS SCHEDULER
// ============================================

let schedulerRunning = false;

/**
 * Start the autonomous notification scheduler
 */
export function startAutonomousNotificationScheduler(): void {
  if (schedulerRunning) {
    console.log("[AutoNotify] Scheduler already running");
    return;
  }
  
  schedulerRunning = true;
  console.log("[AutoNotify] 🚀 Starting autonomous notification scheduler...");
  
  // Check for hot leads every 30 minutes
  setInterval(async () => {
    try {
      const scores = scoreAllLeads();
      const hotLeads = scores.filter(s => s.priority === "critical" || s.grade === "A");
      
      for (const score of hotLeads.slice(0, 3)) {
        const leads = getAllLeads();
        const lead = leads.find(l => l.company === score.company);
        if (lead) {
          await notifyHotLead(lead, score);
        }
      }
      
      console.log(`[AutoNotify] ✅ Checked ${scores.length} leads, ${hotLeads.length} hot`);
    } catch (error) {
      console.error("[AutoNotify] Error checking hot leads:", error);
    }
  }, 30 * 60 * 1000); // Every 30 minutes
  
  // Daily summary at 9:00 AM
  setInterval(async () => {
    const now = new Date();
    if (now.getHours() === 9 && now.getMinutes() === 0) {
      await sendDailySummary();
      console.log("[AutoNotify] ✅ Daily summary sent");
    }
  }, 60 * 1000); // Check every minute
  
  // Weekly summary on Monday at 9:00 AM
  setInterval(async () => {
    const now = new Date();
    if (now.getDay() === 1 && now.getHours() === 9 && now.getMinutes() === 0) {
      const title = "📊 WÖCHENTLICHER OUTREACH REPORT";
      const analytics = getCRMAnalytics();
      await notifyOwner({
        title,
        content: `Wöchentliche Zusammenfassung:\n\n• Pipeline: €${analytics.totalPipelineValue.toLocaleString('de-DE')}\n• Leads: ${analytics.totalLeads}\n• E-Mails: ${analytics.totalEmailsSent}\n• Antworten: ${analytics.totalReplies}`,
      });
    }
  }, 60 * 1000);
  
  console.log("[AutoNotify] ✅ Autonomous notification scheduler started");
  console.log("[AutoNotify] 📊 Hot lead checks: every 30 min");
  console.log("[AutoNotify] 📧 Daily summary: 9:00 AM");
  console.log("[AutoNotify] 📅 Weekly summary: Monday 9:00 AM");
}

/**
 * Check if scheduler is running
 */
export function isSchedulerRunning(): boolean {
  return schedulerRunning;
}
