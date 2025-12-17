/**
 * Content Generation & SEO Automation
 * 
 * Autonomous content creation system:
 * - AI-powered blog post generation
 * - SEO optimization and keyword tracking
 * - Content calendar management
 * - Performance analytics
 */

import { invokeLLM } from "../_core/llm";
import { getDb } from "../db";
import { EU_AI_ACT_KEYWORDS, TARGET_INDUSTRIES, CONTENT_TEMPLATES } from "./marketingEngine";

// Content Calendar Entry
export interface ContentCalendarEntry {
  id: string;
  title: string;
  type: "blog" | "social" | "email" | "whitepaper";
  status: "idea" | "draft" | "review" | "scheduled" | "published";
  scheduledDate: Date;
  author: string;
  keywords: string[];
  targetAudience: string;
  outline: string[];
  content?: string;
  seoScore?: number;
  performance?: {
    views: number;
    timeOnPage: number;
    bounceRate: number;
    conversions: number;
  };
}

// SEO Analysis Result
export interface SEOAnalysis {
  score: number; // 0-100
  issues: SEOIssue[];
  recommendations: string[];
  keywordDensity: Record<string, number>;
  readabilityScore: number;
  wordCount: number;
  headingStructure: { h1: number; h2: number; h3: number };
}

export interface SEOIssue {
  type: "error" | "warning" | "info";
  message: string;
  location?: string;
}

// Blog Post Topics for EU AI Act (pre-defined for consistency)
export const BLOG_TOPIC_IDEAS = [
  {
    title: "EU AI Act 2025: Der ultimative Compliance-Leitfaden für deutsche Unternehmen",
    keywords: ["EU AI Act 2025", "Compliance Leitfaden", "deutsche Unternehmen"],
    targetAudience: "Compliance-Manager, Geschäftsführer",
    outline: [
      "Was ist der EU AI Act?",
      "Zeitplan und wichtige Fristen",
      "Wer ist betroffen?",
      "Die vier Risikoklassen",
      "Compliance-Anforderungen",
      "Strafen bei Nichteinhaltung",
      "Nächste Schritte",
    ],
  },
  {
    title: "Hochrisiko-KI-Systeme: Anforderungen und Compliance-Checkliste",
    keywords: ["Hochrisiko KI", "Compliance Checkliste", "KI Anforderungen"],
    targetAudience: "CTOs, IT-Leiter, Compliance-Teams",
    outline: [
      "Definition Hochrisiko-KI",
      "Kategorien von Hochrisiko-Systemen",
      "Technische Anforderungen",
      "Dokumentationspflichten",
      "Conformity Assessment",
      "Praktische Checkliste",
    ],
  },
  {
    title: "KI-Governance-Framework: Best Practices für den Mittelstand",
    keywords: ["KI Governance", "Mittelstand", "Best Practices"],
    targetAudience: "Mittelständische Unternehmen, Geschäftsführer",
    outline: [
      "Warum KI-Governance wichtig ist",
      "Aufbau eines Governance-Frameworks",
      "Rollen und Verantwortlichkeiten",
      "Prozesse und Kontrollen",
      "Tools und Technologien",
      "Fallstudie: Erfolgreiche Implementierung",
    ],
  },
  {
    title: "Verbotene KI-Praktiken: Was der EU AI Act untersagt",
    keywords: ["Verbotene KI", "EU AI Act Verbote", "KI Praktiken"],
    targetAudience: "Legal Teams, Compliance-Manager",
    outline: [
      "Überblick verbotene Praktiken",
      "Social Scoring Systeme",
      "Biometrische Massenüberwachung",
      "Manipulative KI-Systeme",
      "Ausnahmen und Grauzonen",
      "Konsequenzen bei Verstößen",
    ],
  },
  {
    title: "KI-Audit vorbereiten: Schritt-für-Schritt Anleitung",
    keywords: ["KI Audit", "Audit Vorbereitung", "Compliance Audit"],
    targetAudience: "Compliance-Manager, Auditoren",
    outline: [
      "Was ist ein KI-Audit?",
      "Audit-Anforderungen nach EU AI Act",
      "Dokumentation vorbereiten",
      "Technische Nachweise",
      "Häufige Audit-Findings",
      "Best Practices für erfolgreiche Audits",
    ],
  },
  {
    title: "Technische Dokumentation für KI-Systeme: Anforderungen und Templates",
    keywords: ["Technische Dokumentation", "KI Dokumentation", "Templates"],
    targetAudience: "Entwickler, Produktmanager, Compliance-Teams",
    outline: [
      "Dokumentationspflichten im EU AI Act",
      "Erforderliche Inhalte",
      "Strukturierung der Dokumentation",
      "Automatisierung der Dokumentation",
      "Templates und Beispiele",
      "Wartung und Aktualisierung",
    ],
  },
  {
    title: "EU AI Act Strafen: Bußgelder und Sanktionen verstehen",
    keywords: ["EU AI Act Strafen", "Bußgelder", "Sanktionen"],
    targetAudience: "Geschäftsführer, Legal Teams",
    outline: [
      "Strafrahmen im Überblick",
      "Faktoren für die Bußgeldhöhe",
      "Vergleich mit DSGVO-Strafen",
      "Haftung von Führungskräften",
      "Risikominimierung",
      "Versicherungsoptionen",
    ],
  },
  {
    title: "KI-Risikobewertung: Methoden und Tools",
    keywords: ["KI Risikobewertung", "Risk Assessment", "KI Tools"],
    targetAudience: "Risk Manager, Compliance-Teams",
    outline: [
      "Grundlagen der KI-Risikobewertung",
      "Bewertungsmethoden",
      "Risikokategorien",
      "Automatisierte Bewertungstools",
      "Kontinuierliches Monitoring",
      "Reporting und Dokumentation",
    ],
  },
];

// Generate SEO-optimized blog post
export async function generateBlogPost(topic: typeof BLOG_TOPIC_IDEAS[0]): Promise<{
  title: string;
  metaDescription: string;
  content: string;
  keywords: string[];
  seoScore: number;
}> {
  const prompt = `Du bist ein erfahrener SEO-Content-Writer für B2B SaaS im Bereich EU AI Act Compliance.

Schreibe einen umfassenden Blog-Artikel zu folgendem Thema:

Titel: ${topic.title}
Zielgruppe: ${topic.targetAudience}
Haupt-Keywords: ${topic.keywords.join(", ")}

Gliederung:
${topic.outline.map((item, i) => `${i + 1}. ${item}`).join("\n")}

Anforderungen:
1. 2000-2500 Wörter
2. SEO-optimiert mit natürlicher Keyword-Integration
3. Professioneller, aber zugänglicher Ton
4. Konkrete Handlungsempfehlungen
5. Statistiken und Fakten wo möglich
6. Klare Struktur mit H2 und H3 Überschriften
7. Call-to-Action am Ende (Demo buchen bei LOGIK SYSTEMS)
8. Meta-Description (max. 160 Zeichen)

Format:
- Beginne mit der Meta-Description in einer eigenen Zeile: META: [description]
- Dann der vollständige Artikel in Markdown

Schreibe auf Deutsch.`;

  try {
    const response = await invokeLLM({
      messages: [{ role: "user", content: prompt }],
    });
    
    const responseContent = response.choices[0].message.content;
    const fullContent = typeof responseContent === 'string' ? responseContent : "";
    
    // Extract meta description
    const metaMatch = fullContent.match(/META:\s*(.+?)(?:\n|$)/);
    const metaDescription = metaMatch ? metaMatch[1].trim() : topic.title.substring(0, 160);
    
    // Remove meta line from content
    const content = fullContent.replace(/META:\s*.+?\n/, "").trim();
    
    // Calculate basic SEO score
    const seoScore = calculateSEOScore(content, topic.keywords);
    
    return {
      title: topic.title,
      metaDescription,
      content,
      keywords: topic.keywords,
      seoScore,
    };
  } catch (error) {
    console.error("[ContentAutomation] Blog generation failed:", error);
    throw error;
  }
}

// Calculate SEO score for content
export function calculateSEOScore(content: string, keywords: string[]): number {
  let score = 0;
  const wordCount = content.split(/\s+/).length;
  
  // Word count (0-15 points)
  if (wordCount >= 2000) score += 15;
  else if (wordCount >= 1500) score += 12;
  else if (wordCount >= 1000) score += 8;
  else if (wordCount >= 500) score += 5;
  
  // Keyword presence (0-25 points)
  const contentLower = content.toLowerCase();
  let keywordScore = 0;
  for (const keyword of keywords) {
    const keywordLower = keyword.toLowerCase();
    const occurrences = (contentLower.match(new RegExp(keywordLower, "g")) || []).length;
    if (occurrences > 0) keywordScore += 5;
    if (occurrences >= 3) keywordScore += 3;
  }
  score += Math.min(25, keywordScore);
  
  // Heading structure (0-20 points)
  const h2Count = (content.match(/^##\s/gm) || []).length;
  const h3Count = (content.match(/^###\s/gm) || []).length;
  if (h2Count >= 3) score += 10;
  else if (h2Count >= 2) score += 7;
  if (h3Count >= 2) score += 10;
  else if (h3Count >= 1) score += 5;
  
  // Internal/external links (0-10 points)
  const linkCount = (content.match(/\[.+?\]\(.+?\)/g) || []).length;
  if (linkCount >= 3) score += 10;
  else if (linkCount >= 1) score += 5;
  
  // Lists and formatting (0-10 points)
  const listCount = (content.match(/^[-*]\s/gm) || []).length;
  const numberedListCount = (content.match(/^\d+\.\s/gm) || []).length;
  if (listCount + numberedListCount >= 5) score += 10;
  else if (listCount + numberedListCount >= 2) score += 5;
  
  // Readability (0-20 points) - simplified check
  const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const avgSentenceLength = wordCount / sentences.length;
  if (avgSentenceLength <= 20) score += 20;
  else if (avgSentenceLength <= 25) score += 15;
  else if (avgSentenceLength <= 30) score += 10;
  
  return Math.min(100, score);
}

// Analyze content for SEO issues
export function analyzeSEO(content: string, keywords: string[]): SEOAnalysis {
  const issues: SEOIssue[] = [];
  const recommendations: string[] = [];
  const wordCount = content.split(/\s+/).length;
  
  // Check word count
  if (wordCount < 1000) {
    issues.push({
      type: "error",
      message: `Inhalt zu kurz (${wordCount} Wörter). Mindestens 1500 Wörter empfohlen.`,
    });
    recommendations.push("Erweitern Sie den Inhalt um mehr Details und Beispiele.");
  }
  
  // Check keyword density
  const keywordDensity: Record<string, number> = {};
  const contentLower = content.toLowerCase();
  
  for (const keyword of keywords) {
    const keywordLower = keyword.toLowerCase();
    const occurrences = (contentLower.match(new RegExp(keywordLower, "g")) || []).length;
    const density = (occurrences / wordCount) * 100;
    keywordDensity[keyword] = Math.round(density * 100) / 100;
    
    if (occurrences === 0) {
      issues.push({
        type: "error",
        message: `Keyword "${keyword}" nicht im Text gefunden.`,
      });
    } else if (density < 0.5) {
      issues.push({
        type: "warning",
        message: `Keyword "${keyword}" hat niedrige Dichte (${density.toFixed(2)}%).`,
      });
    } else if (density > 3) {
      issues.push({
        type: "warning",
        message: `Keyword "${keyword}" möglicherweise überoptimiert (${density.toFixed(2)}%).`,
      });
    }
  }
  
  // Check heading structure
  const h1Count = (content.match(/^#\s/gm) || []).length;
  const h2Count = (content.match(/^##\s/gm) || []).length;
  const h3Count = (content.match(/^###\s/gm) || []).length;
  
  if (h1Count === 0) {
    issues.push({
      type: "error",
      message: "Keine H1-Überschrift gefunden.",
    });
  } else if (h1Count > 1) {
    issues.push({
      type: "warning",
      message: "Mehrere H1-Überschriften gefunden. Nur eine H1 empfohlen.",
    });
  }
  
  if (h2Count < 3) {
    issues.push({
      type: "warning",
      message: "Wenige H2-Überschriften. Mehr Struktur empfohlen.",
    });
    recommendations.push("Fügen Sie mehr H2-Überschriften für bessere Struktur hinzu.");
  }
  
  // Check for links
  const linkCount = (content.match(/\[.+?\]\(.+?\)/g) || []).length;
  if (linkCount === 0) {
    issues.push({
      type: "warning",
      message: "Keine Links im Inhalt gefunden.",
    });
    recommendations.push("Fügen Sie interne und externe Links hinzu.");
  }
  
  // Calculate readability
  const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const avgSentenceLength = wordCount / sentences.length;
  const readabilityScore = Math.max(0, 100 - (avgSentenceLength - 15) * 3);
  
  if (avgSentenceLength > 25) {
    issues.push({
      type: "warning",
      message: `Durchschnittliche Satzlänge zu hoch (${avgSentenceLength.toFixed(1)} Wörter).`,
    });
    recommendations.push("Kürzen Sie lange Sätze für bessere Lesbarkeit.");
  }
  
  // Calculate overall score
  const score = calculateSEOScore(content, keywords);
  
  return {
    score,
    issues,
    recommendations,
    keywordDensity,
    readabilityScore: Math.round(readabilityScore),
    wordCount,
    headingStructure: { h1: h1Count, h2: h2Count, h3: h3Count },
  };
}

// Generate content calendar for the month
export function generateContentCalendar(
  startDate: Date,
  postsPerWeek: number = 3
): ContentCalendarEntry[] {
  const calendar: ContentCalendarEntry[] = [];
  const topics = [...BLOG_TOPIC_IDEAS];
  
  // Shuffle topics for variety
  for (let i = topics.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [topics[i], topics[j]] = [topics[j], topics[i]];
  }
  
  let currentDate = new Date(startDate);
  let topicIndex = 0;
  
  // Generate 4 weeks of content
  for (let week = 0; week < 4; week++) {
    for (let post = 0; post < postsPerWeek; post++) {
      // Skip weekends
      while (currentDate.getDay() === 0 || currentDate.getDay() === 6) {
        currentDate.setDate(currentDate.getDate() + 1);
      }
      
      const topic = topics[topicIndex % topics.length];
      
      calendar.push({
        id: `content-${Date.now()}-${topicIndex}`,
        title: topic.title,
        type: "blog",
        status: "idea",
        scheduledDate: new Date(currentDate),
        author: "Marketing Team",
        keywords: topic.keywords,
        targetAudience: topic.targetAudience,
        outline: topic.outline,
      });
      
      topicIndex++;
      currentDate.setDate(currentDate.getDate() + Math.floor(7 / postsPerWeek));
    }
  }
  
  return calendar;
}

// Track keyword rankings (simulated)
export interface KeywordRanking {
  keyword: string;
  currentRank: number;
  previousRank: number;
  change: number;
  searchVolume: number;
  difficulty: number;
  url?: string;
}

export function getKeywordRankings(): KeywordRanking[] {
  // In production, this would integrate with SEO tools like Ahrefs, SEMrush, etc.
  return EU_AI_ACT_KEYWORDS.slice(0, 10).map((keyword, index) => ({
    keyword,
    currentRank: Math.floor(Math.random() * 50) + 1,
    previousRank: Math.floor(Math.random() * 50) + 1,
    change: Math.floor(Math.random() * 20) - 10,
    searchVolume: Math.floor(Math.random() * 5000) + 100,
    difficulty: Math.floor(Math.random() * 100),
    url: index < 5 ? `/blog/${keyword.toLowerCase().replace(/\s+/g, "-")}` : undefined,
  }));
}
