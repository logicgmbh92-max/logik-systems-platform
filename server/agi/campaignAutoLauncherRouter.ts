/**
 * Campaign Auto-Launcher Router
 * 
 * tRPC endpoints for autonomous campaign optimization
 */

import { router, protectedProcedure } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import {
  detectLowPerformers,
  generateCampaignVariants,
  launchABTest,
  evaluateABTest,
  deployWinner,
  pauseLosers,
  runOptimizationCycle,
  getCampaignStats,
  getAllCampaigns,
  getAllABTests,
  addCampaign,
} from "./campaignAutoLauncher";

// Admin-only procedure
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
  }
  return next({ ctx });
});

export const campaignAutoLauncherRouter = router({
  // Get campaign statistics
  getStats: adminProcedure.query(() => {
    return getCampaignStats();
  }),

  // Get all campaigns
  getCampaigns: adminProcedure.query(() => {
    return getAllCampaigns();
  }),

  // Get all A/B tests
  getABTests: adminProcedure.query(() => {
    return getAllABTests();
  }),

  // Detect low performers
  detectLowPerformers: adminProcedure.query(() => {
    return detectLowPerformers();
  }),

  // Run optimization cycle manually
  runOptimizationCycle: adminProcedure.mutation(async () => {
    const stats = await runOptimizationCycle();
    return {
      success: true,
      stats,
    };
  }),

  // Add demo campaign (for testing)
  addDemoCampaign: adminProcedure
    .input(
      z.object({
        name: z.string(),
        type: z.enum(["email", "social", "ads", "content"]),
        content: z.object({
          subject: z.string().optional(),
          body: z.string(),
          cta: z.string(),
          headline: z.string().optional(),
        }),
      })
    )
    .mutation(({ input }) => {
      const campaign = {
        id: `campaign_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        name: input.name,
        type: input.type,
        status: "active" as const,
        metrics: {
          impressions: Math.floor(Math.random() * 1000) + 100,
          clicks: Math.floor(Math.random() * 20) + 5,
          conversions: Math.floor(Math.random() * 5),
          cost: Math.floor(Math.random() * 500) + 100,
          revenue: Math.floor(Math.random() * 2000) + 500,
        },
        content: input.content,
        createdAt: new Date(),
      };

      addCampaign(campaign);

      return {
        success: true,
        campaign,
      };
    }),
});
