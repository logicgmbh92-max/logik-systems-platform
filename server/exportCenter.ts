/**
 * Export Center Service
 * Central hub for all exports (PDF reports, CSV data, audit logs)
 */

export type ExportFormat = 'pdf' | 'csv' | 'json' | 'xlsx';
export type ExportType = 'ai_systems' | 'compliance_checks' | 'audit_trail' | 'risk_assessments' | 'certifications' | 'alerts' | 'calendar_events' | 'full_report';

export interface ExportRequest {
  id: string;
  type: ExportType;
  format: ExportFormat;
  userId: number;
  filters?: ExportFilters;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  createdAt: Date;
  completedAt?: Date;
  fileUrl?: string;
  fileSize?: number;
  error?: string;
}

export interface ExportFilters {
  dateFrom?: Date;
  dateTo?: Date;
  systemIds?: number[];
  riskLevels?: string[];
  categories?: string[];
  includeArchived?: boolean;
}

export interface ExportTemplate {
  id: string;
  name: string;
  description: string;
  type: ExportType;
  availableFormats: ExportFormat[];
  fields: ExportField[];
  icon: string;
}

export interface ExportField {
  key: string;
  label: string;
  included: boolean;
  required: boolean;
}

// Generate unique ID
function generateId(): string {
  return `exp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// Export templates
const exportTemplates: ExportTemplate[] = [
  {
    id: 'ai_systems',
    name: 'KI-Systeme',
    description: 'Export aller registrierten KI-Systeme mit Details',
    type: 'ai_systems',
    availableFormats: ['csv', 'json', 'xlsx', 'pdf'],
    icon: '🤖',
    fields: [
      { key: 'id', label: 'System-ID', included: true, required: true },
      { key: 'name', label: 'Name', included: true, required: true },
      { key: 'description', label: 'Beschreibung', included: true, required: false },
      { key: 'riskLevel', label: 'Risikostufe', included: true, required: true },
      { key: 'category', label: 'Kategorie', included: true, required: false },
      { key: 'status', label: 'Status', included: true, required: true },
      { key: 'complianceScore', label: 'Compliance-Score', included: true, required: false },
      { key: 'createdAt', label: 'Erstellt am', included: true, required: false },
      { key: 'updatedAt', label: 'Aktualisiert am', included: true, required: false },
      { key: 'owner', label: 'Verantwortlicher', included: true, required: false },
    ],
  },
  {
    id: 'compliance_checks',
    name: 'Compliance-Prüfungen',
    description: 'Export aller durchgeführten Compliance-Prüfungen',
    type: 'compliance_checks',
    availableFormats: ['csv', 'json', 'xlsx', 'pdf'],
    icon: '✅',
    fields: [
      { key: 'id', label: 'Prüfungs-ID', included: true, required: true },
      { key: 'systemName', label: 'System', included: true, required: true },
      { key: 'checkDate', label: 'Prüfdatum', included: true, required: true },
      { key: 'result', label: 'Ergebnis', included: true, required: true },
      { key: 'score', label: 'Score', included: true, required: false },
      { key: 'findings', label: 'Befunde', included: true, required: false },
      { key: 'recommendations', label: 'Empfehlungen', included: true, required: false },
      { key: 'checkedBy', label: 'Geprüft von', included: true, required: false },
    ],
  },
  {
    id: 'audit_trail',
    name: 'Audit-Trail',
    description: 'Vollständiger Audit-Trail aller Änderungen',
    type: 'audit_trail',
    availableFormats: ['csv', 'json', 'xlsx'],
    icon: '📋',
    fields: [
      { key: 'id', label: 'Eintrag-ID', included: true, required: true },
      { key: 'timestamp', label: 'Zeitstempel', included: true, required: true },
      { key: 'action', label: 'Aktion', included: true, required: true },
      { key: 'entityType', label: 'Entitätstyp', included: true, required: true },
      { key: 'entityId', label: 'Entitäts-ID', included: true, required: false },
      { key: 'userId', label: 'Benutzer-ID', included: true, required: false },
      { key: 'userName', label: 'Benutzername', included: true, required: false },
      { key: 'oldValue', label: 'Alter Wert', included: true, required: false },
      { key: 'newValue', label: 'Neuer Wert', included: true, required: false },
      { key: 'ipAddress', label: 'IP-Adresse', included: true, required: false },
    ],
  },
  {
    id: 'risk_assessments',
    name: 'Risikobewertungen',
    description: 'Export aller Risikobewertungen',
    type: 'risk_assessments',
    availableFormats: ['csv', 'json', 'xlsx', 'pdf'],
    icon: '⚠️',
    fields: [
      { key: 'id', label: 'Bewertungs-ID', included: true, required: true },
      { key: 'systemName', label: 'System', included: true, required: true },
      { key: 'assessmentDate', label: 'Bewertungsdatum', included: true, required: true },
      { key: 'riskLevel', label: 'Risikostufe', included: true, required: true },
      { key: 'riskScore', label: 'Risiko-Score', included: true, required: false },
      { key: 'identifiedRisks', label: 'Identifizierte Risiken', included: true, required: false },
      { key: 'mitigations', label: 'Minderungsmaßnahmen', included: true, required: false },
      { key: 'assessedBy', label: 'Bewertet von', included: true, required: false },
    ],
  },
  {
    id: 'certifications',
    name: 'Zertifizierungen',
    description: 'Export aller Zertifizierungsdaten',
    type: 'certifications',
    availableFormats: ['csv', 'json', 'xlsx', 'pdf'],
    icon: '🏆',
    fields: [
      { key: 'id', label: 'Zertifizierungs-ID', included: true, required: true },
      { key: 'systemName', label: 'System', included: true, required: true },
      { key: 'certType', label: 'Zertifizierungstyp', included: true, required: true },
      { key: 'status', label: 'Status', included: true, required: true },
      { key: 'issuedDate', label: 'Ausstellungsdatum', included: false, required: false },
      { key: 'expiryDate', label: 'Ablaufdatum', included: false, required: false },
      { key: 'notifiedBody', label: 'Benannte Stelle', included: true, required: false },
      { key: 'certificateNumber', label: 'Zertifikatsnummer', included: true, required: false },
    ],
  },
  {
    id: 'alerts',
    name: 'Alerts & Warnungen',
    description: 'Export aller Alerts und Warnungen',
    type: 'alerts',
    availableFormats: ['csv', 'json', 'xlsx'],
    icon: '🔔',
    fields: [
      { key: 'id', label: 'Alert-ID', included: true, required: true },
      { key: 'timestamp', label: 'Zeitstempel', included: true, required: true },
      { key: 'type', label: 'Typ', included: true, required: true },
      { key: 'severity', label: 'Schweregrad', included: true, required: true },
      { key: 'message', label: 'Nachricht', included: true, required: true },
      { key: 'systemName', label: 'System', included: true, required: false },
      { key: 'resolved', label: 'Gelöst', included: true, required: false },
      { key: 'resolvedAt', label: 'Gelöst am', included: false, required: false },
    ],
  },
  {
    id: 'calendar_events',
    name: 'Kalender-Ereignisse',
    description: 'Export aller Compliance-Termine und Fristen',
    type: 'calendar_events',
    availableFormats: ['csv', 'json', 'xlsx'],
    icon: '📅',
    fields: [
      { key: 'id', label: 'Ereignis-ID', included: true, required: true },
      { key: 'title', label: 'Titel', included: true, required: true },
      { key: 'date', label: 'Datum', included: true, required: true },
      { key: 'type', label: 'Typ', included: true, required: true },
      { key: 'priority', label: 'Priorität', included: true, required: false },
      { key: 'systemName', label: 'System', included: false, required: false },
      { key: 'description', label: 'Beschreibung', included: true, required: false },
      { key: 'completed', label: 'Abgeschlossen', included: true, required: false },
    ],
  },
  {
    id: 'full_report',
    name: 'Vollständiger Compliance-Bericht',
    description: 'Umfassender Bericht mit allen Compliance-Daten',
    type: 'full_report',
    availableFormats: ['pdf'],
    icon: '📊',
    fields: [
      { key: 'summary', label: 'Zusammenfassung', included: true, required: true },
      { key: 'systems', label: 'KI-Systeme', included: true, required: true },
      { key: 'riskAssessments', label: 'Risikobewertungen', included: true, required: true },
      { key: 'complianceChecks', label: 'Compliance-Prüfungen', included: true, required: true },
      { key: 'certifications', label: 'Zertifizierungen', included: true, required: false },
      { key: 'alerts', label: 'Alerts', included: true, required: false },
      { key: 'recommendations', label: 'Empfehlungen', included: true, required: true },
    ],
  },
];

// Get all export templates
export function getExportTemplates(): ExportTemplate[] {
  return exportTemplates;
}

// Get template by type
export function getTemplateByType(type: ExportType): ExportTemplate | undefined {
  return exportTemplates.find(t => t.type === type);
}

// Create export request
export function createExportRequest(
  type: ExportType,
  format: ExportFormat,
  userId: number,
  filters?: ExportFilters
): ExportRequest {
  return {
    id: generateId(),
    type,
    format,
    userId,
    filters,
    status: 'pending',
    createdAt: new Date(),
  };
}

// Generate CSV content
export function generateCSV(data: Record<string, unknown>[], fields: ExportField[]): string {
  const includedFields = fields.filter(f => f.included);
  const headers = includedFields.map(f => f.label).join(',');
  
  const rows = data.map(item => {
    return includedFields.map(field => {
      const value = item[field.key];
      if (value === null || value === undefined) return '';
      if (typeof value === 'string' && value.includes(',')) {
        return `"${value.replace(/"/g, '""')}"`;
      }
      if (value instanceof Date) {
        return value.toISOString();
      }
      return String(value);
    }).join(',');
  });
  
  return [headers, ...rows].join('\n');
}

// Generate JSON content
export function generateJSON(data: Record<string, unknown>[], fields: ExportField[]): string {
  const includedFields = fields.filter(f => f.included);
  const filteredData = data.map(item => {
    const filtered: Record<string, unknown> = {};
    for (const field of includedFields) {
      filtered[field.key] = item[field.key];
    }
    return filtered;
  });
  
  return JSON.stringify(filteredData, null, 2);
}

// Get export type name in German
export function getExportTypeName(type: ExportType): string {
  const names: Record<ExportType, string> = {
    ai_systems: 'KI-Systeme',
    compliance_checks: 'Compliance-Prüfungen',
    audit_trail: 'Audit-Trail',
    risk_assessments: 'Risikobewertungen',
    certifications: 'Zertifizierungen',
    alerts: 'Alerts & Warnungen',
    calendar_events: 'Kalender-Ereignisse',
    full_report: 'Vollständiger Bericht',
  };
  return names[type];
}

// Get format name
export function getFormatName(format: ExportFormat): string {
  const names: Record<ExportFormat, string> = {
    pdf: 'PDF',
    csv: 'CSV',
    json: 'JSON',
    xlsx: 'Excel (XLSX)',
  };
  return names[format];
}

// Get recent exports (mock)
export async function getRecentExports(userId: number, limit: number = 10): Promise<ExportRequest[]> {
  // Mock data - in real implementation, fetch from database
  return [
    {
      id: 'exp_1',
      type: 'ai_systems' as ExportType,
      format: 'csv' as ExportFormat,
      userId,
      status: 'completed' as const,
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
      completedAt: new Date(Date.now() - 2 * 60 * 60 * 1000 + 5000),
      fileUrl: '/exports/ai_systems_2024.csv',
      fileSize: 15420,
    },
    {
      id: 'exp_2',
      type: 'full_report' as ExportType,
      format: 'pdf' as ExportFormat,
      userId,
      status: 'completed' as const,
      createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
      completedAt: new Date(Date.now() - 24 * 60 * 60 * 1000 + 30000),
      fileUrl: '/exports/compliance_report_2024.pdf',
      fileSize: 245000,
    },
    {
      id: 'exp_3',
      type: 'audit_trail' as ExportType,
      format: 'json' as ExportFormat,
      userId,
      status: 'completed' as const,
      createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      completedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000 + 10000),
      fileUrl: '/exports/audit_trail_dec2024.json',
      fileSize: 89500,
    },
  ].slice(0, limit);
}

// Format file size
export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
