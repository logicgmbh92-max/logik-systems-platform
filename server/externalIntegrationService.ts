// External Integration Service
// Handles connections to Jira, Confluence, SharePoint

import { db } from "./db";
import { eq } from "drizzle-orm";
import { externalIntegrations, aiSystems, complianceChecks } from "../drizzle/schema";

export interface JiraIssue {
  key?: string;
  summary: string;
  description: string;
  issueType: "Task" | "Bug" | "Story" | "Epic";
  priority: "Highest" | "High" | "Medium" | "Low" | "Lowest";
  labels: string[];
  assignee?: string;
}

export interface ConfluencePage {
  title: string;
  content: string;
  spaceKey: string;
  parentPageId?: string;
  labels?: string[];
}

export interface SharePointFile {
  name: string;
  content: Buffer;
  folder: string;
  contentType: string;
}

// Jira Integration
export async function createJiraIssue(
  integrationId: number,
  issue: JiraIssue
): Promise<{ success: boolean; issueKey?: string; error?: string }> {
  try {
    const integrations = await db.select().from(externalIntegrations)
      .where(eq(externalIntegrations.id, integrationId))
      .limit(1);
    
    if (integrations.length === 0) {
      return { success: false, error: "Integration not found" };
    }
    
    const integration = integrations[0];
    
    if (!integration.baseUrl || !integration.apiKey) {
      return { success: false, error: "Missing Jira credentials" };
    }
    
    // In production, make actual API call to Jira
    // const response = await fetch(`${integration.baseUrl}/rest/api/3/issue`, {
    //   method: "POST",
    //   headers: {
    //     "Authorization": `Basic ${Buffer.from(`email:${integration.apiKey}`).toString("base64")}`,
    //     "Content-Type": "application/json",
    //   },
    //   body: JSON.stringify({
    //     fields: {
    //       project: { key: integration.projectKey },
    //       summary: issue.summary,
    //       description: { type: "doc", version: 1, content: [{ type: "paragraph", content: [{ type: "text", text: issue.description }] }] },
    //       issuetype: { name: issue.issueType },
    //       priority: { name: issue.priority },
    //       labels: issue.labels,
    //     },
    //   }),
    // });
    
    // Simulate success for now
    const mockIssueKey = `${integration.projectKey || "COMP"}-${Date.now() % 10000}`;
    
    console.log(`[Jira] Created issue ${mockIssueKey}: ${issue.summary}`);
    
    return { success: true, issueKey: mockIssueKey };
  } catch (error) {
    console.error("[Jira] Failed to create issue:", error);
    return { success: false, error: String(error) };
  }
}

// Create compliance issue in Jira
export async function createComplianceIssue(
  integrationId: number,
  aiSystemId: number,
  issueType: "non-compliance" | "risk-change" | "deadline"
): Promise<{ success: boolean; issueKey?: string; error?: string }> {
  const systems = await db.select().from(aiSystems)
    .where(eq(aiSystems.id, aiSystemId))
    .limit(1);
  
  if (systems.length === 0) {
    return { success: false, error: "AI System not found" };
  }
  
  const system = systems[0];
  
  const issueTemplates = {
    "non-compliance": {
      summary: `[Compliance] Non-Compliance Issue: ${system.name}`,
      description: `Das KI-System "${system.name}" hat einen Non-Compliance-Status.\n\nRisikostufe: ${system.riskLevel}\nStatus: ${system.complianceStatus}\n\nBitte überprüfen Sie das System und ergreifen Sie entsprechende Maßnahmen.`,
      issueType: "Bug" as const,
      priority: "High" as const,
      labels: ["compliance", "eu-ai-act", "urgent"],
    },
    "risk-change": {
      summary: `[Risk] Risk Level Changed: ${system.name}`,
      description: `Die Risikostufe des KI-Systems "${system.name}" hat sich geändert.\n\nNeue Risikostufe: ${system.riskLevel}\n\nBitte überprüfen Sie die Compliance-Anforderungen.`,
      issueType: "Task" as const,
      priority: "Medium" as const,
      labels: ["compliance", "risk-assessment"],
    },
    "deadline": {
      summary: `[Deadline] Compliance Deadline Approaching: ${system.name}`,
      description: `Eine Compliance-Frist für das KI-System "${system.name}" nähert sich.\n\nBitte stellen Sie sicher, dass alle erforderlichen Maßnahmen rechtzeitig abgeschlossen werden.`,
      issueType: "Task" as const,
      priority: "High" as const,
      labels: ["compliance", "deadline"],
    },
  };
  
  const template = issueTemplates[issueType];
  
  return createJiraIssue(integrationId, template);
}

// Confluence Integration
export async function createConfluencePage(
  integrationId: number,
  page: ConfluencePage
): Promise<{ success: boolean; pageId?: string; error?: string }> {
  try {
    const integrations = await db.select().from(externalIntegrations)
      .where(eq(externalIntegrations.id, integrationId))
      .limit(1);
    
    if (integrations.length === 0) {
      return { success: false, error: "Integration not found" };
    }
    
    const integration = integrations[0];
    
    if (!integration.baseUrl || !integration.apiKey) {
      return { success: false, error: "Missing Confluence credentials" };
    }
    
    // In production, make actual API call to Confluence
    // const response = await fetch(`${integration.baseUrl}/wiki/rest/api/content`, {
    //   method: "POST",
    //   headers: {
    //     "Authorization": `Basic ${Buffer.from(`email:${integration.apiKey}`).toString("base64")}`,
    //     "Content-Type": "application/json",
    //   },
    //   body: JSON.stringify({
    //     type: "page",
    //     title: page.title,
    //     space: { key: page.spaceKey },
    //     body: { storage: { value: page.content, representation: "storage" } },
    //   }),
    // });
    
    // Simulate success
    const mockPageId = `${Date.now()}`;
    
    console.log(`[Confluence] Created page ${mockPageId}: ${page.title}`);
    
    return { success: true, pageId: mockPageId };
  } catch (error) {
    console.error("[Confluence] Failed to create page:", error);
    return { success: false, error: String(error) };
  }
}

// Create compliance documentation in Confluence
export async function createComplianceDocumentation(
  integrationId: number,
  aiSystemId: number
): Promise<{ success: boolean; pageId?: string; error?: string }> {
  const systems = await db.select().from(aiSystems)
    .where(eq(aiSystems.id, aiSystemId))
    .limit(1);
  
  if (systems.length === 0) {
    return { success: false, error: "AI System not found" };
  }
  
  const system = systems[0];
  
  const integrations = await db.select().from(externalIntegrations)
    .where(eq(externalIntegrations.id, integrationId))
    .limit(1);
  
  if (integrations.length === 0) {
    return { success: false, error: "Integration not found" };
  }
  
  const integration = integrations[0];
  
  const content = `
<h1>Compliance-Dokumentation: ${system.name}</h1>

<h2>Systemübersicht</h2>
<table>
  <tr><th>Eigenschaft</th><th>Wert</th></tr>
  <tr><td>Name</td><td>${system.name}</td></tr>
  <tr><td>Beschreibung</td><td>${system.description || "N/A"}</td></tr>
  <tr><td>Kategorie</td><td>${system.category || "N/A"}</td></tr>
  <tr><td>Zweck</td><td>${system.purpose || "N/A"}</td></tr>
  <tr><td>Technologie</td><td>${system.technology || "N/A"}</td></tr>
  <tr><td>Deployment</td><td>${system.deployment || "N/A"}</td></tr>
</table>

<h2>Risikobewertung</h2>
<table>
  <tr><th>Eigenschaft</th><th>Wert</th></tr>
  <tr><td>Risikostufe</td><td>${system.riskLevel || "Nicht klassifiziert"}</td></tr>
  <tr><td>Klassifizierungsdatum</td><td>${system.riskClassificationDate ? new Date(system.riskClassificationDate).toLocaleDateString("de-DE") : "N/A"}</td></tr>
  <tr><td>Begründung</td><td>${system.riskReasoning || "N/A"}</td></tr>
</table>

<h2>Compliance-Status</h2>
<p><strong>Status:</strong> ${system.complianceStatus}</p>
<p><strong>Letzte Überprüfung:</strong> ${system.lastComplianceCheck ? new Date(system.lastComplianceCheck).toLocaleDateString("de-DE") : "N/A"}</p>

<h2>EU AI Act Anforderungen</h2>
<p>Basierend auf der Risikostufe "${system.riskLevel}" gelten folgende Anforderungen:</p>
<ul>
  ${system.riskLevel === "high" ? `
    <li>Risikomanagement-System implementieren</li>
    <li>Daten-Governance sicherstellen</li>
    <li>Technische Dokumentation erstellen</li>
    <li>Transparenzanforderungen erfüllen</li>
    <li>Menschliche Aufsicht gewährleisten</li>
    <li>Robustheit und Genauigkeit sicherstellen</li>
  ` : system.riskLevel === "limited" ? `
    <li>Transparenzpflichten einhalten</li>
    <li>Nutzer über KI-Interaktion informieren</li>
  ` : `
    <li>Freiwillige Verhaltenskodizes beachten</li>
  `}
</ul>

<p><em>Generiert am ${new Date().toLocaleDateString("de-DE")} durch LOGIK SYSTEMS</em></p>
`;
  
  return createConfluencePage(integrationId, {
    title: `Compliance: ${system.name}`,
    content,
    spaceKey: integration.spaceKey || "COMPLIANCE",
    labels: ["compliance", "eu-ai-act", system.riskLevel || "unclassified"],
  });
}

// SharePoint Integration
export async function uploadToSharePoint(
  integrationId: number,
  file: SharePointFile
): Promise<{ success: boolean; fileUrl?: string; error?: string }> {
  try {
    const integrations = await db.select().from(externalIntegrations)
      .where(eq(externalIntegrations.id, integrationId))
      .limit(1);
    
    if (integrations.length === 0) {
      return { success: false, error: "Integration not found" };
    }
    
    const integration = integrations[0];
    
    if (!integration.baseUrl || !integration.accessToken) {
      return { success: false, error: "Missing SharePoint credentials" };
    }
    
    // In production, make actual API call to SharePoint
    // const response = await fetch(
    //   `${integration.baseUrl}/_api/web/GetFolderByServerRelativeUrl('${file.folder}')/Files/add(url='${file.name}',overwrite=true)`,
    //   {
    //     method: "POST",
    //     headers: {
    //       "Authorization": `Bearer ${integration.accessToken}`,
    //       "Content-Type": file.contentType,
    //     },
    //     body: file.content,
    //   }
    // );
    
    // Simulate success
    const mockFileUrl = `${integration.baseUrl}/${file.folder}/${file.name}`;
    
    console.log(`[SharePoint] Uploaded file: ${mockFileUrl}`);
    
    return { success: true, fileUrl: mockFileUrl };
  } catch (error) {
    console.error("[SharePoint] Failed to upload file:", error);
    return { success: false, error: String(error) };
  }
}

// Sync compliance data to all connected integrations
export async function syncComplianceData(
  userId: number,
  aiSystemId: number
): Promise<{ jira?: string; confluence?: string; sharepoint?: string; errors: string[] }> {
  const errors: string[] = [];
  const result: { jira?: string; confluence?: string; sharepoint?: string; errors: string[] } = { errors };
  
  const integrations = await db.select().from(externalIntegrations)
    .where(eq(externalIntegrations.userId, userId));
  
  for (const integration of integrations) {
    if (!integration.syncEnabled) continue;
    
    switch (integration.integrationType) {
      case "jira":
        if (integration.autoCreateIssues) {
          const jiraResult = await createComplianceIssue(integration.id, aiSystemId, "non-compliance");
          if (jiraResult.success) {
            result.jira = jiraResult.issueKey;
          } else {
            errors.push(`Jira: ${jiraResult.error}`);
          }
        }
        break;
        
      case "confluence":
        if (integration.autoSyncDocuments) {
          const confluenceResult = await createComplianceDocumentation(integration.id, aiSystemId);
          if (confluenceResult.success) {
            result.confluence = confluenceResult.pageId;
          } else {
            errors.push(`Confluence: ${confluenceResult.error}`);
          }
        }
        break;
        
      case "sharepoint":
        // SharePoint sync would upload compliance reports
        break;
    }
  }
  
  return result;
}

export const externalIntegrationService = {
  createJiraIssue,
  createComplianceIssue,
  createConfluencePage,
  createComplianceDocumentation,
  uploadToSharePoint,
  syncComplianceData,
};
