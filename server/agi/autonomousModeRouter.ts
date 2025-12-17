/**
 * Autonomous Mode Router
 * 
 * tRPC endpoints for controlling and monitoring the AGI autonomous mode.
 */

import { router, protectedProcedure } from "../_core/trpc";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import {
  getAutonomousConfig,
  getAutonomousStats,
  isAutonomous,
  activateAutonomousMode,
  deactivateAutonomousMode,
  emergencyStop,
  isActionAllowed,
} from "./autonomousSelfRunningMode";
import {
  getPendingDecisions,
  getExecutedDecisions,
  approveDecision,
  rejectDecision,
  generateDecision,
} from "./autonomousDecisionEngine";
import {
  getLearningMetrics,
  getStrategyPerformance,
  getABTests,
  autoSelectABTestWinner,
} from "./continuousLearningEngine";
import { getWebhookHandlers } from "./liveWebhookAutomation";

// Admin-only procedure
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
  }
  return next({ ctx });
});

export const autonomousModeRouter = router({
  // Get current autonomous mode status
  getStatus: adminProcedure.query(() => {
    return {
      isActive: isAutonomous(),
      config: getAutonomousConfig(),
      stats: getAutonomousStats(),
    };
  }),

  // Get autonomous mode statistics
  getStats: adminProcedure.query(() => {
    return getAutonomousStats();
  }),

  // Get current configuration
  getConfig: adminProcedure.query(() => {
    return getAutonomousConfig();
  }),

  // Activate autonomous mode
  activate: adminProcedure.mutation(() => {
    if (isAutonomous()) {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: "Autonomous mode is already active",
      });
    }

    activateAutonomousMode();

    return {
      success: true,
      message: "Autonomous mode activated",
      config: getAutonomousConfig(),
    };
  }),

  // Deactivate autonomous mode
  deactivate: adminProcedure.mutation(() => {
    if (!isAutonomous()) {
      throw new TRPCError({
        code: "BAD_REQUEST",
        message: "Autonomous mode is already inactive",
      });
    }

    deactivateAutonomousMode();

    return {
      success: true,
      message: "Autonomous mode deactivated",
    };
  }),

  // Emergency stop
  emergencyStop: adminProcedure.mutation(() => {
    emergencyStop();

    return {
      success: true,
      message: "Emergency stop activated - all autonomous operations halted",
    };
  }),

  // Check if action is allowed
  checkActionAllowed: adminProcedure
    .input(
      z.object({
        type: z.enum(["email", "linkedin", "decision", "budget"]),
        amount: z.number().optional(),
      })
    )
    .query(({ input }) => {
      return isActionAllowed(input);
    }),

  // Get pending decisions
  getPendingDecisions: adminProcedure.query(() => {
    return getPendingDecisions();
  }),

  // Get executed decisions
  getExecutedDecisions: adminProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(200).default(50),
      })
    )
    .query(({ input }) => {
      return getExecutedDecisions(input.limit);
    }),

  // Approve decision
  approveDecision: adminProcedure
    .input(
      z.object({
        decisionId: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const success = await approveDecision(input.decisionId);

      if (!success) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Decision not found or already executed",
        });
      }

      return {
        success: true,
        message: "Decision approved and executed",
      };
    }),

  // Reject decision
  rejectDecision: adminProcedure
    .input(
      z.object({
        decisionId: z.string(),
        reason: z.string().optional(),
      })
    )
    .mutation(({ input }) => {
      const success = rejectDecision(input.decisionId, input.reason);

      if (!success) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Decision not found",
        });
      }

      return {
        success: true,
        message: "Decision rejected",
      };
    }),

  // Generate test decision (for testing)
  generateTestDecision: adminProcedure
    .input(
      z.object({
        type: z.enum([
          "pricing_adjustment",
          "campaign_launch",
          "campaign_pause",
          "budget_allocation",
          "content_creation",
          "outreach_target",
          "upsell_trigger",
          "retention_action",
          "expansion_market",
          "competitive_response",
        ]),
        data: z.any(),
      })
    )
    .mutation(async ({ input }) => {
      const decision = await generateDecision({
        type: input.type,
        data: input.data,
      });

      return {
        success: true,
        decision,
      };
    }),

  // Get learning metrics
  getLearningMetrics: adminProcedure.query(() => {
    return getLearningMetrics();
  }),

  // Get strategy performance
  getStrategyPerformance: adminProcedure.query(() => {
    return getStrategyPerformance();
  }),

  // Get A/B tests
  getABTests: adminProcedure.query(() => {
    return getABTests();
  }),

  // Select A/B test winner
  selectABTestWinner: adminProcedure
    .input(
      z.object({
        testId: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      const result = await autoSelectABTestWinner(input.testId);

      if (!result) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "A/B test not found",
        });
      }

      return {
        success: true,
        result,
      };
    }),

  // Get webhook handlers
  getWebhookHandlers: adminProcedure.query(() => {
    return getWebhookHandlers();
  }),

  // Get notification preferences
  getNotificationPreferences: adminProcedure.query(() => {
    // TODO: Implement database storage for preferences
    // For now, return default preferences
    return {
      criticalDecisions: true,
      circuitBreaker: true,
      dailyLimitWarnings: true,
      abTestWinners: true,
      strategyOptimizations: true,
      dailySummary: true,
      emailChannel: true,
      slackChannel: false,
      teamsChannel: false,
      summaryTime: "18:00",
    };
  }),

  // Save notification preferences
  saveNotificationPreferences: adminProcedure
    .input(
      z.object({
        criticalDecisions: z.boolean(),
        circuitBreaker: z.boolean(),
        dailyLimitWarnings: z.boolean(),
        abTestWinners: z.boolean(),
        strategyOptimizations: z.boolean(),
        dailySummary: z.boolean(),
        emailChannel: z.boolean(),
        slackChannel: z.boolean(),
        teamsChannel: z.boolean(),
        summaryTime: z.string(),
      })
    )
    .mutation(({ input }) => {
      // TODO: Implement database storage for preferences
      // For now, just return success
      return {
        success: true,
        message: "Preferences saved successfully",
        preferences: input,
      };
    }),

  // Get system health
  getSystemHealth: adminProcedure.query(() => {
    const stats = getAutonomousStats();
    const config = getAutonomousConfig();

    // Calculate health score
    let healthScore = 100;

    // Deduct for errors
    if (stats.errors > 0) {
      healthScore -= Math.min(stats.errors * 5, 30);
    }

    // Deduct for circuit breaker
    if (stats.circuitBreakerTriggered) {
      healthScore -= 20;
    }

    // Deduct for high budget usage
    const budgetUsagePercent = (stats.budgetSpent / config.safetyLimits.maxDailyBudget) * 100;
    if (budgetUsagePercent > 80) {
      healthScore -= 10;
    }

    // Deduct for high email usage
    const emailUsagePercent = (stats.emailsSent / config.safetyLimits.maxEmailsPerDay) * 100;
    if (emailUsagePercent > 80) {
      healthScore -= 10;
    }

    return {
      healthScore: Math.max(0, healthScore),
      status: healthScore >= 80 ? "healthy" : healthScore >= 60 ? "warning" : "critical",
      stats,
      config,
      warnings: [
        stats.circuitBreakerTriggered && "Circuit breaker triggered",
        budgetUsagePercent > 80 && `Budget usage high: ${budgetUsagePercent.toFixed(1)}%`,
        emailUsagePercent > 80 && `Email usage high: ${emailUsagePercent.toFixed(1)}%`,
        stats.errors > 5 && `High error count: ${stats.errors}`,
      ].filter(Boolean) as string[],
    };
  }),
});
