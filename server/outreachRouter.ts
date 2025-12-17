/**
 * Outreach Dashboard Router
 * 
 * Provides API endpoints for the Outreach Dashboard including:
 * - CRM data and analytics
 * - Lead scoring
 * - A/B test results
 * - Pipeline visualization
 */

import { z } from "zod";
import { protectedProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { 
  getAllLeads, 
  getLeadById, 
  getCRMAnalytics, 
  generateCRMReport,
  updateLeadStage,
  LeadStage
} from "./crm/outreachCRM";
import { 
  scoreAllLeads, 
  getTopPriorityLeads, 
  getLeadsByGrade,
  getLeadsNeedingAttention,
  generateScoringReport,
  calculateLeadScore
} from "./crm/leadScoring";

// Admin check
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
  }
  return next({ ctx });
});

export const outreachRouter = router({
  // ============================================
  // CRM DATA
  // ============================================
  
  /**
   * Get all leads with optional filtering
   */
  getLeads: adminProcedure
    .input(z.object({
      stage: z.string().optional(),
      priority: z.string().optional(),
      limit: z.number().optional(),
    }).optional())
    .query(({ input }) => {
      let leads = getAllLeads();
      
      if (input?.stage) {
        leads = leads.filter(l => l.stage === input.stage);
      }
      
      if (input?.limit) {
        leads = leads.slice(0, input.limit);
      }
      
      // Add scores to each lead
      return leads.map(lead => ({
        ...lead,
        score: calculateLeadScore(lead),
      }));
    }),
  
  /**
   * Get single lead by ID
   */
  getLead: adminProcedure
    .input(z.object({ id: z.string() }))
    .query(({ input }) => {
      const lead = getLeadById(input.id);
      if (!lead) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Lead not found" });
      }
      return {
        ...lead,
        score: calculateLeadScore(lead),
      };
    }),
  
  /**
   * Update lead stage
   */
  updateLeadStage: adminProcedure
    .input(z.object({
      leadId: z.string(),
      stage: z.enum([
        "new", "contacted", "followup1", "followup2", "replied",
        "interested", "meeting", "proposal", "negotiation",
        "closed_won", "closed_lost"
      ]),
      note: z.string().optional(),
    }))
    .mutation(({ input }) => {
      const success = updateLeadStage(input.leadId, input.stage as LeadStage, input.note);
      if (!success) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Lead not found" });
      }
      return { success: true };
    }),
  
  // ============================================
  // ANALYTICS
  // ============================================
  
  /**
   * Get CRM analytics overview
   */
  getAnalytics: adminProcedure.query(() => {
    return getCRMAnalytics();
  }),
  
  /**
   * Get pipeline data for visualization
   */
  getPipeline: adminProcedure.query(() => {
    const leads = getAllLeads();
    const analytics = getCRMAnalytics();
    
    // Group leads by stage
    const stages = [
      "new", "contacted", "followup1", "followup2", "replied",
      "interested", "meeting", "proposal", "negotiation",
      "closed_won", "closed_lost"
    ];
    
    const pipeline = stages.map(stage => ({
      stage,
      label: getStageLabel(stage),
      count: analytics.leadsByStage[stage as LeadStage] || 0,
      value: leads
        .filter(l => l.stage === stage)
        .reduce((sum, l) => sum + l.estimatedValue, 0),
      leads: leads
        .filter(l => l.stage === stage)
        .map(l => ({
          id: l.id,
          company: l.company,
          value: l.estimatedValue,
          probability: l.probability,
        })),
    }));
    
    return pipeline;
  }),
  
  // ============================================
  // LEAD SCORING
  // ============================================
  
  /**
   * Get all lead scores
   */
  getScores: adminProcedure.query(() => {
    return scoreAllLeads();
  }),
  
  /**
   * Get top priority leads
   */
  getTopLeads: adminProcedure
    .input(z.object({ limit: z.number().default(10) }).optional())
    .query(({ input }) => {
      return getTopPriorityLeads(input?.limit || 10);
    }),
  
  /**
   * Get leads by grade
   */
  getLeadsByGrade: adminProcedure
    .input(z.object({ grade: z.enum(["A", "B", "C", "D", "F"]) }))
    .query(({ input }) => {
      return getLeadsByGrade(input.grade);
    }),
  
  /**
   * Get leads needing attention
   */
  getLeadsNeedingAttention: adminProcedure.query(() => {
    return getLeadsNeedingAttention();
  }),
  
  // ============================================
  // REPORTS
  // ============================================
  
  /**
   * Generate CRM report
   */
  getCRMReport: adminProcedure.query(() => {
    return generateCRMReport();
  }),
  
  /**
   * Generate scoring report
   */
  getScoringReport: adminProcedure.query(() => {
    return generateScoringReport();
  }),
  
  // ============================================
  // A/B TESTING
  // ============================================
  
  /**
   * Get A/B test results
   */
  getABTestResults: adminProcedure.query(() => {
    const analytics = getCRMAnalytics();
    return {
      variants: analytics.variantPerformance,
      bestVariant: analytics.bestVariant,
      totalSent: analytics.totalEmailsSent,
      overallOpenRate: analytics.overallOpenRate,
      overallClickRate: analytics.overallClickRate,
      overallReplyRate: analytics.overallReplyRate,
    };
  }),
  
  // ============================================
  // DASHBOARD STATS
  // ============================================
  
  /**
   * Get dashboard overview stats
   */
  getDashboardStats: adminProcedure.query(() => {
    const analytics = getCRMAnalytics();
    const scores = scoreAllLeads();
    const needsAttention = getLeadsNeedingAttention();
    
    return {
      // Pipeline
      totalLeads: analytics.totalLeads,
      pipelineValue: analytics.totalPipelineValue,
      weightedValue: analytics.weightedPipelineValue,
      conversionRate: analytics.conversionRate,
      
      // Outreach
      emailsSent: analytics.totalEmailsSent,
      openRate: analytics.overallOpenRate,
      clickRate: analytics.overallClickRate,
      replyRate: analytics.overallReplyRate,
      repliesReceived: analytics.totalReplies,
      
      // Scoring
      gradeA: scores.filter(s => s.grade === "A").length,
      gradeB: scores.filter(s => s.grade === "B").length,
      gradeC: scores.filter(s => s.grade === "C").length,
      criticalPriority: scores.filter(s => s.priority === "critical").length,
      needsAttention: needsAttention.length,
      
      // A/B Testing
      bestVariant: analytics.bestVariant,
      variantCount: analytics.variantPerformance.length,
    };
  }),
});

// Helper function
function getStageLabel(stage: string): string {
  const labels: Record<string, string> = {
    new: "Neu",
    contacted: "Kontaktiert",
    followup1: "Follow-up 1",
    followup2: "Follow-up 2",
    replied: "Geantwortet",
    interested: "Interessiert",
    meeting: "Meeting",
    proposal: "Angebot",
    negotiation: "Verhandlung",
    closed_won: "Gewonnen",
    closed_lost: "Verloren",
  };
  return labels[stage] || stage;
}
