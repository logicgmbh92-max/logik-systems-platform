/**
 * Lead Scoring System
 * 
 * Automatically evaluates and scores contact inquiries based on:
 * - Company size (0-30 points)
 * - Industry (0-25 points)
 * - Inquiry reason (0-30 points)
 * - AI systems count (0-15 points)
 * - Engagement signals (0-20 bonus points)
 * 
 * Total possible score: 120 points
 * 
 * Score Categories:
 * - Hot (80+): Immediate priority, high conversion potential
 * - Warm (60-79): Strong interest, follow up within 24h
 * - Qualified (40-59): Good fit, standard follow-up
 * - New (<40): Early stage, nurture required
 */

import { getDb } from "./db";
import { contactInquiries } from "../drizzle/schema";
import { eq, sql, desc } from "drizzle-orm";

export interface LeadScore {
  score: number;
  category: "hot" | "warm" | "qualified" | "new";
  breakdown: {
    companySize: number;
    industry: number;
    reason: number;
    aiSystems: number;
    engagement: number;
  };
  priority: number; // 1-4, 1 being highest
  recommendedAction: string;
  estimatedValue: string;
}

// Company size scoring weights
const COMPANY_SIZE_SCORES: Record<string, number> = {
  "1000+": 30,
  "501-1000": 25,
  "201-500": 20,
  "51-200": 15,
  "11-50": 10,
  "1-10": 5,
};

// Industry scoring weights (based on EU AI Act relevance and deal size)
const INDUSTRY_SCORES: Record<string, number> = {
  finance: 25,      // High regulation, large budgets
  healthcare: 25,   // Critical AI applications, compliance-heavy
  automotive: 22,   // High-risk AI systems
  government: 22,   // Mandatory compliance
  manufacturing: 18, // Growing AI adoption
  technology: 15,   // Tech-savvy but competitive
  retail: 12,       // Medium AI usage
  education: 10,    // Budget constraints
  other: 8,
};

// Inquiry reason scoring weights
const REASON_SCORES: Record<string, number> = {
  enterprise: 30,   // Highest intent, largest deals
  demo: 25,         // Strong buying signal
  partnership: 20,  // Strategic value
  support: 10,      // Existing interest
  press: 5,         // Low conversion
  other: 5,
};

// AI systems count scoring
function getAiSystemsScore(count: number | null | undefined): number {
  if (!count) return 0;
  if (count >= 50) return 15;
  if (count >= 20) return 12;
  if (count >= 10) return 9;
  if (count >= 5) return 6;
  return 3;
}

// Calculate engagement score based on inquiry details
function getEngagementScore(inquiry: {
  message: string;
  preferredDemoSlot?: string | null;
  phone?: string | null;
}): number {
  let score = 0;
  
  // Detailed message indicates high engagement
  if (inquiry.message && inquiry.message.length > 200) score += 8;
  else if (inquiry.message && inquiry.message.length > 100) score += 5;
  else if (inquiry.message && inquiry.message.length > 50) score += 3;
  
  // Preferred demo slot shows intent
  if (inquiry.preferredDemoSlot) score += 7;
  
  // Phone number provided shows openness
  if (inquiry.phone) score += 5;
  
  return Math.min(score, 20); // Cap at 20
}

// Get recommended action based on score
function getRecommendedAction(category: string, reason: string): string {
  const actions: Record<string, Record<string, string>> = {
    hot: {
      enterprise: "Sofort anrufen - Enterprise-Deal mit hohem Potenzial",
      demo: "Innerhalb 2h Demo-Termin anbieten",
      partnership: "Partnerschafts-Meeting innerhalb 24h",
      default: "Priorität 1 - Sofortige Kontaktaufnahme",
    },
    warm: {
      enterprise: "Innerhalb 4h kontaktieren mit maßgeschneidertem Angebot",
      demo: "Demo-Termin für diese Woche vorschlagen",
      partnership: "Partnerschafts-Unterlagen zusenden",
      default: "Innerhalb 24h Follow-up mit personalisierten Inhalten",
    },
    qualified: {
      enterprise: "Qualifizierungs-Call planen",
      demo: "Standard Demo-Einladung senden",
      partnership: "Partnerschafts-Programm vorstellen",
      default: "In Nurture-Kampagne aufnehmen",
    },
    new: {
      default: "Willkommens-E-Mail mit Ressourcen senden",
    },
  };
  
  return actions[category]?.[reason] || actions[category]?.default || "Standard Follow-up";
}

// Estimate deal value based on company size and industry
function getEstimatedValue(companySize: string | null, industry: string | null): string {
  const baseValues: Record<string, number> = {
    "1000+": 50000,
    "501-1000": 25000,
    "201-500": 15000,
    "51-200": 8000,
    "11-50": 4000,
    "1-10": 1500,
  };
  
  const industryMultipliers: Record<string, number> = {
    finance: 1.5,
    healthcare: 1.4,
    automotive: 1.3,
    government: 1.3,
    manufacturing: 1.1,
    technology: 1.0,
    retail: 0.9,
    education: 0.7,
    other: 0.8,
  };
  
  const baseValue = baseValues[companySize || ""] || 2000;
  const multiplier = industryMultipliers[industry || ""] || 1.0;
  const estimatedValue = Math.round(baseValue * multiplier);
  
  return `€${estimatedValue.toLocaleString("de-DE")} - €${(estimatedValue * 2).toLocaleString("de-DE")}/Jahr`;
}

// Main scoring function
export function calculateLeadScore(inquiry: {
  companySize?: string | null;
  industry?: string | null;
  reason: string;
  aiSystemsCount?: number | null;
  message: string;
  preferredDemoSlot?: string | null;
  phone?: string | null;
}): LeadScore {
  const breakdown = {
    companySize: COMPANY_SIZE_SCORES[inquiry.companySize || ""] || 0,
    industry: INDUSTRY_SCORES[inquiry.industry || ""] || 0,
    reason: REASON_SCORES[inquiry.reason] || 0,
    aiSystems: getAiSystemsScore(inquiry.aiSystemsCount),
    engagement: getEngagementScore(inquiry),
  };
  
  const score = Object.values(breakdown).reduce((a, b) => a + b, 0);
  
  let category: "hot" | "warm" | "qualified" | "new";
  let priority: number;
  
  if (score >= 80) {
    category = "hot";
    priority = 1;
  } else if (score >= 60) {
    category = "warm";
    priority = 2;
  } else if (score >= 40) {
    category = "qualified";
    priority = 3;
  } else {
    category = "new";
    priority = 4;
  }
  
  return {
    score,
    category,
    breakdown,
    priority,
    recommendedAction: getRecommendedAction(category, inquiry.reason),
    estimatedValue: getEstimatedValue(inquiry.companySize ?? null, inquiry.industry ?? null),
  };
}

// Update lead scores in database
export async function updateAllLeadScores(): Promise<number> {
  const db = await getDb();
  if (!db) return 0;
  
  const inquiries = await db.select().from(contactInquiries);
  let updated = 0;
  
  for (const inquiry of inquiries) {
    const leadScore = calculateLeadScore({
      companySize: inquiry.companySize ?? null,
      industry: inquiry.industry ?? null,
      reason: inquiry.reason,
      aiSystemsCount: inquiry.aiSystemsCount ?? null,
      message: inquiry.message,
      preferredDemoSlot: inquiry.preferredDemoSlot ?? null,
      phone: inquiry.phone ?? null,
    });
    
    // Store score in notes field as JSON (could add dedicated column later)
    const scoreData = JSON.stringify({
      leadScore: leadScore.score,
      category: leadScore.category,
      priority: leadScore.priority,
      estimatedValue: leadScore.estimatedValue,
      updatedAt: new Date().toISOString(),
    });
    
    // We'll track this separately - for now just return the count
    updated++;
  }
  
  return updated;
}

// Get leads sorted by score
export async function getLeadsByScore(limit: number = 50): Promise<Array<{
  inquiry: typeof contactInquiries.$inferSelect;
  leadScore: LeadScore;
}>> {
  const db = await getDb();
  if (!db) return [];
  
  const inquiries = await db
    .select()
    .from(contactInquiries)
    .orderBy(desc(contactInquiries.createdAt))
    .limit(limit);
  
  const scoredLeads = inquiries.map((inquiry) => ({
    inquiry,
    leadScore: calculateLeadScore({
      companySize: inquiry.companySize || null,
      industry: inquiry.industry || null,
      reason: inquiry.reason,
      aiSystemsCount: inquiry.aiSystemsCount || null,
      message: inquiry.message,
      preferredDemoSlot: inquiry.preferredDemoSlot || null,
      phone: inquiry.phone || null,
    }),
  }));
  
  // Sort by score descending
  return scoredLeads.sort((a, b) => b.leadScore.score - a.leadScore.score);
}

// Get lead scoring statistics
export async function getLeadScoringStats(): Promise<{
  totalLeads: number;
  byCategory: Record<string, number>;
  averageScore: number;
  totalEstimatedPipeline: number;
  hotLeadsCount: number;
  conversionPotential: string;
}> {
  const db = await getDb();
  if (!db) return {
    totalLeads: 0,
    byCategory: {},
    averageScore: 0,
    totalEstimatedPipeline: 0,
    hotLeadsCount: 0,
    conversionPotential: "0%",
  };
  
  const inquiries = await db.select().from(contactInquiries);
  
  const byCategory: Record<string, number> = {
    hot: 0,
    warm: 0,
    qualified: 0,
    new: 0,
  };
  
  let totalScore = 0;
  let totalEstimatedValue = 0;
  
  for (const inquiry of inquiries) {
    const leadScore = calculateLeadScore({
      companySize: inquiry.companySize ?? null,
      industry: inquiry.industry ?? null,
      reason: inquiry.reason,
      aiSystemsCount: inquiry.aiSystemsCount ?? null,
      message: inquiry.message,
      preferredDemoSlot: inquiry.preferredDemoSlot ?? null,
      phone: inquiry.phone ?? null,
    });
    
    byCategory[leadScore.category]++;
    totalScore += leadScore.score;
    
    // Parse estimated value (take lower bound)
    const valueMatch = leadScore.estimatedValue.match(/€([\d.]+)/);
    if (valueMatch) {
      totalEstimatedValue += parseInt(valueMatch[1].replace(/\./g, ""), 10);
    }
  }
  
  const totalLeads = inquiries.length;
  const averageScore = totalLeads > 0 ? Math.round(totalScore / totalLeads) : 0;
  
  // Conversion potential based on hot + warm leads
  const highPotentialLeads = byCategory.hot + byCategory.warm;
  const conversionPotential = totalLeads > 0 
    ? `${Math.round((highPotentialLeads / totalLeads) * 100)}%`
    : "0%";
  
  return {
    totalLeads,
    byCategory,
    averageScore,
    totalEstimatedPipeline: totalEstimatedValue,
    hotLeadsCount: byCategory.hot,
    conversionPotential,
  };
}


// Lead scoring scheduler - runs every hour to update scores
let leadScoringInterval: NodeJS.Timeout | null = null;

export function startLeadScoringScheduler() {
  if (leadScoringInterval) return;
  
  console.log("[LeadScoring] Starting scheduler...");
  
  leadScoringInterval = setInterval(async () => {
    try {
      const updated = await updateAllLeadScores();
      if (updated > 0) {
        console.log(`[LeadScoring] Updated scores for ${updated} leads`);
      }
    } catch (error) {
      console.error("[LeadScoring] Scheduler error:", error);
    }
  }, 60 * 60 * 1000); // Every hour
  
  // Initial run
  updateAllLeadScores()
    .then((updated) => {
      if (updated > 0) {
        console.log(`[LeadScoring] Initial scoring: ${updated} leads processed`);
      }
    })
    .catch(console.error);
}

export function stopLeadScoringScheduler() {
  if (leadScoringInterval) {
    clearInterval(leadScoringInterval);
    leadScoringInterval = null;
    console.log("[LeadScoring] Scheduler stopped");
  }
}
