/**
 * Autonomous SEO Content Engine
 * 
 * Generates high-quality, SEO-optimized blog posts automatically
 * to drive organic traffic and establish thought leadership.
 * 
 * Features:
 * - Daily content generation
 * - Keyword research and optimization
 * - Automatic publishing to blog
 * - Internal linking optimization
 * - Meta tags and schema markup
 */

import { invokeLLM } from "./_core/llm";
import { notifyOwner } from "./_core/notification";
import { getDb } from "./db";
import { blogPosts } from "../drizzle/schema";
import { eq } from "drizzle-orm";

interface ContentTopic {
  title: string;
  keywords: string[];
  searchVolume: number;
  difficulty: number;
}

interface GeneratedArticle {
  title: string;
  slug: string;
  content: string;
  metaDescription: string;
  keywords: string[];
  category: string;
  readingTime: number;
}

/**
 * Autonomous Content Engine
 * Generates and publishes SEO-optimized content automatically
 */
export class ContentEngine {
  private isRunning = false;
  private interval: NodeJS.Timeout | null = null;

  /**
   * Start the content engine
   * @param articlesPerDay Number of articles to generate per day
   */
  async start(articlesPerDay: number = 1) {
    if (this.isRunning) {
      console.log("[ContentEngine] Already running");
      return;
    }

    this.isRunning = true;
    const intervalHours = 24 / articlesPerDay;

    console.log(
      `[ContentEngine] 🚀 Starting content engine (${articlesPerDay} articles/day, every ${intervalHours}h)`
    );

    // Generate first article immediately
    await this.generateAndPublishArticle();

    // Schedule recurring generation
    this.interval = setInterval(
      async () => {
        await this.generateAndPublishArticle();
      },
      intervalHours * 60 * 60 * 1000
    );

    await notifyOwner({
      title: "📝 Content Engine Activated",
      content: `The autonomous content engine is now generating ${articlesPerDay} SEO-optimized articles per day. This will drive organic traffic and improve search rankings.`,
    });
  }

  /**
   * Stop the content engine
   */
  stop() {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
    }
    this.isRunning = false;
    console.log("[ContentEngine] ⏸️  Stopped content engine");
  }

  /**
   * Generate and publish a new article
   */
  private async generateAndPublishArticle() {
    console.log("[ContentEngine] 📝 Generating new article...");

    try {
      // 1. Select topic
      const topic = await this.selectTopic();
      console.log(`[ContentEngine] 📌 Topic: ${topic.title}`);

      // 2. Generate article
      const article = await this.generateArticle(topic);
      console.log(`[ContentEngine] ✍️  Generated: ${article.title}`);

      // 3. Publish to blog
      await this.publishArticle(article);
      console.log(`[ContentEngine] ✅ Published: ${article.slug}`);

      // 4. Notify owner
      await notifyOwner({
        title: "📝 New Article Published",
        content: `"${article.title}" has been automatically generated and published to your blog. Keywords: ${article.keywords.join(", ")}`,
      });
    } catch (error) {
      console.error("[ContentEngine] ❌ Error generating article:", error);
      await notifyOwner({
        title: "⚠️ Content Engine Error",
        content: `Failed to generate article: ${error}`,
      });
    }
  }

  /**
   * Select the next topic to write about
   */
  private async selectTopic(): Promise<ContentTopic> {
    // High-value topics for EU AI Act compliance
    const topics: ContentTopic[] = [
      {
        title: "EU AI Act Compliance Checklist 2025: Complete Guide",
        keywords: ["eu ai act compliance", "ai act checklist", "eu ai regulation"],
        searchVolume: 2400,
        difficulty: 45,
      },
      {
        title: "High-Risk AI Systems Under EU AI Act: What You Need to Know",
        keywords: ["high risk ai systems", "eu ai act categories", "ai risk classification"],
        searchVolume: 1800,
        difficulty: 40,
      },
      {
        title: "EU AI Act Penalties: How to Avoid €35 Million Fines",
        keywords: ["eu ai act penalties", "ai act fines", "ai compliance penalties"],
        searchVolume: 3200,
        difficulty: 50,
      },
      {
        title: "Automated AI Compliance Documentation: Best Practices",
        keywords: ["ai compliance documentation", "automated compliance", "ai documentation"],
        searchVolume: 1200,
        difficulty: 35,
      },
      {
        title: "EU AI Act vs GDPR: Key Differences and Overlaps",
        keywords: ["eu ai act vs gdpr", "ai regulation comparison", "gdpr ai compliance"],
        searchVolume: 2800,
        difficulty: 55,
      },
      {
        title: "AI System Registration: EU AI Act Requirements",
        keywords: ["ai system registration", "eu ai database", "ai transparency"],
        searchVolume: 1600,
        difficulty: 38,
      },
      {
        title: "Real-Time AI Compliance Monitoring: Implementation Guide",
        keywords: ["ai compliance monitoring", "real-time compliance", "ai monitoring tools"],
        searchVolume: 980,
        difficulty: 42,
      },
      {
        title: "EU AI Act for Financial Services: Complete Compliance Guide",
        keywords: ["ai act financial services", "banking ai compliance", "fintech ai regulation"],
        searchVolume: 1400,
        difficulty: 48,
      },
      {
        title: "AI Risk Assessment Framework: EU AI Act Edition",
        keywords: ["ai risk assessment", "ai risk framework", "compliance risk analysis"],
        searchVolume: 2100,
        difficulty: 44,
      },
      {
        title: "Audit-Ready AI Documentation: Templates and Examples",
        keywords: ["ai audit documentation", "compliance audit", "ai audit templates"],
        searchVolume: 890,
        difficulty: 36,
      },
    ];

    // Select topic with best opportunity score (high volume, low difficulty)
    const scored = topics.map((t) => ({
      ...t,
      score: t.searchVolume / t.difficulty,
    }));

    scored.sort((a, b) => b.score - a.score);

    // Return top topic (or random from top 3 for variety)
    const topThree = scored.slice(0, 3);
    return topThree[Math.floor(Math.random() * topThree.length)];
  }

  /**
   * Generate a complete SEO-optimized article
   */
  private async generateArticle(topic: ContentTopic): Promise<GeneratedArticle> {
    const prompt = `You are an expert content writer specializing in EU AI Act compliance and regulatory technology.

Write a comprehensive, SEO-optimized blog post about: "${topic.title}"

Target Keywords: ${topic.keywords.join(", ")}

Requirements:
- 2000-2500 words
- Clear, engaging writing style
- Actionable insights and practical advice
- Include real-world examples
- Add statistics and data where relevant
- Structure with H2 and H3 headings
- Include a strong introduction and conclusion
- Add a clear call-to-action at the end
- Use markdown formatting

The article should:
1. Answer the reader's search intent completely
2. Provide unique insights not found elsewhere
3. Establish authority and expertise
4. Drive readers to try LOGIK SYSTEMS platform

Return as JSON:
{
  "title": "SEO-optimized title (60 chars max)",
  "metaDescription": "Compelling meta description (150-160 chars)",
  "content": "Full article in markdown format",
  "category": "compliance|risk-management|documentation|monitoring",
  "keywords": ["keyword1", "keyword2", "keyword3"]
}`;

    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content:
            "You are an expert content writer and SEO specialist. Always respond with valid JSON.",
        },
        { role: "user", content: prompt },
      ],
    });

    const content = typeof response.choices[0]?.message?.content === 'string'
      ? response.choices[0].message.content
      : "{}";
    const article = JSON.parse(content);

    // Generate slug from title
    const slug = article.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

    // Calculate reading time (avg 200 words/min)
    const wordCount = article.content.split(/\s+/).length;
    const readingTime = Math.ceil(wordCount / 200);

    return {
      title: article.title,
      slug,
      content: article.content,
      metaDescription: article.metaDescription,
      keywords: article.keywords,
      category: article.category,
      readingTime,
    };
  }

  /**
   * Publish article to blog
   */
  private async publishArticle(article: GeneratedArticle) {
    const now = new Date();

    // Check if article with same slug exists
    const db = await getDb();
    if (!db) {
      console.log(`[ContentEngine] ⚠️  Database not available`);
      return;
    }
    
    const [existing] = await db
      .select()
      .from(blogPosts)
      .where(eq(blogPosts.slug, article.slug))
      .limit(1);

    if (existing) {
      console.log(`[ContentEngine] ⚠️  Article already exists: ${article.slug}`);
      return;
    }

    // Insert into database
    await db.insert(blogPosts).values({
      title: article.title,
      slug: article.slug,
      content: article.content,
      excerpt: article.metaDescription,
      category: article.category as any,
      tags: JSON.stringify(article.keywords),
      authorId: 0, // System author
      authorName: "LOGIK SYSTEMS",
      status: "published",
      metaDescription: article.metaDescription,
      metaKeywords: article.keywords.join(", "),
      publishedAt: now,
    });

    console.log(`[ContentEngine] ✅ Published to database: ${article.slug}`);
  }

  /**
   * Get content generation statistics
   */
  async getStats() {
    const db = await getDb();
    if (!db) return { totalArticles: 0, totalViews: 0, avgViews: 0, lastPublished: null };
    
    const posts = await db
      .select()
      .from(blogPosts)
      .where(eq(blogPosts.authorName, "LOGIK SYSTEMS"));

    const totalViews = posts.reduce((sum: number, p: any) => sum + (p.views || 0), 0);
    const avgViews = posts.length > 0 ? totalViews / posts.length : 0;

    return {
      totalArticles: posts.length,
      totalViews,
      avgViews: Math.round(avgViews),
      lastPublished: posts[0]?.publishedAt || null,
    };
  }
}

// Singleton instance
export const contentEngine = new ContentEngine();
