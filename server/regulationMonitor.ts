/**
 * EU AI Act Regulation Monitoring System
 * 
 * Monitors official EU sources for AI Act updates and changes.
 * Sends email notifications to users when new regulations are detected.
 */

import { sendEmail } from "./email";

export interface RegulationUpdate {
  id: string;
  title: string;
  description: string;
  url: string;
  publishedDate: Date;
  source: "eu-official" | "eur-lex" | "ec-digital" | "manual";
  severity: "critical" | "high" | "medium" | "low";
  affectedRiskLevels: Array<"unacceptable" | "high" | "limited" | "minimal" | "all">;
}

// In-memory storage for detected regulations (in production, use database)
const detectedRegulations: RegulationUpdate[] = [];

/**
 * Check for new EU AI Act regulations
 * 
 * Sources:
 * - EUR-Lex: Official EU law database
 * - European Commission Digital Strategy
 * - AI Act Official Portal
 */
export async function checkForRegulationUpdates(): Promise<RegulationUpdate[]> {
  const newUpdates: RegulationUpdate[] = [];

  try {
    console.log("[Regulation Monitor] Checking for updates...");
    
    // Source 1: EUR-Lex SPARQL API
    // Query for recent AI Act related documents
    const eurLexUpdates = await checkEURLexAPI();
    
    // Source 2: European Commission News API
    const ecNewsUpdates = await checkECNewsAPI();
    
    // Combine all sources
    const allUpdates = [...eurLexUpdates, ...ecNewsUpdates];
    
    // Filter out already detected regulations
    for (const update of allUpdates) {
      const isNew = !detectedRegulations.some((r) => r.id === update.id);
      
      if (isNew) {
        detectedRegulations.push(update);
        newUpdates.push(update);
      }
    }
  } catch (error) {
    console.error("[Regulation Monitor] Error checking for updates:", error);
  }

  return newUpdates;
}

/**
 * Check EUR-Lex SPARQL API for AI Act documents
 * https://eur-lex.europa.eu/content/help/data-reuse/webservice.html
 */
async function checkEURLexAPI(): Promise<RegulationUpdate[]> {
  const updates: RegulationUpdate[] = [];
  
  try {
    // EUR-Lex SPARQL endpoint
    const sparqlEndpoint = "https://publications.europa.eu/webapi/rdf/sparql";
    
    // SPARQL query for AI Act related documents from last 30 days
    const query = `
      PREFIX cdm: <http://publications.europa.eu/ontology/cdm#>
      PREFIX dc: <http://purl.org/dc/elements/1.1/>
      PREFIX xsd: <http://www.w3.org/2001/XMLSchema#>
      
      SELECT DISTINCT ?uri ?title ?date ?celex
      WHERE {
        ?uri dc:title ?title .
        ?uri cdm:work_date_document ?date .
        ?uri cdm:resource_legal_id_celex ?celex .
        
        FILTER(CONTAINS(LCASE(STR(?title)), "artificial intelligence") || 
               CONTAINS(LCASE(STR(?title)), "ai act"))
        FILTER(?date >= "${getDateDaysAgo(30)}"^^xsd:date)
      }
      ORDER BY DESC(?date)
      LIMIT 10
    `;
    
    // Note: EUR-Lex SPARQL endpoint requires authentication in production
    // For demo purposes, we'll use a simplified approach
    
    const response = await fetch(sparqlEndpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/sparql-query",
        "Accept": "application/json",
      },
      body: query,
    });
    
    if (!response.ok) {
      console.warn("[EUR-Lex] API request failed:", response.status);
      return updates;
    }
    
    const data = await response.json();
    
    // Parse SPARQL results
    if (data.results && data.results.bindings) {
      for (const binding of data.results.bindings) {
        const celexId = binding.celex?.value || "";
        const title = binding.title?.value || "Untitled";
        const dateStr = binding.date?.value || new Date().toISOString();
        const uri = binding.uri?.value || "";
        
        updates.push({
          id: `eurlex-${celexId}`,
          title: title,
          description: `New EU legislation document related to AI Act. CELEX: ${celexId}`,
          url: uri || `https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:${celexId}`,
          publishedDate: new Date(dateStr),
          source: "eur-lex",
          severity: determineSeverity(title),
          affectedRiskLevels: determineAffectedLevels(title),
        });
      }
    }
  } catch (error) {
    console.error("[EUR-Lex] Error:", error);
    // Fallback: return empty array, don't crash
  }
  
  return updates;
}

/**
 * Check European Commission News API
 * https://ec.europa.eu/commission/presscorner/api/documents
 */
async function checkECNewsAPI(): Promise<RegulationUpdate[]> {
  const updates: RegulationUpdate[] = [];
  
  try {
    const apiUrl = "https://ec.europa.eu/commission/presscorner/api/documents";
    const params = new URLSearchParams({
      language: "en",
      keywords: "artificial intelligence",
      pagenumber: "0",
      pagesize: "10",
    });
    
    const response = await fetch(`${apiUrl}?${params}`);
    
    if (!response.ok) {
      console.warn("[EC News] API request failed:", response.status);
      return updates;
    }
    
    const data = await response.json();
    
    if (data.results) {
      for (const item of data.results) {
        // Only include items from last 30 days
        const publishDate = new Date(item.publicationDate);
        const daysDiff = Math.floor((Date.now() - publishDate.getTime()) / (1000 * 60 * 60 * 24));
        
        if (daysDiff <= 30) {
          updates.push({
            id: `ec-news-${item.id}`,
            title: item.title || "Untitled",
            description: item.summary || item.title || "",
            url: item.url || "https://ec.europa.eu/commission/presscorner",
            publishedDate: publishDate,
            source: "ec-digital",
            severity: "medium",
            affectedRiskLevels: ["all"],
          });
        }
      }
    }
  } catch (error) {
    console.error("[EC News] Error:", error);
    // Fallback: return empty array
  }
  
  return updates;
}

/**
 * Get date N days ago in YYYY-MM-DD format
 */
function getDateDaysAgo(days: number): string {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString().split("T")[0];
}

/**
 * Determine severity based on title keywords
 */
function determineSeverity(title: string): RegulationUpdate["severity"] {
  const lowerTitle = title.toLowerCase();
  
  if (lowerTitle.includes("prohibition") || lowerTitle.includes("ban") || lowerTitle.includes("unacceptable")) {
    return "critical";
  }
  
  if (lowerTitle.includes("high-risk") || lowerTitle.includes("requirement") || lowerTitle.includes("obligation")) {
    return "high";
  }
  
  if (lowerTitle.includes("guideline") || lowerTitle.includes("recommendation")) {
    return "medium";
  }
  
  return "low";
}

/**
 * Determine affected risk levels based on title
 */
function determineAffectedLevels(title: string): RegulationUpdate["affectedRiskLevels"] {
  const lowerTitle = title.toLowerCase();
  const levels: RegulationUpdate["affectedRiskLevels"] = [];
  
  if (lowerTitle.includes("unacceptable") || lowerTitle.includes("prohibition")) {
    levels.push("unacceptable");
  }
  
  if (lowerTitle.includes("high-risk") || lowerTitle.includes("high risk")) {
    levels.push("high");
  }
  
  if (lowerTitle.includes("limited")) {
    levels.push("limited");
  }
  
  if (lowerTitle.includes("minimal")) {
    levels.push("minimal");
  }
  
  // If no specific level mentioned, assume all
  if (levels.length === 0) {
    levels.push("all");
  }
  
  return levels;
}

/**
 * Send regulation update notification to user
 */
export async function sendRegulationUpdateNotification(
  email: string,
  update: RegulationUpdate
): Promise<boolean> {
  const severityEmoji = {
    critical: "🚨",
    high: "⚠️",
    medium: "📢",
    low: "ℹ️",
  };

  const affectedLevels = update.affectedRiskLevels.includes("all")
    ? "Alle AI-Systeme"
    : update.affectedRiskLevels.map((l) => l.toUpperCase()).join(", ");

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>EU AI Act Update</title>
      </head>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; border-radius: 10px 10px 0 0; text-align: center;">
          <h1 style="color: white; margin: 0; font-size: 24px;">
            ${severityEmoji[update.severity]} Neue EU AI Act Regulierung
          </h1>
        </div>
        
        <div style="background: #f8f9fa; padding: 30px; border-radius: 0 0 10px 10px;">
          <div style="background: white; padding: 25px; border-radius: 8px; margin-bottom: 20px; border-left: 4px solid #667eea;">
            <h2 style="color: #667eea; margin-top: 0; font-size: 20px;">${update.title}</h2>
            <p style="color: #666; margin: 15px 0;">${update.description}</p>
            
            <div style="background: #f0f4ff; padding: 15px; border-radius: 6px; margin: 20px 0;">
              <p style="margin: 5px 0;"><strong>Quelle:</strong> ${getSourceName(update.source)}</p>
              <p style="margin: 5px 0;"><strong>Veröffentlicht:</strong> ${update.publishedDate.toLocaleDateString("de-DE")}</p>
              <p style="margin: 5px 0;"><strong>Schweregrad:</strong> ${update.severity.toUpperCase()}</p>
              <p style="margin: 5px 0;"><strong>Betrifft:</strong> ${affectedLevels}</p>
            </div>
            
            <a href="${update.url}" 
               style="display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 6px; margin-top: 15px; font-weight: bold;">
              Vollständige Regulierung ansehen →
            </a>
          </div>
          
          <div style="background: #fff3cd; padding: 20px; border-radius: 8px; border-left: 4px solid #ffc107;">
            <h3 style="color: #856404; margin-top: 0; font-size: 16px;">📋 Empfohlene Maßnahmen</h3>
            <ul style="color: #856404; margin: 10px 0; padding-left: 20px;">
              <li>Überprüfen Sie Ihre betroffenen AI-Systeme</li>
              <li>Aktualisieren Sie Ihre Compliance-Dokumentation</li>
              <li>Führen Sie eine neue Risikobewertung durch</li>
              <li>Konsultieren Sie bei Bedarf einen Compliance-Experten</li>
            </ul>
          </div>
          
          <div style="text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #dee2e6;">
            <p style="color: #6c757d; font-size: 14px; margin: 5px 0;">
              Diese Benachrichtigung wurde automatisch von Ihrem LOGIK SYSTEMS AGI-Schwarm erkannt.
            </p>
            <p style="color: #6c757d; font-size: 12px; margin: 5px 0;">
              <a href="https://logik-systems.com/dashboard" style="color: #667eea; text-decoration: none;">Dashboard öffnen</a> | 
              <a href="https://logik-systems.com/settings" style="color: #667eea; text-decoration: none;">Benachrichtigungen verwalten</a>
            </p>
          </div>
        </div>
      </body>
    </html>
  `;

  return await sendEmail({
    to: email,
    subject: `${severityEmoji[update.severity]} Neue EU AI Act Regulierung: ${update.title}`,
    html,
  });
}

/**
 * Get human-readable source name
 */
function getSourceName(source: RegulationUpdate["source"]): string {
  const names = {
    "eu-official": "Offizielles EU-Portal",
    "eur-lex": "EUR-Lex (EU-Rechtsdatenbank)",
    "ec-digital": "Europäische Kommission - Digitale Strategie",
    manual: "Manuell hinzugefügt",
  };
  return names[source];
}

/**
 * Get all detected regulations
 */
export function getDetectedRegulations(): RegulationUpdate[] {
  return detectedRegulations;
}

/**
 * Add manual regulation update (for admin)
 */
export function addManualRegulationUpdate(update: Omit<RegulationUpdate, "id" | "source">): RegulationUpdate {
  const newUpdate: RegulationUpdate = {
    ...update,
    id: `reg-manual-${Date.now()}`,
    source: "manual",
  };
  
  detectedRegulations.push(newUpdate);
  return newUpdate;
}

/**
 * Schedule automatic regulation monitoring
 * Should be called on server startup
 */
export function startRegulationMonitoring(intervalHours: number = 24) {
  console.log(`[Regulation Monitor] Starting automatic monitoring (every ${intervalHours} hours)`);
  
  // Run immediately on startup
  checkForRegulationUpdates();
  
  // Then run periodically
  setInterval(async () => {
    const updates = await checkForRegulationUpdates();
    
    if (updates.length > 0) {
      console.log(`[Regulation Monitor] Found ${updates.length} new regulation(s)`);
      
      // In production, send notifications to all users
      // For now, just log
      updates.forEach((update) => {
        console.log(`[Regulation Monitor] New regulation: ${update.title}`);
      });
    }
  }, intervalHours * 60 * 60 * 1000);
}
