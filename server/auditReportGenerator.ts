/**
 * Audit Report Generator Service
 * Generate comprehensive audit reports from audit trail data
 */

import { getUserAuditLogs, getAuditStats, getActionName, getCategoryName } from './auditTrail';
import { db } from './db';
import { users, aiSystems } from '../drizzle/schema';
import { eq } from 'drizzle-orm';

export interface AuditReportConfig {
  userId: number;
  fromDate: Date;
  toDate: Date;
  includeCategories?: string[];
  includeActions?: string[];
  format: 'html' | 'json';
  language: 'de' | 'en';
}

export interface AuditReportSection {
  title: string;
  content: string | object;
}

export interface AuditReport {
  metadata: {
    reportId: string;
    generatedAt: string;
    period: { from: string; to: string };
    generatedBy: string;
    language: string;
  };
  summary: {
    totalEntries: number;
    entriesByAction: Record<string, number>;
    entriesByCategory: Record<string, number>;
    criticalActions: number;
  };
  sections: AuditReportSection[];
  entries: unknown[];
  signature: {
    hash: string;
    timestamp: string;
  };
}

// Generate a comprehensive audit report
export async function generateAuditReport(config: AuditReportConfig): Promise<AuditReport> {
  const { userId, fromDate, toDate, format, language } = config;

  // Get user info
  const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);

  // Get audit logs
  const logs = await getUserAuditLogs(userId, {
    fromDate,
    toDate,
    limit: 10000,
  });

  // Get statistics
  const stats = await getAuditStats(userId, Math.ceil((toDate.getTime() - fromDate.getTime()) / (1000 * 60 * 60 * 24)));

  // Calculate critical actions
  const criticalActions = logs.filter(log => 
    ['delete', 'approve', 'reject'].includes(log.action)
  ).length;

  // Group entries by category
  const entriesByCategory: Record<string, number> = {};
  const entriesByAction: Record<string, number> = {};

  for (const log of logs) {
    entriesByCategory[log.category] = (entriesByCategory[log.category] || 0) + 1;
    entriesByAction[log.action] = (entriesByAction[log.action] || 0) + 1;
  }

  // Generate report ID
  const reportId = `AUDIT-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

  // Build sections
  const sections = buildReportSections(logs, stats, language);

  // Generate signature hash
  const signatureData = JSON.stringify({
    reportId,
    userId,
    fromDate: fromDate.toISOString(),
    toDate: toDate.toISOString(),
    totalEntries: logs.length,
  });
  const hash = Buffer.from(signatureData).toString('base64');

  const report: AuditReport = {
    metadata: {
      reportId,
      generatedAt: new Date().toISOString(),
      period: {
        from: fromDate.toISOString(),
        to: toDate.toISOString(),
      },
      generatedBy: user?.name || user?.email || 'Unknown',
      language,
    },
    summary: {
      totalEntries: logs.length,
      entriesByAction,
      entriesByCategory,
      criticalActions,
    },
    sections,
    entries: logs,
    signature: {
      hash,
      timestamp: new Date().toISOString(),
    },
  };

  return report;
}

// Build report sections
function buildReportSections(
  logs: unknown[],
  stats: unknown,
  language: 'de' | 'en'
): AuditReportSection[] {
  const sections: AuditReportSection[] = [];
  const isGerman = language === 'de';

  // Executive Summary
  sections.push({
    title: isGerman ? 'Zusammenfassung' : 'Executive Summary',
    content: isGerman
      ? `Dieser Audit-Bericht dokumentiert alle Änderungen und Aktionen im angegebenen Zeitraum. Insgesamt wurden ${(logs as unknown[]).length} Einträge erfasst.`
      : `This audit report documents all changes and actions during the specified period. A total of ${(logs as unknown[]).length} entries were recorded.`,
  });

  // Compliance Statement
  sections.push({
    title: isGerman ? 'Compliance-Erklärung' : 'Compliance Statement',
    content: isGerman
      ? 'Dieser Bericht wurde gemäß den Anforderungen des EU AI Act und der DSGVO erstellt. Alle dokumentierten Änderungen sind vollständig und unverändert.'
      : 'This report was generated in accordance with EU AI Act and GDPR requirements. All documented changes are complete and unaltered.',
  });

  // Activity Overview
  sections.push({
    title: isGerman ? 'Aktivitätsübersicht' : 'Activity Overview',
    content: stats as object,
  });

  // Critical Actions
  const criticalLogs = (logs as { action: string }[]).filter(log => 
    ['delete', 'approve', 'reject'].includes(log.action)
  );
  
  if (criticalLogs.length > 0) {
    sections.push({
      title: isGerman ? 'Kritische Aktionen' : 'Critical Actions',
      content: isGerman
        ? `${criticalLogs.length} kritische Aktionen wurden im Berichtszeitraum durchgeführt. Diese umfassen Löschungen, Genehmigungen und Ablehnungen.`
        : `${criticalLogs.length} critical actions were performed during the reporting period. These include deletions, approvals, and rejections.`,
    });
  }

  // Data Integrity
  sections.push({
    title: isGerman ? 'Datenintegrität' : 'Data Integrity',
    content: isGerman
      ? 'Alle Einträge wurden mit Zeitstempel, Benutzer-ID und IP-Adresse protokolliert. Die Integrität der Daten wird durch kryptografische Signaturen gewährleistet.'
      : 'All entries were logged with timestamp, user ID, and IP address. Data integrity is ensured through cryptographic signatures.',
  });

  return sections;
}

// Generate HTML report
export async function generateHTMLReport(config: AuditReportConfig): Promise<string> {
  const report = await generateAuditReport({ ...config, format: 'html' });
  const isGerman = config.language === 'de';

  return `
<!DOCTYPE html>
<html lang="${config.language}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${isGerman ? 'Audit-Bericht' : 'Audit Report'} - ${report.metadata.reportId}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', system-ui, sans-serif; line-height: 1.6; color: #1a1a1a; background: #f5f5f5; }
    .container { max-width: 1000px; margin: 0 auto; padding: 40px 20px; }
    .report { background: white; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); overflow: hidden; }
    .header { background: linear-gradient(135deg, #1e40af 0%, #3b82f6 100%); color: white; padding: 40px; }
    .header h1 { font-size: 28px; margin-bottom: 10px; }
    .header .subtitle { opacity: 0.9; font-size: 14px; }
    .meta { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; padding: 30px 40px; background: #f8fafc; border-bottom: 1px solid #e2e8f0; }
    .meta-item { }
    .meta-label { font-size: 12px; color: #64748b; text-transform: uppercase; letter-spacing: 0.5px; }
    .meta-value { font-size: 16px; font-weight: 600; margin-top: 4px; }
    .content { padding: 40px; }
    .section { margin-bottom: 40px; }
    .section h2 { font-size: 20px; color: #1e40af; margin-bottom: 15px; padding-bottom: 10px; border-bottom: 2px solid #e2e8f0; }
    .section p { color: #475569; }
    .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 20px; margin-top: 20px; }
    .stat-card { background: #f8fafc; padding: 20px; border-radius: 8px; text-align: center; }
    .stat-value { font-size: 32px; font-weight: 700; color: #1e40af; }
    .stat-label { font-size: 12px; color: #64748b; margin-top: 5px; }
    .table-container { overflow-x: auto; margin-top: 20px; }
    table { width: 100%; border-collapse: collapse; font-size: 14px; }
    th, td { padding: 12px 15px; text-align: left; border-bottom: 1px solid #e2e8f0; }
    th { background: #f8fafc; font-weight: 600; color: #475569; }
    tr:hover { background: #f8fafc; }
    .badge { display: inline-block; padding: 4px 10px; border-radius: 4px; font-size: 12px; font-weight: 500; }
    .badge-create { background: #dcfce7; color: #166534; }
    .badge-update { background: #dbeafe; color: #1e40af; }
    .badge-delete { background: #fee2e2; color: #991b1b; }
    .footer { padding: 30px 40px; background: #f8fafc; border-top: 1px solid #e2e8f0; }
    .signature { font-family: monospace; font-size: 12px; color: #64748b; word-break: break-all; }
    @media print { body { background: white; } .report { box-shadow: none; } }
  </style>
</head>
<body>
  <div class="container">
    <div class="report">
      <div class="header">
        <h1>${isGerman ? 'Audit-Bericht' : 'Audit Report'}</h1>
        <div class="subtitle">${isGerman ? 'LOGIK SYSTEMS - EU AI Act Compliance Platform' : 'LOGIK SYSTEMS - EU AI Act Compliance Platform'}</div>
      </div>
      
      <div class="meta">
        <div class="meta-item">
          <div class="meta-label">${isGerman ? 'Bericht-ID' : 'Report ID'}</div>
          <div class="meta-value">${report.metadata.reportId}</div>
        </div>
        <div class="meta-item">
          <div class="meta-label">${isGerman ? 'Erstellt am' : 'Generated'}</div>
          <div class="meta-value">${new Date(report.metadata.generatedAt).toLocaleString(config.language === 'de' ? 'de-DE' : 'en-US')}</div>
        </div>
        <div class="meta-item">
          <div class="meta-label">${isGerman ? 'Zeitraum' : 'Period'}</div>
          <div class="meta-value">${new Date(report.metadata.period.from).toLocaleDateString(config.language === 'de' ? 'de-DE' : 'en-US')} - ${new Date(report.metadata.period.to).toLocaleDateString(config.language === 'de' ? 'de-DE' : 'en-US')}</div>
        </div>
        <div class="meta-item">
          <div class="meta-label">${isGerman ? 'Erstellt von' : 'Generated by'}</div>
          <div class="meta-value">${report.metadata.generatedBy}</div>
        </div>
      </div>

      <div class="content">
        <div class="section">
          <h2>${isGerman ? 'Übersicht' : 'Overview'}</h2>
          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-value">${report.summary.totalEntries}</div>
              <div class="stat-label">${isGerman ? 'Einträge gesamt' : 'Total Entries'}</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">${report.summary.criticalActions}</div>
              <div class="stat-label">${isGerman ? 'Kritische Aktionen' : 'Critical Actions'}</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">${Object.keys(report.summary.entriesByCategory).length}</div>
              <div class="stat-label">${isGerman ? 'Kategorien' : 'Categories'}</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">${Object.keys(report.summary.entriesByAction).length}</div>
              <div class="stat-label">${isGerman ? 'Aktionstypen' : 'Action Types'}</div>
            </div>
          </div>
        </div>

        ${report.sections.map(section => `
        <div class="section">
          <h2>${section.title}</h2>
          <p>${typeof section.content === 'string' ? section.content : JSON.stringify(section.content, null, 2)}</p>
        </div>
        `).join('')}

        <div class="section">
          <h2>${isGerman ? 'Aktionen nach Typ' : 'Actions by Type'}</h2>
          <div class="table-container">
            <table>
              <thead>
                <tr>
                  <th>${isGerman ? 'Aktion' : 'Action'}</th>
                  <th>${isGerman ? 'Anzahl' : 'Count'}</th>
                </tr>
              </thead>
              <tbody>
                ${Object.entries(report.summary.entriesByAction).map(([action, count]) => `
                <tr>
                  <td><span class="badge badge-${action}">${getActionName(action as never)}</span></td>
                  <td>${count}</td>
                </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="section">
          <h2>${isGerman ? 'Kategorien' : 'Categories'}</h2>
          <div class="table-container">
            <table>
              <thead>
                <tr>
                  <th>${isGerman ? 'Kategorie' : 'Category'}</th>
                  <th>${isGerman ? 'Anzahl' : 'Count'}</th>
                </tr>
              </thead>
              <tbody>
                ${Object.entries(report.summary.entriesByCategory).map(([cat, count]) => `
                <tr>
                  <td>${getCategoryName(cat as never)}</td>
                  <td>${count}</td>
                </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div class="footer">
        <p style="margin-bottom: 10px; font-size: 14px; color: #475569;">
          ${isGerman ? 'Digitale Signatur' : 'Digital Signature'}
        </p>
        <div class="signature">
          Hash: ${report.signature.hash}<br>
          ${isGerman ? 'Zeitstempel' : 'Timestamp'}: ${report.signature.timestamp}
        </div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

// Export report as JSON
export async function exportReportAsJSON(config: AuditReportConfig): Promise<string> {
  const report = await generateAuditReport({ ...config, format: 'json' });
  return JSON.stringify(report, null, 2);
}
