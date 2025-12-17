// Compliance Report Email Service
// Generates and sends automated compliance reports

import { db } from "./db";
import { eq, and, gte, desc } from "drizzle-orm";
import { complianceReportSchedules, users, aiSystems, complianceChecks, alerts } from "../drizzle/schema";
import { sendEmail } from "./email";

export interface ComplianceReportData {
  userId: number;
  userName: string;
  companyName: string;
  reportDate: Date;
  period: string;
  
  // Summary metrics
  totalAISystems: number;
  compliantSystems: number;
  nonCompliantSystems: number;
  pendingSystems: number;
  overallComplianceScore: number;
  
  // Risk distribution
  riskDistribution: {
    unacceptable: number;
    high: number;
    limited: number;
    minimal: number;
  };
  
  // Recent activity
  recentChecks: Array<{
    systemName: string;
    checkDate: Date;
    status: string;
    score: number;
  }>;
  
  // Alerts
  activeAlerts: Array<{
    message: string;
    severity: string;
    createdAt: Date;
  }>;
  
  // Trends
  complianceTrend: "improving" | "stable" | "declining";
  trendPercentage: number;
  
  // Recommendations
  recommendations: string[];
}

// Generate compliance report data for a user
export async function generateComplianceReportData(userId: number): Promise<ComplianceReportData> {
  // Get user info
  const userResults = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  const user = userResults[0];
  
  if (!user) {
    throw new Error("User not found");
  }
  
  // Get AI systems
  const systems = await db.select().from(aiSystems).where(eq(aiSystems.userId, userId));
  
  // Get recent compliance checks
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  
  const recentChecks = systems.length > 0 
    ? await db.select().from(complianceChecks)
        .where(and(
          eq(complianceChecks.aiSystemId, systems[0].id),
          gte(complianceChecks.createdAt, thirtyDaysAgo)
        ))
        .orderBy(desc(complianceChecks.createdAt))
        .limit(10)
    : [];
  
  // Get active alerts
  const activeAlerts = await db.select().from(alerts)
    .where(and(
      eq(alerts.userId, userId),
      eq(alerts.isRead, false)
    ))
    .orderBy(desc(alerts.createdAt))
    .limit(5);
  
  // Calculate metrics
  const compliantSystems = systems.filter((s: any) => s.complianceStatus === "compliant").length;
  const nonCompliantSystems = systems.filter((s: any) => s.complianceStatus === "non-compliant").length;
  const pendingSystems = systems.filter((s: any) => s.complianceStatus === "pending" || s.complianceStatus === "review-needed").length;
  
  const riskDistribution = {
    unacceptable: systems.filter((s: any) => s.riskLevel === "unacceptable").length,
    high: systems.filter((s: any) => s.riskLevel === "high").length,
    limited: systems.filter((s: any) => s.riskLevel === "limited").length,
    minimal: systems.filter((s: any) => s.riskLevel === "minimal").length,
  };
  
  // Calculate compliance score
  const overallComplianceScore = systems.length > 0
    ? Math.round((compliantSystems / systems.length) * 100)
    : 0;
  
  // Generate recommendations
  const recommendations: string[] = [];
  if (nonCompliantSystems > 0) {
    recommendations.push(`${nonCompliantSystems} KI-System(e) erfordern sofortige Aufmerksamkeit zur Compliance-Herstellung.`);
  }
  if (riskDistribution.high > 0) {
    recommendations.push(`${riskDistribution.high} Hochrisiko-System(e) benötigen erweiterte Dokumentation gemäß EU AI Act.`);
  }
  if (pendingSystems > 0) {
    recommendations.push(`${pendingSystems} System(e) warten auf Compliance-Überprüfung.`);
  }
  if (activeAlerts.length > 0) {
    recommendations.push(`${activeAlerts.length} aktive Warnung(en) sollten überprüft werden.`);
  }
  if (recommendations.length === 0) {
    recommendations.push("Alle Systeme sind compliant. Weiter so!");
  }
  
  return {
    userId,
    userName: user.name || "Unbekannt",
    companyName: user.companyName || "Unbekannt",
    reportDate: new Date(),
    period: "Letzte 30 Tage",
    totalAISystems: systems.length,
    compliantSystems,
    nonCompliantSystems,
    pendingSystems,
    overallComplianceScore,
    riskDistribution,
    recentChecks: recentChecks.map((c: any) => ({
      systemName: systems.find((s: any) => s.id === c.aiSystemId)?.name || "Unbekannt",
      checkDate: c.createdAt,
      status: c.status,
      score: c.score || 0,
    })),
    activeAlerts: activeAlerts.map((a: any) => ({
      message: a.message,
      severity: a.severity,
      createdAt: a.createdAt,
    })),
    complianceTrend: overallComplianceScore >= 80 ? "improving" : overallComplianceScore >= 50 ? "stable" : "declining",
    trendPercentage: 5, // Placeholder - would calculate from historical data
    recommendations,
  };
}

// Generate HTML email content
export function generateReportEmailHTML(data: ComplianceReportData, reportType: "summary" | "detailed" | "executive"): string {
  const trendIcon = data.complianceTrend === "improving" ? "📈" : data.complianceTrend === "stable" ? "➡️" : "📉";
  const trendColor = data.complianceTrend === "improving" ? "#22c55e" : data.complianceTrend === "stable" ? "#f59e0b" : "#ef4444";
  
  let html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: 'Segoe UI', Arial, sans-serif; line-height: 1.6; color: #333; max-width: 800px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #3b82f6, #1d4ed8); color: white; padding: 30px; border-radius: 10px; margin-bottom: 30px; }
    .header h1 { margin: 0 0 10px 0; font-size: 24px; }
    .header p { margin: 0; opacity: 0.9; }
    .metric-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 15px; margin-bottom: 30px; }
    .metric-card { background: #f8fafc; border-radius: 8px; padding: 20px; text-align: center; }
    .metric-value { font-size: 32px; font-weight: bold; color: #1e40af; }
    .metric-label { font-size: 12px; color: #64748b; text-transform: uppercase; }
    .section { background: white; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px; margin-bottom: 20px; }
    .section-title { font-size: 18px; font-weight: 600; margin-bottom: 15px; color: #1e293b; }
    .risk-bar { display: flex; height: 20px; border-radius: 10px; overflow: hidden; margin: 10px 0; }
    .risk-segment { display: flex; align-items: center; justify-content: center; color: white; font-size: 11px; }
    .alert-item { padding: 10px; border-left: 3px solid; margin-bottom: 10px; background: #f8fafc; }
    .alert-critical { border-color: #ef4444; }
    .alert-high { border-color: #f59e0b; }
    .alert-medium { border-color: #3b82f6; }
    .alert-low { border-color: #22c55e; }
    .recommendation { padding: 10px 15px; background: #eff6ff; border-radius: 6px; margin-bottom: 10px; }
    .footer { text-align: center; padding: 20px; color: #64748b; font-size: 12px; }
    table { width: 100%; border-collapse: collapse; }
    th, td { padding: 10px; text-align: left; border-bottom: 1px solid #e2e8f0; }
    th { background: #f8fafc; font-weight: 600; }
  </style>
</head>
<body>
  <div class="header">
    <h1>🛡️ LOGIK SYSTEMS Compliance Report</h1>
    <p>${data.companyName} • ${data.reportDate.toLocaleDateString("de-DE", { year: "numeric", month: "long", day: "numeric" })}</p>
  </div>

  <div class="metric-grid">
    <div class="metric-card">
      <div class="metric-value">${data.overallComplianceScore}%</div>
      <div class="metric-label">Compliance Score</div>
    </div>
    <div class="metric-card">
      <div class="metric-value">${data.totalAISystems}</div>
      <div class="metric-label">KI-Systeme</div>
    </div>
    <div class="metric-card">
      <div class="metric-value" style="color: #22c55e;">${data.compliantSystems}</div>
      <div class="metric-label">Compliant</div>
    </div>
    <div class="metric-card">
      <div class="metric-value" style="color: #ef4444;">${data.nonCompliantSystems}</div>
      <div class="metric-label">Non-Compliant</div>
    </div>
  </div>

  <div class="section">
    <div class="section-title">📊 Risiko-Verteilung</div>
    <div class="risk-bar">
      ${data.riskDistribution.minimal > 0 ? `<div class="risk-segment" style="background: #22c55e; flex: ${data.riskDistribution.minimal};">Minimal (${data.riskDistribution.minimal})</div>` : ""}
      ${data.riskDistribution.limited > 0 ? `<div class="risk-segment" style="background: #3b82f6; flex: ${data.riskDistribution.limited};">Limited (${data.riskDistribution.limited})</div>` : ""}
      ${data.riskDistribution.high > 0 ? `<div class="risk-segment" style="background: #f59e0b; flex: ${data.riskDistribution.high};">High (${data.riskDistribution.high})</div>` : ""}
      ${data.riskDistribution.unacceptable > 0 ? `<div class="risk-segment" style="background: #ef4444; flex: ${data.riskDistribution.unacceptable};">Unacceptable (${data.riskDistribution.unacceptable})</div>` : ""}
    </div>
    <p style="color: ${trendColor};">${trendIcon} Trend: ${data.complianceTrend === "improving" ? "Verbessernd" : data.complianceTrend === "stable" ? "Stabil" : "Rückläufig"} (${data.trendPercentage > 0 ? "+" : ""}${data.trendPercentage}%)</p>
  </div>
`;

  if (reportType !== "executive") {
    html += `
  <div class="section">
    <div class="section-title">⚠️ Aktive Warnungen</div>
    ${data.activeAlerts.length > 0 ? data.activeAlerts.map(a => `
      <div class="alert-item alert-${a.severity}">
        <strong>${a.severity.toUpperCase()}</strong>: ${a.message}
        <div style="font-size: 11px; color: #64748b;">${new Date(a.createdAt).toLocaleDateString("de-DE")}</div>
      </div>
    `).join("") : "<p style='color: #64748b;'>Keine aktiven Warnungen</p>"}
  </div>
`;
  }

  if (reportType === "detailed") {
    html += `
  <div class="section">
    <div class="section-title">📋 Letzte Compliance-Checks</div>
    <table>
      <thead>
        <tr>
          <th>System</th>
          <th>Datum</th>
          <th>Status</th>
          <th>Score</th>
        </tr>
      </thead>
      <tbody>
        ${data.recentChecks.map(c => `
          <tr>
            <td>${c.systemName}</td>
            <td>${new Date(c.checkDate).toLocaleDateString("de-DE")}</td>
            <td>${c.status}</td>
            <td>${c.score}%</td>
          </tr>
        `).join("")}
      </tbody>
    </table>
  </div>
`;
  }

  html += `
  <div class="section">
    <div class="section-title">💡 Empfehlungen</div>
    ${data.recommendations.map(r => `<div class="recommendation">• ${r}</div>`).join("")}
  </div>

  <div class="footer">
    <p>Dieser Report wurde automatisch von LOGIK SYSTEMS generiert.</p>
    <p>Bei Fragen kontaktieren Sie uns unter support@logik-systems.com</p>
    <p><a href="https://www.logik-systems.com/dashboard">Dashboard öffnen</a></p>
  </div>
</body>
</html>
`;

  return html;
}

// Send compliance report email
export async function sendComplianceReportEmail(
  schedule: typeof complianceReportSchedules.$inferSelect
): Promise<boolean> {
  try {
    const reportData = await generateComplianceReportData(schedule.userId);
    const htmlContent = generateReportEmailHTML(reportData, schedule.reportType);
    
    const recipients = JSON.parse(schedule.recipients) as string[];
    
    for (const recipient of recipients) {
      await sendEmail({
        to: recipient,
        subject: `LOGIK SYSTEMS Compliance Report - ${reportData.companyName} - ${new Date().toLocaleDateString("de-DE")}`,
        html: htmlContent,
      });
    }
    
    // Update last sent timestamp
    await db.update(complianceReportSchedules)
      .set({ lastSentAt: new Date() })
      .where(eq(complianceReportSchedules.id, schedule.id));
    
    return true;
  } catch (error) {
    console.error("Failed to send compliance report:", error);
    return false;
  }
}

// Calculate next send time based on schedule
export function calculateNextSendTime(schedule: typeof complianceReportSchedules.$inferSelect): Date {
  const now = new Date();
  const [hours, minutes] = schedule.time.split(":").map(Number);
  
  let nextSend = new Date(now);
  nextSend.setHours(hours, minutes, 0, 0);
  
  switch (schedule.frequency) {
    case "daily":
      if (nextSend <= now) {
        nextSend.setDate(nextSend.getDate() + 1);
      }
      break;
    case "weekly":
      const targetDay = schedule.dayOfWeek || 1; // Default Monday
      const currentDay = nextSend.getDay();
      let daysUntilTarget = targetDay - currentDay;
      if (daysUntilTarget < 0 || (daysUntilTarget === 0 && nextSend <= now)) {
        daysUntilTarget += 7;
      }
      nextSend.setDate(nextSend.getDate() + daysUntilTarget);
      break;
    case "monthly":
      const targetDate = schedule.dayOfMonth || 1;
      nextSend.setDate(targetDate);
      if (nextSend <= now) {
        nextSend.setMonth(nextSend.getMonth() + 1);
      }
      break;
  }
  
  return nextSend;
}

// Get frequency display name
export function getFrequencyName(frequency: string): string {
  const names: Record<string, string> = {
    daily: "Täglich",
    weekly: "Wöchentlich",
    monthly: "Monatlich",
  };
  return names[frequency] || frequency;
}

// Get report type display name
export function getReportTypeName(type: string): string {
  const names: Record<string, string> = {
    summary: "Zusammenfassung",
    detailed: "Detailliert",
    executive: "Executive Summary",
  };
  return names[type] || type;
}

export const complianceReportService = {
  generateComplianceReportData,
  generateReportEmailHTML,
  sendComplianceReportEmail,
  calculateNextSendTime,
  getFrequencyName,
  getReportTypeName,
};
