/**
 * Compliance Roadmap Generator
 * Automatic creation of personalized action plans based on compliance score
 */

import { getAllSystemScores, getDashboardSummary, ScoreLevel } from './complianceScore';

export type Priority = 'critical' | 'high' | 'medium' | 'low';
export type ActionCategory = 'documentation' | 'risk_assessment' | 'certification' | 'monitoring' | 'training' | 'technical';
export type TimeFrame = 'immediate' | 'short_term' | 'medium_term' | 'long_term';

export interface RoadmapAction {
  id: string;
  title: string;
  description: string;
  category: ActionCategory;
  priority: Priority;
  timeFrame: TimeFrame;
  estimatedDays: number;
  estimatedEffort: 'low' | 'medium' | 'high';
  impactScore: number; // How much this action will improve the score
  prerequisites: string[];
  resources: string[];
  systemId?: number;
  systemName?: string;
}

export interface RoadmapPhase {
  id: string;
  name: string;
  description: string;
  timeFrame: TimeFrame;
  startWeek: number;
  endWeek: number;
  actions: RoadmapAction[];
  targetScoreImprovement: number;
}

export interface ComplianceRoadmap {
  userId: number;
  currentScore: number;
  targetScore: number;
  estimatedCompletionWeeks: number;
  phases: RoadmapPhase[];
  quickWins: RoadmapAction[];
  criticalActions: RoadmapAction[];
  totalActions: number;
  generatedAt: Date;
}

// Action templates based on common compliance gaps
const actionTemplates: Record<string, Omit<RoadmapAction, 'id' | 'systemId' | 'systemName'>> = {
  incomplete_description: {
    title: 'Systembeschreibung vervollständigen',
    description: 'Erstellen Sie eine detaillierte Beschreibung des KI-Systems inkl. Funktionsweise, Eingabe-/Ausgabedaten und Einsatzzweck.',
    category: 'documentation',
    priority: 'high',
    timeFrame: 'short_term',
    estimatedDays: 3,
    estimatedEffort: 'medium',
    impactScore: 8,
    prerequisites: [],
    resources: ['EU AI Act Artikel 11 - Technische Dokumentation', 'Dokumentationsvorlage'],
  },
  missing_risk_assessment: {
    title: 'Risikobewertung durchführen',
    description: 'Führen Sie eine vollständige Risikobewertung gemäß EU AI Act durch, inkl. Identifikation potenzieller Risiken und Mitigationsmaßnahmen.',
    category: 'risk_assessment',
    priority: 'critical',
    timeFrame: 'immediate',
    estimatedDays: 5,
    estimatedEffort: 'high',
    impactScore: 15,
    prerequisites: ['Systembeschreibung'],
    resources: ['Risikobewertungs-Wizard', 'EU AI Act Anhang III'],
  },
  no_compliance_checks: {
    title: 'Regelmäßige Compliance-Checks einrichten',
    description: 'Implementieren Sie automatisierte Compliance-Checks, die mindestens monatlich durchgeführt werden.',
    category: 'monitoring',
    priority: 'high',
    timeFrame: 'short_term',
    estimatedDays: 2,
    estimatedEffort: 'low',
    impactScore: 10,
    prerequisites: ['Risikobewertung'],
    resources: ['Compliance-Check-Automatisierung'],
  },
  high_risk_no_certification: {
    title: 'Zertifizierungsprozess starten',
    description: 'Starten Sie den Zertifizierungsprozess für Ihr Hochrisiko-KI-System bei einer benannten Stelle.',
    category: 'certification',
    priority: 'critical',
    timeFrame: 'immediate',
    estimatedDays: 14,
    estimatedEffort: 'high',
    impactScore: 20,
    prerequisites: ['Risikobewertung', 'Technische Dokumentation'],
    resources: ['Prüfstellen-Verzeichnis', 'Zertifizierungs-Workflow'],
  },
  open_alerts: {
    title: 'Offene Alerts bearbeiten',
    description: 'Bearbeiten und schließen Sie alle offenen Compliance-Alerts, um den Systemstatus zu verbessern.',
    category: 'monitoring',
    priority: 'high',
    timeFrame: 'immediate',
    estimatedDays: 1,
    estimatedEffort: 'low',
    impactScore: 5,
    prerequisites: [],
    resources: ['Alert-Dashboard'],
  },
  missing_data_types: {
    title: 'Datentypen dokumentieren',
    description: 'Dokumentieren Sie alle Datentypen, die vom KI-System verarbeitet werden, inkl. personenbezogener Daten.',
    category: 'documentation',
    priority: 'medium',
    timeFrame: 'short_term',
    estimatedDays: 2,
    estimatedEffort: 'medium',
    impactScore: 6,
    prerequisites: [],
    resources: ['DSGVO-Checkliste', 'Datenklassifizierung'],
  },
  team_training: {
    title: 'Team-Schulung durchführen',
    description: 'Schulen Sie Ihr Team zu EU AI Act Anforderungen und internen Compliance-Prozessen.',
    category: 'training',
    priority: 'medium',
    timeFrame: 'medium_term',
    estimatedDays: 5,
    estimatedEffort: 'medium',
    impactScore: 8,
    prerequisites: [],
    resources: ['Video-Tutorials', 'Schulungsmaterialien'],
  },
  bias_audit: {
    title: 'Bias-Audit durchführen',
    description: 'Führen Sie ein Audit auf algorithmische Voreingenommenheit durch und dokumentieren Sie die Ergebnisse.',
    category: 'technical',
    priority: 'high',
    timeFrame: 'medium_term',
    estimatedDays: 7,
    estimatedEffort: 'high',
    impactScore: 12,
    prerequisites: ['Risikobewertung'],
    resources: ['Bias-Testing-Tools', 'Fairness-Metriken'],
  },
  explainability: {
    title: 'Erklärbarkeit implementieren',
    description: 'Implementieren Sie Mechanismen zur Erklärung von KI-Entscheidungen für betroffene Personen.',
    category: 'technical',
    priority: 'medium',
    timeFrame: 'medium_term',
    estimatedDays: 10,
    estimatedEffort: 'high',
    impactScore: 10,
    prerequisites: ['Technische Dokumentation'],
    resources: ['XAI-Bibliotheken', 'Erklärbarkeits-Leitfaden'],
  },
  incident_response: {
    title: 'Incident-Response-Plan erstellen',
    description: 'Erstellen Sie einen Plan für den Umgang mit KI-bezogenen Vorfällen und Datenschutzverletzungen.',
    category: 'documentation',
    priority: 'medium',
    timeFrame: 'short_term',
    estimatedDays: 3,
    estimatedEffort: 'medium',
    impactScore: 7,
    prerequisites: [],
    resources: ['Incident-Response-Vorlage', 'Meldepflichten'],
  },
};

// Generate a unique ID
function generateId(): string {
  return Math.random().toString(36).substring(2, 11);
}

// Generate roadmap for a user
export async function generateRoadmap(userId: number, targetScore: number = 85): Promise<ComplianceRoadmap> {
  const summary = await getDashboardSummary(userId);
  const systemScores = await getAllSystemScores(userId);
  
  const actions: RoadmapAction[] = [];
  
  // Analyze each system and generate actions
  for (const system of systemScores) {
    const breakdown = system.score.breakdown;
    
    // Documentation issues
    if (breakdown.documentation < 70) {
      actions.push({
        ...actionTemplates.incomplete_description,
        id: generateId(),
        systemId: system.systemId,
        systemName: system.systemName,
      });
      
      if (breakdown.documentation < 50) {
        actions.push({
          ...actionTemplates.missing_data_types,
          id: generateId(),
          systemId: system.systemId,
          systemName: system.systemName,
        });
      }
    }
    
    // Risk assessment issues
    if (breakdown.riskAssessment < 70) {
      actions.push({
        ...actionTemplates.missing_risk_assessment,
        id: generateId(),
        systemId: system.systemId,
        systemName: system.systemName,
      });
    }
    
    // Certification issues for high-risk systems
    if (breakdown.certification < 70 && system.riskLevel === 'high') {
      actions.push({
        ...actionTemplates.high_risk_no_certification,
        id: generateId(),
        systemId: system.systemId,
        systemName: system.systemName,
      });
    }
    
    // Monitoring issues
    if (breakdown.monitoring < 70) {
      actions.push({
        ...actionTemplates.no_compliance_checks,
        id: generateId(),
        systemId: system.systemId,
        systemName: system.systemName,
      });
    }
    
    // Incident issues
    if (breakdown.incidents < 80) {
      actions.push({
        ...actionTemplates.open_alerts,
        id: generateId(),
        systemId: system.systemId,
        systemName: system.systemName,
      });
    }
  }
  
  // Add general actions if score is below target
  if (summary.averageScore < 70) {
    actions.push({
      ...actionTemplates.team_training,
      id: generateId(),
    });
    actions.push({
      ...actionTemplates.incident_response,
      id: generateId(),
    });
  }
  
  if (summary.averageScore < 60) {
    actions.push({
      ...actionTemplates.bias_audit,
      id: generateId(),
    });
    actions.push({
      ...actionTemplates.explainability,
      id: generateId(),
    });
  }
  
  // Sort actions by priority and impact
  const priorityOrder: Record<Priority, number> = { critical: 0, high: 1, medium: 2, low: 3 };
  actions.sort((a, b) => {
    const priorityDiff = priorityOrder[a.priority] - priorityOrder[b.priority];
    if (priorityDiff !== 0) return priorityDiff;
    return b.impactScore - a.impactScore;
  });
  
  // Group into phases
  const phases: RoadmapPhase[] = [
    {
      id: generateId(),
      name: 'Phase 1: Sofortmaßnahmen',
      description: 'Kritische Compliance-Lücken schließen',
      timeFrame: 'immediate' as TimeFrame,
      startWeek: 1,
      endWeek: 2,
      actions: actions.filter(a => a.timeFrame === 'immediate'),
      targetScoreImprovement: 15,
    },
    {
      id: generateId(),
      name: 'Phase 2: Kurzfristige Verbesserungen',
      description: 'Dokumentation und Monitoring verbessern',
      timeFrame: 'short_term' as TimeFrame,
      startWeek: 3,
      endWeek: 6,
      actions: actions.filter(a => a.timeFrame === 'short_term'),
      targetScoreImprovement: 10,
    },
    {
      id: generateId(),
      name: 'Phase 3: Mittelfristige Optimierung',
      description: 'Technische Verbesserungen und Schulungen',
      timeFrame: 'medium_term' as TimeFrame,
      startWeek: 7,
      endWeek: 12,
      actions: actions.filter(a => a.timeFrame === 'medium_term'),
      targetScoreImprovement: 8,
    },
    {
      id: generateId(),
      name: 'Phase 4: Langfristige Excellence',
      description: 'Kontinuierliche Verbesserung und Best Practices',
      timeFrame: 'long_term' as TimeFrame,
      startWeek: 13,
      endWeek: 24,
      actions: actions.filter(a => a.timeFrame === 'long_term'),
      targetScoreImprovement: 5,
    },
  ].filter(phase => phase.actions.length > 0);
  
  // Identify quick wins (low effort, high impact)
  const quickWins = actions
    .filter(a => a.estimatedEffort === 'low' && a.impactScore >= 5)
    .slice(0, 5);
  
  // Identify critical actions
  const criticalActions = actions.filter(a => a.priority === 'critical');
  
  // Calculate estimated completion
  const totalDays = actions.reduce((sum, a) => sum + a.estimatedDays, 0);
  const estimatedCompletionWeeks = Math.ceil(totalDays / 5); // Assuming 5 working days per week
  
  return {
    userId,
    currentScore: summary.averageScore,
    targetScore,
    estimatedCompletionWeeks,
    phases,
    quickWins,
    criticalActions,
    totalActions: actions.length,
    generatedAt: new Date(),
  };
}

// Get action category name in German
export function getCategoryName(category: ActionCategory): string {
  const names: Record<ActionCategory, string> = {
    documentation: 'Dokumentation',
    risk_assessment: 'Risikobewertung',
    certification: 'Zertifizierung',
    monitoring: 'Monitoring',
    training: 'Schulung',
    technical: 'Technisch',
  };
  return names[category];
}

// Get priority name in German
export function getPriorityName(priority: Priority): string {
  const names: Record<Priority, string> = {
    critical: 'Kritisch',
    high: 'Hoch',
    medium: 'Mittel',
    low: 'Niedrig',
  };
  return names[priority];
}

// Get timeframe name in German
export function getTimeFrameName(timeFrame: TimeFrame): string {
  const names: Record<TimeFrame, string> = {
    immediate: 'Sofort (1-2 Wochen)',
    short_term: 'Kurzfristig (3-6 Wochen)',
    medium_term: 'Mittelfristig (7-12 Wochen)',
    long_term: 'Langfristig (13+ Wochen)',
  };
  return names[timeFrame];
}
