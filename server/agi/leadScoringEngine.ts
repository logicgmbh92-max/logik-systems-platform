/**
 * Lead Scoring Engine
 * 
 * AI-powered lead intelligence system for automated qualification and nurturing:
 * - Behavioral tracking and engagement scoring
 * - Firmographic scoring (company size, industry, revenue)
 * - Intent scoring (page visits, content downloads, demo requests)
 * - Hot lead detection with automatic escalation
 * - Personalized email nurturing sequences
 */

import { invokeLLM } from "../_core/llm";

interface LeadProfile {
  id: string;
  email: string;
  name?: string;
  company?: string;
  role?: string;
  industry?: string;
  companySize?: "1-10" | "11-50" | "51-200" | "201-1000" | "1000+";
  country?: string;
  createdAt: Date;
}

interface BehavioralEvent {
  leadId: string;
  eventType:
    | "page_view"
    | "content_download"
    | "demo_request"
    | "pricing_view"
    | "feature_view"
    | "email_open"
    | "email_click"
    | "trial_start"
    | "subscription_purchase";
  eventData: Record<string, any>;
  timestamp: Date;
}

interface LeadScore {
  leadId: string;
  totalScore: number; // 0-100
  behavioralScore: number; // 0-40
  firmographicScore: number; // 0-30
  intentScore: number; // 0-30
  grade: "A" | "B" | "C" | "D"; // A: 80-100, B: 60-79, C: 40-59, D: 0-39
  qualification: "MQL" | "SQL" | "Unqualified"; // MQL: 60+, SQL: 80+
  isHot: boolean; // High intent + high score
  lastUpdated: Date;
}

interface NurtureSequence {
  id: string;
  name: string;
  triggerCondition: string;
  emails: Array<{
    subject: string;
    body: string;
    delayDays: number;
  }>;
}

// In-memory storage (replace with database in production)
let leads: LeadProfile[] = [];
let behavioralEvents: BehavioralEvent[] = [];
let leadScores: LeadScore[] = [];

/**
 * Track behavioral event for lead
 */
export function trackBehavioralEvent(
  leadId: string,
  eventType: BehavioralEvent["eventType"],
  eventData: Record<string, any> = {}
): void {
  behavioralEvents.push({
    leadId,
    eventType,
    eventData,
    timestamp: new Date(),
  });

  console.log(`[LeadScoring] 📊 Event tracked: ${eventType} for lead ${leadId}`);

  // Recalculate score after new event
  calculateLeadScore(leadId);
}

/**
 * Calculate behavioral score based on engagement
 */
function calculateBehavioralScore(leadId: string): number {
  const events = behavioralEvents.filter((e) => e.leadId === leadId);

  // Weight different event types
  const weights = {
    page_view: 1,
    content_download: 5,
    demo_request: 15,
    pricing_view: 8,
    feature_view: 3,
    email_open: 2,
    email_click: 4,
    trial_start: 20,
    subscription_purchase: 40,
  };

  let score = 0;
  events.forEach((event) => {
    score += weights[event.eventType] || 0;
  });

  // Normalize to 0-40 range
  const maxScore = 40;
  return Math.min(score, maxScore);
}

/**
 * Calculate firmographic score based on company attributes
 */
function calculateFirmographicScore(leadId: string): number {
  const lead = leads.find((l) => l.id === leadId);
  if (!lead) return 0;

  let score = 0;

  // Company size scoring
  const sizeScores = {
    "1-10": 5,
    "11-50": 10,
    "51-200": 20,
    "201-1000": 25,
    "1000+": 30,
  };
  score += lead.companySize ? sizeScores[lead.companySize] : 0;

  // Industry scoring (high-value industries)
  const highValueIndustries = [
    "finance",
    "healthcare",
    "manufacturing",
    "automotive",
    "aerospace",
  ];
  if (lead.industry && highValueIndustries.includes(lead.industry.toLowerCase())) {
    score += 10;
  }

  // Role scoring (decision makers)
  const decisionMakerRoles = ["ceo", "cto", "cio", "vp", "director", "head"];
  if (
    lead.role &&
    decisionMakerRoles.some((role) => lead.role!.toLowerCase().includes(role))
  ) {
    score += 10;
  }

  return Math.min(score, 30);
}

/**
 * Calculate intent score based on recent high-intent actions
 */
function calculateIntentScore(leadId: string): number {
  const events = behavioralEvents.filter((e) => e.leadId === leadId);

  // Recent events (last 7 days) have higher weight
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const recentEvents = events.filter((e) => e.timestamp >= sevenDaysAgo);

  // High-intent actions
  const highIntentActions = [
    "demo_request",
    "pricing_view",
    "trial_start",
    "subscription_purchase",
  ];

  const highIntentCount = recentEvents.filter((e) =>
    highIntentActions.includes(e.eventType)
  ).length;

  // Multiple pricing views = strong intent
  const pricingViews = recentEvents.filter((e) => e.eventType === "pricing_view").length;

  let score = highIntentCount * 10 + pricingViews * 5;

  return Math.min(score, 30);
}

/**
 * Calculate comprehensive lead score
 */
export function calculateLeadScore(leadId: string): LeadScore {
  const behavioralScore = calculateBehavioralScore(leadId);
  const firmographicScore = calculateFirmographicScore(leadId);
  const intentScore = calculateIntentScore(leadId);

  const totalScore = behavioralScore + firmographicScore + intentScore;

  // Determine grade
  let grade: "A" | "B" | "C" | "D";
  if (totalScore >= 80) grade = "A";
  else if (totalScore >= 60) grade = "B";
  else if (totalScore >= 40) grade = "C";
  else grade = "D";

  // Determine qualification
  let qualification: "MQL" | "SQL" | "Unqualified";
  if (totalScore >= 80) qualification = "SQL"; // Sales Qualified Lead
  else if (totalScore >= 60) qualification = "MQL"; // Marketing Qualified Lead
  else qualification = "Unqualified";

  // Hot lead detection (high intent + high score)
  const isHot = intentScore >= 20 && totalScore >= 70;

  const score: LeadScore = {
    leadId,
    totalScore,
    behavioralScore,
    firmographicScore,
    intentScore,
    grade,
    qualification,
    isHot,
    lastUpdated: new Date(),
  };

  // Update or add score
  const existingIndex = leadScores.findIndex((s) => s.leadId === leadId);
  if (existingIndex >= 0) {
    leadScores[existingIndex] = score;
  } else {
    leadScores.push(score);
  }

  console.log(
    `[LeadScoring] 🎯 Score updated: ${leadId} = ${totalScore} (${grade}) - ${qualification}${
      isHot ? " 🔥 HOT" : ""
    }`
  );

  return score;
}

/**
 * Get hot leads (high priority for sales)
 */
export function getHotLeads(): LeadScore[] {
  return leadScores
    .filter((s) => s.isHot)
    .sort((a, b) => b.totalScore - a.totalScore);
}

/**
 * Get leads by qualification
 */
export function getLeadsByQualification(
  qualification: "MQL" | "SQL" | "Unqualified"
): LeadScore[] {
  return leadScores
    .filter((s) => s.qualification === qualification)
    .sort((a, b) => b.totalScore - a.totalScore);
}

/**
 * Get leads by grade
 */
export function getLeadsByGrade(grade: "A" | "B" | "C" | "D"): LeadScore[] {
  return leadScores
    .filter((s) => s.grade === grade)
    .sort((a, b) => b.totalScore - a.totalScore);
}

/**
 * AI-powered lead scoring with LLM
 */
export async function aiEnhancedLeadScoring(
  leadId: string,
  additionalContext?: string
): Promise<{
  score: LeadScore;
  insights: string;
  recommendations: string[];
}> {
  const lead = leads.find((l) => l.id === leadId);
  const events = behavioralEvents.filter((e) => e.leadId === leadId);
  const currentScore = calculateLeadScore(leadId);

  const prompt = `Analyze this lead and provide insights:

Lead Profile:
- Email: ${lead?.email}
- Company: ${lead?.company || "Unknown"}
- Role: ${lead?.role || "Unknown"}
- Industry: ${lead?.industry || "Unknown"}
- Company Size: ${lead?.companySize || "Unknown"}

Behavioral Events (last 30 days):
${events
  .slice(-10)
  .map((e) => `- ${e.eventType} at ${e.timestamp.toISOString()}`)
  .join("\n")}

Current Score: ${currentScore.totalScore}/100 (${currentScore.grade})
Qualification: ${currentScore.qualification}

${additionalContext ? `Additional Context: ${additionalContext}` : ""}

Provide:
1. Key insights about this lead's behavior and intent
2. Recommended next actions for sales/marketing
3. Optimal nurturing strategy`;

  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content:
            "You are an expert B2B sales and marketing analyst specializing in lead qualification and nurturing strategies.",
        },
        { role: "user", content: prompt },
      ],
    });

    const analysis = typeof response.choices[0].message.content === 'string'
      ? response.choices[0].message.content
      : 'Analysis unavailable';

    // Parse recommendations (simple extraction)
    const recommendations = analysis
      .split("\n")
      .filter((line: string) => line.trim().startsWith("-") || line.trim().startsWith("•"))
      .map((line: string) => line.replace(/^[-•]\s*/, "").trim())
      .filter((line: string) => line.length > 0);

    return {
      score: currentScore,
      insights: analysis,
      recommendations: recommendations.slice(0, 5),
    };
  } catch (error) {
    console.error("[LeadScoring] AI analysis failed:", error);
    return {
      score: currentScore,
      insights: "AI analysis unavailable",
      recommendations: ["Contact lead directly", "Send personalized email"],
    };
  }
}

/**
 * Generate personalized email for lead
 */
export async function generatePersonalizedEmail(
  leadId: string,
  emailType: "welcome" | "nurture" | "hot_lead" | "re_engagement"
): Promise<{ subject: string; body: string }> {
  const lead = leads.find((l) => l.id === leadId);
  const score = leadScores.find((s) => s.leadId === leadId);

  const prompts = {
    welcome: `Write a welcome email for a new lead who just signed up for our EU AI Act compliance platform. Lead: ${lead?.name || "there"}, Company: ${lead?.company || "your company"}. Keep it friendly and highlight key benefits.`,
    nurture: `Write a nurturing email for a lead (Score: ${score?.totalScore}/100, Grade: ${score?.grade}) who has shown interest in our platform but hasn't converted yet. Focus on addressing common objections and providing value.`,
    hot_lead: `Write an urgent email for a HOT lead (Score: ${score?.totalScore}/100) who has shown strong buying intent. Offer a personalized demo or consultation. Lead: ${lead?.name}, Company: ${lead?.company}.`,
    re_engagement: `Write a re-engagement email for a lead who has gone cold. Last activity was over 30 days ago. Offer something valuable to bring them back.`,
  };

  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content:
            "You are an expert B2B email copywriter specializing in SaaS and compliance software. Write compelling, personalized emails that drive conversions.",
        },
        { role: "user", content: prompts[emailType] },
      ],
    });

    const emailContent = typeof response.choices[0].message.content === 'string' 
      ? response.choices[0].message.content 
      : '';

    // Extract subject and body (simple parsing)
    const lines = emailContent.split("\n");
    const subjectLine = lines.find((l: string) => l.toLowerCase().includes("subject:"));
    const subject = subjectLine
      ? subjectLine.replace(/subject:/i, "").trim()
      : "LOGIK SYSTEMS - EU AI Act Compliance";

    const body = emailContent.replace(subjectLine || "", "").trim();

    return { subject, body };
  } catch (error) {
    console.error("[LeadScoring] Email generation failed:", error);
    return {
      subject: "LOGIK SYSTEMS - EU AI Act Compliance",
      body: "Hi there,\n\nWe noticed your interest in our EU AI Act compliance platform...",
    };
  }
}

/**
 * Get all lead scores
 */
export function getAllLeadScores(): LeadScore[] {
  return leadScores.sort((a, b) => b.totalScore - a.totalScore);
}

/**
 * Get lead score by ID
 */
export function getLeadScore(leadId: string): LeadScore | null {
  return leadScores.find((s) => s.leadId === leadId) || null;
}

/**
 * Create or update lead profile
 */
export function upsertLead(profile: Partial<LeadProfile> & { email: string }): LeadProfile {
  const existingLead = leads.find((l) => l.email === profile.email);

  if (existingLead) {
    Object.assign(existingLead, profile);
    console.log(`[LeadScoring] 📝 Lead updated: ${profile.email}`);
    return existingLead;
  } else {
    const newLead: LeadProfile = {
      id: `lead_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      email: profile.email,
      name: profile.name,
      company: profile.company,
      role: profile.role,
      industry: profile.industry,
      companySize: profile.companySize,
      country: profile.country,
      createdAt: new Date(),
    };
    leads.push(newLead);
    console.log(`[LeadScoring] ✅ Lead created: ${profile.email}`);
    return newLead;
  }
}

/**
 * Get lead statistics
 */
export function getLeadStatistics() {
  const total = leadScores.length;
  const sql = leadScores.filter((s) => s.qualification === "SQL").length;
  const mql = leadScores.filter((s) => s.qualification === "MQL").length;
  const hot = leadScores.filter((s) => s.isHot).length;

  const avgScore =
    total > 0 ? leadScores.reduce((sum, s) => sum + s.totalScore, 0) / total : 0;

  return {
    total,
    sql,
    mql,
    unqualified: total - sql - mql,
    hot,
    avgScore: Math.round(avgScore),
    gradeDistribution: {
      A: leadScores.filter((s) => s.grade === "A").length,
      B: leadScores.filter((s) => s.grade === "B").length,
      C: leadScores.filter((s) => s.grade === "C").length,
      D: leadScores.filter((s) => s.grade === "D").length,
    },
  };
}
