/**
 * Email Digest Service
 * Automatic daily/weekly digest emails with compliance status and upcoming deadlines
 */

import { db } from './db';
import { users, aiSystems, alerts, complianceDeadlines } from '../drizzle/schema';
import { eq, and, gte, lte, count, desc } from 'drizzle-orm';
import { getDashboardSummary, getAllSystemScores, getScoreLevelName, getTrafficLightColor } from './complianceScore';
import { Resend } from 'resend';

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

export type DigestFrequency = 'daily' | 'weekly';

export interface DigestPreferences {
  userId: number;
  enabled: boolean;
  frequency: DigestFrequency;
  includeScoreSummary: boolean;
  includeUpcomingDeadlines: boolean;
  includeOpenAlerts: boolean;
  includeRecommendations: boolean;
  sendTime: string; // HH:MM format
}

export interface DigestContent {
  summary: {
    totalSystems: number;
    averageScore: number;
    scoreLevel: string;
    trafficLightColor: string;
    criticalIssues: number;
    pendingActions: number;
  };
  systemScores: Array<{
    name: string;
    score: number;
    level: string;
    color: string;
    issues: string[];
  }>;
  upcomingDeadlines: Array<{
    title: string;
    dueDate: string;
    daysRemaining: number;
    priority: string;
  }>;
  openAlerts: Array<{
    title: string;
    severity: string;
    createdAt: string;
  }>;
  recommendations: string[];
}

// Generate digest content for a user
export async function generateDigestContent(userId: number): Promise<DigestContent> {
  const summary = await getDashboardSummary(userId);
  const systemScores = await getAllSystemScores(userId);

  // Get upcoming deadlines (next 7 days)
  const now = new Date();
  const nextWeek = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  
  const deadlines = await db
    .select()
    .from(complianceDeadlines)
    .where(
      and(
        eq(complianceDeadlines.userId, userId),
        gte(complianceDeadlines.dueDate, now),
        lte(complianceDeadlines.dueDate, nextWeek),
        eq(complianceDeadlines.status, 'pending')
      )
    )
    .orderBy(complianceDeadlines.dueDate)
    .limit(10);

  // Get open alerts
  const openAlerts = await db
    .select()
    .from(alerts)
    .where(
      and(
        eq(alerts.userId, userId),
        eq(alerts.isDismissed, false)
      )
    )
    .orderBy(desc(alerts.createdAt))
    .limit(5);

  // Collect all recommendations
  const allRecommendations: string[] = [];
  for (const s of systemScores) {
    allRecommendations.push(...s.recommendations);
  }
  const uniqueRecommendations = Array.from(new Set(allRecommendations)).slice(0, 5);

  return {
    summary: {
      totalSystems: summary.totalSystems,
      averageScore: summary.averageScore,
      scoreLevel: getScoreLevelName(summary.overallLevel),
      trafficLightColor: getTrafficLightColor(summary.overallTrafficLight),
      criticalIssues: summary.criticalIssues,
      pendingActions: summary.pendingActions,
    },
    systemScores: systemScores.slice(0, 5).map(s => ({
      name: s.systemName,
      score: s.score.overall,
      level: getScoreLevelName(s.score.level),
      color: getTrafficLightColor(s.score.trafficLight),
      issues: s.issues.slice(0, 3),
    })),
    upcomingDeadlines: deadlines.map(d => ({
      title: d.title,
      dueDate: d.dueDate.toLocaleDateString('de-DE'),
      daysRemaining: Math.ceil((d.dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)),
      priority: d.priority,
    })),
    openAlerts: openAlerts.map(a => ({
      title: a.title,
      severity: a.severity,
      createdAt: a.createdAt.toLocaleDateString('de-DE'),
    })),
    recommendations: uniqueRecommendations,
  };
}

// Generate HTML email template
export function generateDigestHTML(content: DigestContent, frequency: DigestFrequency): string {
  const periodText = frequency === 'daily' ? 'Täglicher' : 'Wöchentlicher';
  
  return `
<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${periodText} Compliance-Digest</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', system-ui, sans-serif; background-color: #f5f5f5;">
  <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
    <!-- Header -->
    <div style="background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%); color: white; padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
      <h1 style="margin: 0; font-size: 24px;">${periodText} Compliance-Digest</h1>
      <p style="margin: 10px 0 0; opacity: 0.9;">LOGIK SYSTEMS - EU AI Act Compliance</p>
    </div>

    <!-- Score Summary -->
    <div style="background: white; padding: 30px; border-bottom: 1px solid #e5e7eb;">
      <h2 style="margin: 0 0 20px; font-size: 18px; color: #1f2937;">Gesamtstatus</h2>
      <div style="display: flex; align-items: center; gap: 20px;">
        <div style="width: 80px; height: 80px; border-radius: 50%; background: ${content.summary.trafficLightColor}; display: flex; align-items: center; justify-content: center;">
          <span style="color: white; font-size: 28px; font-weight: bold;">${content.summary.averageScore}</span>
        </div>
        <div>
          <p style="margin: 0; font-size: 20px; font-weight: 600; color: #1f2937;">${content.summary.scoreLevel}</p>
          <p style="margin: 5px 0 0; color: #6b7280;">${content.summary.totalSystems} KI-Systeme registriert</p>
        </div>
      </div>
      ${content.summary.criticalIssues > 0 ? `
      <div style="margin-top: 20px; padding: 15px; background: #fef2f2; border-radius: 8px; border-left: 4px solid #ef4444;">
        <p style="margin: 0; color: #991b1b; font-weight: 500;">${content.summary.criticalIssues} kritische Probleme erfordern Ihre Aufmerksamkeit</p>
      </div>
      ` : ''}
    </div>

    <!-- System Scores -->
    ${content.systemScores.length > 0 ? `
    <div style="background: white; padding: 30px; border-bottom: 1px solid #e5e7eb;">
      <h2 style="margin: 0 0 20px; font-size: 18px; color: #1f2937;">KI-Systeme</h2>
      ${content.systemScores.map(s => `
      <div style="display: flex; align-items: center; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #f3f4f6;">
        <div>
          <p style="margin: 0; font-weight: 500; color: #1f2937;">${s.name}</p>
          ${s.issues.length > 0 ? `<p style="margin: 5px 0 0; font-size: 13px; color: #6b7280;">${s.issues[0]}</p>` : ''}
        </div>
        <div style="display: flex; align-items: center; gap: 10px;">
          <span style="font-weight: 600; color: ${s.color};">${s.score}</span>
          <div style="width: 12px; height: 12px; border-radius: 50%; background: ${s.color};"></div>
        </div>
      </div>
      `).join('')}
    </div>
    ` : ''}

    <!-- Upcoming Deadlines -->
    ${content.upcomingDeadlines.length > 0 ? `
    <div style="background: white; padding: 30px; border-bottom: 1px solid #e5e7eb;">
      <h2 style="margin: 0 0 20px; font-size: 18px; color: #1f2937;">Anstehende Fristen</h2>
      ${content.upcomingDeadlines.map(d => `
      <div style="display: flex; align-items: center; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid #f3f4f6;">
        <div>
          <p style="margin: 0; font-weight: 500; color: #1f2937;">${d.title}</p>
          <p style="margin: 5px 0 0; font-size: 13px; color: #6b7280;">Fällig: ${d.dueDate}</p>
        </div>
        <span style="padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: 500; background: ${d.daysRemaining <= 3 ? '#fef2f2' : '#f0fdf4'}; color: ${d.daysRemaining <= 3 ? '#991b1b' : '#166534'};">
          ${d.daysRemaining} ${d.daysRemaining === 1 ? 'Tag' : 'Tage'}
        </span>
      </div>
      `).join('')}
    </div>
    ` : ''}

    <!-- Open Alerts -->
    ${content.openAlerts.length > 0 ? `
    <div style="background: white; padding: 30px; border-bottom: 1px solid #e5e7eb;">
      <h2 style="margin: 0 0 20px; font-size: 18px; color: #1f2937;">Offene Alerts</h2>
      ${content.openAlerts.map(a => `
      <div style="padding: 12px 0; border-bottom: 1px solid #f3f4f6;">
        <div style="display: flex; align-items: center; gap: 10px;">
          <span style="padding: 2px 8px; border-radius: 4px; font-size: 11px; font-weight: 600; text-transform: uppercase; background: ${a.severity === 'critical' ? '#fef2f2' : a.severity === 'high' ? '#fff7ed' : '#f0fdf4'}; color: ${a.severity === 'critical' ? '#991b1b' : a.severity === 'high' ? '#9a3412' : '#166534'};">
            ${a.severity}
          </span>
          <p style="margin: 0; font-weight: 500; color: #1f2937;">${a.title}</p>
        </div>
      </div>
      `).join('')}
    </div>
    ` : ''}

    <!-- Recommendations -->
    ${content.recommendations.length > 0 ? `
    <div style="background: white; padding: 30px; border-bottom: 1px solid #e5e7eb;">
      <h2 style="margin: 0 0 20px; font-size: 18px; color: #1f2937;">Empfehlungen</h2>
      <ul style="margin: 0; padding-left: 20px; color: #4b5563;">
        ${content.recommendations.map(r => `<li style="margin-bottom: 8px;">${r}</li>`).join('')}
      </ul>
    </div>
    ` : ''}

    <!-- CTA -->
    <div style="background: white; padding: 30px; text-align: center; border-radius: 0 0 12px 12px;">
      <a href="https://logikaiact-7dvrvsuw.manus.space/dashboard" style="display: inline-block; padding: 14px 28px; background: #3b82f6; color: white; text-decoration: none; border-radius: 8px; font-weight: 500;">
        Zum Dashboard
      </a>
    </div>

    <!-- Footer -->
    <div style="text-align: center; padding: 20px; color: #9ca3af; font-size: 12px;">
      <p style="margin: 0;">LOGIK SYSTEMS GmbH</p>
      <p style="margin: 5px 0 0;">
        <a href="https://logikaiact-7dvrvsuw.manus.space/dashboard/settings" style="color: #6b7280;">E-Mail-Einstellungen ändern</a>
      </p>
    </div>
  </div>
</body>
</html>`;
}

// Send digest email to a user
export async function sendDigestEmail(
  userId: number,
  email: string,
  frequency: DigestFrequency
): Promise<boolean> {
  try {
    if (!resend) {
      console.warn('Resend API key not configured - email digest disabled');
      return false;
    }
    
    const content = await generateDigestContent(userId);
    const html = generateDigestHTML(content, frequency);
    
    const periodText = frequency === 'daily' ? 'Täglicher' : 'Wöchentlicher';
    
    await resend.emails.send({
      from: process.env.FROM_EMAIL || 'noreply@logik-systems.eu',
      to: email,
      subject: `${periodText} Compliance-Digest - Score: ${content.summary.averageScore}`,
      html,
    });

    return true;
  } catch (error) {
    console.error('Failed to send digest email:', error);
    return false;
  }
}

// Process all pending digest emails (called by scheduler)
export async function processDigestEmails(frequency: DigestFrequency): Promise<{ sent: number; failed: number }> {
  // In a real implementation, this would query user preferences
  // For now, we'll just return a placeholder
  return { sent: 0, failed: 0 };
}
