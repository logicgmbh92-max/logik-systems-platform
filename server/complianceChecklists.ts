/**
 * Compliance Checklists Service
 * Interactive checklists for each compliance area with progress tracking
 */

export type ChecklistCategory = 'documentation' | 'risk_assessment' | 'technical' | 'organizational' | 'monitoring' | 'certification';
export type ChecklistItemStatus = 'pending' | 'in_progress' | 'completed' | 'not_applicable';
export type ChecklistPriority = 'critical' | 'high' | 'medium' | 'low';

export interface ChecklistItem {
  id: string;
  title: string;
  description: string;
  category: ChecklistCategory;
  priority: ChecklistPriority;
  status: ChecklistItemStatus;
  dueDate?: Date;
  completedAt?: Date;
  completedBy?: string;
  notes?: string;
  linkedSystemId?: number;
  linkedDocumentId?: number;
  subItems?: ChecklistSubItem[];
  euAiActArticle?: string;
  helpLink?: string;
}

export interface ChecklistSubItem {
  id: string;
  title: string;
  completed: boolean;
  completedAt?: Date;
}

export interface Checklist {
  id: string;
  name: string;
  description: string;
  category: ChecklistCategory;
  items: ChecklistItem[];
  createdAt: Date;
  updatedAt: Date;
  progress: {
    total: number;
    completed: number;
    inProgress: number;
    percentage: number;
  };
}

export interface ChecklistTemplate {
  id: string;
  name: string;
  description: string;
  category: ChecklistCategory;
  riskLevel?: 'minimal' | 'limited' | 'high' | 'unacceptable';
  items: Omit<ChecklistItem, 'id' | 'status' | 'completedAt' | 'completedBy'>[];
}

// Predefined checklist templates
const checklistTemplates: ChecklistTemplate[] = [
  {
    id: 'doc-basic',
    name: 'Grundlegende Dokumentation',
    description: 'Basis-Dokumentationsanforderungen für alle KI-Systeme',
    category: 'documentation',
    items: [
      {
        title: 'Systembeschreibung erstellen',
        description: 'Detaillierte Beschreibung des KI-Systems, seiner Funktionen und Einsatzzwecke',
        category: 'documentation',
        priority: 'critical',
        euAiActArticle: 'Art. 11',
        subItems: [
          { id: 'sub1', title: 'Systemname und Version dokumentieren', completed: false },
          { id: 'sub2', title: 'Einsatzzweck beschreiben', completed: false },
          { id: 'sub3', title: 'Technische Architektur dokumentieren', completed: false },
          { id: 'sub4', title: 'Input/Output-Spezifikationen festhalten', completed: false },
        ],
      },
      {
        title: 'Trainingsdaten dokumentieren',
        description: 'Dokumentation der verwendeten Trainingsdaten und deren Herkunft',
        category: 'documentation',
        priority: 'high',
        euAiActArticle: 'Art. 10',
        subItems: [
          { id: 'sub1', title: 'Datenquellen identifizieren', completed: false },
          { id: 'sub2', title: 'Datenqualität bewerten', completed: false },
          { id: 'sub3', title: 'Bias-Analyse durchführen', completed: false },
        ],
      },
      {
        title: 'Leistungsmetriken definieren',
        description: 'Definition und Dokumentation der Leistungskennzahlen',
        category: 'documentation',
        priority: 'high',
        euAiActArticle: 'Art. 15',
        subItems: [
          { id: 'sub1', title: 'Genauigkeitsmetriken festlegen', completed: false },
          { id: 'sub2', title: 'Robustheitsmetriken definieren', completed: false },
          { id: 'sub3', title: 'Fairness-Metriken etablieren', completed: false },
        ],
      },
      {
        title: 'Benutzerhandbuch erstellen',
        description: 'Anleitung für Endnutzer und Betreiber des Systems',
        category: 'documentation',
        priority: 'medium',
        euAiActArticle: 'Art. 13',
      },
      {
        title: 'Änderungsprotokoll führen',
        description: 'Dokumentation aller Änderungen am System',
        category: 'documentation',
        priority: 'medium',
        euAiActArticle: 'Art. 12',
      },
    ],
  },
  {
    id: 'risk-high',
    name: 'Risikobewertung Hochrisiko-System',
    description: 'Vollständige Risikobewertung für Hochrisiko-KI-Systeme',
    category: 'risk_assessment',
    riskLevel: 'high',
    items: [
      {
        title: 'Risikomanagement-System etablieren',
        description: 'Einrichtung eines kontinuierlichen Risikomanagement-Prozesses',
        category: 'risk_assessment',
        priority: 'critical',
        euAiActArticle: 'Art. 9',
        subItems: [
          { id: 'sub1', title: 'Risikomanagement-Team benennen', completed: false },
          { id: 'sub2', title: 'Risikomanagement-Prozess dokumentieren', completed: false },
          { id: 'sub3', title: 'Risiko-Register erstellen', completed: false },
        ],
      },
      {
        title: 'Bekannte Risiken identifizieren',
        description: 'Systematische Identifikation aller bekannten Risiken',
        category: 'risk_assessment',
        priority: 'critical',
        euAiActArticle: 'Art. 9(2)',
        subItems: [
          { id: 'sub1', title: 'Technische Risiken analysieren', completed: false },
          { id: 'sub2', title: 'Operationelle Risiken bewerten', completed: false },
          { id: 'sub3', title: 'Gesellschaftliche Risiken evaluieren', completed: false },
        ],
      },
      {
        title: 'Risikominderungsmaßnahmen definieren',
        description: 'Entwicklung von Maßnahmen zur Risikominderung',
        category: 'risk_assessment',
        priority: 'high',
        euAiActArticle: 'Art. 9(4)',
      },
      {
        title: 'Restrisiken bewerten',
        description: 'Bewertung der verbleibenden Risiken nach Minderungsmaßnahmen',
        category: 'risk_assessment',
        priority: 'high',
        euAiActArticle: 'Art. 9(5)',
      },
      {
        title: 'Risiko-Nutzen-Analyse durchführen',
        description: 'Abwägung von Risiken und Nutzen des Systems',
        category: 'risk_assessment',
        priority: 'medium',
        euAiActArticle: 'Art. 9(6)',
      },
    ],
  },
  {
    id: 'tech-requirements',
    name: 'Technische Anforderungen',
    description: 'Technische Compliance-Anforderungen für KI-Systeme',
    category: 'technical',
    items: [
      {
        title: 'Datenqualität sicherstellen',
        description: 'Implementierung von Maßnahmen zur Sicherstellung der Datenqualität',
        category: 'technical',
        priority: 'critical',
        euAiActArticle: 'Art. 10',
        subItems: [
          { id: 'sub1', title: 'Datenvalidierung implementieren', completed: false },
          { id: 'sub2', title: 'Datenbereinigungsprozesse etablieren', completed: false },
          { id: 'sub3', title: 'Datenqualitätsmetriken definieren', completed: false },
        ],
      },
      {
        title: 'Robustheit gewährleisten',
        description: 'Sicherstellung der Robustheit gegen Fehler und Angriffe',
        category: 'technical',
        priority: 'high',
        euAiActArticle: 'Art. 15',
        subItems: [
          { id: 'sub1', title: 'Adversarial Testing durchführen', completed: false },
          { id: 'sub2', title: 'Fehlerbehandlung implementieren', completed: false },
          { id: 'sub3', title: 'Fallback-Mechanismen einrichten', completed: false },
        ],
      },
      {
        title: 'Cybersicherheit implementieren',
        description: 'Umsetzung angemessener Cybersicherheitsmaßnahmen',
        category: 'technical',
        priority: 'high',
        euAiActArticle: 'Art. 15(4)',
      },
      {
        title: 'Logging und Traceability',
        description: 'Implementierung von Logging für Nachvollziehbarkeit',
        category: 'technical',
        priority: 'high',
        euAiActArticle: 'Art. 12',
      },
      {
        title: 'Menschliche Aufsicht ermöglichen',
        description: 'Technische Maßnahmen für menschliche Kontrolle',
        category: 'technical',
        priority: 'critical',
        euAiActArticle: 'Art. 14',
      },
    ],
  },
  {
    id: 'org-governance',
    name: 'Organisatorische Governance',
    description: 'Organisatorische Anforderungen für KI-Governance',
    category: 'organizational',
    items: [
      {
        title: 'KI-Governance-Struktur etablieren',
        description: 'Aufbau einer Governance-Struktur für KI-Systeme',
        category: 'organizational',
        priority: 'high',
        subItems: [
          { id: 'sub1', title: 'Verantwortlichkeiten definieren', completed: false },
          { id: 'sub2', title: 'Governance-Board einrichten', completed: false },
          { id: 'sub3', title: 'Berichtswege festlegen', completed: false },
        ],
      },
      {
        title: 'Schulungsprogramm entwickeln',
        description: 'Schulungen für Mitarbeiter zu KI-Compliance',
        category: 'organizational',
        priority: 'medium',
        euAiActArticle: 'Art. 4',
        subItems: [
          { id: 'sub1', title: 'Schulungsinhalte definieren', completed: false },
          { id: 'sub2', title: 'Schulungsplan erstellen', completed: false },
          { id: 'sub3', title: 'Schulungsnachweise dokumentieren', completed: false },
        ],
      },
      {
        title: 'Qualitätsmanagementsystem',
        description: 'Implementierung eines QMS für KI-Systeme',
        category: 'organizational',
        priority: 'high',
        euAiActArticle: 'Art. 17',
      },
      {
        title: 'Incident-Response-Plan',
        description: 'Plan für den Umgang mit Vorfällen',
        category: 'organizational',
        priority: 'high',
        euAiActArticle: 'Art. 62',
      },
      {
        title: 'Lieferanten-Management',
        description: 'Prozesse für das Management von KI-Lieferanten',
        category: 'organizational',
        priority: 'medium',
      },
    ],
  },
  {
    id: 'monitoring-ops',
    name: 'Monitoring & Operations',
    description: 'Anforderungen für kontinuierliches Monitoring',
    category: 'monitoring',
    items: [
      {
        title: 'Post-Market-Monitoring einrichten',
        description: 'System zur Überwachung nach Markteinführung',
        category: 'monitoring',
        priority: 'critical',
        euAiActArticle: 'Art. 61',
        subItems: [
          { id: 'sub1', title: 'Monitoring-Metriken definieren', completed: false },
          { id: 'sub2', title: 'Alerting-System einrichten', completed: false },
          { id: 'sub3', title: 'Reporting-Prozess etablieren', completed: false },
        ],
      },
      {
        title: 'Performance-Monitoring',
        description: 'Kontinuierliche Überwachung der Systemleistung',
        category: 'monitoring',
        priority: 'high',
        subItems: [
          { id: 'sub1', title: 'KPIs festlegen', completed: false },
          { id: 'sub2', title: 'Dashboards erstellen', completed: false },
          { id: 'sub3', title: 'Schwellenwerte definieren', completed: false },
        ],
      },
      {
        title: 'Drift-Detection implementieren',
        description: 'Erkennung von Modell- und Datendrift',
        category: 'monitoring',
        priority: 'high',
      },
      {
        title: 'Feedback-Mechanismus',
        description: 'System zur Erfassung von Nutzerfeedback',
        category: 'monitoring',
        priority: 'medium',
      },
      {
        title: 'Audit-Logging aktivieren',
        description: 'Vollständiges Logging für Audit-Zwecke',
        category: 'monitoring',
        priority: 'high',
        euAiActArticle: 'Art. 12',
      },
    ],
  },
  {
    id: 'cert-conformity',
    name: 'Konformitätsbewertung',
    description: 'Checkliste für die Konformitätsbewertung',
    category: 'certification',
    riskLevel: 'high',
    items: [
      {
        title: 'Technische Dokumentation vervollständigen',
        description: 'Alle erforderlichen technischen Dokumente erstellen',
        category: 'certification',
        priority: 'critical',
        euAiActArticle: 'Art. 11',
        subItems: [
          { id: 'sub1', title: 'Systembeschreibung finalisieren', completed: false },
          { id: 'sub2', title: 'Testberichte zusammenstellen', completed: false },
          { id: 'sub3', title: 'Risikobewertung abschließen', completed: false },
        ],
      },
      {
        title: 'Konformitätsbewertungsverfahren wählen',
        description: 'Auswahl des geeigneten Bewertungsverfahrens',
        category: 'certification',
        priority: 'high',
        euAiActArticle: 'Art. 43',
      },
      {
        title: 'Interne Konformitätsprüfung',
        description: 'Durchführung einer internen Prüfung',
        category: 'certification',
        priority: 'high',
        euAiActArticle: 'Art. 43(2)',
      },
      {
        title: 'EU-Konformitätserklärung erstellen',
        description: 'Erstellung der offiziellen Konformitätserklärung',
        category: 'certification',
        priority: 'critical',
        euAiActArticle: 'Art. 47',
      },
      {
        title: 'CE-Kennzeichnung anbringen',
        description: 'Anbringung der CE-Kennzeichnung am System',
        category: 'certification',
        priority: 'critical',
        euAiActArticle: 'Art. 48',
      },
      {
        title: 'EU-Datenbank-Registrierung',
        description: 'Registrierung in der EU-Datenbank',
        category: 'certification',
        priority: 'high',
        euAiActArticle: 'Art. 49',
      },
    ],
  },
];

// Generate unique ID
function generateId(): string {
  return `chk_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// Get all checklist templates
export function getChecklistTemplates(): ChecklistTemplate[] {
  return checklistTemplates;
}

// Get template by ID
export function getTemplateById(templateId: string): ChecklistTemplate | undefined {
  return checklistTemplates.find(t => t.id === templateId);
}

// Get templates by category
export function getTemplatesByCategory(category: ChecklistCategory): ChecklistTemplate[] {
  return checklistTemplates.filter(t => t.category === category);
}

// Create checklist from template
export function createChecklistFromTemplate(templateId: string, systemId?: number): Checklist | null {
  const template = getTemplateById(templateId);
  if (!template) return null;
  
  const items: ChecklistItem[] = template.items.map(item => ({
    ...item,
    id: generateId(),
    status: 'pending' as ChecklistItemStatus,
    linkedSystemId: systemId,
    subItems: item.subItems?.map(sub => ({
      ...sub,
      id: generateId(),
      completed: false,
    })),
  }));
  
  return {
    id: generateId(),
    name: template.name,
    description: template.description,
    category: template.category,
    items,
    createdAt: new Date(),
    updatedAt: new Date(),
    progress: calculateProgress(items),
  };
}

// Calculate progress
export function calculateProgress(items: ChecklistItem[]): Checklist['progress'] {
  const total = items.length;
  const completed = items.filter(i => i.status === 'completed').length;
  const inProgress = items.filter(i => i.status === 'in_progress').length;
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
  
  return { total, completed, inProgress, percentage };
}

// Update checklist item status
export function updateItemStatus(
  checklist: Checklist,
  itemId: string,
  status: ChecklistItemStatus,
  completedBy?: string
): Checklist {
  const updatedItems = checklist.items.map(item => {
    if (item.id === itemId) {
      return {
        ...item,
        status,
        completedAt: status === 'completed' ? new Date() : undefined,
        completedBy: status === 'completed' ? completedBy : undefined,
      };
    }
    return item;
  });
  
  return {
    ...checklist,
    items: updatedItems,
    updatedAt: new Date(),
    progress: calculateProgress(updatedItems),
  };
}

// Update sub-item completion
export function updateSubItemCompletion(
  checklist: Checklist,
  itemId: string,
  subItemId: string,
  completed: boolean
): Checklist {
  const updatedItems = checklist.items.map(item => {
    if (item.id === itemId && item.subItems) {
      const updatedSubItems = item.subItems.map(sub => {
        if (sub.id === subItemId) {
          return {
            ...sub,
            completed,
            completedAt: completed ? new Date() : undefined,
          };
        }
        return sub;
      });
      
      // Auto-update parent status based on sub-items
      const allCompleted = updatedSubItems.every(s => s.completed);
      const someCompleted = updatedSubItems.some(s => s.completed);
      
      return {
        ...item,
        subItems: updatedSubItems,
        status: allCompleted ? 'completed' as ChecklistItemStatus : someCompleted ? 'in_progress' as ChecklistItemStatus : item.status,
        completedAt: allCompleted ? new Date() : undefined,
      };
    }
    return item;
  });
  
  return {
    ...checklist,
    items: updatedItems,
    updatedAt: new Date(),
    progress: calculateProgress(updatedItems),
  };
}

// Get category name in German
export function getCategoryName(category: ChecklistCategory): string {
  const names: Record<ChecklistCategory, string> = {
    documentation: 'Dokumentation',
    risk_assessment: 'Risikobewertung',
    technical: 'Technisch',
    organizational: 'Organisatorisch',
    monitoring: 'Monitoring',
    certification: 'Zertifizierung',
  };
  return names[category];
}

// Get priority name in German
export function getPriorityName(priority: ChecklistPriority): string {
  const names: Record<ChecklistPriority, string> = {
    critical: 'Kritisch',
    high: 'Hoch',
    medium: 'Mittel',
    low: 'Niedrig',
  };
  return names[priority];
}

// Get status name in German
export function getStatusName(status: ChecklistItemStatus): string {
  const names: Record<ChecklistItemStatus, string> = {
    pending: 'Ausstehend',
    in_progress: 'In Bearbeitung',
    completed: 'Abgeschlossen',
    not_applicable: 'Nicht zutreffend',
  };
  return names[status];
}

// Get overall compliance status
export function getOverallComplianceStatus(checklists: Checklist[]): {
  totalItems: number;
  completedItems: number;
  overallPercentage: number;
  byCategory: Record<ChecklistCategory, { total: number; completed: number; percentage: number }>;
} {
  const byCategory: Record<ChecklistCategory, { total: number; completed: number; percentage: number }> = {
    documentation: { total: 0, completed: 0, percentage: 0 },
    risk_assessment: { total: 0, completed: 0, percentage: 0 },
    technical: { total: 0, completed: 0, percentage: 0 },
    organizational: { total: 0, completed: 0, percentage: 0 },
    monitoring: { total: 0, completed: 0, percentage: 0 },
    certification: { total: 0, completed: 0, percentage: 0 },
  };
  
  let totalItems = 0;
  let completedItems = 0;
  
  for (const checklist of checklists) {
    for (const item of checklist.items) {
      totalItems++;
      byCategory[item.category].total++;
      
      if (item.status === 'completed') {
        completedItems++;
        byCategory[item.category].completed++;
      }
    }
  }
  
  // Calculate percentages
  for (const category of Object.keys(byCategory) as ChecklistCategory[]) {
    const cat = byCategory[category];
    cat.percentage = cat.total > 0 ? Math.round((cat.completed / cat.total) * 100) : 0;
  }
  
  return {
    totalItems,
    completedItems,
    overallPercentage: totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0,
    byCategory,
  };
}
