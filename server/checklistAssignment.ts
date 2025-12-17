/**
 * Automatic Checklist Assignment Service
 * Assigns checklists automatically based on AI system risk level
 */

import * as complianceChecklists from "./complianceChecklists";

export type RiskLevel = 'minimal' | 'limited' | 'high' | 'unacceptable';

export interface AssignmentRule {
  riskLevel: RiskLevel;
  requiredTemplates: string[];
  optionalTemplates: string[];
  description: string;
}

export interface SystemChecklistAssignment {
  systemId: number;
  systemName: string;
  riskLevel: RiskLevel;
  assignedChecklists: AssignedChecklist[];
  totalItems: number;
  completedItems: number;
  overallProgress: number;
}

export interface AssignedChecklist {
  templateId: string;
  templateName: string;
  category: complianceChecklists.ChecklistCategory;
  required: boolean;
  itemCount: number;
  completedCount: number;
  progress: number;
  assignedAt: Date;
}

// Assignment rules based on EU AI Act risk levels
const assignmentRules: AssignmentRule[] = [
  {
    riskLevel: 'minimal',
    requiredTemplates: ['doc-basic'],
    optionalTemplates: ['monitoring-ops'],
    description: 'Minimale Risiko-Systeme erfordern grundlegende Dokumentation',
  },
  {
    riskLevel: 'limited',
    requiredTemplates: ['doc-basic', 'org-governance'],
    optionalTemplates: ['monitoring-ops', 'tech-requirements'],
    description: 'Systeme mit begrenztem Risiko erfordern Transparenzpflichten',
  },
  {
    riskLevel: 'high',
    requiredTemplates: ['doc-basic', 'risk-high', 'tech-requirements', 'org-governance', 'monitoring-ops', 'cert-conformity'],
    optionalTemplates: [],
    description: 'Hochrisiko-Systeme erfordern vollständige Compliance',
  },
  {
    riskLevel: 'unacceptable',
    requiredTemplates: [],
    optionalTemplates: [],
    description: 'Unzulässige Systeme dürfen nicht eingesetzt werden',
  },
];

// Get assignment rule for risk level
export function getAssignmentRule(riskLevel: RiskLevel): AssignmentRule | undefined {
  return assignmentRules.find(r => r.riskLevel === riskLevel);
}

// Get all assignment rules
export function getAllAssignmentRules(): AssignmentRule[] {
  return assignmentRules;
}

// Assign checklists to a system based on risk level
export function assignChecklistsToSystem(
  systemId: number,
  systemName: string,
  riskLevel: RiskLevel
): SystemChecklistAssignment {
  const rule = getAssignmentRule(riskLevel);
  
  if (!rule || riskLevel === 'unacceptable') {
    return {
      systemId,
      systemName,
      riskLevel,
      assignedChecklists: [],
      totalItems: 0,
      completedItems: 0,
      overallProgress: 0,
    };
  }
  
  const assignedChecklists: AssignedChecklist[] = [];
  
  // Add required templates
  for (const templateId of rule.requiredTemplates) {
    const template = complianceChecklists.getTemplateById(templateId);
    if (template) {
      assignedChecklists.push({
        templateId,
        templateName: template.name,
        category: template.category,
        required: true,
        itemCount: template.items.length,
        completedCount: 0,
        progress: 0,
        assignedAt: new Date(),
      });
    }
  }
  
  // Add optional templates
  for (const templateId of rule.optionalTemplates) {
    const template = complianceChecklists.getTemplateById(templateId);
    if (template) {
      assignedChecklists.push({
        templateId,
        templateName: template.name,
        category: template.category,
        required: false,
        itemCount: template.items.length,
        completedCount: 0,
        progress: 0,
        assignedAt: new Date(),
      });
    }
  }
  
  const totalItems = assignedChecklists.reduce((sum, c) => sum + c.itemCount, 0);
  
  return {
    systemId,
    systemName,
    riskLevel,
    assignedChecklists,
    totalItems,
    completedItems: 0,
    overallProgress: 0,
  };
}

// Get recommended checklists for a risk level
export function getRecommendedChecklists(riskLevel: RiskLevel): {
  required: complianceChecklists.ChecklistTemplate[];
  optional: complianceChecklists.ChecklistTemplate[];
} {
  const rule = getAssignmentRule(riskLevel);
  
  if (!rule) {
    return { required: [], optional: [] };
  }
  
  const required = rule.requiredTemplates
    .map(id => complianceChecklists.getTemplateById(id))
    .filter((t): t is complianceChecklists.ChecklistTemplate => t !== undefined);
  
  const optional = rule.optionalTemplates
    .map(id => complianceChecklists.getTemplateById(id))
    .filter((t): t is complianceChecklists.ChecklistTemplate => t !== undefined);
  
  return { required, optional };
}

// Calculate compliance gap for a system
export function calculateComplianceGap(assignment: SystemChecklistAssignment): {
  missingRequired: number;
  missingOptional: number;
  criticalGaps: string[];
  recommendations: string[];
} {
  const requiredChecklists = assignment.assignedChecklists.filter(c => c.required);
  const optionalChecklists = assignment.assignedChecklists.filter(c => !c.required);
  
  const missingRequired = requiredChecklists.filter(c => c.progress < 100).length;
  const missingOptional = optionalChecklists.filter(c => c.progress < 100).length;
  
  const criticalGaps: string[] = [];
  const recommendations: string[] = [];
  
  for (const checklist of requiredChecklists) {
    if (checklist.progress === 0) {
      criticalGaps.push(`${checklist.templateName} noch nicht begonnen`);
    } else if (checklist.progress < 50) {
      recommendations.push(`${checklist.templateName} priorisieren (${checklist.progress}% abgeschlossen)`);
    }
  }
  
  if (missingRequired === 0 && missingOptional > 0) {
    recommendations.push('Optionale Checklisten für zusätzliche Compliance-Sicherheit abschließen');
  }
  
  return {
    missingRequired,
    missingOptional,
    criticalGaps,
    recommendations,
  };
}

// Get risk level description in German
export function getRiskLevelDescription(riskLevel: RiskLevel): string {
  const descriptions: Record<RiskLevel, string> = {
    minimal: 'Minimales Risiko - Keine besonderen Anforderungen',
    limited: 'Begrenztes Risiko - Transparenzpflichten erforderlich',
    high: 'Hohes Risiko - Strenge Compliance-Anforderungen',
    unacceptable: 'Unzulässig - System darf nicht eingesetzt werden',
  };
  return descriptions[riskLevel];
}

// Get risk level color
export function getRiskLevelColor(riskLevel: RiskLevel): string {
  const colors: Record<RiskLevel, string> = {
    minimal: 'green',
    limited: 'yellow',
    high: 'orange',
    unacceptable: 'red',
  };
  return colors[riskLevel];
}

// Batch assign checklists to multiple systems
export function batchAssignChecklists(
  systems: Array<{ id: number; name: string; riskLevel: RiskLevel }>
): SystemChecklistAssignment[] {
  return systems.map(system => 
    assignChecklistsToSystem(system.id, system.name, system.riskLevel)
  );
}
