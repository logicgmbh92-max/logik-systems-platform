/**
 * Bulk Import Service for AI Systems
 * CSV/Excel import for fast onboarding of multiple systems
 */

export type ImportFormat = 'csv' | 'xlsx' | 'json';
export type ImportStatus = 'pending' | 'validating' | 'importing' | 'completed' | 'failed' | 'partial';

export interface ImportField {
  name: string;
  label: string;
  required: boolean;
  type: 'string' | 'number' | 'date' | 'enum';
  enumValues?: string[];
  description: string;
  example: string;
}

export interface ImportRow {
  rowNumber: number;
  data: Record<string, any>;
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export interface ImportResult {
  id: string;
  userId: number;
  filename: string;
  format: ImportFormat;
  status: ImportStatus;
  totalRows: number;
  validRows: number;
  invalidRows: number;
  importedRows: number;
  skippedRows: number;
  errors: ImportError[];
  warnings: string[];
  startedAt: Date;
  completedAt?: Date;
}

export interface ImportError {
  row: number;
  field: string;
  message: string;
  value?: any;
}

// Define import fields for AI systems
export const AI_SYSTEM_IMPORT_FIELDS: ImportField[] = [
  {
    name: 'name',
    label: 'Name',
    required: true,
    type: 'string',
    description: 'Name des KI-Systems',
    example: 'ChatBot Pro',
  },
  {
    name: 'description',
    label: 'Beschreibung',
    required: false,
    type: 'string',
    description: 'Kurze Beschreibung des Systems',
    example: 'Kundenservice-Chatbot mit NLP',
  },
  {
    name: 'purpose',
    label: 'Verwendungszweck',
    required: true,
    type: 'string',
    description: 'Hauptzweck des KI-Systems',
    example: 'Automatisierte Kundenbetreuung',
  },
  {
    name: 'riskLevel',
    label: 'Risikostufe',
    required: false,
    type: 'enum',
    enumValues: ['minimal', 'limited', 'high', 'unacceptable'],
    description: 'EU AI Act Risikokategorie',
    example: 'limited',
  },
  {
    name: 'provider',
    label: 'Anbieter',
    required: false,
    type: 'string',
    description: 'Hersteller oder Anbieter',
    example: 'OpenAI',
  },
  {
    name: 'version',
    label: 'Version',
    required: false,
    type: 'string',
    description: 'Versionsnummer',
    example: '2.0.1',
  },
  {
    name: 'deploymentDate',
    label: 'Einsatzdatum',
    required: false,
    type: 'date',
    description: 'Datum der Inbetriebnahme (YYYY-MM-DD)',
    example: '2024-01-15',
  },
  {
    name: 'department',
    label: 'Abteilung',
    required: false,
    type: 'string',
    description: 'Verantwortliche Abteilung',
    example: 'Kundenservice',
  },
  {
    name: 'responsiblePerson',
    label: 'Verantwortlicher',
    required: false,
    type: 'string',
    description: 'Name des Verantwortlichen',
    example: 'Max Mustermann',
  },
  {
    name: 'tags',
    label: 'Tags',
    required: false,
    type: 'string',
    description: 'Komma-getrennte Tags',
    example: 'chatbot,nlp,kundenservice',
  },
];

// Generate unique ID
function generateId(): string {
  return `imp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// Get import fields
export function getImportFields(): ImportField[] {
  return AI_SYSTEM_IMPORT_FIELDS;
}

// Get required fields
export function getRequiredFields(): ImportField[] {
  return AI_SYSTEM_IMPORT_FIELDS.filter(f => f.required);
}

// Generate CSV template
export function generateCSVTemplate(): string {
  const headers = AI_SYSTEM_IMPORT_FIELDS.map(f => f.name).join(',');
  const examples = AI_SYSTEM_IMPORT_FIELDS.map(f => `"${f.example}"`).join(',');
  return `${headers}\n${examples}`;
}

// Validate row data
export function validateRow(data: Record<string, any>, rowNumber: number): ImportRow {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Check required fields
  for (const field of AI_SYSTEM_IMPORT_FIELDS) {
    const value = data[field.name];
    
    if (field.required && (!value || value.toString().trim() === '')) {
      errors.push(`${field.label} ist erforderlich`);
    }
    
    if (value && field.type === 'enum' && field.enumValues) {
      if (!field.enumValues.includes(value.toString().toLowerCase())) {
        errors.push(`${field.label}: Ungültiger Wert "${value}". Erlaubt: ${field.enumValues.join(', ')}`);
      }
    }
    
    if (value && field.type === 'date') {
      const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
      if (!dateRegex.test(value.toString())) {
        warnings.push(`${field.label}: Datumsformat sollte YYYY-MM-DD sein`);
      }
    }
  }

  // Check for duplicate detection hint
  if (data.name && data.name.length < 3) {
    warnings.push('Name sollte mindestens 3 Zeichen haben');
  }

  return {
    rowNumber,
    data,
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

// Parse CSV content
export function parseCSV(content: string): Record<string, any>[] {
  const lines = content.split('\n').filter(line => line.trim());
  if (lines.length < 2) return [];

  const headers = lines[0].split(',').map(h => h.trim().replace(/^"|"$/g, ''));
  const rows: Record<string, any>[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseCSVLine(lines[i]);
    const row: Record<string, any> = {};
    
    headers.forEach((header, index) => {
      row[header] = values[index] || '';
    });
    
    rows.push(row);
  }

  return rows;
}

// Parse a single CSV line (handles quoted values)
function parseCSVLine(line: string): string[] {
  const values: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      values.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  
  values.push(current.trim());
  return values;
}

// Create import result
export function createImportResult(
  userId: number,
  filename: string,
  format: ImportFormat,
  rows: ImportRow[]
): ImportResult {
  const validRows = rows.filter(r => r.valid);
  const invalidRows = rows.filter(r => !r.valid);
  
  const errors: ImportError[] = [];
  for (const row of invalidRows) {
    for (const error of row.errors) {
      errors.push({
        row: row.rowNumber,
        field: '',
        message: error,
      });
    }
  }

  const warnings: string[] = [];
  for (const row of rows) {
    for (const warning of row.warnings) {
      warnings.push(`Zeile ${row.rowNumber}: ${warning}`);
    }
  }

  return {
    id: generateId(),
    userId,
    filename,
    format,
    status: invalidRows.length === 0 ? 'completed' : invalidRows.length === rows.length ? 'failed' : 'partial',
    totalRows: rows.length,
    validRows: validRows.length,
    invalidRows: invalidRows.length,
    importedRows: validRows.length,
    skippedRows: invalidRows.length,
    errors,
    warnings,
    startedAt: new Date(),
    completedAt: new Date(),
  };
}

// Get status name in German
export function getStatusName(status: ImportStatus): string {
  const names: Record<ImportStatus, string> = {
    pending: 'Ausstehend',
    validating: 'Wird validiert',
    importing: 'Wird importiert',
    completed: 'Abgeschlossen',
    failed: 'Fehlgeschlagen',
    partial: 'Teilweise importiert',
  };
  return names[status];
}

// Get status color
export function getStatusColor(status: ImportStatus): string {
  const colors: Record<ImportStatus, string> = {
    pending: 'gray',
    validating: 'blue',
    importing: 'blue',
    completed: 'green',
    failed: 'red',
    partial: 'yellow',
  };
  return colors[status];
}
