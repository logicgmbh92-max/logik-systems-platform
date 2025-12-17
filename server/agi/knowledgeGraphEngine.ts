/**
 * Knowledge Graph Engine
 * 
 * Semantic understanding of EU AI Act regulations through:
 * - Vector embeddings for semantic search
 * - Relationship mapping between articles
 * - Context-aware recommendations
 * - Knowledge graph visualization
 * 
 * Note: This implementation uses LLM embeddings as a lightweight alternative
 * to dedicated vector databases like Pinecone/Weaviate. For production scale,
 * integrate a proper vector database.
 */

import { invokeLLM } from "../_core/llm";
import { db } from "../db";
import { knowledgeGraph, regulatoryUpdates } from "../../drizzle/schema";
import { eq, sql } from "drizzle-orm";

/**
 * Knowledge node in the graph
 */
export interface KnowledgeNode {
  id: string;
  type: "article" | "definition" | "requirement" | "prohibition" | "obligation";
  title: string;
  content: string;
  source: string; // EU AI Act article reference
  embedding?: number[]; // Vector embedding for semantic search
  metadata: {
    riskLevel?: "unacceptable" | "high" | "limited" | "minimal";
    category?: string;
    effectiveDate?: Date;
  };
}

/**
 * Relationship between nodes
 */
export interface KnowledgeRelationship {
  from: string; // Node ID
  to: string; // Node ID
  type: "requires" | "prohibits" | "defines" | "exempts" | "supersedes" | "references";
  strength: number; // 0-1, how strong the relationship is
  description: string;
}

/**
 * Semantic search result
 */
export interface SemanticSearchResult {
  node: KnowledgeNode;
  similarity: number; // 0-1
  relevantRelationships: KnowledgeRelationship[];
  context: string; // Why this is relevant
}

/**
 * Context-aware recommendation
 */
export interface ContextualRecommendation {
  aiSystemId: number;
  recommendations: {
    article: string;
    requirement: string;
    priority: "critical" | "high" | "medium" | "low";
    reasoning: string;
    relatedArticles: string[];
  }[];
  confidence: number;
}

/**
 * Singleton Knowledge Graph Engine
 */
class KnowledgeGraphEngine {
  private static instance: KnowledgeGraphEngine;
  private nodes: Map<string, KnowledgeNode> = new Map();
  private relationships: KnowledgeRelationship[] = [];
  private isInitialized: boolean = false;

  private constructor() {}

  static getInstance(): KnowledgeGraphEngine {
    if (!KnowledgeGraphEngine.instance) {
      KnowledgeGraphEngine.instance = new KnowledgeGraphEngine();
    }
    return KnowledgeGraphEngine.instance;
  }

  /**
   * Initialize knowledge graph with EU AI Act content
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) {
      return;
    }

    // Load from database
    const existingNodes = await db.select().from(knowledgeGraph);

    if (existingNodes.length > 0) {
      // Load existing knowledge
      for (const node of existingNodes) {
        const props = node.properties ? JSON.parse(node.properties) : {};
        
        this.nodes.set(node.entityId, {
          id: node.entityId,
          type: node.entityType as any,
          title: node.entityName,
          content: props.content || "",
          source: props.source || "",
          embedding: props.embedding,
          metadata: props.metadata || {},
        });

        // Parse relationships
        if (node.relationships) {
          const rels = JSON.parse(node.relationships);
          this.relationships.push(...rels);
        }
      }
    } else {
      // Initialize with core EU AI Act knowledge
      await this.seedCoreKnowledge();
    }

    this.isInitialized = true;
  }

  /**
   * Seed core EU AI Act knowledge
   */
  private async seedCoreKnowledge(): Promise<void> {
    // Import complete EU AI Act articles
    const { EU_AI_ACT_ARTICLES } = await import("./euAIActArticles");
    
    // Use first 20 articles for initial seeding (to avoid rate limits)
    const coreArticles = EU_AI_ACT_ARTICLES.slice(0, 20).map((article) => ({
      id: article.id,
      type: article.type as any,
      title: article.title,
      content: article.content,
      source: `EU AI Act Article ${article.number}`,
      metadata: {
        riskLevel: article.riskLevel,
        category: article.category,
        chapter: article.chapter,
      },
    }));

    // Add nodes
    for (const article of coreArticles) {
      // Generate embedding
      const embedding = await this.generateEmbedding(article.content);

      const node: KnowledgeNode = {
        ...article,
        embedding,
      };

      this.nodes.set(node.id, node);

      // Save to database
      await db.insert(knowledgeGraph).values({
        entityType: node.type,
        entityId: node.id,
        entityName: node.title,
        properties: JSON.stringify({
          content: node.content,
          source: node.source,
          embedding: embedding,
          metadata: node.metadata,
        }),
        relationships: "[]",
        version: 1,
      });
    }

    // Define relationships
    const relationships: KnowledgeRelationship[] = [
      {
        from: "article-6",
        to: "article-9",
        type: "requires",
        strength: 1.0,
        description: "High-risk AI systems classified under Article 6 must comply with Article 9 requirements",
      },
      {
        from: "article-6",
        to: "article-10",
        type: "requires",
        strength: 1.0,
        description: "High-risk AI systems must implement data governance per Article 10",
      },
      {
        from: "article-6",
        to: "article-13",
        type: "requires",
        strength: 1.0,
        description: "High-risk AI systems must ensure transparency as per Article 13",
      },
      {
        from: "article-9",
        to: "article-10",
        type: "references",
        strength: 0.8,
        description: "Risk management must consider data quality requirements",
      },
    ];

    this.relationships = relationships;

    // Update database with relationships
    for (const node of Array.from(this.nodes.values())) {
      const nodeRels = relationships.filter((r) => r.from === node.id);
      if (nodeRels.length > 0) {
        await db
          .update(knowledgeGraph)
          .set({
            relationships: JSON.stringify(nodeRels),
            updatedAt: new Date(),
          })
          .where(eq(knowledgeGraph.entityId, node.id));
      }
    }
  }

  /**
   * Generate embedding for text using LLM
   * Note: In production, use OpenAI embeddings API or similar
   */
  private async generateEmbedding(text: string): Promise<number[]> {
    // Simplified: Use LLM to generate a semantic hash
    // In production, use dedicated embedding models like text-embedding-ada-002

    try {
      const response = await invokeLLM({
        messages: [
          {
            role: "system",
            content:
              "Generate a 10-dimensional semantic vector for the given text. Return numbers between -1 and 1.",
          },
          {
            role: "user",
            content: `Text: ${text.slice(0, 500)}\n\nReturn JSON array of 10 numbers.`,
          },
        ],
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "embedding",
            strict: true,
            schema: {
              type: "object",
              properties: {
                vector: {
                  type: "array",
                  items: { type: "number" },
                },
              },
              required: ["vector"],
              additionalProperties: false,
            },
          },
        },
      });

      const content = response.choices[0].message.content;
      const result = JSON.parse(typeof content === "string" ? content : "{}");
      return result.vector || Array(10).fill(0);
    } catch (error) {
      console.error("Error generating embedding:", error);
      // Fallback: random vector
      return Array(10)
        .fill(0)
        .map(() => Math.random() * 2 - 1);
    }
  }

  /**
   * Calculate cosine similarity between two vectors
   */
  private cosineSimilarity(a: number[], b: number[]): number {
    if (a.length !== b.length) return 0;

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < a.length; i++) {
      dotProduct += a[i] * b[i];
      normA += a[i] * a[i];
      normB += b[i] * b[i];
    }

    if (normA === 0 || normB === 0) return 0;

    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }

  /**
   * Semantic search across knowledge graph
   */
  async semanticSearch(query: string, limit: number = 5): Promise<SemanticSearchResult[]> {
    await this.initialize();

    // Generate query embedding
    const queryEmbedding = await this.generateEmbedding(query);

    // Calculate similarity for all nodes
    const results: SemanticSearchResult[] = [];

    for (const node of Array.from(this.nodes.values())) {
      if (!node.embedding) continue;

      const similarity = this.cosineSimilarity(queryEmbedding, node.embedding);

      // Get relevant relationships
      const relevantRelationships = this.relationships.filter(
        (r) => r.from === node.id || r.to === node.id
      );

      results.push({
        node,
        similarity,
        relevantRelationships,
        context: `Relevant to: ${query}`,
      });
    }

    // Sort by similarity and return top results
    return results.sort((a, b) => b.similarity - a.similarity).slice(0, limit);
  }

  /**
   * Get contextual recommendations for an AI system
   */
  async getContextualRecommendations(
    aiSystemId: number,
    aiSystemDescription: string,
    riskLevel: "unacceptable" | "high" | "limited" | "minimal"
  ): Promise<ContextualRecommendation> {
    await this.initialize();

    // Search for relevant articles
    const searchResults = await this.semanticSearch(aiSystemDescription, 5);

    // Filter by risk level
    const relevantArticles = searchResults.filter(
      (r) => !r.node.metadata.riskLevel || r.node.metadata.riskLevel === riskLevel || riskLevel === "high"
    );

    // Use LLM to generate specific recommendations
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content:
            "You are an EU AI Act compliance expert. Generate specific, actionable recommendations based on relevant articles.",
        },
        {
          role: "user",
          content: `AI System: ${aiSystemDescription}\nRisk Level: ${riskLevel}\n\nRelevant Articles:\n${relevantArticles
            .map((r) => `- ${r.node.title}: ${r.node.content}`)
            .join("\n")}\n\nGenerate 3-5 specific recommendations with priority and reasoning. Return JSON.`,
        },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "recommendations",
          strict: true,
          schema: {
            type: "object",
            properties: {
              recommendations: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    article: { type: "string" },
                    requirement: { type: "string" },
                    priority: {
                      type: "string",
                      enum: ["critical", "high", "medium", "low"],
                    },
                    reasoning: { type: "string" },
                    relatedArticles: {
                      type: "array",
                      items: { type: "string" },
                    },
                  },
                  required: ["article", "requirement", "priority", "reasoning", "relatedArticles"],
                  additionalProperties: false,
                },
              },
              confidence: { type: "number" },
            },
            required: ["recommendations", "confidence"],
            additionalProperties: false,
          },
        },
      },
    });

    const content = response.choices[0].message.content;
    const result = JSON.parse(typeof content === "string" ? content : "{}");

    return {
      aiSystemId,
      recommendations: result.recommendations || [],
      confidence: result.confidence || 0.5,
    };
  }

  /**
   * Get knowledge graph statistics
   */
  getStatistics() {
    const nodesArray = Array.from(this.nodes.values());
    return {
      totalNodes: this.nodes.size,
      totalRelationships: this.relationships.length,
      nodesByType: {
        article: nodesArray.filter((n) => n.type === "article").length,
        definition: nodesArray.filter((n) => n.type === "definition").length,
        requirement: nodesArray.filter((n) => n.type === "requirement").length,
        prohibition: nodesArray.filter((n) => n.type === "prohibition").length,
        obligation: nodesArray.filter((n) => n.type === "obligation").length,
      },
      relationshipsByType: {
        requires: this.relationships.filter((r) => r.type === "requires").length,
        prohibits: this.relationships.filter((r) => r.type === "prohibits").length,
        defines: this.relationships.filter((r) => r.type === "defines").length,
        exempts: this.relationships.filter((r) => r.type === "exempts").length,
        supersedes: this.relationships.filter((r) => r.type === "supersedes").length,
        references: this.relationships.filter((r) => r.type === "references").length,
      },
    };
  }

  /**
   * Get graph visualization data
   */
  getVisualizationData() {
    return {
      nodes: Array.from(this.nodes.values()).map((n) => ({
        id: n.id,
        label: n.title,
        type: n.type,
        riskLevel: n.metadata.riskLevel,
      })),
      edges: this.relationships.map((r) => ({
        from: r.from,
        to: r.to,
        label: r.type,
        strength: r.strength,
      })),
    };
  }
}

/**
 * Singleton instance
 */
export function getKnowledgeGraphEngine(): KnowledgeGraphEngine {
  return KnowledgeGraphEngine.getInstance();
}

/**
 * Initialize knowledge graph
 */
export async function initializeKnowledgeGraph(): Promise<void> {
  await getKnowledgeGraphEngine().initialize();
}

/**
 * Semantic search
 */
export async function semanticSearch(query: string, limit?: number): Promise<SemanticSearchResult[]> {
  return await getKnowledgeGraphEngine().semanticSearch(query, limit);
}

/**
 * Get contextual recommendations
 */
export async function getContextualRecommendations(
  aiSystemId: number,
  aiSystemDescription: string,
  riskLevel: "unacceptable" | "high" | "limited" | "minimal"
): Promise<ContextualRecommendation> {
  return await getKnowledgeGraphEngine().getContextualRecommendations(aiSystemId, aiSystemDescription, riskLevel);
}

/**
 * Get knowledge graph statistics
 */
export function getKnowledgeGraphStatistics() {
  return getKnowledgeGraphEngine().getStatistics();
}

/**
 * Get visualization data
 */
export function getKnowledgeGraphVisualization() {
  return getKnowledgeGraphEngine().getVisualizationData();
}
