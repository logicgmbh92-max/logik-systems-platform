/**
 * KI-gestützte Dokumentenanalyse Service
 * Analysiert Verträge und Policies auf EU AI Act Compliance-Lücken
 */

import { db } from './db';
import { documentAnalysis } from '../drizzle/schema';
import { eq, and, desc } from 'drizzle-orm';
import { invokeLLM } from './_core/llm';

// Document types with their specific analysis focus
const DOCUMENT_TYPE_PROMPTS = {
  contract: `Analysiere diesen Vertrag auf EU AI Act Compliance. Fokussiere auf:
- Haftungsklauseln für KI-Systeme
- Datenschutz und Datenverarbeitung
- Transparenzanforderungen
- Verantwortlichkeiten bei KI-Entscheidungen
- Risikomanagement-Klauseln`,

  policy: `Analysiere diese Policy auf EU AI Act Compliance. Fokussiere auf:
- Governance-Strukturen für KI
- Risikobewertungsprozesse
- Menschliche Aufsicht
- Dokumentationsanforderungen
- Schulungs- und Kompetenzanforderungen`,

  technical_doc: `Analysiere diese technische Dokumentation auf EU AI Act Compliance. Fokussiere auf:
- Systemarchitektur und Transparenz
- Datenqualität und -management
- Robustheit und Cybersicherheit
- Genauigkeit und Leistungsmetriken
- Logging und Nachverfolgbarkeit`,

  risk_assessment: `Analysiere diese Risikobewertung auf EU AI Act Compliance. Fokussiere auf:
- Vollständigkeit der Risikoidentifikation
- Angemessenheit der Risikominderungsmaßnahmen
- Übereinstimmung mit EU AI Act Risikoklassen
- Dokumentation der Bewertungsmethodik
- Regelmäßige Überprüfungsprozesse`,

  audit_report: `Analysiere diesen Audit-Bericht auf EU AI Act Compliance. Fokussiere auf:
- Abdeckung aller relevanten Anforderungen
- Identifizierte Mängel und deren Schwere
- Empfohlene Korrekturmaßnahmen
- Zeitrahmen für Behebung
- Follow-up-Prozesse`,

  other: `Analysiere dieses Dokument auf EU AI Act Compliance. Identifiziere:
- Relevante Compliance-Aspekte
- Potenzielle Lücken oder Risiken
- Verbesserungsempfehlungen
- Fehlende Dokumentation`,
};

export interface AnalysisResult {
  complianceScore: number;
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  findings: Finding[];
  recommendations: Recommendation[];
  extractedClauses: ExtractedClause[];
}

export interface Finding {
  id: string;
  category: string;
  severity: 'info' | 'warning' | 'error' | 'critical';
  title: string;
  description: string;
  articleReference?: string;
  location?: string;
}

export interface Recommendation {
  id: string;
  priority: 'low' | 'medium' | 'high';
  title: string;
  description: string;
  actionItems: string[];
  estimatedEffort?: string;
}

export interface ExtractedClause {
  id: string;
  type: string;
  text: string;
  relevance: string;
  complianceStatus: 'compliant' | 'partial' | 'non-compliant' | 'unclear';
}

// Create a new document analysis
export async function createDocumentAnalysis(
  userId: number,
  data: {
    fileName: string;
    fileUrl: string;
    fileType: 'contract' | 'policy' | 'technical_doc' | 'risk_assessment' | 'audit_report' | 'other';
    fileSize?: number;
    aiSystemId?: number;
  }
) {
  const [result] = await db.insert(documentAnalysis).values({
    userId,
    ...data,
    status: 'pending',
  });

  return result.insertId;
}

// Get user's document analyses
export async function getUserDocumentAnalyses(userId: number) {
  return db
    .select()
    .from(documentAnalysis)
    .where(eq(documentAnalysis.userId, userId))
    .orderBy(desc(documentAnalysis.createdAt));
}

// Get single document analysis
export async function getDocumentAnalysis(id: number, userId: number) {
  const [result] = await db
    .select()
    .from(documentAnalysis)
    .where(and(eq(documentAnalysis.id, id), eq(documentAnalysis.userId, userId)))
    .limit(1);

  return result;
}

// Analyze document with AI
export async function analyzeDocument(
  documentId: number,
  documentContent: string,
  fileType: keyof typeof DOCUMENT_TYPE_PROMPTS
): Promise<AnalysisResult> {
  // Update status to processing
  await db
    .update(documentAnalysis)
    .set({ status: 'processing' })
    .where(eq(documentAnalysis.id, documentId));

  const startTime = Date.now();

  try {
    const systemPrompt = `Du bist ein Experte für EU AI Act Compliance. Analysiere das folgende Dokument und gib eine strukturierte Bewertung ab.

${DOCUMENT_TYPE_PROMPTS[fileType]}

Antworte im folgenden JSON-Format:
{
  "complianceScore": <0-100>,
  "riskLevel": "<low|medium|high|critical>",
  "findings": [
    {
      "id": "<unique-id>",
      "category": "<kategorie>",
      "severity": "<info|warning|error|critical>",
      "title": "<kurzer titel>",
      "description": "<beschreibung>",
      "articleReference": "<EU AI Act Artikel>",
      "location": "<stelle im dokument>"
    }
  ],
  "recommendations": [
    {
      "id": "<unique-id>",
      "priority": "<low|medium|high>",
      "title": "<kurzer titel>",
      "description": "<beschreibung>",
      "actionItems": ["<aktion 1>", "<aktion 2>"],
      "estimatedEffort": "<geschätzter aufwand>"
    }
  ],
  "extractedClauses": [
    {
      "id": "<unique-id>",
      "type": "<klauseltyp>",
      "text": "<relevanter text>",
      "relevance": "<relevanz für compliance>",
      "complianceStatus": "<compliant|partial|non-compliant|unclear>"
    }
  ]
}`;

    const response = await invokeLLM({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `Analysiere folgendes Dokument:\n\n${documentContent.slice(0, 15000)}` },
      ],
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: 'document_analysis',
          strict: true,
          schema: {
            type: 'object',
            properties: {
              complianceScore: { type: 'integer', minimum: 0, maximum: 100 },
              riskLevel: { type: 'string', enum: ['low', 'medium', 'high', 'critical'] },
              findings: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'string' },
                    category: { type: 'string' },
                    severity: { type: 'string', enum: ['info', 'warning', 'error', 'critical'] },
                    title: { type: 'string' },
                    description: { type: 'string' },
                    articleReference: { type: 'string' },
                    location: { type: 'string' },
                  },
                  required: ['id', 'category', 'severity', 'title', 'description'],
                  additionalProperties: false,
                },
              },
              recommendations: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'string' },
                    priority: { type: 'string', enum: ['low', 'medium', 'high'] },
                    title: { type: 'string' },
                    description: { type: 'string' },
                    actionItems: { type: 'array', items: { type: 'string' } },
                    estimatedEffort: { type: 'string' },
                  },
                  required: ['id', 'priority', 'title', 'description', 'actionItems'],
                  additionalProperties: false,
                },
              },
              extractedClauses: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'string' },
                    type: { type: 'string' },
                    text: { type: 'string' },
                    relevance: { type: 'string' },
                    complianceStatus: { type: 'string', enum: ['compliant', 'partial', 'non-compliant', 'unclear'] },
                  },
                  required: ['id', 'type', 'text', 'relevance', 'complianceStatus'],
                  additionalProperties: false,
                },
              },
            },
            required: ['complianceScore', 'riskLevel', 'findings', 'recommendations', 'extractedClauses'],
            additionalProperties: false,
          },
        },
      },
    });

    const content = response.choices[0].message.content;
    const analysisResult: AnalysisResult = JSON.parse(typeof content === 'string' ? content : '{}');
    const processingTime = Date.now() - startTime;

    // Update database with results
    await db
      .update(documentAnalysis)
      .set({
        status: 'completed',
        complianceScore: analysisResult.complianceScore,
        riskLevel: analysisResult.riskLevel,
        findings: JSON.stringify(analysisResult.findings),
        recommendations: JSON.stringify(analysisResult.recommendations),
        extractedClauses: JSON.stringify(analysisResult.extractedClauses),
        analysisModel: 'gpt-4',
        processingTime,
      })
      .where(eq(documentAnalysis.id, documentId));

    return analysisResult;
  } catch (error) {
    // Update status to failed
    await db
      .update(documentAnalysis)
      .set({ status: 'failed' })
      .where(eq(documentAnalysis.id, documentId));

    throw error;
  }
}

// Delete document analysis
export async function deleteDocumentAnalysis(id: number, userId: number) {
  await db
    .delete(documentAnalysis)
    .where(and(eq(documentAnalysis.id, id), eq(documentAnalysis.userId, userId)));
}

// Get analysis statistics for user
export async function getAnalysisStats(userId: number) {
  const analyses = await getUserDocumentAnalyses(userId);

  const completed = analyses.filter((a) => a.status === 'completed');
  const avgScore = completed.length > 0
    ? Math.round(completed.reduce((sum, a) => sum + (a.complianceScore || 0), 0) / completed.length)
    : 0;

  const riskDistribution = {
    low: completed.filter((a) => a.riskLevel === 'low').length,
    medium: completed.filter((a) => a.riskLevel === 'medium').length,
    high: completed.filter((a) => a.riskLevel === 'high').length,
    critical: completed.filter((a) => a.riskLevel === 'critical').length,
  };

  return {
    totalAnalyses: analyses.length,
    completedAnalyses: completed.length,
    pendingAnalyses: analyses.filter((a) => a.status === 'pending' || a.status === 'processing').length,
    averageComplianceScore: avgScore,
    riskDistribution,
  };
}
