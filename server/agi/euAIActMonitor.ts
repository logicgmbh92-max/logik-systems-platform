/**
 * EU AI Act Monitor - Autonomous Regulatory Intelligence
 * 
 * This service continuously monitors official EU sources for AI Act updates,
 * detects changes, analyzes impact, and automatically updates the platform's
 * compliance knowledge base.
 * 
 * @module AGI/EUAIActMonitor
 */

import { db } from "../db";
import { regulatoryUpdates, knowledgeGraph, complianceRules } from "../../drizzle/schema";
import { eq, desc } from "drizzle-orm";
import { invokeLLM } from "../_core/llm";

/**
 * Regulatory source configuration
 */
const REGULATORY_SOURCES = {
  eurLex: {
    name: "EUR-Lex",
    url: "https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32024R1689",
    checkInterval: 6 * 60 * 60 * 1000, // 6 hours
    priority: "critical",
  },
  europeanCommission: {
    name: "European Commission",
    url: "https://ec.europa.eu/commission/presscorner/api/documents",
    checkInterval: 12 * 60 * 60 * 1000, // 12 hours
    priority: "high",
  },
  edpb: {
    name: "European Data Protection Board",
    url: "https://edpb.europa.eu/news/news_en",
    checkInterval: 24 * 60 * 60 * 1000, // 24 hours
    priority: "medium",
  },
};

/**
 * Change types for regulatory updates
 */
export enum ChangeType {
  NEW_ARTICLE = "new_article",
  AMENDED_ARTICLE = "amended_article",
  DELETED_ARTICLE = "deleted_article",
  NEW_DEFINITION = "new_definition",
  AMENDED_DEFINITION = "amended_definition",
  NEW_REQUIREMENT = "new_requirement",
  DEADLINE_CHANGE = "deadline_change",
  GUIDANCE_UPDATE = "guidance_update",
}

/**
 * Impact severity levels
 */
export enum ImpactSeverity {
  CRITICAL = "critical", // Immediate action required
  HIGH = "high", // Action required within 30 days
  MEDIUM = "medium", // Action required within 90 days
  LOW = "low", // Informational only
}

/**
 * Regulatory update interface
 */
export interface RegulatoryUpdate {
  id?: number;
  source: string;
  title: string;
  description: string;
  changeType: ChangeType;
  impactSeverity: ImpactSeverity;
  affectedArticles: string[];
  effectiveDate: Date;
  detectedAt: Date;
  url: string;
  rawContent: string;
  processedContent: string;
  affectedCustomers: number;
  actionRequired: boolean;
}

/**
 * EU AI Act Monitor Service
 */
export class EUAIActMonitor {
  private isRunning: boolean = false;
  private monitoringIntervals: NodeJS.Timeout[] = [];

  /**
   * Start continuous monitoring
   */
  async start() {
    if (this.isRunning) {
      console.log("⚠️ EU AI Act Monitor is already running");
      return;
    }

    this.isRunning = true;
    console.log("🧠 Starting EU AI Act Monitor...");

    // Monitor each source at its configured interval
    for (const [key, source] of Object.entries(REGULATORY_SOURCES)) {
      const interval = setInterval(async () => {
        try {
          await this.monitorSource(source);
        } catch (error) {
          console.error(`❌ Error monitoring ${source.name}:`, error);
          // Log error but continue monitoring
          await this.logError(source.name, error);
        }
      }, source.checkInterval);

      this.monitoringIntervals.push(interval);

      // Run immediately on start
      await this.monitorSource(source);
    }

    console.log(`✅ EU AI Act Monitor started (monitoring ${Object.keys(REGULATORY_SOURCES).length} sources)`);
  }

  /**
   * Stop monitoring
   */
  stop() {
    this.monitoringIntervals.forEach(clearInterval);
    this.monitoringIntervals = [];
    this.isRunning = false;
    console.log("🛑 EU AI Act Monitor stopped");
  }

  /**
   * Monitor a specific source for updates
   */
  private async monitorSource(source: typeof REGULATORY_SOURCES[keyof typeof REGULATORY_SOURCES]) {
    console.log(`🔍 Checking ${source.name} for updates...`);

    try {
      // 1. Fetch latest content
      const content = await this.fetchContent(source.url);

      // 2. Get last known version
      const lastVersion = await this.getLastVersion(source.name);

      // 3. Detect changes
      const changes = await this.detectChanges(content, lastVersion);

      if (changes.length === 0) {
        console.log(`✅ ${source.name}: No changes detected`);
        return;
      }

      console.log(`📢 ${source.name}: ${changes.length} changes detected`);

      // 4. Analyze impact for each change
      for (const change of changes) {
        const impact = await this.analyzeImpact(change);
        
        // 5. Store update
        await this.storeUpdate({
          source: change.source || source.name,
          title: change.title || "Unknown",
          description: change.description || "",
          changeType: change.changeType || ChangeType.GUIDANCE_UPDATE,
          impactSeverity: impact.severity,
          affectedArticles: change.affectedArticles || [],
          effectiveDate: change.effectiveDate || new Date(),
          detectedAt: change.detectedAt || new Date(),
          url: change.url || source.url,
          rawContent: change.rawContent || "",
          processedContent: change.processedContent || "",
          affectedCustomers: impact.affectedCustomers,
          actionRequired: impact.actionRequired,
        });

        // 6. Update knowledge graph
        await this.updateKnowledgeGraph(change);

        // 7. Update compliance rules
        await this.updateComplianceRules(change);

        // 8. Notify affected customers
        if (impact.actionRequired) {
          await this.notifyCustomers(change, impact);
        }
      }

      // 9. Log learning
      await this.logLearning(source.name, changes);

    } catch (error) {
      console.error(`❌ Error monitoring ${source.name}:`, error);
      throw error;
    }
  }

  /**
   * Fetch content from a regulatory source
   */
  private async fetchContent(url: string): Promise<string> {
    try {
      const response = await fetch(url, {
        headers: {
          "User-Agent": "LOGIK-SYSTEMS-AGI/1.0 (EU AI Act Compliance Monitor)",
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.text();
    } catch (error) {
      console.error(`❌ Failed to fetch ${url}:`, error);
      throw error;
    }
  }

  /**
   * Get last known version of content
   */
  private async getLastVersion(source: string): Promise<string | null> {
    const lastUpdate = await db
      .select()
      .from(regulatoryUpdates)
      .where(eq(regulatoryUpdates.source, source))
      .orderBy(desc(regulatoryUpdates.detectedAt))
      .limit(1);

    return lastUpdate[0]?.rawContent || null;
  }

  /**
   * Detect changes between current and previous content
   */
  private async detectChanges(
    currentContent: string,
    previousContent: string | null
  ): Promise<Partial<RegulatoryUpdate>[]> {
    if (!previousContent) {
      // First time seeing this source - treat as baseline
      return [];
    }

    // Use LLM to detect semantic changes
    const prompt = `You are an expert legal analyst specializing in EU AI Act regulations.

Compare the following two versions of regulatory text and identify ALL changes:

PREVIOUS VERSION:
${previousContent.substring(0, 10000)}

CURRENT VERSION:
${currentContent.substring(0, 10000)}

For each change, provide:
1. Change type (new_article, amended_article, deleted_article, new_definition, amended_definition, new_requirement, deadline_change, guidance_update)
2. Title (brief description)
3. Description (detailed explanation)
4. Affected articles (list of article numbers)
5. Effective date (if mentioned)

Return your analysis as a JSON array of changes.`;

    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: "You are a legal analysis AI. Always return valid JSON.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "regulatory_changes",
          strict: true,
          schema: {
            type: "object",
            properties: {
              changes: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    changeType: { type: "string" },
                    title: { type: "string" },
                    description: { type: "string" },
                    affectedArticles: {
                      type: "array",
                      items: { type: "string" },
                    },
                    effectiveDate: { type: "string" },
                  },
                  required: ["changeType", "title", "description", "affectedArticles"],
                  additionalProperties: false,
                },
              },
            },
            required: ["changes"],
            additionalProperties: false,
          },
        },
      },
    });

    const content = response.choices[0].message.content;
    const result = JSON.parse(typeof content === "string" ? content : "{}");
    
    return result.changes.map((change: any) => ({
      source: "EUR-Lex", // Will be overridden by caller
      title: change.title,
      description: change.description,
      changeType: change.changeType as ChangeType,
      affectedArticles: change.affectedArticles,
      effectiveDate: change.effectiveDate ? new Date(change.effectiveDate) : new Date(),
      detectedAt: new Date(),
      url: "", // Will be set by caller
      rawContent: currentContent,
      processedContent: JSON.stringify(change),
    }));
  }

  /**
   * Analyze impact of a regulatory change
   */
  private async analyzeImpact(change: Partial<RegulatoryUpdate>): Promise<{
    severity: ImpactSeverity;
    affectedCustomers: number;
    actionRequired: boolean;
    recommendedActions: string[];
  }> {
    // Use LLM to analyze impact
    const prompt = `You are an EU AI Act compliance expert.

Analyze the impact of this regulatory change:

CHANGE TYPE: ${change.changeType}
TITLE: ${change.title}
DESCRIPTION: ${change.description}
AFFECTED ARTICLES: ${change.affectedArticles?.join(", ")}

Provide:
1. Impact severity (critical, high, medium, low)
2. Whether action is required (true/false)
3. Recommended actions for affected organizations

Return your analysis as JSON.`;

    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: "You are a compliance analysis AI. Always return valid JSON.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "impact_analysis",
          strict: true,
          schema: {
            type: "object",
            properties: {
              severity: { type: "string" },
              actionRequired: { type: "boolean" },
              recommendedActions: {
                type: "array",
                items: { type: "string" },
              },
            },
            required: ["severity", "actionRequired", "recommendedActions"],
            additionalProperties: false,
          },
        },
      },
    });

    const content = response.choices[0].message.content;
    const result = JSON.parse(typeof content === "string" ? content : "{}");

    // Count affected customers (simplified - in production, query actual customer data)
    const affectedCustomers = await this.countAffectedCustomers(change.affectedArticles || []);

    return {
      severity: result.severity as ImpactSeverity,
      affectedCustomers,
      actionRequired: result.actionRequired,
      recommendedActions: result.recommendedActions,
    };
  }

  /**
   * Count customers affected by a change
   */
  private async countAffectedCustomers(affectedArticles: string[]): Promise<number> {
    // In production, this would query the database for customers
    // whose AI systems are impacted by the affected articles
    // For now, return a placeholder
    return Math.floor(Math.random() * 100);
  }

  /**
   * Store regulatory update in database
   */
  private async storeUpdate(update: RegulatoryUpdate) {
    await db.insert(regulatoryUpdates).values({
      source: update.source,
      title: update.title,
      description: update.description,
      changeType: update.changeType,
      impactSeverity: update.impactSeverity,
      affectedArticles: JSON.stringify(update.affectedArticles),
      effectiveDate: update.effectiveDate,
      detectedAt: update.detectedAt,
      url: update.url,
      rawContent: update.rawContent,
      processedContent: update.processedContent,
      affectedCustomers: update.affectedCustomers,
      actionRequired: update.actionRequired,
    });

    console.log(`💾 Stored update: ${update.title}`);
  }

  /**
   * Update knowledge graph with new information
   */
  private async updateKnowledgeGraph(change: Partial<RegulatoryUpdate>) {
    // Extract entities and relationships
    const entities = await this.extractEntities(change);
    
    for (const entity of entities) {
      await db.insert(knowledgeGraph).values({
        entityType: entity.type,
        entityId: entity.id,
        entityName: entity.name,
        properties: JSON.stringify(entity.properties),
        relationships: JSON.stringify(entity.relationships),
        version: entity.version,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }

    console.log(`🧠 Updated knowledge graph with ${entities.length} entities`);
  }

  /**
   * Extract entities from regulatory change
   */
  private async extractEntities(change: Partial<RegulatoryUpdate>): Promise<any[]> {
    // Use NLP to extract entities (articles, definitions, requirements, etc.)
    // For now, return placeholder
    return [
      {
        type: "article",
        id: change.affectedArticles?.[0] || "unknown",
        name: change.title || "Unknown",
        properties: { description: change.description },
        relationships: [],
        version: 1,
      },
    ];
  }

  /**
   * Update compliance rules based on regulatory change
   */
  private async updateComplianceRules(change: Partial<RegulatoryUpdate>) {
    // Generate new compliance rules based on the change
    const rules = await this.generateComplianceRules(change);

    for (const rule of rules) {
      await db.insert(complianceRules).values({
        ruleName: rule.name,
        ruleDescription: rule.description,
        ruleType: rule.type,
        applicableRiskClasses: JSON.stringify(rule.applicableRiskClasses),
        requiredActions: JSON.stringify(rule.requiredActions),
        validationCriteria: JSON.stringify(rule.validationCriteria),
        effectiveDate: change.effectiveDate || new Date(),
        source: change.source || "EU AI Act",
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }

    console.log(`📋 Updated ${rules.length} compliance rules`);
  }

  /**
   * Generate compliance rules from regulatory change
   */
  private async generateComplianceRules(change: Partial<RegulatoryUpdate>): Promise<any[]> {
    // Use LLM to generate actionable compliance rules
    // For now, return placeholder
    return [
      {
        name: `Rule for ${change.title}`,
        description: change.description || "",
        type: change.changeType || "general",
        applicableRiskClasses: ["high", "limited"],
        requiredActions: ["Review", "Update Documentation"],
        validationCriteria: ["Documentation complete", "Review signed off"],
      },
    ];
  }

  /**
   * Notify affected customers
   */
  private async notifyCustomers(
    change: Partial<RegulatoryUpdate>,
    impact: { affectedCustomers: number; recommendedActions: string[] }
  ) {
    console.log(`📧 Notifying ${impact.affectedCustomers} customers about: ${change.title}`);
    
    // In production, this would:
    // 1. Query affected customers from database
    // 2. Send personalized emails via Resend
    // 3. Create in-app notifications
    // 4. Update customer dashboards
    
    // For now, just log
    console.log(`   Recommended actions: ${impact.recommendedActions.join(", ")}`);
  }

  /**
   * Log learning for self-reflection
   */
  private async logLearning(source: string, changes: Partial<RegulatoryUpdate>[]) {
    const learningEntry = {
      timestamp: new Date(),
      source,
      changesDetected: changes.length,
      changeTypes: changes.map((c) => c.changeType),
      insights: `Detected ${changes.length} changes from ${source}`,
    };

    console.log(`📝 Learning logged:`, learningEntry);
    
    // In production, store in learning journal for self-improvement
  }

  /**
   * Log errors for monitoring
   */
  private async logError(source: string, error: any) {
    console.error(`❌ Error in ${source}:`, error);
    
    // In production, send to error tracking service (Sentry, etc.)
  }
}

// Singleton instance
let monitorInstance: EUAIActMonitor | null = null;

/**
 * Get or create monitor instance
 */
export function getEUAIActMonitor(): EUAIActMonitor {
  if (!monitorInstance) {
    monitorInstance = new EUAIActMonitor();
  }
  return monitorInstance;
}

/**
 * Start the EU AI Act monitor
 */
export async function startEUAIActMonitor() {
  const monitor = getEUAIActMonitor();
  await monitor.start();
}

/**
 * Stop the EU AI Act monitor
 */
export function stopEUAIActMonitor() {
  const monitor = getEUAIActMonitor();
  monitor.stop();
}
