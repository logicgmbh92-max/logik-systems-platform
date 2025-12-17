/**
 * PDF Generation Service
 * Generierung offizieller Konformitätserklärungen und Audit-Berichte
 */

import { db } from './db';
import { aiSystems, certificationWorkflows, certificationSteps, users, complianceChecks } from '../drizzle/schema';
import { eq, and, desc } from 'drizzle-orm';

// PDF Template Types
export type PDFDocumentType = 
  | 'conformity_declaration' 
  | 'audit_report' 
  | 'risk_assessment' 
  | 'technical_documentation'
  | 'certificate';

export interface PDFGenerationOptions {
  documentType: PDFDocumentType;
  aiSystemId: number;
  userId: number;
  workflowId?: number;
  language?: 'de' | 'en';
  includeSignature?: boolean;
}

export interface GeneratedPDF {
  fileName: string;
  content: string; // Base64 encoded or HTML content
  mimeType: string;
  generatedAt: Date;
}

// Get AI System data for PDF
async function getAISystemData(aiSystemId: number, userId: number) {
  const [system] = await db
    .select()
    .from(aiSystems)
    .where(and(eq(aiSystems.id, aiSystemId), eq(aiSystems.userId, userId)))
    .limit(1);
  return system;
}

// Get user data
async function getUserData(userId: number) {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  return user;
}

// Get workflow data
async function getWorkflowData(workflowId: number) {
  const [workflow] = await db
    .select()
    .from(certificationWorkflows)
    .where(eq(certificationWorkflows.id, workflowId))
    .limit(1);
  
  if (!workflow) return null;

  const steps = await db
    .select()
    .from(certificationSteps)
    .where(eq(certificationSteps.workflowId, workflowId))
    .orderBy(certificationSteps.stepNumber);

  return { ...workflow, steps };
}

// Get compliance checks
async function getComplianceChecks(aiSystemId: number) {
  return db
    .select()
    .from(complianceChecks)
    .where(eq(complianceChecks.aiSystemId, aiSystemId))
    .orderBy(desc(complianceChecks.createdAt));
}

// Generate EU Conformity Declaration (Konformitätserklärung)
function generateConformityDeclarationHTML(
  system: NonNullable<Awaited<ReturnType<typeof getAISystemData>>>,
  user: NonNullable<Awaited<ReturnType<typeof getUserData>>>,
  workflow: Awaited<ReturnType<typeof getWorkflowData>>,
  language: 'de' | 'en'
): string {
  const isGerman = language === 'de';
  const currentDate = new Date().toLocaleDateString(isGerman ? 'de-DE' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const riskLevelText = {
    minimal: isGerman ? 'Minimales Risiko' : 'Minimal Risk',
    limited: isGerman ? 'Begrenztes Risiko' : 'Limited Risk',
    high: isGerman ? 'Hohes Risiko' : 'High Risk',
    unacceptable: isGerman ? 'Unzulässiges Risiko' : 'Unacceptable Risk',
  };

  return `
<!DOCTYPE html>
<html lang="${language}">
<head>
  <meta charset="UTF-8">
  <title>${isGerman ? 'EU-Konformitätserklärung' : 'EU Declaration of Conformity'}</title>
  <style>
    @page { size: A4; margin: 2cm; }
    body { font-family: 'Times New Roman', serif; font-size: 12pt; line-height: 1.6; color: #333; }
    .header { text-align: center; margin-bottom: 2cm; border-bottom: 2px solid #1a365d; padding-bottom: 1cm; }
    .logo { font-size: 24pt; font-weight: bold; color: #1a365d; }
    .title { font-size: 18pt; font-weight: bold; margin: 1cm 0; color: #1a365d; }
    .subtitle { font-size: 14pt; color: #666; }
    .section { margin: 1cm 0; }
    .section-title { font-size: 14pt; font-weight: bold; color: #1a365d; margin-bottom: 0.5cm; border-bottom: 1px solid #ddd; padding-bottom: 0.3cm; }
    .field { margin: 0.3cm 0; }
    .field-label { font-weight: bold; display: inline-block; width: 200px; }
    .field-value { display: inline-block; }
    .declaration-text { background: #f8f9fa; padding: 1cm; border-left: 4px solid #1a365d; margin: 1cm 0; }
    .articles { margin: 0.5cm 0; padding-left: 1cm; }
    .signature-section { margin-top: 2cm; }
    .signature-line { border-top: 1px solid #333; width: 250px; margin-top: 2cm; padding-top: 0.3cm; }
    .footer { margin-top: 2cm; font-size: 10pt; color: #666; text-align: center; border-top: 1px solid #ddd; padding-top: 0.5cm; }
    .ce-mark { font-size: 36pt; font-weight: bold; text-align: center; margin: 1cm 0; }
    .risk-badge { display: inline-block; padding: 0.2cm 0.5cm; border-radius: 4px; font-weight: bold; }
    .risk-minimal { background: #d4edda; color: #155724; }
    .risk-limited { background: #fff3cd; color: #856404; }
    .risk-high { background: #f8d7da; color: #721c24; }
  </style>
</head>
<body>
  <div class="header">
    <div class="logo">LOGIK SYSTEMS</div>
    <div class="title">${isGerman ? 'EU-KONFORMITÄTSERKLÄRUNG' : 'EU DECLARATION OF CONFORMITY'}</div>
    <div class="subtitle">${isGerman ? 'gemäß Verordnung (EU) 2024/1689 (EU AI Act)' : 'pursuant to Regulation (EU) 2024/1689 (EU AI Act)'}</div>
  </div>

  <div class="section">
    <div class="section-title">${isGerman ? '1. Angaben zum Anbieter' : '1. Provider Information'}</div>
    <div class="field">
      <span class="field-label">${isGerman ? 'Unternehmen:' : 'Company:'}</span>
      <span class="field-value">${user.companyName || user.name || 'N/A'}</span>
    </div>
    <div class="field">
      <span class="field-label">${isGerman ? 'Kontakt:' : 'Contact:'}</span>
      <span class="field-value">${user.email || 'N/A'}</span>
    </div>
  </div>

  <div class="section">
    <div class="section-title">${isGerman ? '2. Angaben zum KI-System' : '2. AI System Information'}</div>
    <div class="field">
      <span class="field-label">${isGerman ? 'Systemname:' : 'System Name:'}</span>
      <span class="field-value">${system.name}</span>
    </div>
    <div class="field">
      <span class="field-label">${isGerman ? 'Beschreibung:' : 'Description:'}</span>
      <span class="field-value">${system.description || 'N/A'}</span>
    </div>
    <div class="field">
      <span class="field-label">${isGerman ? 'Risikoklasse:' : 'Risk Class:'}</span>
      <span class="field-value">
        <span class="risk-badge risk-${system.riskLevel || 'minimal'}">
          ${riskLevelText[(system.riskLevel as keyof typeof riskLevelText) || 'minimal']}
        </span>
      </span>
    </div>
    <div class="field">
      <span class="field-label">${isGerman ? 'Version:' : 'Version:'}</span>
      <span class="field-value">1.0</span>
    </div>
  </div>

  <div class="section">
    <div class="section-title">${isGerman ? '3. Konformitätserklärung' : '3. Declaration of Conformity'}</div>
    <div class="declaration-text">
      ${isGerman 
        ? `Hiermit erklärt der oben genannte Anbieter, dass das KI-System "${system.name}" den folgenden Anforderungen der Verordnung (EU) 2024/1689 (EU AI Act) entspricht:`
        : `The provider named above hereby declares that the AI system "${system.name}" complies with the following requirements of Regulation (EU) 2024/1689 (EU AI Act):`
      }
    </div>
    <div class="articles">
      <p>• ${isGerman ? 'Artikel 9: Risikomanagement-System' : 'Article 9: Risk Management System'}</p>
      <p>• ${isGerman ? 'Artikel 10: Daten und Daten-Governance' : 'Article 10: Data and Data Governance'}</p>
      <p>• ${isGerman ? 'Artikel 11: Technische Dokumentation' : 'Article 11: Technical Documentation'}</p>
      <p>• ${isGerman ? 'Artikel 12: Aufzeichnungspflichten' : 'Article 12: Record-keeping'}</p>
      <p>• ${isGerman ? 'Artikel 13: Transparenz und Bereitstellung von Informationen' : 'Article 13: Transparency and Provision of Information'}</p>
      <p>• ${isGerman ? 'Artikel 14: Menschliche Aufsicht' : 'Article 14: Human Oversight'}</p>
      <p>• ${isGerman ? 'Artikel 15: Genauigkeit, Robustheit und Cybersicherheit' : 'Article 15: Accuracy, Robustness and Cybersecurity'}</p>
    </div>
  </div>

  ${workflow ? `
  <div class="section">
    <div class="section-title">${isGerman ? '4. Konformitätsbewertung' : '4. Conformity Assessment'}</div>
    <div class="field">
      <span class="field-label">${isGerman ? 'Bewertungsverfahren:' : 'Assessment Procedure:'}</span>
      <span class="field-value">${
        workflow.workflowType === 'self_assessment' ? (isGerman ? 'Interne Kontrolle (Anhang VI)' : 'Internal Control (Annex VI)') :
        workflow.workflowType === 'third_party' ? (isGerman ? 'Drittprüfung' : 'Third-party Assessment') :
        (isGerman ? 'Konformitätsbewertung durch benannte Stelle (Anhang VII)' : 'Conformity Assessment by Notified Body (Annex VII)')
      }</span>
    </div>
    <div class="field">
      <span class="field-label">${isGerman ? 'Status:' : 'Status:'}</span>
      <span class="field-value">${workflow.status === 'completed' || workflow.status === 'certified' ? (isGerman ? 'Abgeschlossen' : 'Completed') : (isGerman ? 'In Bearbeitung' : 'In Progress')}</span>
    </div>
  </div>
  ` : ''}

  <div class="ce-mark">CE</div>

  <div class="signature-section">
    <div class="section-title">${isGerman ? '5. Unterschrift' : '5. Signature'}</div>
    <p>${isGerman ? 'Ort und Datum:' : 'Place and Date:'} _________________, ${currentDate}</p>
    <div class="signature-line">
      <p>${user.name || 'N/A'}</p>
      <p style="font-size: 10pt; color: #666;">${isGerman ? 'Bevollmächtigter Vertreter' : 'Authorized Representative'}</p>
    </div>
  </div>

  <div class="footer">
    <p>${isGerman 
      ? 'Diese Konformitätserklärung wurde mit LOGIK SYSTEMS erstellt - EU AI Act Compliance Platform'
      : 'This declaration of conformity was generated with LOGIK SYSTEMS - EU AI Act Compliance Platform'
    }</p>
    <p>${isGerman ? 'Dokumenten-ID:' : 'Document ID:'} DOC-${system.id}-${Date.now()}</p>
  </div>
</body>
</html>
`;
}

// Generate Audit Report
function generateAuditReportHTML(
  system: NonNullable<Awaited<ReturnType<typeof getAISystemData>>>,
  user: NonNullable<Awaited<ReturnType<typeof getUserData>>>,
  checks: Awaited<ReturnType<typeof getComplianceChecks>>,
  language: 'de' | 'en'
): string {
  const isGerman = language === 'de';
  const currentDate = new Date().toLocaleDateString(isGerman ? 'de-DE' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const passedChecks = checks.filter(c => c.status === 'passed').length;
  const failedChecks = checks.filter(c => c.status === 'failed').length;
  const totalChecks = checks.length;
  const complianceRate = totalChecks > 0 ? Math.round((passedChecks / totalChecks) * 100) : 0;

  return `
<!DOCTYPE html>
<html lang="${language}">
<head>
  <meta charset="UTF-8">
  <title>${isGerman ? 'Audit-Bericht' : 'Audit Report'}</title>
  <style>
    @page { size: A4; margin: 2cm; }
    body { font-family: Arial, sans-serif; font-size: 11pt; line-height: 1.5; color: #333; }
    .header { text-align: center; margin-bottom: 1.5cm; border-bottom: 3px solid #1a365d; padding-bottom: 1cm; }
    .logo { font-size: 20pt; font-weight: bold; color: #1a365d; }
    .title { font-size: 16pt; font-weight: bold; margin: 0.8cm 0; }
    .meta { font-size: 10pt; color: #666; }
    .section { margin: 1cm 0; page-break-inside: avoid; }
    .section-title { font-size: 13pt; font-weight: bold; color: #1a365d; margin-bottom: 0.5cm; background: #f0f4f8; padding: 0.3cm; }
    .summary-box { display: flex; justify-content: space-around; margin: 1cm 0; }
    .summary-item { text-align: center; padding: 0.5cm; border: 1px solid #ddd; border-radius: 8px; min-width: 100px; }
    .summary-number { font-size: 24pt; font-weight: bold; }
    .summary-label { font-size: 9pt; color: #666; }
    .passed { color: #28a745; }
    .failed { color: #dc3545; }
    .rate { color: #1a365d; }
    table { width: 100%; border-collapse: collapse; margin: 0.5cm 0; }
    th, td { border: 1px solid #ddd; padding: 0.3cm; text-align: left; font-size: 10pt; }
    th { background: #f0f4f8; font-weight: bold; }
    .status-passed { background: #d4edda; color: #155724; padding: 0.1cm 0.3cm; border-radius: 3px; }
    .status-failed { background: #f8d7da; color: #721c24; padding: 0.1cm 0.3cm; border-radius: 3px; }
    .status-pending { background: #fff3cd; color: #856404; padding: 0.1cm 0.3cm; border-radius: 3px; }
    .footer { margin-top: 1.5cm; font-size: 9pt; color: #666; text-align: center; border-top: 1px solid #ddd; padding-top: 0.5cm; }
    .recommendation { background: #e7f3ff; border-left: 4px solid #1a365d; padding: 0.5cm; margin: 0.3cm 0; }
  </style>
</head>
<body>
  <div class="header">
    <div class="logo">LOGIK SYSTEMS</div>
    <div class="title">${isGerman ? 'AUDIT-BERICHT' : 'AUDIT REPORT'}</div>
    <div class="meta">${isGerman ? 'EU AI Act Compliance Prüfung' : 'EU AI Act Compliance Assessment'}</div>
    <div class="meta">${isGerman ? 'Erstellt am:' : 'Generated on:'} ${currentDate}</div>
  </div>

  <div class="section">
    <div class="section-title">${isGerman ? 'Zusammenfassung' : 'Executive Summary'}</div>
    <div style="display: flex; gap: 1cm; margin: 0.5cm 0;">
      <div class="summary-item">
        <div class="summary-number passed">${passedChecks}</div>
        <div class="summary-label">${isGerman ? 'Bestanden' : 'Passed'}</div>
      </div>
      <div class="summary-item">
        <div class="summary-number failed">${failedChecks}</div>
        <div class="summary-label">${isGerman ? 'Fehlgeschlagen' : 'Failed'}</div>
      </div>
      <div class="summary-item">
        <div class="summary-number rate">${complianceRate}%</div>
        <div class="summary-label">${isGerman ? 'Compliance-Rate' : 'Compliance Rate'}</div>
      </div>
    </div>
  </div>

  <div class="section">
    <div class="section-title">${isGerman ? 'Geprüftes System' : 'Audited System'}</div>
    <table>
      <tr><th style="width: 30%;">${isGerman ? 'Eigenschaft' : 'Property'}</th><th>${isGerman ? 'Wert' : 'Value'}</th></tr>
      <tr><td>${isGerman ? 'Systemname' : 'System Name'}</td><td>${system.name}</td></tr>
      <tr><td>${isGerman ? 'Beschreibung' : 'Description'}</td><td>${system.description || 'N/A'}</td></tr>
      <tr><td>${isGerman ? 'Risikoklasse' : 'Risk Class'}</td><td>${system.riskLevel || 'N/A'}</td></tr>
      <tr><td>${isGerman ? 'Version' : 'Version'}</td><td>1.0</td></tr>
      <tr><td>${isGerman ? 'Verantwortlich' : 'Responsible'}</td><td>${user.companyName || user.name || 'N/A'}</td></tr>
    </table>
  </div>

  <div class="section">
    <div class="section-title">${isGerman ? 'Compliance-Prüfungen' : 'Compliance Checks'}</div>
    <table>
      <tr>
        <th>${isGerman ? 'Prüfung' : 'Check'}</th>
        <th>${isGerman ? 'Kategorie' : 'Category'}</th>
        <th>${isGerman ? 'Status' : 'Status'}</th>
        <th>${isGerman ? 'Datum' : 'Date'}</th>
      </tr>
      ${checks.slice(0, 20).map(check => `
        <tr>
          <td>${check.checkType || 'N/A'}</td>
          <td>${check.checkType || 'N/A'}</td>
          <td><span class="status-${check.status}">${
            check.status === 'passed' ? (isGerman ? 'Bestanden' : 'Passed') :
            check.status === 'failed' ? (isGerman ? 'Fehlgeschlagen' : 'Failed') :
            (isGerman ? 'Ausstehend' : 'Pending')
          }</span></td>
          <td>${new Date(check.createdAt).toLocaleDateString(isGerman ? 'de-DE' : 'en-US')}</td>
        </tr>
      `).join('')}
    </table>
  </div>

  ${failedChecks > 0 ? `
  <div class="section">
    <div class="section-title">${isGerman ? 'Empfehlungen' : 'Recommendations'}</div>
    <div class="recommendation">
      <strong>${isGerman ? 'Priorität Hoch:' : 'High Priority:'}</strong>
      ${isGerman 
        ? 'Beheben Sie die fehlgeschlagenen Compliance-Prüfungen, um die EU AI Act Konformität sicherzustellen.'
        : 'Address the failed compliance checks to ensure EU AI Act conformity.'
      }
    </div>
    <div class="recommendation">
      <strong>${isGerman ? 'Nächste Schritte:' : 'Next Steps:'}</strong>
      <ul>
        <li>${isGerman ? 'Überprüfen Sie die fehlgeschlagenen Prüfungen im Detail' : 'Review failed checks in detail'}</li>
        <li>${isGerman ? 'Implementieren Sie Korrekturmaßnahmen' : 'Implement corrective actions'}</li>
        <li>${isGerman ? 'Führen Sie eine erneute Prüfung durch' : 'Conduct a re-assessment'}</li>
      </ul>
    </div>
  </div>
  ` : `
  <div class="section">
    <div class="section-title">${isGerman ? 'Fazit' : 'Conclusion'}</div>
    <div class="recommendation" style="background: #d4edda; border-color: #28a745;">
      <strong>✓ ${isGerman ? 'Alle Prüfungen bestanden' : 'All Checks Passed'}</strong><br>
      ${isGerman 
        ? 'Das KI-System erfüllt alle geprüften EU AI Act Anforderungen.'
        : 'The AI system meets all assessed EU AI Act requirements.'
      }
    </div>
  </div>
  `}

  <div class="footer">
    <p>${isGerman 
      ? 'Dieser Audit-Bericht wurde automatisch mit LOGIK SYSTEMS generiert.'
      : 'This audit report was automatically generated with LOGIK SYSTEMS.'
    }</p>
    <p>${isGerman ? 'Bericht-ID:' : 'Report ID:'} AUD-${system.id}-${Date.now()}</p>
  </div>
</body>
</html>
`;
}

// Main PDF generation function
export async function generatePDF(options: PDFGenerationOptions): Promise<GeneratedPDF> {
  const { documentType, aiSystemId, userId, workflowId, language = 'de' } = options;

  const system = await getAISystemData(aiSystemId, userId);
  if (!system) {
    throw new Error('AI System not found');
  }

  const user = await getUserData(userId);
  if (!user) {
    throw new Error('User not found');
  }

  let htmlContent: string;
  let fileName: string;

  switch (documentType) {
    case 'conformity_declaration':
      const workflow = workflowId ? await getWorkflowData(workflowId) : null;
      htmlContent = generateConformityDeclarationHTML(system, user, workflow, language);
      fileName = `Konformitaetserklaerung_${system.name.replace(/\s+/g, '_')}_${Date.now()}.html`;
      break;

    case 'audit_report':
      const checks = await getComplianceChecks(aiSystemId);
      htmlContent = generateAuditReportHTML(system, user, checks, language);
      fileName = `Audit_Bericht_${system.name.replace(/\s+/g, '_')}_${Date.now()}.html`;
      break;

    default:
      throw new Error(`Document type ${documentType} not supported`);
  }

  return {
    fileName,
    content: htmlContent,
    mimeType: 'text/html',
    generatedAt: new Date(),
  };
}

// Get available document types for a system
export function getAvailableDocumentTypes(riskLevel: string): PDFDocumentType[] {
  const baseTypes: PDFDocumentType[] = ['audit_report'];
  
  if (riskLevel === 'high' || riskLevel === 'limited') {
    baseTypes.push('conformity_declaration', 'technical_documentation', 'risk_assessment');
  }
  
  return baseTypes;
}
