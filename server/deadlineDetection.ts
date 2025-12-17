/**
 * Automatic Deadline Detection Service
 * AI-based detection of compliance deadlines from documents
 */

import { invokeLLM } from './_core/llm';
import { createDeadline, DeadlineType } from './complianceCalendar';

export interface DetectedDeadline {
  title: string;
  description: string;
  deadlineType: DeadlineType;
  dueDate: string;
  confidence: number;
  sourceText: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
}

export interface DeadlineDetectionResult {
  deadlines: DetectedDeadline[];
  documentSummary: string;
  totalDetected: number;
}

// Detect deadlines from document text
export async function detectDeadlinesFromText(
  documentText: string,
  documentTitle?: string
): Promise<DeadlineDetectionResult> {
  const systemPrompt = `Du bist ein Experte für EU AI Act Compliance und Fristenmanagement.
Analysiere den folgenden Dokumenttext und extrahiere alle relevanten Compliance-Fristen und Deadlines.

Für jede erkannte Frist gib folgende Informationen zurück:
- title: Kurzer, beschreibender Titel der Frist
- description: Detaillierte Beschreibung was zu tun ist
- deadlineType: Eine der folgenden Kategorien:
  - certification_renewal: Zertifizierungserneuerung
  - audit_due: Audit fällig
  - documentation_update: Dokumentationsaktualisierung
  - risk_assessment_review: Risikobewertungs-Review
  - incident_report: Vorfallbericht
  - regulatory_deadline: Regulatorische Frist
  - custom: Sonstige Frist
- dueDate: Datum im Format YYYY-MM-DD (wenn kein genaues Datum, schätze basierend auf Kontext)
- confidence: Konfidenz der Erkennung (0.0 bis 1.0)
- sourceText: Der relevante Textausschnitt aus dem Dokument
- priority: low, medium, high oder critical basierend auf Wichtigkeit

Antworte im JSON-Format:
{
  "deadlines": [...],
  "documentSummary": "Kurze Zusammenfassung des Dokuments",
  "totalDetected": Anzahl
}`;

  const userPrompt = documentTitle 
    ? `Dokument: ${documentTitle}\n\nInhalt:\n${documentText}`
    : documentText;

  try {
    const response = await invokeLLM({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: 'deadline_detection',
          strict: true,
          schema: {
            type: 'object',
            properties: {
              deadlines: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    title: { type: 'string' },
                    description: { type: 'string' },
                    deadlineType: { 
                      type: 'string',
                      enum: ['certification_renewal', 'audit_due', 'documentation_update', 'risk_assessment_review', 'incident_report', 'regulatory_deadline', 'custom']
                    },
                    dueDate: { type: 'string' },
                    confidence: { type: 'number' },
                    sourceText: { type: 'string' },
                    priority: { 
                      type: 'string',
                      enum: ['low', 'medium', 'high', 'critical']
                    },
                  },
                  required: ['title', 'description', 'deadlineType', 'dueDate', 'confidence', 'sourceText', 'priority'],
                  additionalProperties: false,
                },
              },
              documentSummary: { type: 'string' },
              totalDetected: { type: 'integer' },
            },
            required: ['deadlines', 'documentSummary', 'totalDetected'],
            additionalProperties: false,
          },
        },
      },
    });

    const content = response.choices[0]?.message?.content;
    if (!content || typeof content !== 'string') {
      return { deadlines: [], documentSummary: '', totalDetected: 0 };
    }

    return JSON.parse(content) as DeadlineDetectionResult;
  } catch (error) {
    console.error('Deadline detection error:', error);
    return { deadlines: [], documentSummary: '', totalDetected: 0 };
  }
}

// Detect deadlines from document analysis result
export async function detectDeadlinesFromAnalysis(
  analysisId: number,
  documentContent: string,
  documentName: string
): Promise<DeadlineDetectionResult> {
  return detectDeadlinesFromText(documentContent, documentName);
}

// Import detected deadlines into calendar
export async function importDetectedDeadlines(
  userId: number,
  deadlines: DetectedDeadline[],
  aiSystemId?: number,
  minConfidence: number = 0.7
): Promise<{ imported: number; skipped: number }> {
  let imported = 0;
  let skipped = 0;

  for (const deadline of deadlines) {
    if (deadline.confidence < minConfidence) {
      skipped++;
      continue;
    }

    try {
      const dueDate = new Date(deadline.dueDate);
      
      // Skip if date is in the past
      if (dueDate < new Date()) {
        skipped++;
        continue;
      }

      await createDeadline({
        userId,
        aiSystemId,
        title: deadline.title,
        description: deadline.description,
        deadlineType: deadline.deadlineType,
        dueDate,
        priority: deadline.priority,
        reminderDays: deadline.priority === 'critical' ? 14 : deadline.priority === 'high' ? 7 : 3,
      });

      imported++;
    } catch (error) {
      console.error('Failed to import deadline:', error);
      skipped++;
    }
  }

  return { imported, skipped };
}

// Analyze regulation text for deadlines
export async function analyzeRegulationDeadlines(
  regulationText: string,
  regulationTitle: string
): Promise<DeadlineDetectionResult> {
  const systemPrompt = `Du bist ein Experte für EU AI Act und regulatorische Fristen.
Analysiere den folgenden Regulierungstext und extrahiere alle Compliance-Fristen.

Achte besonders auf:
- Übergangsfristen
- Implementierungsdeadlines
- Berichtspflichten
- Zertifizierungsanforderungen
- Audit-Termine

Für relative Fristen (z.B. "innerhalb von 6 Monaten nach Inkrafttreten"), berechne das konkrete Datum basierend auf dem EU AI Act Inkrafttreten (August 2024).

Antworte im JSON-Format mit deadlines, documentSummary und totalDetected.`;

  return detectDeadlinesFromText(regulationText, regulationTitle);
}

// Get common EU AI Act deadlines
export function getStandardEUAIActDeadlines(): DetectedDeadline[] {
  const baseDate = new Date('2024-08-01'); // EU AI Act entry into force
  
  return [
    {
      title: 'Verbot unakzeptabler KI-Systeme',
      description: 'Alle als unakzeptabel eingestuften KI-Systeme müssen außer Betrieb genommen werden',
      deadlineType: 'regulatory_deadline',
      dueDate: addMonths(baseDate, 6).toISOString().split('T')[0],
      confidence: 1.0,
      sourceText: 'Art. 5 EU AI Act - Verbotene Praktiken',
      priority: 'critical',
    },
    {
      title: 'GPAI-Modell Compliance',
      description: 'General Purpose AI Modelle müssen die Transparenzanforderungen erfüllen',
      deadlineType: 'regulatory_deadline',
      dueDate: addMonths(baseDate, 12).toISOString().split('T')[0],
      confidence: 1.0,
      sourceText: 'Art. 52 EU AI Act - GPAI Anforderungen',
      priority: 'high',
    },
    {
      title: 'Hochrisiko-KI Vollständige Compliance',
      description: 'Alle Hochrisiko-KI-Systeme müssen vollständig compliant sein',
      deadlineType: 'regulatory_deadline',
      dueDate: addMonths(baseDate, 24).toISOString().split('T')[0],
      confidence: 1.0,
      sourceText: 'Art. 6 EU AI Act - Hochrisiko-Klassifizierung',
      priority: 'critical',
    },
    {
      title: 'Erste Risikobewertung durchführen',
      description: 'Initiale Risikobewertung aller KI-Systeme gemäß EU AI Act',
      deadlineType: 'risk_assessment_review',
      dueDate: addMonths(baseDate, 6).toISOString().split('T')[0],
      confidence: 0.9,
      sourceText: 'Best Practice - Frühzeitige Compliance-Vorbereitung',
      priority: 'high',
    },
    {
      title: 'Technische Dokumentation erstellen',
      description: 'Vollständige technische Dokumentation für alle Hochrisiko-KI-Systeme',
      deadlineType: 'documentation_update',
      dueDate: addMonths(baseDate, 18).toISOString().split('T')[0],
      confidence: 0.9,
      sourceText: 'Anhang IV EU AI Act - Technische Dokumentation',
      priority: 'high',
    },
  ];
}

// Helper function to add months to a date
function addMonths(date: Date, months: number): Date {
  const result = new Date(date);
  result.setMonth(result.getMonth() + months);
  return result;
}
