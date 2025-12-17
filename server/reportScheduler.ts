import { db } from "./db";
import { complianceReportSchedules, users, aiSystems, complianceChecks } from "../drizzle/schema";
import { eq, and, lte, isNotNull } from "drizzle-orm";
import { generateReportEmailHTML, calculateNextSendTime } from "./complianceReportEmail";
import { sendEmail } from "./email";

interface ScheduledReport {
  id: number;
  userId: number;
  name: string;
  frequency: "daily" | "weekly" | "monthly";
  dayOfWeek: number | null;
  dayOfMonth: number | null;
  time: string;
  timezone: string;
  reportType: "summary" | "detailed" | "executive";
  includeCharts: boolean;
  includeTrends: boolean;
  includeRecommendations: boolean;
  recipients: string;
  isActive: boolean;
  nextSendAt: Date | null;
}

// Check if a schedule should run now
function shouldRunNow(schedule: ScheduledReport): boolean {
  if (!schedule.nextSendAt) return false;
  const now = new Date();
  return schedule.nextSendAt <= now;
}

// Get compliance data for report
async function getComplianceData(userId: number) {
  // Get user info
  const userResult = await db
    .select()
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  
  const user = userResult[0];
  if (!user) return null;

  // Get AI systems
  const systems = await db
    .select()
    .from(aiSystems)
    .where(eq(aiSystems.userId, userId));

  // Get recent compliance checks
  const checks = await db
    .select()
    .from(complianceChecks)
    .where(eq(complianceChecks.userId, userId))
    .limit(10);

  // Calculate statistics
  const totalSystems = systems.length;
  const compliantSystems = systems.filter(s => s.complianceStatus === "compliant").length;
  const nonCompliantSystems = systems.filter(s => s.complianceStatus === "non-compliant").length;
  const pendingSystems = systems.filter(s => s.complianceStatus === "pending" || s.complianceStatus === "review-needed").length;

  const riskDistribution = {
    unacceptable: systems.filter(s => s.riskLevel === "unacceptable").length,
    high: systems.filter(s => s.riskLevel === "high").length,
    limited: systems.filter(s => s.riskLevel === "limited").length,
    minimal: systems.filter(s => s.riskLevel === "minimal").length,
  };

  const overallScore = totalSystems > 0 
    ? Math.round((compliantSystems / totalSystems) * 100) 
    : 0;

  return {
    userId,
    userName: user.name || user.email || "Benutzer",
    companyName: user.name || "Ihr Unternehmen",
    reportDate: new Date(),
    period: "Letzte 30 Tage",
    totalAISystems: totalSystems,
    compliantSystems,
    nonCompliantSystems,
    pendingSystems,
    overallComplianceScore: overallScore,
    riskDistribution,
    recentChecks: checks.map(c => ({
      systemName: c.aiSystemId?.toString() || "System",
      checkDate: c.createdAt || new Date(),
      status: c.status || "pending",
      score: 80,
    })),
    activeAlerts: [],
    complianceTrend: "stable" as const,
    trendPercentage: 0,
    recommendations: [
      "Regelmäßige Compliance-Überprüfungen durchführen",
      "Dokumentation aktuell halten",
      "Risikobewertungen für neue AI-Systeme erstellen",
    ],
  };
}

// Process a single scheduled report
async function processScheduledReport(schedule: ScheduledReport): Promise<boolean> {
  try {
    console.log(`[ReportScheduler] Processing report: ${schedule.name} (ID: ${schedule.id})`);

    // Get compliance data
    const reportData = await getComplianceData(schedule.userId);
    if (!reportData) {
      console.error(`[ReportScheduler] No data found for user ${schedule.userId}`);
      return false;
    }

    // Generate email HTML
    const emailHtml = generateReportEmailHTML(reportData, schedule.reportType);

    // Parse recipients
    let recipients: string[];
    try {
      recipients = JSON.parse(schedule.recipients);
    } catch {
      recipients = [schedule.recipients];
    }

    // Send emails to all recipients
    for (const recipient of recipients) {
      await sendEmail({
        to: recipient,
        subject: `${schedule.name} - Compliance Report ${new Date().toLocaleDateString("de-DE")}`,
        html: emailHtml,
      });
      console.log(`[ReportScheduler] Email sent to ${recipient}`);
    }

    // Update schedule with next send time
    const nextSendAt = calculateNextSendTime(schedule as any);

    await db
      .update(complianceReportSchedules)
      .set({
        lastSentAt: new Date(),
        nextSendAt,
        updatedAt: new Date(),
      })
      .where(eq(complianceReportSchedules.id, schedule.id));

    console.log(`[ReportScheduler] Report sent successfully. Next: ${nextSendAt.toISOString()}`);
    return true;
  } catch (error) {
    console.error(`[ReportScheduler] Error processing report ${schedule.id}:`, error);
    return false;
  }
}

// Main scheduler function - runs every minute
export async function runReportScheduler(): Promise<void> {
  console.log("[ReportScheduler] Checking for scheduled reports...");

  try {
    // Get all active schedules that are due
    const now = new Date();
    const dueSchedules = await db
      .select()
      .from(complianceReportSchedules)
      .where(
        and(
          eq(complianceReportSchedules.isActive, true),
          lte(complianceReportSchedules.nextSendAt, now)
        )
      );

    if (dueSchedules.length === 0) {
      console.log("[ReportScheduler] No reports due at this time.");
      return;
    }

    console.log(`[ReportScheduler] Found ${dueSchedules.length} reports to process.`);

    for (const schedule of dueSchedules) {
      await processScheduledReport(schedule as ScheduledReport);
    }
  } catch (error) {
    console.error("[ReportScheduler] Error in scheduler:", error);
  }
}

// Initialize scheduler - call this on server startup
let schedulerInterval: NodeJS.Timeout | null = null;

export function startReportScheduler(): void {
  if (schedulerInterval) {
    console.log("[ReportScheduler] Scheduler already running.");
    return;
  }

  console.log("[ReportScheduler] Starting report scheduler...");
  
  // Run immediately on startup
  runReportScheduler();

  // Then run every minute
  schedulerInterval = setInterval(() => {
    runReportScheduler();
  }, 60 * 1000); // Every minute

  console.log("[ReportScheduler] Scheduler started. Checking every minute.");
}

export function stopReportScheduler(): void {
  if (schedulerInterval) {
    clearInterval(schedulerInterval);
    schedulerInterval = null;
    console.log("[ReportScheduler] Scheduler stopped.");
  }
}

// Get scheduler status
export function getSchedulerStatus(): { running: boolean; lastCheck?: Date } {
  return {
    running: schedulerInterval !== null,
  };
}

// Initialize next send times for schedules that don't have one
export async function initializeScheduleTimes(): Promise<void> {
  const schedulesWithoutNextTime = await db
    .select()
    .from(complianceReportSchedules)
    .where(
      and(
        eq(complianceReportSchedules.isActive, true),
        eq(complianceReportSchedules.nextSendAt, null as any)
      )
    );

  for (const schedule of schedulesWithoutNextTime) {
    const nextSendAt = calculateNextSendTime(schedule as any);

    await db
      .update(complianceReportSchedules)
      .set({ nextSendAt })
      .where(eq(complianceReportSchedules.id, schedule.id));

    console.log(`[ReportScheduler] Initialized next send time for schedule ${schedule.id}: ${nextSendAt.toISOString()}`);
  }
}
