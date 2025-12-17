/**
 * Social Media & Email Campaign Automation
 * 
 * Autonomous multi-channel campaign management:
 * - LinkedIn post generation and scheduling
 * - Twitter/X content automation
 * - Email drip campaigns
 * - A/B testing framework
 * - Cross-channel coordination
 */

import { invokeLLM } from "../_core/llm";
import { EU_AI_ACT_KEYWORDS, TARGET_INDUSTRIES } from "./marketingEngine";

// Social Media Post Types
export interface SocialPost {
  id: string;
  platform: "linkedin" | "twitter" | "facebook";
  content: string;
  hashtags: string[];
  mediaUrl?: string;
  scheduledAt: Date;
  status: "draft" | "scheduled" | "published" | "failed";
  engagement?: {
    likes: number;
    comments: number;
    shares: number;
    clicks: number;
    impressions: number;
  };
  abTestVariant?: string;
}

// Email Campaign Types
export interface EmailCampaign {
  id: string;
  name: string;
  type: "newsletter" | "drip" | "promotional" | "transactional";
  status: "draft" | "scheduled" | "active" | "paused" | "completed";
  subject: string;
  previewText: string;
  htmlContent: string;
  textContent: string;
  segmentId?: string;
  scheduledAt?: Date;
  sentAt?: Date;
  metrics?: EmailMetrics;
  abTest?: EmailABTest;
}

export interface EmailMetrics {
  sent: number;
  delivered: number;
  opened: number;
  clicked: number;
  bounced: number;
  unsubscribed: number;
  openRate: number;
  clickRate: number;
  conversionRate: number;
}

export interface EmailABTest {
  variants: {
    id: string;
    subject: string;
    content: string;
    sentTo: number;
    opened: number;
    clicked: number;
  }[];
  winner?: string;
  testDuration: number; // hours
}

// Drip Campaign Sequence
export interface DripSequence {
  id: string;
  name: string;
  trigger: "signup" | "download" | "demo_request" | "trial_start" | "custom";
  emails: DripEmail[];
  status: "active" | "paused" | "draft";
  enrolledCount: number;
  completedCount: number;
  conversionRate: number;
}

export interface DripEmail {
  id: string;
  order: number;
  delayDays: number;
  subject: string;
  content: string;
  sentCount: number;
  openRate: number;
  clickRate: number;
}

// LinkedIn Post Templates
const LINKEDIN_TEMPLATES = [
  {
    type: "insight",
    structure: "🔍 [Hook/Insight]\n\n[3-4 sentences explaining the insight]\n\n💡 Key takeaway: [One sentence]\n\n[CTA]\n\n#EUAIAct #KICompliance #AIGovernance",
  },
  {
    type: "statistic",
    structure: "📊 [Striking statistic]\n\n[Context and explanation]\n\n[What this means for businesses]\n\n[CTA]\n\n#EUAIAct #Compliance #KI",
  },
  {
    type: "tip",
    structure: "💡 Quick Tip für EU AI Act Compliance:\n\n[Tip description]\n\n✅ Warum das wichtig ist:\n[Explanation]\n\n[CTA]\n\n#AICompliance #EUAIAct",
  },
  {
    type: "question",
    structure: "❓ [Thought-provoking question about AI compliance]\n\n[Your perspective/answer]\n\n[Invite discussion]\n\n#EUAIAct #KIRegulierung",
  },
  {
    type: "announcement",
    structure: "🚀 [Announcement]\n\n[Details]\n\n[Benefits/Impact]\n\n[CTA]\n\n#LOGIKSYSTEMS #EUAIAct",
  },
];

// Email Templates
const EMAIL_TEMPLATES = {
  welcome: {
    subject: "Willkommen bei LOGIK SYSTEMS - Ihr EU AI Act Compliance Partner",
    structure: [
      "Persönliche Begrüßung",
      "Was Sie erwartet",
      "Erste Schritte",
      "Ressourcen-Links",
      "Support-Kontakt",
    ],
  },
  nurture: {
    subject: "{{topic}} - Wichtige Insights für Ihre KI-Compliance",
    structure: [
      "Relevanter Hook",
      "Hauptinhalt/Insight",
      "Praktische Tipps",
      "Weiterführende Ressourcen",
      "CTA (Demo/Whitepaper)",
    ],
  },
  demo_followup: {
    subject: "Ihre EU AI Act Demo - Nächste Schritte",
    structure: [
      "Dank für Interesse",
      "Zusammenfassung der Demo",
      "Nächste Schritte",
      "Angebot/Pricing",
      "Direkter Kontakt",
    ],
  },
};

// Generate LinkedIn Post
export async function generateLinkedInPost(
  topic: string,
  type: "insight" | "statistic" | "tip" | "question" | "announcement" = "insight"
): Promise<SocialPost> {
  const template = LINKEDIN_TEMPLATES.find(t => t.type === type) || LINKEDIN_TEMPLATES[0];
  
  const prompt = `Du bist ein LinkedIn Content-Experte für B2B SaaS im Bereich EU AI Act Compliance.

Erstelle einen LinkedIn-Post zum Thema: "${topic}"

Post-Typ: ${type}
Struktur-Vorlage:
${template.structure}

Anforderungen:
- Professionell aber nahbar
- 500-1300 Zeichen
- Emojis sparsam aber effektiv einsetzen
- Klarer Call-to-Action
- 3-5 relevante Hashtags
- Für deutsche B2B-Zielgruppe

Schreibe den vollständigen Post auf Deutsch.`;

  try {
    const response = await invokeLLM({
      messages: [{ role: "user", content: prompt }],
    });
    
    const responseContent = response.choices[0].message.content;
    const content = typeof responseContent === 'string' ? responseContent : "";
    
    // Extract hashtags
    const hashtagMatches = content.match(/#\w+/g) || [];
    const hashtags = hashtagMatches.slice(0, 5);
    
    return {
      id: `linkedin-${Date.now()}`,
      platform: "linkedin",
      content,
      hashtags,
      scheduledAt: getNextOptimalPostTime("linkedin"),
      status: "draft",
    };
  } catch (error) {
    console.error("[CampaignAutomation] LinkedIn post generation failed:", error);
    throw error;
  }
}

// Generate Twitter Thread
export async function generateTwitterThread(
  topic: string,
  tweetCount: number = 5
): Promise<SocialPost[]> {
  const prompt = `Du bist ein Twitter/X Content-Experte für B2B SaaS im Bereich EU AI Act Compliance.

Erstelle einen Twitter-Thread (${tweetCount} Tweets) zum Thema: "${topic}"

Anforderungen:
- Erster Tweet: Hook mit Emoji, der zum Weiterlesen animiert
- Tweets 2-${tweetCount - 1}: Kerninhalt, jeweils max. 280 Zeichen
- Letzter Tweet: CTA und Zusammenfassung
- Jeder Tweet sollte auch einzeln funktionieren
- Nummerierung: 1/${tweetCount}, 2/${tweetCount}, etc.
- Hashtags nur im letzten Tweet

Format: Trenne jeden Tweet mit "---"

Schreibe auf Deutsch.`;

  try {
    const response = await invokeLLM({
      messages: [{ role: "user", content: prompt }],
    });
    
    const responseContent = response.choices[0].message.content;
    const fullContent = typeof responseContent === 'string' ? responseContent : "";
    const tweets = fullContent.split("---").map(t => t.trim()).filter(t => t.length > 0);
    
    const baseTime = getNextOptimalPostTime("twitter");
    
    return tweets.map((content, index) => ({
      id: `twitter-${Date.now()}-${index}`,
      platform: "twitter" as const,
      content,
      hashtags: index === tweets.length - 1 ? ["EUAIAct", "KICompliance"] : [],
      scheduledAt: new Date(baseTime.getTime() + index * 2 * 60 * 1000), // 2 min apart
      status: "draft" as const,
    }));
  } catch (error) {
    console.error("[CampaignAutomation] Twitter thread generation failed:", error);
    throw error;
  }
}

// Generate Email Campaign
export async function generateEmailCampaign(
  type: "welcome" | "nurture" | "demo_followup",
  customTopic?: string
): Promise<EmailCampaign> {
  const template = EMAIL_TEMPLATES[type];
  const topic = customTopic || "EU AI Act Compliance";
  
  const prompt = `Du bist ein E-Mail-Marketing-Experte für B2B SaaS im Bereich EU AI Act Compliance.

Erstelle eine E-Mail-Kampagne:
Typ: ${type}
Thema: ${topic}

Struktur:
${template.structure.map((s, i) => `${i + 1}. ${s}`).join("\n")}

Anforderungen:
- Betreffzeile: Max. 50 Zeichen, neugierig machend
- Preview-Text: Max. 100 Zeichen
- Professioneller, persönlicher Ton
- Klare Struktur mit Absätzen
- Ein klarer CTA
- Für deutsche B2B-Entscheider

Format:
BETREFF: [Betreffzeile]
PREVIEW: [Preview-Text]
---
[E-Mail-Inhalt in HTML-freundlichem Format]

Schreibe auf Deutsch.`;

  try {
    const response = await invokeLLM({
      messages: [{ role: "user", content: prompt }],
    });
    
    const responseContent = response.choices[0].message.content;
    const fullContent = typeof responseContent === 'string' ? responseContent : "";
    
    // Parse response
    const subjectMatch = fullContent.match(/BETREFF:\s*(.+?)(?:\n|$)/);
    const previewMatch = fullContent.match(/PREVIEW:\s*(.+?)(?:\n|$)/);
    const contentMatch = fullContent.split("---")[1]?.trim() || "";
    
    const subject = subjectMatch ? subjectMatch[1].trim() : template.subject;
    const previewText = previewMatch ? previewMatch[1].trim() : "";
    
    // Convert to HTML
    const htmlContent = convertToEmailHTML(contentMatch, subject);
    
    return {
      id: `email-${Date.now()}`,
      name: `${type} - ${topic}`,
      type: type === "welcome" ? "transactional" : "newsletter",
      status: "draft",
      subject,
      previewText,
      htmlContent,
      textContent: contentMatch,
    };
  } catch (error) {
    console.error("[CampaignAutomation] Email generation failed:", error);
    throw error;
  }
}

// Convert plain text to email HTML
function convertToEmailHTML(content: string, title: string): string {
  const paragraphs = content.split("\n\n").map(p => p.trim()).filter(p => p.length > 0);
  
  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
  <div style="background: linear-gradient(135deg, #3b82f6 0%, #6366f1 100%); padding: 30px; border-radius: 12px 12px 0 0; text-align: center;">
    <h1 style="color: white; margin: 0; font-size: 24px;">LOGIK SYSTEMS</h1>
    <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">EU AI Act Compliance Platform</p>
  </div>
  
  <div style="background: #ffffff; padding: 30px; border: 1px solid #e5e7eb; border-top: none;">
    ${paragraphs.map(p => {
      if (p.startsWith("##")) {
        return `<h2 style="color: #1e293b; margin-top: 25px;">${p.replace("##", "").trim()}</h2>`;
      } else if (p.startsWith("#")) {
        return `<h3 style="color: #374151; margin-top: 20px;">${p.replace("#", "").trim()}</h3>`;
      } else if (p.startsWith("-") || p.startsWith("•")) {
        const items = p.split("\n").map(i => `<li>${i.replace(/^[-•]\s*/, "")}</li>`).join("");
        return `<ul style="padding-left: 20px;">${items}</ul>`;
      } else {
        return `<p style="margin: 15px 0;">${p}</p>`;
      }
    }).join("\n")}
    
    <div style="text-align: center; margin-top: 30px;">
      <a href="https://logik-systems.de/demo" style="display: inline-block; background: #3b82f6; color: white; padding: 14px 30px; border-radius: 8px; text-decoration: none; font-weight: 600;">
        Demo vereinbaren
      </a>
    </div>
  </div>
  
  <div style="background: #f8fafc; padding: 20px; border-radius: 0 0 12px 12px; text-align: center; font-size: 12px; color: #64748b;">
    <p>LOGIK SYSTEMS GmbH | EU AI Act Compliance Platform</p>
    <p>
      <a href="{{unsubscribe}}" style="color: #64748b;">Abmelden</a> |
      <a href="{{preferences}}" style="color: #64748b;">Einstellungen</a> |
      <a href="https://logik-systems.de/datenschutz" style="color: #64748b;">Datenschutz</a>
    </p>
  </div>
</body>
</html>`;
}

// Create Drip Campaign Sequence
export function createDripSequence(
  name: string,
  trigger: DripSequence["trigger"],
  emails: Omit<DripEmail, "id" | "sentCount" | "openRate" | "clickRate">[]
): DripSequence {
  return {
    id: `drip-${Date.now()}`,
    name,
    trigger,
    emails: emails.map((email, index) => ({
      ...email,
      id: `drip-email-${Date.now()}-${index}`,
      sentCount: 0,
      openRate: 0,
      clickRate: 0,
    })),
    status: "draft",
    enrolledCount: 0,
    completedCount: 0,
    conversionRate: 0,
  };
}

// Pre-built Drip Sequences
export const DRIP_SEQUENCES = {
  welcome: createDripSequence("Welcome Series", "signup", [
    {
      order: 1,
      delayDays: 0,
      subject: "Willkommen bei LOGIK SYSTEMS! 🎉",
      content: "Einführung in die Plattform und erste Schritte",
    },
    {
      order: 2,
      delayDays: 2,
      subject: "EU AI Act Basics: Was Sie wissen müssen",
      content: "Überblick über die wichtigsten Anforderungen",
    },
    {
      order: 3,
      delayDays: 5,
      subject: "Ihre ersten Schritte zur KI-Compliance",
      content: "Praktische Anleitung für den Einstieg",
    },
    {
      order: 4,
      delayDays: 10,
      subject: "Erfolgsgeschichte: Wie [Kunde] compliant wurde",
      content: "Case Study mit konkreten Ergebnissen",
    },
    {
      order: 5,
      delayDays: 14,
      subject: "Bereit für den nächsten Schritt?",
      content: "Demo-Angebot und persönliche Beratung",
    },
  ]),
  
  demo_followup: createDripSequence("Demo Follow-up", "demo_request", [
    {
      order: 1,
      delayDays: 0,
      subject: "Ihre Demo-Anfrage ist eingegangen ✓",
      content: "Bestätigung und nächste Schritte",
    },
    {
      order: 2,
      delayDays: 1,
      subject: "Vorbereitung auf Ihre Demo",
      content: "Was Sie erwartet und wie Sie sich vorbereiten können",
    },
    {
      order: 3,
      delayDays: 3,
      subject: "Ressourcen für Ihre EU AI Act Compliance",
      content: "Whitepaper und Checklisten zum Download",
    },
  ]),
  
  trial: createDripSequence("Trial Onboarding", "trial_start", [
    {
      order: 1,
      delayDays: 0,
      subject: "Ihr 14-Tage Trial startet jetzt! 🚀",
      content: "Schnellstart-Guide und erste Schritte",
    },
    {
      order: 2,
      delayDays: 3,
      subject: "Tag 3: Haben Sie schon Ihr erstes KI-System erfasst?",
      content: "Anleitung zur Systemerfassung",
    },
    {
      order: 3,
      delayDays: 7,
      subject: "Halbzeit! So nutzen Sie LOGIK SYSTEMS optimal",
      content: "Tipps für fortgeschrittene Features",
    },
    {
      order: 4,
      delayDays: 12,
      subject: "Nur noch 2 Tage Trial - Jetzt upgraden",
      content: "Upgrade-Angebot mit Rabatt",
    },
  ]),
};

// Get optimal posting time for platform
function getNextOptimalPostTime(platform: "linkedin" | "twitter"): Date {
  const now = new Date();
  const optimalHours = platform === "linkedin" 
    ? [8, 10, 12, 17] // LinkedIn: business hours
    : [9, 12, 15, 18]; // Twitter: throughout the day
  
  // Find next optimal hour
  for (const hour of optimalHours) {
    const candidate = new Date(now);
    candidate.setHours(hour, 0, 0, 0);
    
    if (candidate > now) {
      // Skip weekends for LinkedIn
      if (platform === "linkedin" && (candidate.getDay() === 0 || candidate.getDay() === 6)) {
        continue;
      }
      return candidate;
    }
  }
  
  // If no time today, schedule for tomorrow
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(optimalHours[0], 0, 0, 0);
  
  // Skip weekends
  while (platform === "linkedin" && (tomorrow.getDay() === 0 || tomorrow.getDay() === 6)) {
    tomorrow.setDate(tomorrow.getDate() + 1);
  }
  
  return tomorrow;
}

// A/B Test Framework
export interface ABTestConfig {
  name: string;
  type: "email_subject" | "email_content" | "social_post" | "cta";
  variants: string[];
  metric: "open_rate" | "click_rate" | "conversion_rate";
  sampleSize: number;
  duration: number; // hours
}

export function createABTest(config: ABTestConfig): {
  id: string;
  config: ABTestConfig;
  variants: { id: string; content: string; impressions: number; conversions: number }[];
  status: "running" | "completed";
  startedAt: Date;
} {
  return {
    id: `abtest-${Date.now()}`,
    config,
    variants: config.variants.map((content, index) => ({
      id: `variant-${index}`,
      content,
      impressions: 0,
      conversions: 0,
    })),
    status: "running",
    startedAt: new Date(),
  };
}

// Calculate A/B test winner
export function calculateABTestWinner(
  variants: { id: string; impressions: number; conversions: number }[]
): { winnerId: string; confidence: number; improvement: number } | null {
  if (variants.some(v => v.impressions < 100)) {
    return null; // Not enough data
  }
  
  const rates = variants.map(v => ({
    id: v.id,
    rate: v.conversions / v.impressions,
  }));
  
  rates.sort((a, b) => b.rate - a.rate);
  
  const winner = rates[0];
  const runnerUp = rates[1];
  
  // Simple confidence calculation (would use proper statistical test in production)
  const improvement = runnerUp.rate > 0 
    ? ((winner.rate - runnerUp.rate) / runnerUp.rate) * 100 
    : 100;
  
  const confidence = Math.min(99, 50 + improvement * 2);
  
  return {
    winnerId: winner.id,
    confidence,
    improvement,
  };
}
