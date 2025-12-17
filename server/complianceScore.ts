/**
 * Compliance Score Service
 * Visual scoring system with traffic light colors for overall AI system status
 */

import { db } from './db';
import { aiSystems, complianceChecks, alerts, certificationSteps } from '../drizzle/schema';
import { eq, and, desc, sql, gte, count } from 'drizzle-orm';

export type ScoreLevel = 'excellent' | 'good' | 'warning' | 'critical';
export type TrafficLight = 'green' | 'yellow' | 'orange' | 'red';

export interface ComplianceScore {
  overall: number;
  level: ScoreLevel;
  trafficLight: TrafficLight;
  breakdown: {
    documentation: number;
    riskAssessment: number;
    certification: number;
    monitoring: number;
    incidents: number;
  };
  trend: 'improving' | 'stable' | 'declining';
  lastUpdated: Date;
}

export interface SystemScore {
  systemId: number;
  systemName: string;
  riskLevel: string;
  score: ComplianceScore;
  issues: string[];
  recommendations: string[];
}

export interface DashboardSummary {
  totalSystems: number;
  averageScore: number;
  overallLevel: ScoreLevel;
  overallTrafficLight: TrafficLight;
  systemsByLevel: Record<ScoreLevel, number>;
  systemsByTrafficLight: Record<TrafficLight, number>;
  criticalIssues: number;
  pendingActions: number;
  upcomingDeadlines: number;
  recentChanges: number;
}

// Calculate compliance score for a single AI system
export async function calculateSystemScore(systemId: number): Promise<SystemScore | null> {
  const [system] = await db.select().from(aiSystems).where(eq(aiSystems.id, systemId)).limit(1);
  
  if (!system) return null;

  const issues: string[] = [];
  const recommendations: string[] = [];
  
  // Calculate documentation score (0-100)
  let documentationScore = 100;
  if (!system.description || system.description.length < 50) {
    documentationScore -= 30;
    issues.push('Unvollständige Systembeschreibung');
    recommendations.push('Fügen Sie eine detaillierte Beschreibung des KI-Systems hinzu');
  }
  if (!system.purpose || system.purpose.length < 30) {
    documentationScore -= 20;
    issues.push('Verwendungszweck nicht ausreichend dokumentiert');
  }
  if (!system.dataTypes || system.dataTypes.length < 20) {
    documentationScore -= 20;
    issues.push('Datentypen nicht vollständig dokumentiert');
  }

  // Calculate risk assessment score
  let riskAssessmentScore = 100;
  if (!system.riskLevel) {
    riskAssessmentScore = 0;
    issues.push('Keine Risikobewertung durchgeführt');
    recommendations.push('Führen Sie eine Risikobewertung durch');
  } else if (system.riskLevel === 'high' || system.riskLevel === 'unacceptable') {
    riskAssessmentScore = 60;
    if (system.riskLevel === 'unacceptable') {
      issues.push('System als unakzeptables Risiko eingestuft');
      recommendations.push('Überprüfen Sie die Klassifizierung oder deaktivieren Sie das System');
    }
  }

  // Calculate certification score based on risk level and compliance checks
  let certificationScore = 100;
  
  // Check if high-risk system has proper documentation
  if (system.riskLevel === 'high') {
    const recentComplianceChecks = await db
      .select({ count: count() })
      .from(complianceChecks)
      .where(
        and(
          eq(complianceChecks.aiSystemId, systemId),
          eq(complianceChecks.status, 'passed')
        )
      );
    
    if (recentComplianceChecks[0].count === 0) {
      certificationScore = 30;
      issues.push('Hochrisiko-System ohne erfolgreiche Compliance-Checks');
      recommendations.push('Führen Sie Compliance-Checks durch');
    } else {
      certificationScore = 80;
    }
  } else if (system.riskLevel === 'unacceptable') {
    certificationScore = 0;
    issues.push('System als unakzeptables Risiko eingestuft');
  }

  // Calculate monitoring score
  let monitoringScore = 100;
  const recentChecks = await db
    .select({ count: count() })
    .from(complianceChecks)
    .where(
      and(
        eq(complianceChecks.aiSystemId, systemId),
        gte(complianceChecks.createdAt, new Date(Date.now() - 30 * 24 * 60 * 60 * 1000))
      )
    );

  if (recentChecks[0].count === 0) {
    monitoringScore = 40;
    issues.push('Keine Compliance-Checks in den letzten 30 Tagen');
    recommendations.push('Führen Sie regelmäßige Compliance-Checks durch');
  } else if (recentChecks[0].count < 2) {
    monitoringScore = 70;
  }

  // Calculate incidents score
  let incidentsScore = 100;
  const openAlerts = await db
    .select({ count: count() })
    .from(alerts)
    .where(
      and(
        eq(alerts.aiSystemId, systemId),
        eq(alerts.isDismissed, false)
      )
    );

  if (openAlerts[0].count > 5) {
    incidentsScore = 30;
    issues.push(`${openAlerts[0].count} offene Alerts`);
    recommendations.push('Bearbeiten Sie die offenen Alerts');
  } else if (openAlerts[0].count > 2) {
    incidentsScore = 60;
    issues.push(`${openAlerts[0].count} offene Alerts`);
  } else if (openAlerts[0].count > 0) {
    incidentsScore = 80;
  }

  // Calculate overall score (weighted average)
  const weights = {
    documentation: 0.2,
    riskAssessment: 0.25,
    certification: 0.25,
    monitoring: 0.15,
    incidents: 0.15,
  };

  const overall = Math.round(
    documentationScore * weights.documentation +
    riskAssessmentScore * weights.riskAssessment +
    certificationScore * weights.certification +
    monitoringScore * weights.monitoring +
    incidentsScore * weights.incidents
  );

  return {
    systemId,
    systemName: system.name,
    riskLevel: system.riskLevel || 'unknown',
    score: {
      overall,
      level: getScoreLevel(overall),
      trafficLight: getTrafficLight(overall),
      breakdown: {
        documentation: documentationScore,
        riskAssessment: riskAssessmentScore,
        certification: certificationScore,
        monitoring: monitoringScore,
        incidents: incidentsScore,
      },
      trend: 'stable', // Would need historical data for real trend
      lastUpdated: new Date(),
    },
    issues,
    recommendations,
  };
}

// Calculate dashboard summary for a user
export async function getDashboardSummary(userId: number): Promise<DashboardSummary> {
  const systems = await db
    .select()
    .from(aiSystems)
    .where(eq(aiSystems.userId, userId));

  const systemScores: SystemScore[] = [];
  for (const system of systems) {
    const score = await calculateSystemScore(system.id);
    if (score) systemScores.push(score);
  }

  const systemsByLevel: Record<ScoreLevel, number> = {
    excellent: 0,
    good: 0,
    warning: 0,
    critical: 0,
  };

  const systemsByTrafficLight: Record<TrafficLight, number> = {
    green: 0,
    yellow: 0,
    orange: 0,
    red: 0,
  };

  let totalScore = 0;
  let criticalIssues = 0;

  for (const s of systemScores) {
    totalScore += s.score.overall;
    systemsByLevel[s.score.level]++;
    systemsByTrafficLight[s.score.trafficLight]++;
    if (s.score.level === 'critical') criticalIssues += s.issues.length;
  }

  const averageScore = systemScores.length > 0 ? Math.round(totalScore / systemScores.length) : 0;

  // Count pending actions (open alerts)
  const [pendingResult] = await db
    .select({ count: count() })
    .from(alerts)
    .where(
      and(
        eq(alerts.userId, userId),
        eq(alerts.isDismissed, false)
      )
    );

  return {
    totalSystems: systems.length,
    averageScore,
    overallLevel: getScoreLevel(averageScore),
    overallTrafficLight: getTrafficLight(averageScore),
    systemsByLevel,
    systemsByTrafficLight,
    criticalIssues,
    pendingActions: pendingResult.count,
    upcomingDeadlines: 0, // Would integrate with calendar
    recentChanges: 0, // Would integrate with audit trail
  };
}

// Get all system scores for a user
export async function getAllSystemScores(userId: number): Promise<SystemScore[]> {
  const systems = await db
    .select()
    .from(aiSystems)
    .where(eq(aiSystems.userId, userId));

  const scores: SystemScore[] = [];
  for (const system of systems) {
    const score = await calculateSystemScore(system.id);
    if (score) scores.push(score);
  }

  return scores.sort((a, b) => a.score.overall - b.score.overall);
}

// Helper functions
export function getScoreLevel(score: number): ScoreLevel {
  if (score >= 85) return 'excellent';
  if (score >= 70) return 'good';
  if (score >= 50) return 'warning';
  return 'critical';
}

export function getTrafficLight(score: number): TrafficLight {
  if (score >= 85) return 'green';
  if (score >= 70) return 'yellow';
  if (score >= 50) return 'orange';
  return 'red';
}

export function getScoreLevelName(level: ScoreLevel, language: 'de' | 'en' = 'de'): string {
  const names = {
    de: {
      excellent: 'Ausgezeichnet',
      good: 'Gut',
      warning: 'Warnung',
      critical: 'Kritisch',
    },
    en: {
      excellent: 'Excellent',
      good: 'Good',
      warning: 'Warning',
      critical: 'Critical',
    },
  };
  return names[language][level];
}

export function getTrafficLightColor(light: TrafficLight): string {
  const colors = {
    green: '#22c55e',
    yellow: '#eab308',
    orange: '#f97316',
    red: '#ef4444',
  };
  return colors[light];
}
