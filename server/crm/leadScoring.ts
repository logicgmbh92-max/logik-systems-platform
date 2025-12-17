/**
 * Intelligent Lead Scoring Algorithm
 * 
 * Calculates a composite score based on:
 * 1. Engagement Score - Email opens, clicks, replies
 * 2. Company Score - Size, industry, AI systems
 * 3. Timing Score - Response time, activity patterns
 * 4. Fit Score - How well they match ideal customer profile
 */

import { CRMLead, getAllLeads, LeadStage } from "./outreachCRM";
import { notifyOwner } from "../_core/notification";
import { notifySlackHotLead } from "../integrations/slackIntegration";

// ============================================
// SCORING WEIGHTS
// ============================================

const SCORING_WEIGHTS = {
  engagement: 0.35,    // 35% - How engaged is the lead
  company: 0.30,       // 30% - Company fit and value
  timing: 0.20,        // 20% - Timing and urgency
  behavior: 0.15,      // 15% - Behavioral signals
};

// ============================================
// ENGAGEMENT SCORING
// ============================================

interface EngagementMetrics {
  emailsSent: number;
  emailsOpened: number;
  emailsClicked: number;
  repliesReceived: number;
  openRate: number;
  clickRate: number;
  replyRate: number;
}

/**
 * Calculate engagement score (0-100)
 */
function calculateEngagementScore(lead: CRMLead): number {
  let score = 0;
  
  // Base score for any engagement
  if (lead.emailsSent > 0) {
    score += 10;
  }
  
  // Open rate scoring (max 25 points)
  const openRate = lead.emailsSent > 0 ? (lead.emailsOpened / lead.emailsSent) : 0;
  score += Math.min(openRate * 50, 25);
  
  // Click rate scoring (max 30 points)
  const clickRate = lead.emailsSent > 0 ? (lead.emailsClicked / lead.emailsSent) : 0;
  score += Math.min(clickRate * 100, 30);
  
  // Reply scoring (max 35 points)
  if (lead.repliesReceived > 0) {
    score += 25;
    score += Math.min(lead.repliesReceived * 5, 10); // Bonus for multiple replies
  }
  
  return Math.min(score, 100);
}

// ============================================
// COMPANY SCORING
// ============================================

interface CompanyMetrics {
  size: string;
  industry: string;
  aiSystems: string;
  estimatedValue: number;
}

// Industry fit scores (how relevant is AI compliance to them)
const INDUSTRY_SCORES: Record<string, number> = {
  "Technology": 100,
  "Technology/Industrial": 95,
  "Enterprise Software": 100,
  "Software": 95,
  "Automotive": 90,
  "Banking/Finance": 95,
  "Insurance": 90,
  "Telecommunications": 85,
  "E-Commerce": 80,
  "E-Commerce/Fashion": 75,
  "Food Delivery/Tech": 80,
  "Manufacturing": 70,
  "Chemicals": 65,
  "Optics/Technology": 85,
  "Automation": 90,
  "Trade/Distribution": 50,
  "Food/Confectionery": 40,
  "Cleaning Technology": 45,
  "Power Tools": 50,
};

/**
 * Calculate company score (0-100)
 */
function calculateCompanyScore(lead: CRMLead): number {
  let score = 0;
  
  // Company size scoring (max 30 points)
  const sizeScores: Record<string, number> = {
    "1000+": 30,
    "201-1000": 25,
    "51-200": 15,
    "1-50": 10,
  };
  score += sizeScores[lead.companySize] || 10;
  
  // Industry fit scoring (max 35 points)
  const industryScore = INDUSTRY_SCORES[lead.industry] || 50;
  score += (industryScore / 100) * 35;
  
  // AI Systems count scoring (max 25 points)
  const aiCount = parseInt(lead.aiSystems.replace(/\D/g, "")) || 0;
  if (aiCount >= 500) score += 25;
  else if (aiCount >= 200) score += 20;
  else if (aiCount >= 100) score += 15;
  else if (aiCount >= 50) score += 10;
  else score += 5;
  
  // Deal value scoring (max 10 points)
  if (lead.estimatedValue >= 50000) score += 10;
  else if (lead.estimatedValue >= 20000) score += 7;
  else if (lead.estimatedValue >= 10000) score += 5;
  else score += 2;
  
  return Math.min(score, 100);
}

// ============================================
// TIMING SCORING
// ============================================

/**
 * Calculate timing score (0-100)
 */
function calculateTimingScore(lead: CRMLead): number {
  let score = 50; // Base score
  
  const now = new Date();
  
  // Recency of last contact (max 25 points)
  if (lead.lastContactDate) {
    const daysSinceContact = (now.getTime() - lead.lastContactDate.getTime()) / (1000 * 60 * 60 * 24);
    if (daysSinceContact <= 1) score += 25;
    else if (daysSinceContact <= 3) score += 20;
    else if (daysSinceContact <= 7) score += 15;
    else if (daysSinceContact <= 14) score += 10;
    else if (daysSinceContact <= 30) score += 5;
  }
  
  // Response time (if they replied)
  if (lead.repliesReceived > 0 && lead.lastContactDate) {
    // Quick responders get bonus
    score += 15;
  }
  
  // Stage progression speed
  const daysSinceCreation = (now.getTime() - lead.createdAt.getTime()) / (1000 * 60 * 60 * 24);
  const stageValue = getStageValue(lead.stage);
  const progressionRate = stageValue / Math.max(daysSinceCreation, 1);
  score += Math.min(progressionRate * 5, 10);
  
  return Math.min(score, 100);
}

/**
 * Get numeric value for stage
 */
function getStageValue(stage: LeadStage): number {
  const stageValues: Record<LeadStage, number> = {
    new: 1,
    contacted: 2,
    followup1: 3,
    followup2: 4,
    replied: 5,
    interested: 6,
    meeting: 7,
    proposal: 8,
    negotiation: 9,
    closed_won: 10,
    closed_lost: 0,
  };
  return stageValues[stage] || 0;
}

// ============================================
// BEHAVIOR SCORING
// ============================================

/**
 * Calculate behavior score (0-100)
 */
function calculateBehaviorScore(lead: CRMLead): number {
  let score = 50; // Base score
  
  // Multiple interactions bonus
  const totalInteractions = lead.emailsOpened + lead.emailsClicked + lead.repliesReceived;
  score += Math.min(totalInteractions * 5, 25);
  
  // Stage-based scoring
  const positiveStages: LeadStage[] = ["replied", "interested", "meeting", "proposal", "negotiation"];
  if (positiveStages.includes(lead.stage)) {
    score += 20;
  }
  
  // Tags bonus (if they have relevant tags)
  if (lead.tags.includes("hot")) score += 10;
  if (lead.tags.includes("decision-maker")) score += 5;
  
  return Math.min(score, 100);
}

// ============================================
// COMPOSITE SCORE CALCULATION
// ============================================

export interface LeadScore {
  leadId: string;
  company: string;
  totalScore: number;
  grade: "A" | "B" | "C" | "D" | "F";
  priority: "critical" | "high" | "medium" | "low";
  
  // Component scores
  engagementScore: number;
  companyScore: number;
  timingScore: number;
  behaviorScore: number;
  
  // Insights
  strengths: string[];
  weaknesses: string[];
  nextAction: string;
}

/**
 * Calculate complete lead score
 */
export function calculateLeadScore(lead: CRMLead): LeadScore {
  const engagementScore = calculateEngagementScore(lead);
  const companyScore = calculateCompanyScore(lead);
  const timingScore = calculateTimingScore(lead);
  const behaviorScore = calculateBehaviorScore(lead);
  
  // Weighted total
  const totalScore = Math.round(
    engagementScore * SCORING_WEIGHTS.engagement +
    companyScore * SCORING_WEIGHTS.company +
    timingScore * SCORING_WEIGHTS.timing +
    behaviorScore * SCORING_WEIGHTS.behavior
  );
  
  // Determine grade
  let grade: "A" | "B" | "C" | "D" | "F";
  if (totalScore >= 80) grade = "A";
  else if (totalScore >= 65) grade = "B";
  else if (totalScore >= 50) grade = "C";
  else if (totalScore >= 35) grade = "D";
  else grade = "F";
  
  // Determine priority
  let priority: "critical" | "high" | "medium" | "low";
  if (totalScore >= 80 || lead.stage === "meeting" || lead.stage === "proposal") {
    priority = "critical";
  } else if (totalScore >= 65 || lead.repliesReceived > 0) {
    priority = "high";
  } else if (totalScore >= 50) {
    priority = "medium";
  } else {
    priority = "low";
  }
  
  // Generate insights
  const strengths: string[] = [];
  const weaknesses: string[] = [];
  
  if (engagementScore >= 70) strengths.push("Hohes Engagement");
  else if (engagementScore < 30) weaknesses.push("Niedriges Engagement");
  
  if (companyScore >= 70) strengths.push("Ideales Unternehmensprofil");
  else if (companyScore < 40) weaknesses.push("Geringer Company Fit");
  
  if (timingScore >= 70) strengths.push("Gutes Timing");
  else if (timingScore < 40) weaknesses.push("Timing optimieren");
  
  if (lead.repliesReceived > 0) strengths.push("Hat geantwortet");
  if (lead.emailsClicked > 0) strengths.push("Hat Links geklickt");
  
  // Determine next action
  let nextAction: string;
  switch (lead.stage) {
    case "new":
      nextAction = "Erste E-Mail senden";
      break;
    case "contacted":
    case "followup1":
      nextAction = "Follow-up senden";
      break;
    case "followup2":
      nextAction = "Letzte Follow-up oder Pause";
      break;
    case "replied":
      nextAction = "Antwort analysieren und reagieren";
      break;
    case "interested":
      nextAction = "Meeting vorschlagen";
      break;
    case "meeting":
      nextAction = "Meeting vorbereiten/durchführen";
      break;
    case "proposal":
      nextAction = "Proposal nachfassen";
      break;
    case "negotiation":
      nextAction = "Deal abschließen";
      break;
    default:
      nextAction = "Status prüfen";
  }
  
  return {
    leadId: lead.id,
    company: lead.company,
    totalScore,
    grade,
    priority,
    engagementScore,
    companyScore,
    timingScore,
    behaviorScore,
    strengths,
    weaknesses,
    nextAction,
  };
}

// ============================================
// BATCH SCORING
// ============================================

/**
 * Score all leads and return sorted by priority
 */
export function scoreAllLeads(): LeadScore[] {
  const leads = getAllLeads();
  const scores = leads.map(lead => calculateLeadScore(lead));
  
  // Sort by total score descending
  scores.sort((a, b) => b.totalScore - a.totalScore);
  
  return scores;
}

/**
 * Get top priority leads
 */
export function getTopPriorityLeads(limit: number = 10): LeadScore[] {
  const scores = scoreAllLeads();
  return scores.slice(0, limit);
}

/**
 * Get leads by grade
 */
export function getLeadsByGrade(grade: "A" | "B" | "C" | "D" | "F"): LeadScore[] {
  const scores = scoreAllLeads();
  return scores.filter(s => s.grade === grade);
}

/**
 * Get leads needing attention
 */
export function getLeadsNeedingAttention(): LeadScore[] {
  const scores = scoreAllLeads();
  return scores.filter(s => 
    s.priority === "critical" || 
    s.priority === "high" ||
    s.nextAction.includes("reagieren") ||
    s.nextAction.includes("Meeting")
  );
}

// ============================================
// SCORING REPORT
// ============================================

/**
 * Generate lead scoring report
 */
export function generateScoringReport(): string {
  const scores = scoreAllLeads();
  const now = new Date();
  
  // Count by grade
  const gradeCount = { A: 0, B: 0, C: 0, D: 0, F: 0 };
  scores.forEach(s => gradeCount[s.grade]++);
  
  // Count by priority
  const priorityCount = { critical: 0, high: 0, medium: 0, low: 0 };
  scores.forEach(s => priorityCount[s.priority]++);
  
  // Top 5 leads
  const top5 = scores.slice(0, 5);
  
  let report = `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📊 LEAD SCORING REPORT
📅 ${now.toLocaleDateString('de-DE', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

📈 SCORE DISTRIBUTION
━━━━━━━━━━━━━━━━━━
• Grade A (80+): ${gradeCount.A} leads
• Grade B (65-79): ${gradeCount.B} leads
• Grade C (50-64): ${gradeCount.C} leads
• Grade D (35-49): ${gradeCount.D} leads
• Grade F (<35): ${gradeCount.F} leads

🎯 PRIORITY BREAKDOWN
━━━━━━━━━━━━━━━━━━
• Critical: ${priorityCount.critical}
• High: ${priorityCount.high}
• Medium: ${priorityCount.medium}
• Low: ${priorityCount.low}

🏆 TOP 5 LEADS
━━━━━━━━━━━━━━━━━━
`;

  top5.forEach((lead, i) => {
    report += `${i + 1}. ${lead.company}
   Score: ${lead.totalScore} (${lead.grade}) | Priority: ${lead.priority}
   Next: ${lead.nextAction}
   
`;
  });

  report += `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🤖 Lead Scoring läuft automatisch
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
`;

  return report;
}

// ============================================
// SCHEDULER
// ============================================

/**
 * Start lead scoring scheduler
 */
export function startLeadScoringScheduler(): void {
  console.log("[LeadScoring] 🚀 Starting lead scoring scheduler...");
  
  // Rescore all leads every hour
  setInterval(async () => {
    try {
      const scores = scoreAllLeads();
      console.log(`[LeadScoring] ✅ Rescored ${scores.length} leads`);
      
      // Check for high priority leads and notify Slack
      const critical = scores.filter(s => s.priority === "critical");
      if (critical.length > 0) {
        console.log(`[LeadScoring] 🔥 ${critical.length} critical priority leads`);
        
        // Notify Slack about new critical leads
        for (const score of critical.slice(0, 3)) {
          const leads = getAllLeads();
          const lead = leads.find(l => l.company === score.company);
          if (lead) {
            await notifySlackHotLead(lead, score).catch(err => {
              console.error("[LeadScoring] Slack notification failed:", err);
            });
          }
        }
      }
    } catch (error) {
      console.error("[LeadScoring] Error:", error);
    }
  }, 60 * 60 * 1000); // Every hour
  
  // Daily scoring report at 8:00 AM
  setInterval(() => {
    const now = new Date();
    if (now.getHours() === 8 && now.getMinutes() === 0) {
      const report = generateScoringReport();
      notifyOwner({
        title: "📊 Täglicher Lead Scoring Report",
        content: report,
      });
    }
  }, 60 * 1000); // Check every minute
  
  console.log("[LeadScoring] ✅ Lead scoring scheduler started");
}
