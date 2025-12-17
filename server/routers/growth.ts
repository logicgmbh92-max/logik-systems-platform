/**
 * Growth Router
 * 
 * tRPC procedures for viral growth loops and lead intelligence
 */

import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "../_core/trpc";
import * as autonomousGrowth from "../agi/autonomousGrowthEngine";
import * as emailNurturing from "../agi/emailNurturing";
import * as geoTargeting from "../agi/geoTargeting";
import {
  generateReferralCode,
  createReferralLink,
  trackReferralSignup,
  processReferralConversion,
  calculateViralCoefficient,
  generateViralContent,
  getReferralLeaderboard,
  getViralMetrics,
  sendViralInvitation,
} from "../agi/viralGrowthEngine";
import {
  trackBehavioralEvent,
  calculateLeadScore,
  getHotLeads,
  getLeadsByQualification,
  getLeadsByGrade,
  aiEnhancedLeadScoring,
  generatePersonalizedEmail,
  getAllLeadScores,
  getLeadScore,
  upsertLead,
  getLeadStatistics,
} from "../agi/leadScoringEngine";

export const growthRouter = router({
  // ==================== VIRAL GROWTH ====================

  /**
   * Get user's referral code
   */
  getReferralCode: protectedProcedure.query(async ({ ctx }) => {
    const code = generateReferralCode(ctx.user.id, ctx.user.email ?? "unknown@example.com");
    const link = createReferralLink(code);
    return { code, link };
  }),

  /**
   * Get viral growth metrics
   */
  getViralMetrics: protectedProcedure.query(async () => {
    const metrics = await getViralMetrics();
    return { metrics };
  }),

  /**
   * Track referral signup
   */
  trackReferralSignup: publicProcedure
    .input(
      z.object({
        referralCode: z.string(),
        newUserEmail: z.string().email(),
      })
    )
    .mutation(async ({ input }) => {
      const result = await trackReferralSignup(input.referralCode, input.newUserEmail);
      return result;
    }),

  /**
   * Process referral conversion
   */
  processConversion: protectedProcedure
    .input(
      z.object({
        referrerId: z.number(),
        refereeId: z.number(),
        subscriptionAmount: z.number(),
      })
    )
    .mutation(async ({ input }) => {
      const result = await processReferralConversion(
        input.referrerId,
        input.refereeId,
        input.subscriptionAmount
      );
      return result;
    }),

  /**
   * Generate viral content for sharing
   */
  generateViralContent: protectedProcedure
    .input(
      z.object({
        contentType: z.enum(["milestone", "achievement", "report", "invite"]),
      })
    )
    .query(async ({ ctx, input }) => {
      const content = generateViralContent(ctx.user.id, input.contentType);
      return { content };
    }),

  /**
   * Send viral invitation
   */
  sendInvitation: protectedProcedure
    .input(
      z.object({
        inviteeEmail: z.string().email(),
        referralCode: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const userName = ctx.user.name ?? ctx.user.email ?? "User";
      const success = await sendViralInvitation(
        ctx.user.email ?? "unknown@example.com",
        userName,
        input.inviteeEmail,
        input.referralCode
      );
      return { success };
    }),

  /**
   * Get referral leaderboard
   */
  getLeaderboard: publicProcedure
    .input(
      z.object({
        limit: z.number().optional().default(10),
      })
    )
    .query(async ({ input }) => {
      const leaderboard = await getReferralLeaderboard(input.limit);
      return { leaderboard };
    }),



  /**
   * Get viral coefficient
   */
  getViralCoefficient: publicProcedure
    .input(
      z.object({
        totalUsers: z.number(),
        invitesSent: z.number(),
        invitesAccepted: z.number(),
      })
    )
    .query(async ({ input }) => {
      const coefficient = calculateViralCoefficient(
        input.totalUsers,
        input.invitesSent,
        input.invitesAccepted
      );
      return { coefficient };
    }),



  // ==================== LEAD INTELLIGENCE ====================

  /**
   * Track behavioral event
   */
  trackEvent: publicProcedure
    .input(
      z.object({
        leadId: z.string(),
        eventType: z.enum([
          "page_view",
          "content_download",
          "demo_request",
          "pricing_view",
          "feature_view",
          "email_open",
          "email_click",
          "trial_start",
          "subscription_purchase",
        ]),
        eventData: z.record(z.string(), z.any()).default({}).optional(),
      })
    )
    .mutation(async ({ input }) => {
      trackBehavioralEvent(input.leadId, input.eventType, input.eventData || {});
      return { success: true };
    }),

  /**
   * Get lead score
   */
  getLeadScore: protectedProcedure
    .input(
      z.object({
        leadId: z.string(),
      })
    )
    .query(async ({ input }) => {
      const score = getLeadScore(input.leadId);
      return { score };
    }),

  /**
   * Calculate lead score
   */
  calculateScore: protectedProcedure
    .input(
      z.object({
        leadId: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const score = calculateLeadScore(input.leadId);
      return { score };
    }),

  /**
   * Get hot leads
   */
  getHotLeads: protectedProcedure.query(async () => {
    const leads = getHotLeads();
    return { leads };
  }),

  /**
   * Get leads by qualification
   */
  getLeadsByQualification: protectedProcedure
    .input(
      z.object({
        qualification: z.enum(["MQL", "SQL", "Unqualified"]),
      })
    )
    .query(async ({ input }) => {
      const leads = getLeadsByQualification(input.qualification);
      return { leads };
    }),

  /**
   * Get leads by grade
   */
  getLeadsByGrade: protectedProcedure
    .input(
      z.object({
        grade: z.enum(["A", "B", "C", "D"]),
      })
    )
    .query(async ({ input }) => {
      const leads = getLeadsByGrade(input.grade);
      return { leads };
    }),

  /**
   * AI-enhanced lead scoring
   */
  aiAnalyzeLead: protectedProcedure
    .input(
      z.object({
        leadId: z.string(),
        additionalContext: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const analysis = await aiEnhancedLeadScoring(
        input.leadId,
        input.additionalContext
      );
      return { analysis };
    }),

  /**
   * Generate personalized email
   */
  generateEmail: protectedProcedure
    .input(
      z.object({
        leadId: z.string(),
        emailType: z.enum(["welcome", "nurture", "hot_lead", "re_engagement"]),
      })
    )
    .mutation(async ({ input }) => {
      const email = await generatePersonalizedEmail(input.leadId, input.emailType);
      return { email };
    }),

  /**
   * Upsert lead profile
   */
  upsertLead: publicProcedure
    .input(
      z.object({
        email: z.string().email(),
        name: z.string().optional(),
        company: z.string().optional(),
        role: z.string().optional(),
        industry: z.string().optional(),
        companySize: z
          .enum(["1-10", "11-50", "51-200", "201-1000", "1000+"])
          .optional(),
        country: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const lead = upsertLead(input);
      return { lead };
    }),

  /**
   * Get all lead scores
   */
  getAllLeadScores: protectedProcedure.query(async () => {
    const scores = getAllLeadScores();
    return { scores };
  }),

  /**
   * Get lead statistics
   */
  getLeadStats: protectedProcedure.query(async () => {
    const stats = getLeadStatistics();
    return { stats };
  }),

  /**
   * AUTOMATION ENDPOINTS
   */

  /**
   * Get automation status
   */
  getAutomationStatus: protectedProcedure.query(() => {
    return autonomousGrowth.getAutomationStatus();
  }),

  /**
   * Start automation
   */
  startAutomation: protectedProcedure
    .input(
      z.object({
        intervalMinutes: z.number().optional(),
        aggressiveMode: z.boolean().optional(),
      }).optional()
    )
    .mutation(({ input }) => {
      autonomousGrowth.startAutomation(input);
      return { success: true };
    }),

  /**
   * Stop automation
   */
  stopAutomation: protectedProcedure.mutation(() => {
    autonomousGrowth.stopAutomation();
    return { success: true };
  }),

  /**
   * Activate €1B ARR mode
   */
  activate1BMode: protectedProcedure.mutation(() => {
    autonomousGrowth.activate1BMode();
    return { success: true, message: "€1B ARR mode activated!" };
  }),

  /**
   * Get growth projection
   */
  getGrowthProjection: protectedProcedure
    .input(
      z.object({
        currentUsers: z.number(),
        viralK: z.number(),
        days: z.number(),
      })
    )
    .query(({ input }) => {
      return autonomousGrowth.getGrowthProjection(
        input.currentUsers,
        input.viralK,
        input.days
      );
    }),

  /**
   * Get nurturing stats
   */
  getNurturingStats: protectedProcedure.query(() => {
    return emailNurturing.getNurturingStats();
  }),

  /**
   * Trigger nurturing sequence
   */
  triggerNurturing: protectedProcedure
    .input(
      z.object({
        leadId: z.string(),
        leadEmail: z.string().email(),
        leadName: z.string(),
        trigger: z.enum([
          "signup",
          "trial_start",
          "trial_expiring",
          "inactive",
          "hot_lead",
          "abandoned_cart",
        ]),
      })
    )
    .mutation(async ({ input }) => {
      return await emailNurturing.triggerNurturingSequence(
        input.leadId,
        input.leadEmail,
        input.leadName,
        input.trigger
      );
    }),

  /**
   * Get regional config for geo-targeting
   */
  getRegionalConfig: publicProcedure
    .input(z.object({ countryCode: z.string() }))
    .query(({ input }) => {
      return geoTargeting.getRegionalConfig(input.countryCode);
    }),

  /**
   * Calculate regional price
   */
  calculateRegionalPrice: publicProcedure
    .input(
      z.object({
        basePrice: z.number(),
        countryCode: z.string(),
      })
    )
    .query(({ input }) => {
      return geoTargeting.calculateRegionalPrice(
        input.basePrice,
        input.countryCode
      );
    }),

  /**
   * Get regional content
   */
  getRegionalContent: publicProcedure
    .input(z.object({ countryCode: z.string() }))
    .query(({ input }) => {
      return geoTargeting.getRegionalContent(input.countryCode);
    }),
});
