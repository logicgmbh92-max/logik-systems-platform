/**
 * Benchmarking Service
 * Compare compliance status against industry averages
 */

import { db } from './db';
import { aiSystems, complianceChecks, subscriptions } from '../drizzle/schema';
import { eq, and, count, avg, sql } from 'drizzle-orm';
import { getDashboardSummary, getAllSystemScores, ScoreLevel } from './complianceScore';

export type Industry = 
  | 'healthcare'
  | 'finance'
  | 'automotive'
  | 'manufacturing'
  | 'retail'
  | 'technology'
  | 'government'
  | 'education'
  | 'other';

export interface IndustryBenchmark {
  industry: Industry;
  averageScore: number;
  medianScore: number;
  topPercentileScore: number;
  totalOrganizations: number;
  scoreDistribution: {
    excellent: number;
    good: number;
    warning: number;
    critical: number;
  };
  commonIssues: string[];
  bestPractices: string[];
}

export interface UserBenchmarkComparison {
  userScore: number;
  industryAverage: number;
  percentile: number;
  ranking: 'above_average' | 'average' | 'below_average';
  gap: number;
  comparisonText: string;
  improvementAreas: string[];
  strengths: string[];
}

// Industry benchmark data (simulated - in production would be aggregated from real data)
const industryBenchmarks: Record<Industry, IndustryBenchmark> = {
  healthcare: {
    industry: 'healthcare',
    averageScore: 72,
    medianScore: 75,
    topPercentileScore: 92,
    totalOrganizations: 1250,
    scoreDistribution: { excellent: 15, good: 40, warning: 35, critical: 10 },
    commonIssues: [
      'Unvollständige Datenschutz-Folgenabschätzung',
      'Fehlende Transparenz bei KI-Entscheidungen',
      'Mangelnde Dokumentation der Trainingsdaten',
    ],
    bestPractices: [
      'Regelmäßige Bias-Audits durchführen',
      'Patientendaten pseudonymisieren',
      'Explainability-Layer implementieren',
    ],
  },
  finance: {
    industry: 'finance',
    averageScore: 78,
    medianScore: 80,
    topPercentileScore: 95,
    totalOrganizations: 2100,
    scoreDistribution: { excellent: 22, good: 45, warning: 25, critical: 8 },
    commonIssues: [
      'Unzureichende Modell-Validierung',
      'Fehlende Audit-Trails',
      'Mangelnde Erklärbarkeit bei Kreditentscheidungen',
    ],
    bestPractices: [
      'Kontinuierliches Modell-Monitoring',
      'Regelmäßige Stresstests',
      'Dokumentierte Entscheidungspfade',
    ],
  },
  automotive: {
    industry: 'automotive',
    averageScore: 68,
    medianScore: 70,
    topPercentileScore: 88,
    totalOrganizations: 450,
    scoreDistribution: { excellent: 12, good: 35, warning: 40, critical: 13 },
    commonIssues: [
      'Komplexe Lieferketten-Compliance',
      'Sicherheitszertifizierungen ausstehend',
      'Unklare Verantwortlichkeiten bei autonomen Systemen',
    ],
    bestPractices: [
      'ISO 26262 Integration',
      'Redundante Sicherheitssysteme',
      'Umfassende Simulationstests',
    ],
  },
  manufacturing: {
    industry: 'manufacturing',
    averageScore: 65,
    medianScore: 67,
    topPercentileScore: 85,
    totalOrganizations: 890,
    scoreDistribution: { excellent: 10, good: 30, warning: 45, critical: 15 },
    commonIssues: [
      'Legacy-System-Integration',
      'Fehlende Echtzeit-Überwachung',
      'Unzureichende Mitarbeiterschulung',
    ],
    bestPractices: [
      'Predictive Maintenance dokumentieren',
      'Qualitätskontroll-KI zertifizieren',
      'Mensch-Maschine-Interaktion optimieren',
    ],
  },
  retail: {
    industry: 'retail',
    averageScore: 62,
    medianScore: 64,
    topPercentileScore: 82,
    totalOrganizations: 1800,
    scoreDistribution: { excellent: 8, good: 28, warning: 48, critical: 16 },
    commonIssues: [
      'Personalisierungs-KI ohne Consent',
      'Preisoptimierung nicht transparent',
      'Kundendaten-Handling unklar',
    ],
    bestPractices: [
      'Opt-in für Personalisierung',
      'Transparente Preisalgorithmen',
      'Datenschutz-by-Design',
    ],
  },
  technology: {
    industry: 'technology',
    averageScore: 75,
    medianScore: 77,
    topPercentileScore: 94,
    totalOrganizations: 3200,
    scoreDistribution: { excellent: 20, good: 42, warning: 30, critical: 8 },
    commonIssues: [
      'Schnelle Iteration vs. Compliance',
      'Open-Source-Komponenten nicht geprüft',
      'Globale Compliance-Anforderungen',
    ],
    bestPractices: [
      'CI/CD mit Compliance-Gates',
      'Automatisierte Dokumentation',
      'Regelmäßige Security-Audits',
    ],
  },
  government: {
    industry: 'government',
    averageScore: 70,
    medianScore: 72,
    topPercentileScore: 90,
    totalOrganizations: 320,
    scoreDistribution: { excellent: 14, good: 38, warning: 38, critical: 10 },
    commonIssues: [
      'Beschaffungsrichtlinien veraltet',
      'Interoperabilität zwischen Behörden',
      'Bürgertransparenz unzureichend',
    ],
    bestPractices: [
      'Öffentliche Algorithmen-Register',
      'Bürger-Feedback-Mechanismen',
      'Regelmäßige Impact-Assessments',
    ],
  },
  education: {
    industry: 'education',
    averageScore: 58,
    medianScore: 60,
    topPercentileScore: 78,
    totalOrganizations: 650,
    scoreDistribution: { excellent: 5, good: 25, warning: 50, critical: 20 },
    commonIssues: [
      'Schülerdaten-Schutz mangelhaft',
      'Adaptive Learning nicht transparent',
      'Bewertungs-KI nicht validiert',
    ],
    bestPractices: [
      'Eltern-Einwilligung einholen',
      'Lernfortschritt erklärbar machen',
      'Regelmäßige Fairness-Audits',
    ],
  },
  other: {
    industry: 'other',
    averageScore: 60,
    medianScore: 62,
    topPercentileScore: 80,
    totalOrganizations: 2500,
    scoreDistribution: { excellent: 8, good: 30, warning: 45, critical: 17 },
    commonIssues: [
      'Keine branchenspezifischen Standards',
      'Unklare Compliance-Anforderungen',
      'Fehlende Best Practices',
    ],
    bestPractices: [
      'EU AI Act Grundlagen umsetzen',
      'Risikobewertung durchführen',
      'Dokumentation priorisieren',
    ],
  },
};

// Get benchmark for a specific industry
export function getIndustryBenchmark(industry: Industry): IndustryBenchmark {
  return industryBenchmarks[industry] || industryBenchmarks.other;
}

// Get all industry benchmarks
export function getAllBenchmarks(): IndustryBenchmark[] {
  return Object.values(industryBenchmarks);
}

// Compare user's score against industry benchmark
export async function compareToIndustry(
  userId: number,
  industry: Industry
): Promise<UserBenchmarkComparison> {
  const summary = await getDashboardSummary(userId);
  const benchmark = getIndustryBenchmark(industry);
  const systemScores = await getAllSystemScores(userId);

  const userScore = summary.averageScore;
  const gap = userScore - benchmark.averageScore;

  // Calculate percentile (simplified)
  let percentile: number;
  if (userScore >= benchmark.topPercentileScore) {
    percentile = 95;
  } else if (userScore >= benchmark.medianScore) {
    percentile = 50 + ((userScore - benchmark.medianScore) / (benchmark.topPercentileScore - benchmark.medianScore)) * 45;
  } else {
    percentile = (userScore / benchmark.medianScore) * 50;
  }
  percentile = Math.round(Math.min(99, Math.max(1, percentile)));

  // Determine ranking
  let ranking: 'above_average' | 'average' | 'below_average';
  if (gap > 5) {
    ranking = 'above_average';
  } else if (gap < -5) {
    ranking = 'below_average';
  } else {
    ranking = 'average';
  }

  // Generate comparison text
  let comparisonText: string;
  if (ranking === 'above_average') {
    comparisonText = `Ihr Compliance-Score liegt ${Math.abs(gap)} Punkte über dem Branchendurchschnitt. Sie gehören zu den Top ${100 - percentile}% in Ihrer Branche.`;
  } else if (ranking === 'below_average') {
    comparisonText = `Ihr Compliance-Score liegt ${Math.abs(gap)} Punkte unter dem Branchendurchschnitt. Es gibt Verbesserungspotenzial.`;
  } else {
    comparisonText = `Ihr Compliance-Score entspricht dem Branchendurchschnitt. Sie befinden sich im soliden Mittelfeld.`;
  }

  // Identify improvement areas and strengths
  const improvementAreas: string[] = [];
  const strengths: string[] = [];

  for (const s of systemScores) {
    if (s.score.breakdown.documentation < 70) {
      improvementAreas.push('Dokumentation verbessern');
    }
    if (s.score.breakdown.riskAssessment < 70) {
      improvementAreas.push('Risikobewertungen aktualisieren');
    }
    if (s.score.breakdown.certification < 70) {
      improvementAreas.push('Zertifizierungsprozesse starten');
    }
    if (s.score.breakdown.monitoring < 70) {
      improvementAreas.push('Monitoring intensivieren');
    }
    
    if (s.score.breakdown.documentation >= 85) {
      strengths.push('Exzellente Dokumentation');
    }
    if (s.score.breakdown.riskAssessment >= 85) {
      strengths.push('Gründliche Risikobewertung');
    }
    if (s.score.breakdown.monitoring >= 85) {
      strengths.push('Starkes Monitoring');
    }
  }

  return {
    userScore,
    industryAverage: benchmark.averageScore,
    percentile,
    ranking,
    gap,
    comparisonText,
    improvementAreas: Array.from(new Set(improvementAreas)).slice(0, 5),
    strengths: Array.from(new Set(strengths)).slice(0, 3),
  };
}

// Get industry name in German
export function getIndustryName(industry: Industry): string {
  const names: Record<Industry, string> = {
    healthcare: 'Gesundheitswesen',
    finance: 'Finanzdienstleistungen',
    automotive: 'Automobilindustrie',
    manufacturing: 'Fertigung',
    retail: 'Einzelhandel',
    technology: 'Technologie',
    government: 'Öffentlicher Sektor',
    education: 'Bildung',
    other: 'Sonstige',
  };
  return names[industry];
}
