/**
 * Automatische Compliance-Überwachung
 * Scheduled Jobs die regelmäßig alle KI-Systeme auf neue Anforderungen prüfen
 */

import { db } from './db';
import { aiSystems, complianceChecks, alerts, users, regulatoryUpdates } from '../drizzle/schema';
import { eq, and, desc, lt, gte, sql } from 'drizzle-orm';
import { invokeLLM } from './_core/llm';
import { sendToUser } from './pushNotifications';

export interface MonitoringResult {
  systemId: number;
  systemName: string;
  checksPerformed: number;
  issuesFound: number;
  newAlerts: number;
  complianceScore: number;
}

export interface ComplianceIssue {
  category: string;
  severity: 'info' | 'warning' | 'error' | 'critical';
  title: string;
  description: string;
  recommendation: string;
  articleReference?: string;
}

// Get all AI systems that need monitoring
async function getSystemsForMonitoring() {
  return db
    .select()
    .from(aiSystems);
}

// Get recent regulatory updates
async function getRecentRegulatoryUpdates(days: number = 30) {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);

  const updates = await db
    .select({
      title: regulatoryUpdates.title,
      summary: regulatoryUpdates.description,
      impactLevel: regulatoryUpdates.impactSeverity,
    })
    .from(regulatoryUpdates)
    .where(gte(regulatoryUpdates.createdAt, cutoffDate))
    .orderBy(desc(regulatoryUpdates.createdAt));
  
  return updates;
}

// Analyze system compliance with AI
async function analyzeSystemCompliance(
  system: { id: number; name: string; description: string | null; riskLevel: string | null; purpose: string | null },
  recentUpdates: { title: string; summary: string | null; impactLevel: string | null }[]
): Promise<ComplianceIssue[]> {
  const systemContext = `
KI-System: ${system.name}
Beschreibung: ${system.description || 'Keine Beschreibung'}
Risikoklasse: ${system.riskLevel || 'Nicht klassifiziert'}
Zweck: ${system.purpose || 'Nicht angegeben'}
`;

  const updatesContext = recentUpdates.length > 0
    ? `\nAktuelle regulatorische Updates:\n${recentUpdates.map(u => `- ${u.title}: ${u.summary || ''}`).join('\n')}`
    : '';

  try {
    const response = await invokeLLM({
      messages: [
        {
          role: 'system',
          content: `Du bist ein EU AI Act Compliance-Experte. Analysiere das folgende KI-System auf potenzielle Compliance-Probleme und gib eine strukturierte Bewertung ab.

Antworte im folgenden JSON-Format:
{
  "issues": [
    {
      "category": "<kategorie>",
      "severity": "<info|warning|error|critical>",
      "title": "<kurzer titel>",
      "description": "<beschreibung>",
      "recommendation": "<empfehlung>",
      "articleReference": "<EU AI Act Artikel>"
    }
  ]
}

Wenn keine Probleme gefunden werden, gib ein leeres Array zurück: {"issues": []}`,
        },
        {
          role: 'user',
          content: `Analysiere dieses KI-System auf EU AI Act Compliance:\n${systemContext}${updatesContext}`,
        },
      ],
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: 'compliance_analysis',
          strict: true,
          schema: {
            type: 'object',
            properties: {
              issues: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    category: { type: 'string' },
                    severity: { type: 'string', enum: ['info', 'warning', 'error', 'critical'] },
                    title: { type: 'string' },
                    description: { type: 'string' },
                    recommendation: { type: 'string' },
                    articleReference: { type: 'string' },
                  },
                  required: ['category', 'severity', 'title', 'description', 'recommendation'],
                  additionalProperties: false,
                },
              },
            },
            required: ['issues'],
            additionalProperties: false,
          },
        },
      },
    });

    const content = response.choices[0].message.content;
    const result = JSON.parse(typeof content === 'string' ? content : '{"issues": []}');
    return result.issues || [];
  } catch (error) {
    console.error('Error analyzing system compliance:', error);
    return [];
  }
}

// Create compliance check record
async function createComplianceCheck(
  systemId: number,
  userId: number,
  status: 'passed' | 'failed' | 'warning',
  findings: string,
  recommendations: string,
  severity: 'low' | 'medium' | 'high' | 'critical'
) {
  await db.insert(complianceChecks).values({
    aiSystemId: systemId,
    userId,
    checkType: 'scheduled',
    status,
    checkDate: new Date(),
    findings,
    recommendations,
    severity,
  });
}

// Create alert for user
async function createAlert(
  userId: number,
  systemId: number,
  title: string,
  message: string,
  severity: 'info' | 'warning' | 'error' | 'critical'
) {
  // Map severity to schema-compatible values
  const severityMap: Record<string, 'critical' | 'high' | 'medium' | 'low'> = {
    'critical': 'critical',
    'error': 'high',
    'warning': 'medium',
    'info': 'low',
  };
  
  await db.insert(alerts).values({
    userId,
    aiSystemId: systemId,
    type: 'non-compliance',
    title,
    message,
    severity: severityMap[severity] || 'medium',
    isRead: false,
    actionRequired: severity === 'error' || severity === 'critical',
  });
}

// Run compliance monitoring for a single system
export async function monitorSystem(systemId: number): Promise<MonitoringResult> {
  const [system] = await db
    .select()
    .from(aiSystems)
    .where(eq(aiSystems.id, systemId))
    .limit(1);

  if (!system) {
    throw new Error(`System ${systemId} not found`);
  }

  const recentUpdates = await getRecentRegulatoryUpdates(30);
  const issues = await analyzeSystemCompliance(system, recentUpdates);

  let checksPerformed = 1;
  let issuesFound = issues.length;
  let newAlerts = 0;

  // Process issues
  for (const issue of issues) {
    // Create compliance check
    await createComplianceCheck(
      system.id,
      system.userId,
      issue.severity === 'critical' || issue.severity === 'error' ? 'failed' : 
      issue.severity === 'warning' ? 'warning' : 'passed',
      issue.description,
      issue.recommendation,
      issue.severity === 'critical' ? 'critical' : 
      issue.severity === 'error' ? 'high' : 
      issue.severity === 'warning' ? 'medium' : 'low'
    );

    // Create alert for significant issues
    if (issue.severity === 'error' || issue.severity === 'critical') {
      await createAlert(
        system.userId,
        system.id,
        issue.title,
        issue.description,
        issue.severity
      );
      newAlerts++;

      // Send push notification
      try {
        await sendToUser(system.userId, {
          type: 'compliance_alert',
          title: `⚠️ Compliance-Problem: ${system.name}`,
          body: issue.title,
          url: `/dashboard/systems`,
        });
      } catch (e) {
        // Ignore notification errors
      }
    }
  }

  // Calculate compliance score
  const complianceScore = issues.length === 0 ? 100 :
    Math.max(0, 100 - (issues.filter(i => i.severity === 'critical').length * 30) -
    (issues.filter(i => i.severity === 'error').length * 20) -
    (issues.filter(i => i.severity === 'warning').length * 10) -
    (issues.filter(i => i.severity === 'info').length * 5));

  return {
    systemId: system.id,
    systemName: system.name,
    checksPerformed,
    issuesFound,
    newAlerts,
    complianceScore,
  };
}

// Run compliance monitoring for all active systems
export async function runFullComplianceMonitoring(): Promise<MonitoringResult[]> {
  const systems = await getSystemsForMonitoring();
  const results: MonitoringResult[] = [];

  for (const system of systems) {
    try {
      const result = await monitorSystem(system.id);
      results.push(result);
    } catch (error) {
      console.error(`Error monitoring system ${system.id}:`, error);
      results.push({
        systemId: system.id,
        systemName: system.name,
        checksPerformed: 0,
        issuesFound: 0,
        newAlerts: 0,
        complianceScore: 0,
      });
    }
  }

  return results;
}

// Get monitoring statistics
export async function getMonitoringStats(userId: number) {
  // Get user's systems
  const userSystems = await db
    .select()
    .from(aiSystems)
    .where(eq(aiSystems.userId, userId));

  const systemIds = userSystems.map(s => s.id);

  if (systemIds.length === 0) {
    return {
      totalSystems: 0,
      activeSystems: 0,
      totalChecks: 0,
      passedChecks: 0,
      failedChecks: 0,
      pendingAlerts: 0,
      averageComplianceScore: 0,
    };
  }

  // Get recent checks
  const recentChecks = await db
    .select()
    .from(complianceChecks)
    .where(eq(complianceChecks.userId, userId))
    .orderBy(desc(complianceChecks.createdAt))
    .limit(100);

  // Get pending alerts
  const pendingAlerts = await db
    .select({ count: sql<number>`count(*)` })
    .from(alerts)
    .where(and(eq(alerts.userId, userId), eq(alerts.isRead, false)));

  const passedChecks = recentChecks.filter(c => c.status === 'passed').length;
  const failedChecks = recentChecks.filter(c => c.status === 'failed').length;

  return {
    totalSystems: userSystems.length,
    activeSystems: userSystems.length,
    totalChecks: recentChecks.length,
    passedChecks,
    failedChecks,
    pendingAlerts: pendingAlerts[0]?.count || 0,
    averageComplianceScore: recentChecks.length > 0 
      ? Math.round((passedChecks / recentChecks.length) * 100) 
      : 100,
  };
}

// Schedule monitoring job info
export function getMonitoringSchedule() {
  return {
    frequency: 'daily',
    nextRun: getNextScheduledRun(),
    lastRun: null, // Would be stored in database
    description: 'Automatische Compliance-Prüfung aller aktiven KI-Systeme',
  };
}

function getNextScheduledRun(): Date {
  const now = new Date();
  const next = new Date(now);
  next.setDate(next.getDate() + 1);
  next.setHours(3, 0, 0, 0); // 3 AM
  return next;
}
