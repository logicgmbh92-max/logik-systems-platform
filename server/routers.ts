import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { agiRouter } from "./agi/router";
import { z } from "zod";
import * as db from "./db";
import { TRPCError } from "@trpc/server";
import { sendRiskLevelChange, sendComplianceAlert, sendContactFormNotification, sendContactFormConfirmation, sendInquiryAssignmentNotification } from "./email";
import { nanoid } from "nanoid";
import { createHash } from "crypto";
import { createCheckoutSession, createCustomerPortalSession } from "./stripe/handlers";
import { SUBSCRIPTION_TIERS } from "./stripe/products";
import { getAllTutorials, getTutorialsByCategory, getTutorialById, createVideoTutorial, deleteVideoTutorial } from "./videoTutorials";
import { getDetectedRegulations, addManualRegulationUpdate, sendRegulationUpdateNotification } from "./regulationMonitor";
import * as emailTemplates from "./emailTemplates";
import { accountingRouter } from "./accountingRouters";
import * as revenueAnalytics from "./revenueAnalytics";
import * as revenueIntelligence from "./revenueIntelligence";
import * as churnPrevention from "./churnPrevention";
import * as upsellingEngine from "./upsellingEngine";
import * as slackTeamsIntegration from "./slackTeamsIntegration";
import * as revenueForecast from "./revenueForecast";
import * as cohortAnalysis from "./cohortAnalysis";
import * as winBackCampaigns from "./winBackCampaigns";
import * as abTestingEngine from "./abTestingEngine";
import * as predictiveChurn from "./predictiveChurn";
import * as customerHealthScore from "./customerHealthScore";
import { newsletterRouter } from "./newsletterRouter";
import { blogRouter } from "./blogRouter";
import { xaiPipelineRouter } from "./xaiPipelineRouter";
import * as pushNotifications from "./pushNotifications";
import * as documentAnalysis from "./documentAnalysis";
import * as industryTemplates from "./industryTemplates";
import * as certificationWorkflow from "./certificationWorkflow";
import * as pdfGeneration from "./pdfGeneration";
import * as complianceMonitoring from "./complianceMonitoring";
import * as notifiedBodies from "./notifiedBodies";
import * as complianceCalendar from "./complianceCalendar";
import * as multiTenant from "./multiTenant";
import * as auditTrail from "./auditTrail";
import * as deadlineDetection from "./deadlineDetection";
import * as auditReportGenerator from "./auditReportGenerator";
import * as complianceScore from "./complianceScore";
import * as emailDigest from "./emailDigest";
import * as benchmarking from "./benchmarking";
import * as roadmapGenerator from "./roadmapGenerator";
import * as messengerIntegration from "./messengerIntegration";
import * as gamification from "./gamification";
import * as complianceChecklists from "./complianceChecklists";
import * as exportCenter from "./exportCenter";
import * as onboardingWizard from "./onboardingWizard";
import * as checklistAssignment from "./checklistAssignment";
import * as scheduledExports from "./scheduledExports";
import * as bulkImport from "./bulkImport";
import * as complianceTrend from "./complianceTrend";
import * as referralProgram from "./referralProgram";
import { dashboardRouter } from "./dashboardRouter";
import { integrationsRouter } from "./integrationsRouter";
import { reportsRouter } from "./reportsRouter";
import { outreachRouter } from "./outreachRouter";
import * as automatedPlaybooks from "./automatedPlaybooks";
import * as competitorIntelligence from "./competitorIntelligence";
import * as customerSuccessWorkflows from "./customerSuccessWorkflows";
import * as agiSwarmCore from "./agiSwarmCore";
import * as exponentialMarketing from "./exponentialMarketing";
import * as liveDataIntegration from "./liveDataIntegration";
import * as webhookTriggers from "./webhookTriggers";
import * as worldwideScaling from "./worldwideScaling";
import * as autonomousExecution from "./autonomousExecution";
import * as emailCampaignAutomation from "./emailCampaignAutomation";
import * as socialMediaBot from "./socialMediaBot";
import * as revenueSupremacy from "./revenueSupremacy";
import * as decisionIntelligence from "./decisionIntelligence";
import { autonomousModeRouter } from "./agi/autonomousModeRouter";
import { campaignAutoLauncherRouter } from "./agi/campaignAutoLauncherRouter";
import * as realtimeRevenueMetrics from "./realtimeRevenueMetrics";
import { growthRouter } from "./routers/growth";
import { analyticsRouter } from "./analyticsRouter";
import { leadMagnetRouter } from "./leadMagnetRouter";
import { apiCredentialsRouter } from "./apiCredentialsRouter";

// Helper to check if user has admin role
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
  }
  return next({ ctx });
});

export const appRouter = router({
  system: systemRouter,
  agi: agiRouter,
  accounting: accountingRouter,
  integrations: integrationsRouter,
  newsletter: newsletterRouter,
  blog: blogRouter,
  xaiPipeline: xaiPipelineRouter,
  dashboard: dashboardRouter,
  reportHistory: reportsRouter,
  outreach: outreachRouter,
  autonomousMode: autonomousModeRouter,
  campaignAutoLauncher: campaignAutoLauncherRouter,
  growth: growthRouter,
  analytics: analyticsRouter,
  leadMagnet: leadMagnetRouter,
  apiCredentials: apiCredentialsRouter,
  
  // Real-Time Revenue Metrics
  revenueMetrics: router({
    getAll: adminProcedure.query(async () => {
      return await realtimeRevenueMetrics.getAllRevenueMetrics();
    }),
    getMilestones: adminProcedure.query(async () => {
      return await realtimeRevenueMetrics.getRevenueMilestones();
    }),
    getDaysToNextMilestone: adminProcedure.query(async () => {
      return await realtimeRevenueMetrics.getDaysToNextMilestone();
    }),
  }),
  
  // Automated Playbooks
  playbooks: router({
    // Get all playbooks
    list: adminProcedure.query(() => {
      return automatedPlaybooks.getPlaybooks();
    }),
    
    // Get single playbook
    get: adminProcedure
      .input(z.object({ id: z.string() }))
      .query(({ input }) => {
        return automatedPlaybooks.getPlaybook(input.id);
      }),
    
    // Toggle playbook active status
    toggle: adminProcedure
      .input(z.object({ id: z.string() }))
      .mutation(({ input }) => {
        return automatedPlaybooks.togglePlaybook(input.id);
      }),
    
    // Get execution history
    executions: adminProcedure
      .input(z.object({
        userId: z.number().optional(),
        playbookId: z.string().optional(),
        limit: z.number().optional()
      }).optional())
      .query(({ input }) => {
        return automatedPlaybooks.getExecutionHistory(input);
      }),
    
    // Get playbook stats
    stats: adminProcedure.query(() => {
      return automatedPlaybooks.getPlaybookStats();
    }),
    
    // Manually trigger playbook for user
    trigger: adminProcedure
      .input(z.object({
        playbookId: z.string(),
        userId: z.number(),
        healthScore: z.number()
      }))
      .mutation(async ({ input }) => {
        const playbook = automatedPlaybooks.getPlaybook(input.playbookId);
        if (!playbook) throw new TRPCError({ code: "NOT_FOUND" });
        
        const user = await db.getUserById(input.userId);
        if (!user) throw new TRPCError({ code: "NOT_FOUND" });
        
        return automatedPlaybooks.executePlaybook(playbook, input.userId, {
          userName: user.name || "Kunde",
          userEmail: user.email || "",
          healthScore: input.healthScore
        });
      })
  }),
  
  // Competitor Intelligence
  competitors: router({
    // Get all competitors
    list: adminProcedure.query(() => {
      return competitorIntelligence.getCompetitors();
    }),
    
    // Get single competitor
    get: adminProcedure
      .input(z.object({ id: z.string() }))
      .query(({ input }) => {
        return competitorIntelligence.getCompetitor(input.id);
      }),
    
    // Get LOGIK SYSTEMS profile
    ourProfile: adminProcedure.query(() => {
      return competitorIntelligence.LOGIK_SYSTEMS_PROFILE;
    }),
    
    // Get battle cards
    battleCards: adminProcedure.query(() => {
      return competitorIntelligence.getBattleCards();
    }),
    
    // Get specific battle card
    battleCard: adminProcedure
      .input(z.object({ competitorId: z.string() }))
      .query(({ input }) => {
        return competitorIntelligence.getBattleCard(input.competitorId);
      }),
    
    // Get feature comparison
    featureComparison: adminProcedure.query(() => {
      return competitorIntelligence.getFeatureComparison();
    }),
    
    // Get pricing comparison
    pricingComparison: adminProcedure.query(() => {
      return competitorIntelligence.getPricingComparison();
    }),
    
    // Get competitive analysis
    analysis: adminProcedure.query(() => {
      return competitorIntelligence.getCompetitiveAnalysis();
    }),
    
    // Generate competitive report
    generateReport: adminProcedure.mutation(() => {
      return competitorIntelligence.generateCompetitiveReport();
    })
  }),
  
  // Customer Success Workflows
  csm: router({
    // Get CSM team
    team: adminProcedure.query(() => {
      return customerSuccessWorkflows.getCSMTeam();
    }),
    
    // Get single CSM
    get: adminProcedure
      .input(z.object({ id: z.string() }))
      .query(({ input }) => {
        return customerSuccessWorkflows.getCSM(input.id);
      }),
    
    // Get customer accounts
    accounts: adminProcedure.query(() => {
      return customerSuccessWorkflows.getCustomerAccounts();
    }),
    
    // Get single customer account
    account: adminProcedure
      .input(z.object({ userId: z.number() }))
      .query(({ input }) => {
        return customerSuccessWorkflows.getCustomerAccount(input.userId);
      }),
    
    // Assign CSM to customer
    assign: adminProcedure
      .input(z.object({
        userId: z.number(),
        healthScore: z.number()
      }))
      .mutation(async ({ input }) => {
        return customerSuccessWorkflows.assignCSMToCustomer(input.userId, input.healthScore);
      }),
    
    // Get workload distribution
    workload: adminProcedure.query(() => {
      return customerSuccessWorkflows.getWorkloadDistribution();
    }),
    
    // Rebalance workload
    rebalance: adminProcedure.mutation(() => {
      return customerSuccessWorkflows.rebalanceWorkload();
    }),
    
    // Get all tasks
    tasks: adminProcedure
      .input(z.object({ csmId: z.string().optional() }).optional())
      .query(({ input }) => {
        if (input?.csmId) {
          return customerSuccessWorkflows.getTasksForCSM(input.csmId);
        }
        return customerSuccessWorkflows.getAllTasks();
      }),
    
    // Complete task
    completeTask: adminProcedure
      .input(z.object({ taskId: z.string() }))
      .mutation(({ input }) => {
        return customerSuccessWorkflows.completeTask(input.taskId);
      }),
    
    // Get CSM performance
    performance: adminProcedure
      .input(z.object({ csmId: z.string() }))
      .query(({ input }) => {
        return customerSuccessWorkflows.getCSMPerformance(input.csmId);
      }),
    
    // Get team performance
    teamPerformance: adminProcedure.query(() => {
      return customerSuccessWorkflows.getTeamPerformance();
    }),
    
    // Get escalation rules
    escalationRules: adminProcedure.query(() => {
      return customerSuccessWorkflows.getEscalationRules();
    }),
    
    // Check escalations for customer
    checkEscalations: adminProcedure
      .input(z.object({
        userId: z.number(),
        healthScore: z.number(),
        inactivityDays: z.number().optional(),
        paymentFailed: z.boolean().optional()
      }))
      .mutation(async ({ input }) => {
        return customerSuccessWorkflows.checkEscalations(
          input.userId,
          input.healthScore,
          input.inactivityDays,
          input.paymentFailed
        );
      })
  }),
  
  // AGI Swarm Core - €1B Target
  agiSwarm: router({
    // Get swarm state
    state: adminProcedure.query(() => {
      return agiSwarmCore.getSwarmState();
    }),
    
    // Get all agents
    agents: adminProcedure.query(() => {
      return agiSwarmCore.getSwarmAgents();
    }),
    
    // Get swarm metrics
    metrics: adminProcedure.query(() => {
      return agiSwarmCore.getSwarmMetrics();
    }),
    
    // Get decisions
    decisions: adminProcedure
      .input(z.object({ limit: z.number().optional() }).optional())
      .query(({ input }) => {
        return agiSwarmCore.getSwarmDecisions(input?.limit);
      }),
    
    // Trigger aggressive growth
    triggerGrowth: adminProcedure.mutation(async () => {
      return agiSwarmCore.triggerAggressiveGrowth();
    }),
    
    // Execute agent action
    executeAction: adminProcedure
      .input(z.object({ agentId: z.string(), action: z.string() }))
      .mutation(async ({ input }) => {
        return agiSwarmCore.executeAgentAction(input.agentId, input.action);
      }),
    
    // Spawn new agent
    spawnAgent: adminProcedure
      .input(z.object({ parentId: z.string(), role: z.string() }))
      .mutation(async ({ input }) => {
        return agiSwarmCore.spawnNewAgent(input.parentId, input.role as any);
      }),
    
    // Evolve agent
    evolveAgent: adminProcedure
      .input(z.object({ agentId: z.string() }))
      .mutation(async ({ input }) => {
        return agiSwarmCore.evolveAgent(input.agentId);
      }),
    
    // Make swarm decision
    makeDecision: adminProcedure
      .input(z.object({ action: z.string(), expectedImpact: z.number(), initiatorId: z.string() }))
      .mutation(async ({ input }) => {
        return agiSwarmCore.makeSwarmDecision(input.action, input.expectedImpact, input.initiatorId);
      }),
    
    // AGI Swarm Dashboard endpoints
    getMarketMetrics: protectedProcedure.query(async () => {
      return {
        totalMarketSize: 4000000000, // €4B TAM
        penetrationRate: 0.05, // 0.05%
        growthRate: 127.5, // 127.5% YoY
        countries: 15,
      };
    }),
    
    getSchedulerStatus: protectedProcedure.query(async () => {
      const schedulers = [
        {
          id: 1,
          name: 'Autonomous Growth Engine',
          category: 'Growth',
          status: 'running',
          lastRun: new Date(Date.now() - 5 * 60 * 1000),
          nextRun: new Date(Date.now() + 10 * 60 * 1000),
        },
        {
          id: 2,
          name: 'Viral Growth Engine',
          category: 'Marketing',
          status: 'running',
          lastRun: new Date(Date.now() - 30 * 60 * 1000),
          nextRun: new Date(Date.now() + 30 * 60 * 1000),
        },
        {
          id: 3,
          name: 'Revenue Engine',
          category: 'Finance',
          status: 'running',
          lastRun: new Date(Date.now() - 60 * 60 * 1000),
          nextRun: new Date(Date.now() + 23 * 60 * 60 * 1000),
        },
        {
          id: 4,
          name: 'Lead Scoring',
          category: 'Sales',
          status: 'running',
          lastRun: new Date(Date.now() - 45 * 60 * 1000),
          nextRun: new Date(Date.now() + 15 * 60 * 1000),
        },
        {
          id: 5,
          name: 'Email Nurturing',
          category: 'Marketing',
          status: 'running',
          lastRun: new Date(Date.now() - 10 * 60 * 1000),
          nextRun: new Date(Date.now() + 20 * 60 * 1000),
        },
      ];
      return schedulers;
    }),
    
    getRevenueHistory: protectedProcedure
      .input(z.object({ days: z.number().default(30) }))
      .query(async ({ input }) => {
        const history = [];
        const now = new Date();
        for (let i = input.days - 1; i >= 0; i--) {
          const date = new Date(now);
          date.setDate(date.getDate() - i);
          const baseRevenue = 1000 + (input.days - i) * 50;
          const randomFactor = 0.8 + Math.random() * 0.4;
          history.push({
            date: date.toISOString(),
            amount: Math.round(baseRevenue * randomFactor),
          });
        }
        return history;
      }),
    
    getAGIDecisions: protectedProcedure
      .input(z.object({ limit: z.number().default(10) }))
      .query(async ({ input }) => {
        const { learningJournal } = await import('../drizzle/schema');
        const { db: database } = await import('./db');
        const { desc } = await import('drizzle-orm');
        
        const decisions = await database
          .select()
          .from(learningJournal)
          .orderBy(desc(learningJournal.timestamp))
          .limit(input.limit);

        return decisions.map((d: any) => ({
          id: d.id,
          decisionType: d.category,
          reasoning: d.description || 'No description provided',
          outcome: d.success ? 'success' : 'failure',
          impactScore: 7,
          confidenceScore: 0.85,
          executedAt: d.timestamp,
        }));
      })
  }),
  
  // Exponential Marketing Engine
  exponentialMarketing: router({
    // Get campaigns
    campaigns: adminProcedure.query(() => {
      return exponentialMarketing.getMarketingCampaigns();
    }),
    
    // Get metrics
    metrics: adminProcedure.query(() => {
      return exponentialMarketing.getMarketingMetrics();
    }),
    
    // Get influencers
    influencers: adminProcedure.query(() => {
      return exponentialMarketing.getInfluencers();
    }),
    
    // Get content multipliers
    contentMultipliers: adminProcedure.query(() => {
      return exponentialMarketing.getContentMultipliers();
    }),
    
    // Get referral cascades
    referralCascades: adminProcedure.query(() => {
      return exponentialMarketing.getReferralCascades();
    }),
    
    // Launch campaign
    launchCampaign: adminProcedure
      .input(z.object({ name: z.string(), type: z.string() }))
      .mutation(async ({ input }) => {
        return exponentialMarketing.launchCampaign(input.name, input.type as any);
      }),
    
    // Multiply content
    multiplyContent: adminProcedure
      .input(z.object({ source: z.string() }))
      .mutation(async ({ input }) => {
        return exponentialMarketing.multiplyContent(input.source);
      }),
    
    // Initiate referral cascade
    initiateReferralCascade: adminProcedure
      .input(z.object({ initiatorId: z.string() }))
      .mutation(async ({ input }) => {
        return exponentialMarketing.initiateReferralCascade(input.initiatorId);
      }),
    
    // Optimize viral K
    optimizeViralK: adminProcedure
      .input(z.object({ campaignId: z.string() }))
      .mutation(async ({ input }) => {
        return exponentialMarketing.optimizeViralK(input.campaignId);
      }),
    
    // Amplify network
    amplifyNetwork: adminProcedure.mutation(async () => {
      return exponentialMarketing.amplifyNetwork();
    }),
    
    // Project growth
    projectGrowth: adminProcedure
      .input(z.object({ days: z.number(), initialUsers: z.number(), viralK: z.number() }))
      .query(({ input }) => {
        return exponentialMarketing.projectGrowth(input.days, input.initialUsers, input.viralK);
      }),
    
    // Activate influencer
    activateInfluencer: adminProcedure
      .input(z.object({ influencerId: z.string() }))
      .mutation(async ({ input }) => {
        return exponentialMarketing.activateInfluencer(input.influencerId);
      })
  }),
  
  // Revenue Supremacy Engine
  revenueSupremacy: router({
    // Get pricing strategies
    pricingStrategies: adminProcedure.query(() => {
      return revenueSupremacy.getPricingStrategies();
    }),
    
    // Get customer segments
    customerSegments: adminProcedure.query(() => {
      return revenueSupremacy.getCustomerSegments();
    }),
    
    // Get upsell opportunities
    upsellOpportunities: adminProcedure.query(() => {
      return revenueSupremacy.getUpsellOpportunities();
    }),
    
    // Get enterprise deals
    enterpriseDeals: adminProcedure.query(() => {
      return revenueSupremacy.getEnterpriseDeals();
    }),
    
    // Get metrics
    metrics: adminProcedure.query(() => {
      return revenueSupremacy.getRevenueMetrics();
    }),
    
    // Optimize pricing
    optimizePricing: adminProcedure
      .input(z.object({ strategyId: z.string() }))
      .mutation(async ({ input }) => {
        return revenueSupremacy.optimizePricing(input.strategyId);
      }),
    
    // Calculate LTV optimization
    calculateLTV: adminProcedure
      .input(z.object({ segmentId: z.string() }))
      .query(({ input }) => {
        return revenueSupremacy.calculateLTVOptimization(input.segmentId);
      }),
    
    // Generate forecast
    forecast: adminProcedure
      .input(z.object({ months: z.number() }))
      .query(({ input }) => {
        return revenueSupremacy.generateRevenueForecast(input.months);
      }),
    
    // Advance enterprise deal
    advanceDeal: adminProcedure
      .input(z.object({ dealId: z.string() }))
      .mutation(async ({ input }) => {
        return revenueSupremacy.advanceEnterpriseDeal(input.dealId);
      })
  }),
  
  // Decision Intelligence Engine
  decisionIntelligence: router({
    // Get strategic goals
    goals: adminProcedure.query(() => {
      return decisionIntelligence.getStrategicGoals();
    }),
    
    // Get market opportunities
    opportunities: adminProcedure.query(() => {
      return decisionIntelligence.getMarketOpportunities();
    }),
    
    // Get competitive responses
    competitiveResponses: adminProcedure.query(() => {
      return decisionIntelligence.getCompetitiveResponses();
    }),
    
    // Get risk mitigations
    riskMitigations: adminProcedure.query(() => {
      return decisionIntelligence.getRiskMitigations();
    }),
    
    // Get autonomous decisions
    decisions: adminProcedure
      .input(z.object({ limit: z.number().optional() }).optional())
      .query(({ input }) => {
        return decisionIntelligence.getAutonomousDecisions(input?.limit);
      }),
    
    // Get metrics
    metrics: adminProcedure.query(() => {
      return decisionIntelligence.getDecisionMetrics();
    }),
    
    // Make autonomous decision
    makeDecision: adminProcedure
      .input(z.object({ category: z.string(), context: z.string(), options: z.array(z.string()) }))
      .mutation(async ({ input }) => {
        return decisionIntelligence.makeDecision(input.category, input.context, input.options);
      }),
    
    // Adapt strategy
    adaptStrategy: adminProcedure
      .input(z.object({ metric: z.string(), value: z.number(), trend: z.string() }))
      .mutation(async ({ input }) => {
        return decisionIntelligence.adaptStrategy(input);
      })
  }),

  // Live Data Integration
  liveData: router({
    feed: adminProcedure.query(async () => {
      return liveDataIntegration.getAGIDataFeed();
    }),
    analytics: adminProcedure.query(() => {
      return liveDataIntegration.getLiveAnalytics();
    }),
    leads: adminProcedure.query(() => {
      return liveDataIntegration.getLiveLeads();
    }),
    revenue: adminProcedure.query(() => {
      return liveDataIntegration.getLiveRevenue();
    }),
    alerts: adminProcedure.query(() => {
      return liveDataIntegration.getLiveAlerts();
    }),
    opportunities: adminProcedure.query(() => {
      return liveDataIntegration.getLiveOpportunities();
    }),
    start: adminProcedure.mutation(() => {
      return liveDataIntegration.startLiveDataFeed();
    }),
    stop: adminProcedure.mutation(() => {
      return liveDataIntegration.stopLiveDataFeed();
    }),
    isActive: adminProcedure.query(() => {
      return liveDataIntegration.isLiveDataActive();
    })
  }),

  // Webhook Triggers
  webhooks: router({
    triggers: adminProcedure.query(() => {
      return webhookTriggers.getWebhookTriggers();
    }),
    trigger: adminProcedure
      .input(z.object({ id: z.string() }))
      .query(({ input }) => {
        return webhookTriggers.getWebhookTrigger(input.id);
      }),
    executions: adminProcedure
      .input(z.object({ limit: z.number().optional() }).optional())
      .query(({ input }) => {
        return webhookTriggers.getWebhookExecutions(input?.limit);
      }),
    toggle: adminProcedure
      .input(z.object({ id: z.string() }))
      .mutation(({ input }) => {
        return webhookTriggers.toggleWebhookTrigger(input.id);
      }),
    stats: adminProcedure.query(() => {
      return webhookTriggers.getWebhookStats();
    }),
    fire: adminProcedure
      .input(z.object({ event: z.string(), email: z.string().optional(), userId: z.number().optional(), data: z.record(z.string(), z.any()) }))
      .mutation(async ({ input }) => {
        return webhookTriggers.fireWebhookEvent({
          event: input.event as any,
          email: input.email,
          userId: input.userId,
          data: input.data,
          timestamp: new Date(),
          source: 'admin'
        });
      })
  }),

  // Worldwide Scaling
  globalScaling: router({
    regions: adminProcedure.query(() => {
      return worldwideScaling.getGlobalRegions();
    }),
    region: adminProcedure
      .input(z.object({ id: z.string() }))
      .query(({ input }) => {
        return worldwideScaling.getGlobalRegion(input.id);
      }),
    expansionPlan: adminProcedure.query(() => {
      return worldwideScaling.getGlobalExpansionPlan();
    }),
    scalingActions: adminProcedure.query(() => {
      return worldwideScaling.getGlobalScalingActions();
    }),
    metrics: adminProcedure.query(() => {
      return worldwideScaling.getGlobalMetrics();
    }),
    priorityActions: adminProcedure.query(() => {
      return worldwideScaling.getPriorityScalingActions();
    }),
    launchRegion: adminProcedure
      .input(z.object({ regionId: z.string() }))
      .mutation(async ({ input }) => {
        return worldwideScaling.launchGlobalRegion(input.regionId);
      }),
    scaleRegion: adminProcedure
      .input(z.object({ regionId: z.string(), budgetIncrease: z.number() }))
      .mutation(async ({ input }) => {
        return worldwideScaling.scaleGlobalRegion(input.regionId, input.budgetIncrease);
      }),
    optimize: adminProcedure.mutation(async () => {
      return worldwideScaling.optimizeGlobalStrategy();
    }),
    executeAction: adminProcedure
      .input(z.object({ actionId: z.string() }))
      .mutation(async ({ input }) => {
        return worldwideScaling.executeGlobalScalingAction(input.actionId);
      }),
    outreachTimes: adminProcedure.query(() => {
      return worldwideScaling.getOptimalOutreachTimes();
    }),
    activeRegions: adminProcedure.query(() => {
      return worldwideScaling.getCurrentActiveRegions();
    })
  }),

  // Autonomous Execution
  autonomous: router({
    state: adminProcedure.query(() => {
      return autonomousExecution.getAutonomousState();
    }),
    targets: adminProcedure.query(() => {
      return autonomousExecution.getAutonomousTargets();
    }),
    decisions: adminProcedure
      .input(z.object({ limit: z.number().optional() }).optional())
      .query(({ input }) => {
        return autonomousExecution.getAutonomousDecisions(input?.limit);
      }),
    pendingDecisions: adminProcedure.query(() => {
      return autonomousExecution.getPendingAutonomousDecisions();
    }),
    logs: adminProcedure
      .input(z.object({ limit: z.number().optional() }).optional())
      .query(({ input }) => {
        return autonomousExecution.getAutonomousExecutionLogs(input?.limit);
      }),
    approve: adminProcedure
      .input(z.object({ decisionId: z.string() }))
      .mutation(({ input }) => {
        return autonomousExecution.approveAutonomousDecision(input.decisionId);
      }),
    execute: adminProcedure
      .input(z.object({ decisionId: z.string() }))
      .mutation(async ({ input }) => {
        return autonomousExecution.executeAutonomousDecision(input.decisionId);
      }),
    start: adminProcedure.mutation(() => {
      return autonomousExecution.startAutonomousMode();
    }),
    stop: adminProcedure.mutation(() => {
      return autonomousExecution.stopAutonomousMode();
    }),
    setAutonomy: adminProcedure
      .input(z.object({ level: z.number().min(0).max(1) }))
      .mutation(({ input }) => {
        return autonomousExecution.setAutonomyLevel(input.level);
      }),
    setMode: adminProcedure
      .input(z.object({ mode: z.enum(['passive', 'active', 'aggressive', 'maximum']) }))
      .mutation(({ input }) => {
        return autonomousExecution.setExecutionMode(input.mode);
      }),
    progress: adminProcedure.query(() => {
      return autonomousExecution.getProgressToOneBillion();
    }),
    isRunning: adminProcedure.query(() => {
      return autonomousExecution.isAutonomousRunning();
    }),
    generate: adminProcedure.mutation(async () => {
      return autonomousExecution.generateAutonomousDecisions();
    })
  }),

  // Email Campaign Automation
  emailCampaigns: router({
    templates: adminProcedure.query(() => {
      return emailCampaignAutomation.getEmailTemplates();
    }),
    template: adminProcedure
      .input(z.object({ id: z.string() }))
      .query(({ input }) => {
        return emailCampaignAutomation.getEmailTemplate(input.id);
      }),
    sequences: adminProcedure.query(() => {
      return emailCampaignAutomation.getEmailSequences();
    }),
    sequence: adminProcedure
      .input(z.object({ id: z.string() }))
      .query(({ input }) => {
        return emailCampaignAutomation.getEmailSequence(input.id);
      }),
    scheduled: adminProcedure.query(() => {
      return emailCampaignAutomation.getScheduledEmails();
    }),
    stats: adminProcedure.query(() => {
      return emailCampaignAutomation.getCampaignStats();
    }),
    toggleSequence: adminProcedure
      .input(z.object({ sequenceId: z.string() }))
      .mutation(({ input }) => {
        return emailCampaignAutomation.toggleSequence(input.sequenceId);
      }),
    sendTest: adminProcedure
      .input(z.object({ templateId: z.string(), toEmail: z.string().email() }))
      .mutation(async ({ input }) => {
        return emailCampaignAutomation.sendTestEmail(input.templateId, input.toEmail);
      }),
    trigger: adminProcedure
      .input(z.object({
        trigger: z.string(),
        email: z.string().email(),
        firstName: z.string(),
        lastName: z.string(),
        company: z.string().optional(),
        data: z.record(z.string(), z.any()).optional()
      }))
      .mutation(async ({ input }) => {
        return emailCampaignAutomation.triggerEmailSequence(input.trigger, {
          email: input.email,
          firstName: input.firstName,
          lastName: input.lastName,
          company: input.company,
          data: input.data
        });
      }),
    generateContent: adminProcedure
      .input(z.object({
        topic: z.string(),
        tone: z.enum(['professional', 'friendly', 'urgent']),
        targetAction: z.string()
      }))
      .mutation(async ({ input }) => {
        return emailCampaignAutomation.generateEmailContent(input.topic, input.tone, input.targetAction);
      }),
    processScheduled: adminProcedure.mutation(async () => {
      return emailCampaignAutomation.processScheduledEmails();
    })
  }),

  // Social Media Bot
  socialMedia: router({
    posts: adminProcedure
      .input(z.object({ limit: z.number().optional() }).optional())
      .query(({ input }) => {
        return socialMediaBot.getSocialPosts(input?.limit);
      }),
    post: adminProcedure
      .input(z.object({ id: z.string() }))
      .query(({ input }) => {
        return socialMediaBot.getSocialPost(input.id);
      }),
    scheduled: adminProcedure.query(() => {
      return socialMediaBot.getScheduledPosts();
    }),
    published: adminProcedure.query(() => {
      return socialMediaBot.getPublishedPosts();
    }),
    templates: adminProcedure.query(() => {
      return socialMediaBot.getContentTemplates();
    }),
    metrics: adminProcedure.query(() => {
      return socialMediaBot.getEngagementMetrics();
    }),
    generate: adminProcedure
      .input(z.object({
        topic: z.string(),
        platform: z.enum(['linkedin', 'twitter', 'both']),
        category: z.enum(['thought_leadership', 'product_update', 'industry_news', 'case_study', 'tips', 'engagement'])
      }))
      .mutation(async ({ input }) => {
        return socialMediaBot.generateSocialContent(input.topic, input.platform, input.category);
      }),
    schedule: adminProcedure
      .input(z.object({
        content: z.string(),
        platform: z.enum(['linkedin', 'twitter', 'both']),
        hashtags: z.array(z.string()),
        scheduledAt: z.string(),
        campaign: z.string().optional()
      }))
      .mutation(({ input }) => {
        return socialMediaBot.schedulePost(
          input.content,
          input.platform,
          input.hashtags,
          new Date(input.scheduledAt),
          input.campaign
        );
      }),
    publish: adminProcedure
      .input(z.object({ postId: z.string() }))
      .mutation(async ({ input }) => {
        return socialMediaBot.publishPost(input.postId);
      }),
    amplify: adminProcedure.mutation(async () => {
      return socialMediaBot.amplifyViralContent();
    }),
    startAutoPosting: adminProcedure.mutation(() => {
      return socialMediaBot.startAutoPosting();
    }),
    stopAutoPosting: adminProcedure.mutation(() => {
      return socialMediaBot.stopAutoPosting();
    }),
    isAutoPosting: adminProcedure.query(() => {
      return socialMediaBot.isAutoPostingActive();
    }),
    delete: adminProcedure
      .input(z.object({ postId: z.string() }))
      .mutation(({ input }) => {
        return socialMediaBot.deletePost(input.postId);
      }),
    byPlatform: adminProcedure
      .input(z.object({ platform: z.enum(['linkedin', 'twitter']) }))
      .query(({ input }) => {
        return socialMediaBot.getPostsByPlatform(input.platform);
      }),
    byCampaign: adminProcedure
      .input(z.object({ campaign: z.string() }))
      .query(({ input }) => {
        return socialMediaBot.getPostsByCampaign(input.campaign);
      })
  }),
  
  // Contact Form
  contact: router({
    // Submit contact form (public)
    submit: publicProcedure
      .input(
        z.object({
          firstName: z.string().min(1),
          lastName: z.string().min(1),
          email: z.string().email(),
          phone: z.string().optional(),
          company: z.string().min(1),
          jobTitle: z.string().optional(),
          companySize: z.enum(["1-10", "11-50", "51-200", "201-500", "501-1000", "1000+"]).optional(),
          industry: z.enum(["finance", "healthcare", "automotive", "manufacturing", "technology", "retail", "government", "education", "other"]).optional(),
          reason: z.enum(["demo", "enterprise", "partnership", "support", "press", "other"]),
          aiSystemsCount: z.number().optional(),
          preferredDemoSlot: z.enum(["morning", "afternoon", "evening"]).optional(),
          message: z.string().min(10),
        })
      )
      .mutation(async ({ input }) => {
        // Save to database
        const id = await db.createContactInquiry(input);
        
        // Send notification to team
        await sendContactFormNotification(input);
        
        // Send confirmation to user
        await sendContactFormConfirmation(input.email, input.firstName, input.reason);
        
        return { success: true, id };
      }),
    
    // List inquiries (admin only)
    list: adminProcedure
      .input(
        z.object({
          status: z.enum(["new", "contacted", "qualified", "converted", "closed"]).optional(),
          limit: z.number().optional(),
        }).optional()
      )
      .query(async ({ input }) => {
        return db.getContactInquiries(input);
      }),
    
    // Get single inquiry (admin only)
    get: adminProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return db.getContactInquiryById(input.id);
      }),
    
    // Update status (admin only)
    updateStatus: adminProcedure
      .input(
        z.object({
          id: z.number(),
          status: z.enum(["new", "contacted", "qualified", "converted", "closed"]),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        // Get current status for logging
        const inquiry = await db.getContactInquiryById(input.id);
        const previousStatus = inquiry?.status;
        
        await db.updateContactInquiryStatus(input.id, input.status, input.notes);
        
        // Log the activity
        await db.logContactActivity(
          input.id,
          "status_changed",
          ctx.user?.id,
          previousStatus,
          input.status,
          input.notes || `Status geändert von ${previousStatus} zu ${input.status}`
        );
        
        return { success: true };
      }),
    
    // Assign inquiry (admin only)
    assign: adminProcedure
      .input(
        z.object({
          id: z.number(),
          assignedTo: z.number(),
          notes: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        // Get inquiry details
        const inquiry = await db.getContactInquiryById(input.id);
        if (!inquiry) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Anfrage nicht gefunden" });
        }
        
        // Get team member details
        const teamMember = await db.getUserById(input.assignedTo);
        if (!teamMember) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Teammitglied nicht gefunden" });
        }
        
        // Assign the inquiry with optional notes
        await db.assignContactInquiry(input.id, input.assignedTo, input.notes);
        
        // Log the activity
        await db.logContactActivity(
          input.id,
          "assigned",
          ctx.user?.id,
          undefined,
          teamMember.name || teamMember.email || "Unknown",
          input.notes || `Zugewiesen an ${teamMember.name || teamMember.email || "Unknown"}`
        );
        
        // Send email notification to assigned team member
        if (teamMember.email) {
          await sendInquiryAssignmentNotification(
            teamMember.email,
            teamMember.name || teamMember.email,
            {
              id: inquiry.id,
              firstName: inquiry.firstName,
              lastName: inquiry.lastName,
              email: inquiry.email,
              company: inquiry.company,
              reason: inquiry.reason,
              message: inquiry.message,
              companySize: inquiry.companySize,
              industry: inquiry.industry,
              preferredDemoSlot: inquiry.preferredDemoSlot,
            },
            ctx.user?.name || ctx.user?.email || "Admin",
            input.notes
          );
        }
        
        return { success: true };
      }),
    
    // Get statistics (admin only)
    stats: adminProcedure.query(async () => {
      return db.getContactInquiryStats();
    }),
    
    // Get activity log for an inquiry (admin only)
    activityLog: adminProcedure
      .input(z.object({ inquiryId: z.number() }))
      .query(async ({ input }) => {
        return db.getContactActivityLog(input.inquiryId);
      }),
    
    // Add activity/note to inquiry (admin only)
    addActivity: adminProcedure
      .input(
        z.object({
          inquiryId: z.number(),
          activityType: z.enum(["note_added", "email_sent", "call_logged", "meeting_scheduled", "follow_up"]),
          description: z.string(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        await db.logContactActivity(
          input.inquiryId,
          input.activityType,
          ctx.user?.id,
          undefined,
          undefined,
          input.description
        );
        return { success: true };
      }),
    
    // Get recent activities across all inquiries (admin only)
    recentActivities: adminProcedure
      .input(z.object({ limit: z.number().optional().default(50) }))
      .query(async ({ input }) => {
        return db.getRecentContactActivities(input.limit);
      }),
  }),
  
  // Cashflow & Revenue Analytics
  cashflow: router({
    metrics: adminProcedure.query(async () => {
      return await revenueAnalytics.getRevenueMetrics();
    }),
    
    trend: adminProcedure
      .input(z.object({ days: z.number().optional().default(30) }))
      .query(async ({ input }) => {
        return await revenueAnalytics.getRevenueTrend(input.days);
      }),
    
    breakdown: adminProcedure.query(async () => {
      return await revenueAnalytics.getSubscriptionBreakdown();
    }),
    
    transactions: adminProcedure
      .input(z.object({ limit: z.number().optional().default(20) }))
      .query(async ({ input }) => {
        return await revenueAnalytics.getRecentTransactions(input.limit);
      }),
    
    projection: adminProcedure.query(async () => {
      return await revenueAnalytics.getCashflowProjection();
    }),
  }),

  // Revenue Intelligence Dashboard
  revenue: router({
    getMetrics: adminProcedure.query(async () => {
      return await revenueIntelligence.getRevenueMetrics();
    }),
    
    getTrends: adminProcedure
      .input(z.object({ months: z.number().optional().default(6) }))
      .query(async ({ input }) => {
        return await revenueIntelligence.getRevenueTrends(input.months);
      }),
    
    getForecast: adminProcedure
      .input(z.object({ months: z.number().optional().default(12) }))
      .query(async ({ input }) => {
        return await revenueIntelligence.getRevenueForecast(input.months);
      }),
    
    getByTier: adminProcedure.query(async () => {
      return await revenueIntelligence.getRevenueByTier();
    }),
    
    getPipeline: adminProcedure.query(async () => {
      return await revenueIntelligence.calculatePipelineValue();
    }),
    
    getCohorts: adminProcedure.query(async () => {
      return await revenueIntelligence.getCohortAnalysis();
    }),
  }),

  // Churn Prevention
  churn: router({
    getRiskScores: adminProcedure.query(async () => {
      return await churnPrevention.getAllChurnRiskScores();
    }),
    
    getSummary: adminProcedure.query(async () => {
      return await churnPrevention.getChurnRiskSummary();
    }),
    
    getHighRisk: adminProcedure.query(async () => {
      return await churnPrevention.getHighRiskUsers();
    }),
    
    getUserRisk: adminProcedure
      .input(z.object({ userId: z.number() }))
      .query(async ({ input }) => {
        return await churnPrevention.calculateChurnRiskScore(input.userId);
      }),
    
    triggerCampaign: adminProcedure
      .input(z.object({ userId: z.number(), campaignId: z.string() }))
      .mutation(async ({ input }) => {
        return await churnPrevention.triggerRetentionCampaign(input.userId, input.campaignId);
      }),
    
    getCampaigns: adminProcedure.query(async () => {
      return churnPrevention.getRetentionCampaigns();
    }),
  }),

  // Upselling Automation
  upsell: router({
    getRecommendations: adminProcedure.query(async () => {
      return await upsellingEngine.getAllUpgradeRecommendations();
    }),
    
    getSummary: adminProcedure.query(async () => {
      return await upsellingEngine.getUpsellSummary();
    }),
    
    getUserMetrics: adminProcedure
      .input(z.object({ userId: z.number() }))
      .query(async ({ input }) => {
        return await upsellingEngine.calculateUsageMetrics(input.userId);
      }),
    
    getUserRecommendation: adminProcedure
      .input(z.object({ userId: z.number() }))
      .query(async ({ input }) => {
        return await upsellingEngine.generateUpgradeRecommendation(input.userId);
      }),
    
    sendEmail: adminProcedure
      .input(z.object({ userId: z.number(), campaignId: z.string() }))
      .mutation(async ({ input }) => {
        return await upsellingEngine.sendUpsellEmail(input.userId, input.campaignId);
      }),
    
    getCampaigns: adminProcedure.query(async () => {
      return upsellingEngine.getUpsellCampaigns();
    }),
    
    getUpgradePrompt: protectedProcedure.query(async ({ ctx }) => {
      return await upsellingEngine.getInAppUpgradePrompt(ctx.user.id);
    }),
  }),

  // Slack/Teams Integration
  webhookAlerts: router({
    getConfig: adminProcedure.query(async () => {
      return slackTeamsIntegration.getWebhookConfig();
    }),
    
    updateConfig: adminProcedure
      .input(z.object({
        slack: z.object({
          enabled: z.boolean(),
          webhookUrl: z.string(),
          alertTypes: z.array(z.string()),
        }).optional(),
        teams: z.object({
          enabled: z.boolean(),
          webhookUrl: z.string(),
          alertTypes: z.array(z.string()),
        }).optional(),
      }))
      .mutation(async ({ input }) => {
        return slackTeamsIntegration.updateWebhookConfig(input as any);
      }),
    
    testWebhook: adminProcedure
      .input(z.object({
        platform: z.enum(['slack', 'teams']),
        webhookUrl: z.string(),
      }))
      .mutation(async ({ input }) => {
        return await slackTeamsIntegration.testWebhook(input.platform, input.webhookUrl);
      }),
    
    runChurnCheck: adminProcedure.mutation(async () => {
      await slackTeamsIntegration.runChurnAlertCheck();
      return { success: true };
    }),
  }),

  // Revenue Forecasting
  forecast: router({
    getFull: adminProcedure.query(async () => {
      return await revenueForecast.getRevenueForecast();
    }),
    
    getSummary: adminProcedure.query(async () => {
      return await revenueForecast.getForecastSummary();
    }),
    
    getScenarios: adminProcedure.query(async () => {
      return await revenueForecast.getScenarioComparison();
    }),
  }),

  // Cohort Analysis
  cohort: router({
    getAnalysis: adminProcedure.query(async () => {
      return await cohortAnalysis.getCohortAnalysis();
    }),
    
    getSummary: adminProcedure.query(async () => {
      return await cohortAnalysis.getCohortSummary();
    }),
    
    getRetentionCurve: adminProcedure.query(async () => {
      return await cohortAnalysis.getRetentionCurve();
    }),
    
    getRevenueByCohort: adminProcedure.query(async () => {
      return await cohortAnalysis.getRevenueByCohort();
    }),
  }),

  // Win-Back Campaigns
  winBack: router({
    getStats: adminProcedure.query(async () => {
      return await winBackCampaigns.getWinBackStats();
    }),
    
    getCampaigns: adminProcedure.query(async () => {
      return winBackCampaigns.getAllCampaigns();
    }),
    
    getChurnedCustomers: adminProcedure.query(async () => {
      return await winBackCampaigns.getChurnedCustomers();
    }),
    
    autoStart: adminProcedure.mutation(async () => {
      const started = await winBackCampaigns.autoStartCampaigns();
      return { started };
    }),
    
    process: adminProcedure.mutation(async () => {
      return await winBackCampaigns.processWinBackCampaigns();
    }),
  }),

  // A/B Testing
  abTest: router({
    getAll: adminProcedure.query(async () => {
      return abTestingEngine.getAllTests();
    }),
    
    getSummary: adminProcedure.query(async () => {
      return abTestingEngine.getABTestSummary();
    }),
    
    createQuick: adminProcedure
      .input(z.object({ type: z.enum(['subject_line', 'discount']), name: z.string() }))
      .mutation(async ({ input }) => {
        return abTestingEngine.createQuickTest(input.type, input.name);
      }),
    
    start: adminProcedure
      .input(z.object({ testId: z.string() }))
      .mutation(async ({ input }) => {
        return abTestingEngine.startTest(input.testId);
      }),
    
    pause: adminProcedure
      .input(z.object({ testId: z.string() }))
      .mutation(async ({ input }) => {
        return abTestingEngine.pauseTest(input.testId);
      }),
    
    delete: adminProcedure
      .input(z.object({ testId: z.string() }))
      .mutation(async ({ input }) => {
        return abTestingEngine.deleteTest(input.testId);
      }),
  }),

  // Predictive Churn
  predictiveChurn: router({
    getSummary: adminProcedure.query(async () => {
      return await predictiveChurn.getChurnSummary();
    }),
    
    getAll: adminProcedure.query(async () => {
      return await predictiveChurn.getAllChurnPredictions();
    }),
    
    getHighRisk: adminProcedure.query(async () => {
      return await predictiveChurn.getHighRiskCustomers();
    }),
    
    getForUser: adminProcedure
      .input(z.object({ userId: z.number() }))
      .query(async ({ input }) => {
        return await predictiveChurn.predictChurnForUser(input.userId);
      }),
  }),

  // Customer Health Score
  healthScore: router({
    getSummary: adminProcedure.query(async () => {
      return await customerHealthScore.getHealthScoreSummary();
    }),
    
    getAll: adminProcedure.query(async () => {
      return await customerHealthScore.getAllHealthScores();
    }),
    
    getByLevel: adminProcedure
      .input(z.object({ level: z.enum(['excellent', 'good', 'fair', 'poor', 'critical']) }))
      .query(async ({ input }) => {
        return await customerHealthScore.getCustomersByHealthLevel(input.level);
      }),
    
    getForUser: adminProcedure
      .input(z.object({ userId: z.number() }))
      .query(async ({ input }) => {
        return await customerHealthScore.calculateHealthScore(input.userId);
      }),
  }),
  
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // User onboarding
  onboarding: router({
    complete: protectedProcedure
      .input(
        z.object({
          companyName: z.string().optional(),
          companySize: z.enum(["1-50", "51-200", "201-1000", "1000+"]).optional(),
          industry: z.string().optional(),
          phoneNumber: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        await db.updateUserOnboarding(ctx.user.id, input);
        return { success: true };
      }),

    // Onboarding Wizard
    steps: publicProcedure
      .query(async () => {
        return onboardingWizard.getOnboardingSteps();
      }),

    initialize: protectedProcedure
      .mutation(async ({ ctx }) => {
        return onboardingWizard.initializeOnboardingProgress(ctx.user.id);
      }),

    nextStep: publicProcedure
      .input(z.object({ currentStep: z.string() }))
      .query(async ({ input }) => {
        return onboardingWizard.getNextStep(input.currentStep as onboardingWizard.OnboardingStep);
      }),

    previousStep: publicProcedure
      .input(z.object({ currentStep: z.string() }))
      .query(async ({ input }) => {
        return onboardingWizard.getPreviousStep(input.currentStep as onboardingWizard.OnboardingStep);
      }),
  }),

  // Push Notifications
  push: router({
    // Get VAPID public key for client
    getPublicKey: publicProcedure.query(() => {
      return { publicKey: pushNotifications.getVapidPublicKey() };
    }),

    // Subscribe to push notifications
    subscribe: protectedProcedure
      .input(
        z.object({
          endpoint: z.string(),
          keys: z.object({
            p256dh: z.string(),
            auth: z.string(),
          }),
        })
      )
      .mutation(async ({ ctx, input }) => {
        await pushNotifications.saveSubscription(ctx.user.id, {
          endpoint: input.endpoint,
          keys: input.keys,
        });
        return { success: true };
      }),

    // Unsubscribe from push notifications
    unsubscribe: protectedProcedure
      .input(z.object({ endpoint: z.string() }))
      .mutation(async ({ input }) => {
        await pushNotifications.removeSubscription(input.endpoint);
        return { success: true };
      }),

    // Get user's subscriptions
    getSubscriptions: protectedProcedure.query(async ({ ctx }) => {
      const subs = await pushNotifications.getUserSubscriptions(ctx.user.id);
      return subs.map((s) => ({ id: s.id, endpoint: s.endpoint, createdAt: s.createdAt }));
    }),

    // Send test notification
    sendTest: protectedProcedure.mutation(async ({ ctx }) => {
      const result = await pushNotifications.sendToUser(ctx.user.id, {
        type: "system_status",
        title: "Test-Benachrichtigung",
        body: "Push-Benachrichtigungen funktionieren!",
        url: "/dashboard",
      });
      return result;
    }),
  }),

  // Document Analysis - KI-gestützte Dokumentenanalyse
  documents: router({
    // Upload and create analysis
    create: protectedProcedure
      .input(
        z.object({
          fileName: z.string(),
          fileUrl: z.string(),
          fileType: z.enum(["contract", "policy", "technical_doc", "risk_assessment", "audit_report", "other"]),
          fileSize: z.number().optional(),
          aiSystemId: z.number().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const id = await documentAnalysis.createDocumentAnalysis(ctx.user.id, input);
        return { id, success: true };
      }),

    // List user's documents
    list: protectedProcedure.query(async ({ ctx }) => {
      return documentAnalysis.getUserDocumentAnalyses(ctx.user.id);
    }),

    // Get single document
    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        return documentAnalysis.getDocumentAnalysis(input.id, ctx.user.id);
      }),

    // Analyze document
    analyze: protectedProcedure
      .input(
        z.object({
          documentId: z.number(),
          content: z.string(),
          fileType: z.enum(["contract", "policy", "technical_doc", "risk_assessment", "audit_report", "other"]),
        })
      )
      .mutation(async ({ input }) => {
        return documentAnalysis.analyzeDocument(input.documentId, input.content, input.fileType);
      }),

    // Delete document
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await documentAnalysis.deleteDocumentAnalysis(input.id, ctx.user.id);
        return { success: true };
      }),

    // Get statistics
    stats: protectedProcedure.query(async ({ ctx }) => {
      return documentAnalysis.getAnalysisStats(ctx.user.id);
    }),
  }),

  // Industry Templates - Branchen-spezifische Compliance-Pakete
  templates: router({
    // List all industries
    industries: publicProcedure.query(() => {
      return Object.keys(industryTemplates.INDUSTRY_TEMPLATES).map((key) => ({
        id: key,
        name: industryTemplates.INDUSTRY_TEMPLATES[key as industryTemplates.Industry].name,
        description: industryTemplates.INDUSTRY_TEMPLATES[key as industryTemplates.Industry].description,
      }));
    }),

    // Get template by industry
    getByIndustry: publicProcedure
      .input(z.object({ industry: z.enum(["healthcare", "finance", "automotive", "manufacturing", "retail", "technology", "government", "education"]) }))
      .query(async ({ input }) => {
        return industryTemplates.getTemplateByIndustry(input.industry);
      }),

    // Get all templates from database
    list: publicProcedure.query(async () => {
      return industryTemplates.getAllTemplates();
    }),

    // Seed templates (admin only)
    seed: adminProcedure.mutation(async () => {
      await industryTemplates.seedIndustryTemplates();
      return { success: true };
    }),
  }),

  // Certification Workflow - EU AI Act Zertifizierung
  certification: router({
    // Create new workflow
    create: protectedProcedure
      .input(
        z.object({
          aiSystemId: z.number(),
          workflowType: z.enum(["self_assessment", "third_party", "notified_body"]),
          targetCertification: z.enum(["ce_marking", "conformity_assessment", "quality_management", "full_certification"]),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const id = await certificationWorkflow.createCertificationWorkflow(
          ctx.user.id,
          input.aiSystemId,
          input.workflowType,
          input.targetCertification
        );
        return { id, success: true };
      }),

    // List user's workflows
    list: protectedProcedure.query(async ({ ctx }) => {
      return certificationWorkflow.getUserCertificationWorkflows(ctx.user.id);
    }),

    // Get single workflow with steps
    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        return certificationWorkflow.getCertificationWorkflow(input.id, ctx.user.id);
      }),

    // Start workflow
    start: protectedProcedure
      .input(z.object({ workflowId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await certificationWorkflow.startWorkflow(input.workflowId, ctx.user.id);
        return { success: true };
      }),

    // Complete step
    completeStep: protectedProcedure
      .input(
        z.object({
          workflowId: z.number(),
          stepId: z.number(),
          completionNotes: z.string().optional(),
          uploadedDocuments: z.array(z.string()).optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        return certificationWorkflow.completeStep(
          input.workflowId,
          input.stepId,
          ctx.user.id,
          input.completionNotes,
          input.uploadedDocuments
        );
      }),

    // Get progress
    progress: protectedProcedure
      .input(z.object({ workflowId: z.number() }))
      .query(async ({ ctx, input }) => {
        return certificationWorkflow.getWorkflowProgress(input.workflowId, ctx.user.id);
      }),

    // Delete workflow
    delete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await certificationWorkflow.deleteCertificationWorkflow(input.id, ctx.user.id);
        return { success: true };
      }),

    // Get recommended workflow type
    recommend: publicProcedure
      .input(z.object({ riskClass: z.enum(["minimal", "limited", "high", "unacceptable"]) }))
      .query(({ input }) => {
        return {
          recommendedType: certificationWorkflow.getRecommendedWorkflowType(input.riskClass),
        };
      }),

    // Get requirements summary
    requirements: publicProcedure
      .input(z.object({ workflowType: z.enum(["self_assessment", "third_party", "notified_body"]) }))
      .query(({ input }) => {
        return certificationWorkflow.getCertificationRequirements(input.workflowType);
      }),
  }),

  // PDF Generation
  pdf: router({
    generate: protectedProcedure
      .input(z.object({
        documentType: z.enum(["conformity_declaration", "audit_report", "risk_assessment", "technical_documentation", "certificate"]),
        aiSystemId: z.number(),
        workflowId: z.number().optional(),
        language: z.enum(["de", "en"]).optional().default("de"),
      }))
      .mutation(async ({ ctx, input }) => {
        return pdfGeneration.generatePDF({
          documentType: input.documentType,
          aiSystemId: input.aiSystemId,
          userId: ctx.user.id,
          workflowId: input.workflowId,
          language: input.language,
        });
      }),

    availableTypes: protectedProcedure
      .input(z.object({ riskLevel: z.string() }))
      .query(({ input }) => {
        return pdfGeneration.getAvailableDocumentTypes(input.riskLevel);
      }),
  }),

  // Compliance Monitoring
  monitoring: router({
    runForSystem: protectedProcedure
      .input(z.object({ systemId: z.number() }))
      .mutation(async ({ input }) => {
        return complianceMonitoring.monitorSystem(input.systemId);
      }),

    runFull: adminProcedure
      .mutation(async () => {
        return complianceMonitoring.runFullComplianceMonitoring();
      }),

    stats: protectedProcedure
      .query(async ({ ctx }) => {
        return complianceMonitoring.getMonitoringStats(ctx.user.id);
      }),

    schedule: publicProcedure
      .query(() => {
        return complianceMonitoring.getMonitoringSchedule();
      }),
  }),

  // Notified Bodies
  notifiedBodies: router({
    list: publicProcedure
      .query(() => {
        return notifiedBodies.getAllNotifiedBodies();
      }),

    get: publicProcedure
      .input(z.object({ id: z.string() }))
      .query(({ input }) => {
        return notifiedBodies.getNotifiedBodyById(input.id);
      }),

    search: publicProcedure
      .input(z.object({
        country: z.string().optional(),
        service: z.enum(["conformity_assessment", "quality_management_audit", "technical_documentation_review", "risk_assessment_validation", "post_market_surveillance", "incident_investigation"]).optional(),
        specialization: z.string().optional(),
        language: z.string().optional(),
        maxFee: z.number().optional(),
      }))
      .query(({ input }) => {
        return notifiedBodies.searchNotifiedBodies(input);
      }),

    recommended: protectedProcedure
      .input(z.object({ aiSystemId: z.number() }))
      .query(async ({ ctx, input }) => {
        return notifiedBodies.getRecommendedNotifiedBodies(input.aiSystemId, ctx.user.id);
      }),

    feeEstimate: publicProcedure
      .input(z.object({
        notifiedBodyId: z.string(),
        certificationType: z.enum(["selfAssessment", "thirdParty", "fullCertification"]),
        riskLevel: z.string(),
      }))
      .query(({ input }) => {
        return notifiedBodies.getCertificationFeeEstimate(
          input.notifiedBodyId,
          input.certificationType,
          input.riskLevel
        );
      }),

    countries: publicProcedure
      .query(() => {
        return notifiedBodies.getAvailableCountries();
      }),

    services: publicProcedure
      .query(() => {
        return notifiedBodies.getAvailableServices();
      }),

    specializations: publicProcedure
      .query(() => {
        return notifiedBodies.getAvailableSpecializations();
      }),
  }),

  // Compliance Calendar
  calendar: router({
    list: protectedProcedure
      .input(z.object({
        status: z.enum(["pending", "completed", "overdue", "cancelled"]).optional(),
        aiSystemId: z.number().optional(),
        fromDate: z.date().optional(),
        toDate: z.date().optional(),
      }).optional())
      .query(async ({ ctx, input }) => {
        return complianceCalendar.getUserDeadlines(ctx.user.id, input);
      }),

    upcoming: protectedProcedure
      .input(z.object({ days: z.number().optional().default(30) }))
      .query(async ({ ctx, input }) => {
        return complianceCalendar.getUpcomingDeadlines(ctx.user.id, input.days);
      }),

    overdue: protectedProcedure
      .query(async ({ ctx }) => {
        return complianceCalendar.getOverdueDeadlines(ctx.user.id);
      }),

    summary: protectedProcedure
      .query(async ({ ctx }) => {
        return complianceCalendar.getCalendarSummary(ctx.user.id);
      }),

    create: protectedProcedure
      .input(z.object({
        aiSystemId: z.number().optional(),
        title: z.string(),
        description: z.string().optional(),
        deadlineType: z.enum(["certification_renewal", "audit_due", "documentation_update", "risk_assessment_review", "incident_report", "regulatory_deadline", "custom"]),
        dueDate: z.date(),
        reminderDays: z.number().optional().default(7),
        isRecurring: z.boolean().optional().default(false),
        recurringInterval: z.enum(["monthly", "quarterly", "semi_annual", "annual"]).optional(),
        priority: z.enum(["low", "medium", "high", "critical"]).optional().default("medium"),
      }))
      .mutation(async ({ ctx, input }) => {
        return complianceCalendar.createDeadline({
          userId: ctx.user.id,
          ...input,
        });
      }),

    complete: protectedProcedure
      .input(z.object({ deadlineId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        return complianceCalendar.completeDeadline(input.deadlineId, ctx.user.id);
      }),

    update: protectedProcedure
      .input(z.object({
        deadlineId: z.number(),
        title: z.string().optional(),
        description: z.string().optional(),
        dueDate: z.date().optional(),
        reminderDays: z.number().optional(),
        priority: z.enum(["low", "medium", "high", "critical"]).optional(),
        status: z.enum(["pending", "completed", "overdue", "cancelled"]).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { deadlineId, ...updates } = input;
        return complianceCalendar.updateDeadline(deadlineId, ctx.user.id, updates);
      }),

    delete: protectedProcedure
      .input(z.object({ deadlineId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        return complianceCalendar.deleteDeadline(input.deadlineId, ctx.user.id);
      }),

    detectFromText: protectedProcedure
      .input(z.object({
        documentText: z.string(),
        documentTitle: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        return deadlineDetection.detectDeadlinesFromText(input.documentText, input.documentTitle);
      }),

    importDetected: protectedProcedure
      .input(z.object({
        deadlines: z.array(z.object({
          title: z.string(),
          description: z.string(),
          deadlineType: z.enum(["certification_renewal", "audit_due", "documentation_update", "risk_assessment_review", "incident_report", "regulatory_deadline", "custom"]),
          dueDate: z.string(),
          confidence: z.number(),
          sourceText: z.string(),
          priority: z.enum(["low", "medium", "high", "critical"]),
        })),
        aiSystemId: z.number().optional(),
        minConfidence: z.number().optional().default(0.7),
      }))
      .mutation(async ({ ctx, input }) => {
        return deadlineDetection.importDetectedDeadlines(
          ctx.user.id,
          input.deadlines,
          input.aiSystemId,
          input.minConfidence
        );
      }),

    standardDeadlines: publicProcedure
      .query(async () => {
        return deadlineDetection.getStandardEUAIActDeadlines();
      }),
  }),

  // Multi-Tenant
  tenant: router({
    list: protectedProcedure
      .query(async ({ ctx }) => {
        return multiTenant.getUserTenants(ctx.user.id);
      }),

    memberships: protectedProcedure
      .query(async ({ ctx }) => {
        return multiTenant.getUserMemberships(ctx.user.id);
      }),

    get: protectedProcedure
      .input(z.object({ tenantId: z.number() }))
      .query(async ({ input }) => {
        return multiTenant.getTenantById(input.tenantId);
      }),

    create: protectedProcedure
      .input(z.object({
        name: z.string(),
        slug: z.string().regex(/^[a-z0-9-]+$/),
        companyName: z.string().optional(),
        supportEmail: z.string().email().optional(),
        maxUsers: z.number().optional(),
        maxAiSystems: z.number().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        return multiTenant.createTenant({
          ownerId: ctx.user.id,
          ...input,
        });
      }),

    checkSlug: publicProcedure
      .input(z.object({ slug: z.string() }))
      .query(async ({ input }) => {
        return { available: await multiTenant.isSlugAvailable(input.slug) };
      }),

    updateBranding: protectedProcedure
      .input(z.object({
        tenantId: z.number(),
        logoUrl: z.string().optional(),
        primaryColor: z.string().optional(),
        secondaryColor: z.string().optional(),
        faviconUrl: z.string().optional(),
        companyName: z.string().optional(),
        supportEmail: z.string().optional(),
        privacyPolicyUrl: z.string().optional(),
        termsUrl: z.string().optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const { tenantId, ...branding } = input;
        return multiTenant.updateTenantBranding(tenantId, ctx.user.id, branding);
      }),

    setDomain: protectedProcedure
      .input(z.object({
        tenantId: z.number(),
        domain: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        return multiTenant.setCustomDomain(input.tenantId, ctx.user.id, input.domain);
      }),

    verifyDomain: protectedProcedure
      .input(z.object({ tenantId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        return multiTenant.verifyCustomDomain(input.tenantId, ctx.user.id);
      }),

    members: protectedProcedure
      .input(z.object({ tenantId: z.number() }))
      .query(async ({ input }) => {
        return multiTenant.getTenantMembers(input.tenantId);
      }),

    inviteUser: protectedProcedure
      .input(z.object({
        tenantId: z.number(),
        email: z.string().email(),
        role: z.enum(["admin", "member", "viewer"]).optional().default("member"),
      }))
      .mutation(async ({ ctx, input }) => {
        return multiTenant.inviteUserToTenant(input.tenantId, ctx.user.id, input.email, input.role);
      }),

    removeUser: protectedProcedure
      .input(z.object({
        tenantId: z.number(),
        userId: z.number(),
      }))
      .mutation(async ({ ctx, input }) => {
        return multiTenant.removeUserFromTenant(input.tenantId, ctx.user.id, input.userId);
      }),

    stats: protectedProcedure
      .input(z.object({ tenantId: z.number() }))
      .query(async ({ input }) => {
        return multiTenant.getTenantStats(input.tenantId);
      }),
  }),

  // Audit Trail
  audit: router({
    list: protectedProcedure
      .input(z.object({
        entityType: z.string().optional(),
        entityId: z.number().optional(),
        action: z.enum(["create", "update", "delete", "view", "export", "approve", "reject", "submit", "archive"]).optional(),
        category: z.enum(["system_management", "compliance", "certification", "user_management", "settings", "billing", "api_access", "document", "security"]).optional(),
        fromDate: z.date().optional(),
        toDate: z.date().optional(),
        limit: z.number().optional().default(100),
        offset: z.number().optional().default(0),
      }).optional())
      .query(async ({ ctx, input }) => {
        return auditTrail.getUserAuditLogs(ctx.user.id, input);
      }),

    entity: protectedProcedure
      .input(z.object({
        entityType: z.string(),
        entityId: z.number(),
        limit: z.number().optional(),
        offset: z.number().optional(),
      }))
      .query(async ({ input }) => {
        return auditTrail.getEntityAuditLogs(input.entityType, input.entityId, {
          limit: input.limit,
          offset: input.offset,
        });
      }),

    stats: protectedProcedure
      .input(z.object({ days: z.number().optional().default(30) }))
      .query(async ({ ctx, input }) => {
        return auditTrail.getAuditStats(ctx.user.id, input.days);
      }),

    export: protectedProcedure
      .input(z.object({
        fromDate: z.date(),
        toDate: z.date(),
        format: z.enum(["json", "csv"]).default("json"),
      }))
      .mutation(async ({ ctx, input }) => {
        return auditTrail.exportAuditTrail(ctx.user.id, input);
      }),

    search: protectedProcedure
      .input(z.object({
        searchTerm: z.string(),
        limit: z.number().optional(),
        offset: z.number().optional(),
      }))
      .query(async ({ ctx, input }) => {
        return auditTrail.searchAuditLogs(ctx.user.id, input.searchTerm, {
          limit: input.limit,
          offset: input.offset,
        });
      }),

    generateReport: protectedProcedure
      .input(z.object({
        fromDate: z.date(),
        toDate: z.date(),
        format: z.enum(["html", "json"]).default("html"),
        language: z.enum(["de", "en"]).default("de"),
      }))
      .mutation(async ({ ctx, input }) => {
        if (input.format === "html") {
          return auditReportGenerator.generateHTMLReport({
            userId: ctx.user.id,
            fromDate: input.fromDate,
            toDate: input.toDate,
            format: "html",
            language: input.language,
          });
        }
        return auditReportGenerator.exportReportAsJSON({
          userId: ctx.user.id,
          fromDate: input.fromDate,
          toDate: input.toDate,
          format: "json",
          language: input.language,
        });
      }),
  }),

  // Compliance Score Dashboard
  complianceScore: router({
    dashboard: protectedProcedure
      .query(async ({ ctx }) => {
        return complianceScore.getDashboardSummary(ctx.user.id);
      }),

    systemScores: protectedProcedure
      .query(async ({ ctx }) => {
        return complianceScore.getAllSystemScores(ctx.user.id);
      }),

    systemScore: protectedProcedure
      .input(z.object({ systemId: z.number() }))
      .query(async ({ input }) => {
        return complianceScore.calculateSystemScore(input.systemId);
      }),
  }),

  // Email Digest
  emailDigest: router({
    preview: protectedProcedure
      .input(z.object({ frequency: z.enum(["daily", "weekly"]) }))
      .query(async ({ ctx, input }) => {
        const content = await emailDigest.generateDigestContent(ctx.user.id);
        const html = emailDigest.generateDigestHTML(content, input.frequency);
        return { content, html };
      }),

    send: protectedProcedure
      .input(z.object({
        email: z.string().email(),
        frequency: z.enum(["daily", "weekly"]),
      }))
      .mutation(async ({ ctx, input }) => {
        const success = await emailDigest.sendDigestEmail(ctx.user.id, input.email, input.frequency);
        return { success };
      }),
  }),

  // Benchmarking
  benchmarking: router({
    industries: publicProcedure
      .query(async () => {
        return benchmarking.getAllBenchmarks();
      }),

    industry: publicProcedure
      .input(z.object({ industry: z.enum(["healthcare", "finance", "automotive", "manufacturing", "retail", "technology", "government", "education", "other"]) }))
      .query(async ({ input }) => {
        return benchmarking.getIndustryBenchmark(input.industry);
      }),

    compare: protectedProcedure
      .input(z.object({ industry: z.enum(["healthcare", "finance", "automotive", "manufacturing", "retail", "technology", "government", "education", "other"]) }))
      .query(async ({ ctx, input }) => {
        return benchmarking.compareToIndustry(ctx.user.id, input.industry);
      }),
  }),

  // Roadmap Generator
  roadmap: router({
    generate: protectedProcedure
      .input(z.object({ targetScore: z.number().min(1).max(100).optional() }))
      .query(async ({ ctx, input }) => {
        return roadmapGenerator.generateRoadmap(ctx.user.id, input.targetScore);
      }),
  }),

  // Messenger Integration
  messenger: router({
    test: protectedProcedure
      .input(z.object({
        type: z.enum(["slack", "teams", "discord"]),
        webhookUrl: z.string().url(),
      }))
      .mutation(async ({ ctx, input }) => {
        const config: messengerIntegration.MessengerConfig = {
          userId: ctx.user.id,
          type: input.type,
          webhookUrl: input.webhookUrl,
          enabled: true,
          alertTypes: ["system_status"],
        };
        const success = await messengerIntegration.testWebhook(config);
        return { success };
      }),

    validate: publicProcedure
      .input(z.object({
        type: z.enum(["slack", "teams", "discord"]),
        webhookUrl: z.string(),
      }))
      .query(async ({ input }) => {
        const valid = messengerIntegration.validateWebhookUrl(input.type, input.webhookUrl);
        return { valid };
      }),

    alertTypes: publicProcedure
      .query(async () => {
        const types: messengerIntegration.AlertType[] = ["compliance_warning", "risk_change", "deadline", "certification", "system_status"];
        return types.map(type => ({
          type,
          name: messengerIntegration.getAlertTypeName(type),
        }));
      }),
  }),

  // Gamification
  gamification: router({
    profile: protectedProcedure
      .query(async ({ ctx }) => {
        return gamification.getUserGamificationProfile(ctx.user.id);
      }),

    badges: publicProcedure
      .query(async () => {
        return gamification.getAllBadges();
      }),

    badgesByCategory: publicProcedure
      .input(z.object({ category: z.enum(["compliance", "documentation", "certification", "monitoring", "community", "special"]) }))
      .query(async ({ input }) => {
        return gamification.getBadgesByCategory(input.category);
      }),

    leaderboard: publicProcedure
      .input(z.object({ limit: z.number().min(1).max(100).optional() }))
      .query(async ({ input }) => {
        return gamification.getLeaderboard(input.limit);
      }),

    awardBadge: protectedProcedure
      .input(z.object({ badgeId: z.string() }))
      .mutation(async ({ ctx, input }) => {
        return gamification.awardBadge(ctx.user.id, input.badgeId);
      }),
  }),

  // Compliance Checklists
  checklists: router({
    templates: publicProcedure
      .query(async () => {
        return complianceChecklists.getChecklistTemplates();
      }),

    templatesByCategory: publicProcedure
      .input(z.object({ category: z.enum(["documentation", "risk_assessment", "technical", "organizational", "monitoring", "certification"]) }))
      .query(async ({ input }) => {
        return complianceChecklists.getTemplatesByCategory(input.category);
      }),

    createFromTemplate: protectedProcedure
      .input(z.object({ templateId: z.string(), systemId: z.number().optional() }))
      .mutation(async ({ input }) => {
        return complianceChecklists.createChecklistFromTemplate(input.templateId, input.systemId);
      }),

    categories: publicProcedure
      .query(async () => {
        const categories: complianceChecklists.ChecklistCategory[] = ["documentation", "risk_assessment", "technical", "organizational", "monitoring", "certification"];
        return categories.map(cat => ({
          id: cat,
          name: complianceChecklists.getCategoryName(cat),
        }));
      }),

    // Automatic assignment
    assignmentRules: publicProcedure
      .query(async () => {
        return checklistAssignment.getAllAssignmentRules();
      }),

    assignToSystem: protectedProcedure
      .input(z.object({
        systemId: z.number(),
        systemName: z.string(),
        riskLevel: z.enum(["minimal", "limited", "high", "unacceptable"]),
      }))
      .mutation(async ({ input }) => {
        return checklistAssignment.assignChecklistsToSystem(
          input.systemId,
          input.systemName,
          input.riskLevel
        );
      }),

    recommendedForRisk: publicProcedure
      .input(z.object({ riskLevel: z.enum(["minimal", "limited", "high", "unacceptable"]) }))
      .query(async ({ input }) => {
        return checklistAssignment.getRecommendedChecklists(input.riskLevel);
      }),
  }),

  // Export Center
  exports: router({
    templates: publicProcedure
      .query(async () => {
        return exportCenter.getExportTemplates();
      }),

    recent: protectedProcedure
      .input(z.object({ limit: z.number().min(1).max(50).optional() }))
      .query(async ({ ctx, input }) => {
        return exportCenter.getRecentExports(ctx.user.id, input.limit);
      }),

    create: protectedProcedure
      .input(z.object({
        type: z.enum(["ai_systems", "compliance_checks", "audit_trail", "risk_assessments", "certifications", "alerts", "calendar_events", "full_report"]),
        format: z.enum(["pdf", "csv", "json", "xlsx"]),
      }))
      .mutation(async ({ ctx, input }) => {
        return exportCenter.createExportRequest(input.type, input.format, ctx.user.id);
      }),

    // Scheduled exports
    schedules: protectedProcedure
      .query(async ({ ctx }) => {
        // Return mock data for now
        return [] as scheduledExports.ScheduledExport[];
      }),

    createSchedule: protectedProcedure
      .input(z.object({
        name: z.string(),
        description: z.string().optional(),
        exportType: z.enum(["ai_systems", "compliance_checks", "audit_trail", "risk_assessments", "certifications", "alerts", "calendar_events", "full_report"]),
        format: z.enum(["pdf", "csv", "json", "xlsx"]),
        frequency: z.enum(["daily", "weekly", "monthly", "once"]),
        dayOfWeek: z.enum(["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]).optional(),
        dayOfMonth: z.number().min(1).max(28).optional(),
        timeOfDay: z.string().regex(/^\d{2}:\d{2}$/),
        recipients: z.array(z.string().email()),
      }))
      .mutation(async ({ ctx, input }) => {
        return scheduledExports.createScheduledExport(ctx.user.id, {
          ...input,
          enabled: true,
        });
      }),

    toggleSchedule: protectedProcedure
      .input(z.object({ scheduleId: z.string() }))
      .mutation(async ({ input }) => {
        // Toggle implementation
        return { success: true };
      }),

    deleteSchedule: protectedProcedure
      .input(z.object({ scheduleId: z.string() }))
      .mutation(async ({ input }) => {
        return { success: true };
      }),
  }),

  // Bulk Import
  bulkImport: router({
    fields: publicProcedure
      .query(async () => {
        return bulkImport.getImportFields();
      }),

    requiredFields: publicProcedure
      .query(async () => {
        return bulkImport.getRequiredFields();
      }),

    template: publicProcedure
      .query(async () => {
        return { csv: bulkImport.generateCSVTemplate() };
      }),

    validate: protectedProcedure
      .input(z.object({
        content: z.string(),
        format: z.enum(['csv', 'xlsx', 'json']),
      }))
      .mutation(async ({ input }) => {
        const rows = bulkImport.parseCSV(input.content);
        const validatedRows = rows.map((row, index) => bulkImport.validateRow(row, index + 1));
        return {
          totalRows: validatedRows.length,
          validRows: validatedRows.filter(r => r.valid).length,
          invalidRows: validatedRows.filter(r => !r.valid).length,
          rows: validatedRows,
        };
      }),

    import: protectedProcedure
      .input(z.object({
        filename: z.string(),
        content: z.string(),
        format: z.enum(['csv', 'xlsx', 'json']),
      }))
      .mutation(async ({ ctx, input }) => {
        const rows = bulkImport.parseCSV(input.content);
        const validatedRows = rows.map((row, index) => bulkImport.validateRow(row, index + 1));
        return bulkImport.createImportResult(ctx.user.id, input.filename, input.format, validatedRows);
      }),
  }),

  // Compliance Trend Analysis
  complianceTrend: router({
    analysis: protectedProcedure
      .input(z.object({ range: z.enum(['week', 'month', 'quarter', 'year', 'all']) }))
      .query(async ({ input }) => {
        return complianceTrend.calculateTrendAnalysis(input.range);
      }),

    categories: protectedProcedure
      .query(async () => {
        return complianceTrend.getCategoryTrends();
      }),

    forecast: protectedProcedure
      .input(z.object({ range: z.enum(['week', 'month', 'quarter', 'year', 'all']) }))
      .query(async ({ input }) => {
        const trend = complianceTrend.calculateTrendAnalysis(input.range);
        return complianceTrend.generateForecast(trend);
      }),

    industryComparison: protectedProcedure
      .input(z.object({ range: z.enum(['week', 'month', 'quarter', 'year', 'all']) }))
      .query(async ({ input }) => {
        return complianceTrend.getIndustryComparison(input.range);
      }),

    timeRanges: publicProcedure
      .query(async () => {
        const ranges: complianceTrend.TimeRange[] = ['week', 'month', 'quarter', 'year', 'all'];
        return ranges.map(r => ({
          value: r,
          label: complianceTrend.getTimeRangeName(r),
        }));
      }),
  }),

  // Subscription management
  subscription: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      const subscription = await db.getUserSubscription(ctx.user.id);
      return subscription;
    }),

    create: protectedProcedure
      .input(
        z.object({
          tier: z.enum(["starter", "professional", "enterprise", "ultimate"]),
          stripeCustomerId: z.string().optional(),
          stripeSubscriptionId: z.string().optional(),
          stripePriceId: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // Define max AI systems per tier
        const tierLimits = {
          starter: 5,
          professional: 25,
          enterprise: 100,
          ultimate: 999999, // unlimited
        };

        await db.createSubscription({
          userId: ctx.user.id,
          tier: input.tier,
          status: "active",
          maxAiSystems: tierLimits[input.tier],
          stripeCustomerId: input.stripeCustomerId,
          stripeSubscriptionId: input.stripeSubscriptionId,
          stripePriceId: input.stripePriceId,
          currentPeriodStart: new Date(),
          currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
        });

        return { success: true };
      }),

    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          tier: z.enum(["starter", "professional", "enterprise", "ultimate"]).optional(),
          status: z.enum(["active", "cancelled", "past_due", "trialing", "paused"]).optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const subscription = await db.getUserSubscription(ctx.user.id);
        if (!subscription || subscription.id !== input.id) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Subscription not found" });
        }

        await db.updateSubscription(input.id, {
          tier: input.tier,
          status: input.status,
        });

        return { success: true };
      }),
  }),

  // AI Systems management
  aiSystems: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const systems = await db.getUserAiSystems(ctx.user.id);
      return systems;
    }),

    get: protectedProcedure.input(z.object({ id: z.number() })).query(async ({ ctx, input }) => {
      const system = await db.getAiSystemById(input.id, ctx.user.id);
      if (!system) {
        throw new TRPCError({ code: "NOT_FOUND", message: "AI System not found" });
      }
      return system;
    }),

    create: protectedProcedure
      .input(
        z.object({
          name: z.string().min(1),
          description: z.string().optional(),
          category: z.string().optional(),
          purpose: z.string().optional(),
          technology: z.string().optional(),
          dataTypes: z.string().optional(),
          deployment: z.enum(["cloud", "on-premise", "hybrid"]).optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        // Check subscription limits
        const subscription = await db.getUserSubscription(ctx.user.id);
        const currentCount = await db.getAiSystemsCount(ctx.user.id);

        if (subscription && currentCount >= subscription.maxAiSystems) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: `You have reached your plan limit of ${subscription.maxAiSystems} AI systems`,
          });
        }

        // Auto-classify risk level
        const riskLevel = await classifyRiskLevel(input);

        await db.createAiSystem({
          userId: ctx.user.id,
          ...input,
          riskLevel,
          riskClassificationDate: new Date(),
          riskReasoning: getRiskReasoning(riskLevel, input),
        });

        return { success: true };
      }),

    update: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          name: z.string().min(1).optional(),
          description: z.string().optional(),
          category: z.string().optional(),
          purpose: z.string().optional(),
          technology: z.string().optional(),
          dataTypes: z.string().optional(),
          deployment: z.enum(["cloud", "on-premise", "hybrid"]).optional(),
          isActive: z.boolean().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        await db.updateAiSystem(id, ctx.user.id, data);
        return { success: true };
      }),

    delete: protectedProcedure.input(z.object({ id: z.number() })).mutation(async ({ ctx, input }) => {
      await db.deleteAiSystem(input.id, ctx.user.id);
      return { success: true };
    }),

    reclassify: protectedProcedure.input(z.object({ id: z.number() })).mutation(async ({ ctx, input }) => {
      const system = await db.getAiSystemById(input.id, ctx.user.id);
      if (!system) {
        throw new TRPCError({ code: "NOT_FOUND", message: "AI System not found" });
      }

      const oldRiskLevel = system.riskLevel;
      const newRiskLevel = await classifyRiskLevel(system);
      const reasoning = getRiskReasoning(newRiskLevel, system);
      
      await db.updateAiSystem(input.id, ctx.user.id, {
        riskLevel: newRiskLevel,
        riskClassificationDate: new Date(),
        riskReasoning: reasoning,
      });

      // Send email notification if risk level changed
      if (oldRiskLevel && newRiskLevel && oldRiskLevel !== newRiskLevel && ctx.user.email) {
        await sendRiskLevelChange(
          ctx.user.email,
          system.name,
          oldRiskLevel,
          newRiskLevel,
          reasoning
        );
      }
      
      // Send compliance alert if risk level increased to high or unacceptable
      if ((newRiskLevel === "high" || newRiskLevel === "unacceptable") && ctx.user.email) {
        await sendComplianceAlert(
          ctx.user.email,
          system.name,
          `Risk Level: ${newRiskLevel.toUpperCase()}`,
          reasoning
        );
      }

      return { success: true, riskLevel: newRiskLevel };
    }),
  }),

  // Compliance monitoring
  compliance: router({
    stats: protectedProcedure.query(async ({ ctx }) => {
      const stats = await db.getUserComplianceStats(ctx.user.id);
      return stats;
    }),

    checks: protectedProcedure.input(z.object({ aiSystemId: z.number() })).query(async ({ ctx, input }) => {
      const checks = await db.getSystemComplianceChecks(input.aiSystemId);
      return checks;
    }),

    runCheck: protectedProcedure.input(z.object({ aiSystemId: z.number() })).mutation(async ({ ctx, input }) => {
      const system = await db.getAiSystemById(input.aiSystemId, ctx.user.id);
      if (!system) {
        throw new TRPCError({ code: "NOT_FOUND", message: "AI System not found" });
      }

      // Run compliance check
      const checkResult = await runComplianceCheck(system);

      await db.createComplianceCheck({
        aiSystemId: input.aiSystemId,
        userId: ctx.user.id,
        checkType: "manual",
        status: checkResult.status,
        findings: JSON.stringify(checkResult.findings),
        recommendations: checkResult.recommendations,
        severity: checkResult.severity,
      });

      // Update system compliance status
      const newComplianceStatus = checkResult.status === "passed" ? "compliant" : "non-compliant";
      await db.updateAiSystem(input.aiSystemId, ctx.user.id, {
        complianceStatus: newComplianceStatus,
        lastComplianceCheck: new Date(),
      });

      // Send email notification if compliance check failed or has warnings
      if ((checkResult.status === "failed" || checkResult.status === "warning") && ctx.user.email) {
        await sendComplianceAlert(
          ctx.user.email,
          system.name,
          `Compliance Check ${checkResult.status.toUpperCase()}: ${checkResult.severity} severity`,
          `Findings: ${checkResult.findings.join(", ")}\n\nRecommendations: ${checkResult.recommendations}`
        );
      }

      return checkResult;
    }),
  }),

  // Alerts
  alerts: router({
    list: protectedProcedure.input(z.object({ unreadOnly: z.boolean().optional() })).query(async ({ ctx, input }) => {
      const alerts = await db.getUserAlerts(ctx.user.id, input.unreadOnly);
      return alerts;
    }),

    markRead: protectedProcedure.input(z.object({ id: z.number() })).mutation(async ({ ctx, input }) => {
      await db.markAlertAsRead(input.id, ctx.user.id);
      return { success: true };
    }),

    dismiss: protectedProcedure.input(z.object({ id: z.number() })).mutation(async ({ ctx, input }) => {
      await db.dismissAlert(input.id, ctx.user.id);
      return { success: true };
    }),
  }),

  // Audit reports
  reports: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const reports = await db.getUserAuditReports(ctx.user.id);
      return reports;
    }),

    generate: protectedProcedure
      .input(
        z.object({
          reportType: z.enum(["full-audit", "risk-assessment", "compliance-summary", "evidence-package"]),
          aiSystemId: z.number().optional(),
          periodStart: z.date().optional(),
          periodEnd: z.date().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const title = `${input.reportType.replace("-", " ").toUpperCase()} - ${new Date().toLocaleDateString()}`;

        // Generate report content
        const content = await generateReportContent(ctx.user.id, input);

        await db.createAuditReport({
          userId: ctx.user.id,
          aiSystemId: input.aiSystemId,
          reportType: input.reportType,
          title,
          content: JSON.stringify(content),
          periodStart: input.periodStart,
          periodEnd: input.periodEnd,
        });

        return { success: true, title };
      }),
  }),

  // API Keys
  apiKeys: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const keys = await db.getUserApiKeys(ctx.user.id);
      // Don't send full key hash to client
      return keys.map((k) => ({ ...k, keyHash: undefined }));
    }),

    create: protectedProcedure.input(z.object({ name: z.string().min(1) })).mutation(async ({ ctx, input }) => {
      const key = `ls_${nanoid(32)}`;
      const keyHash = createHash("sha256").update(key).digest("hex");
      const keyPrefix = key.substring(0, 10);

      await db.createApiKey({
        userId: ctx.user.id,
        name: input.name,
        keyHash,
        keyPrefix,
      });

      // Return the key only once
      return { success: true, apiKey: key };
    }),

    deactivate: protectedProcedure.input(z.object({ id: z.number() })).mutation(async ({ ctx, input }) => {
      await db.deactivateApiKey(input.id, ctx.user.id);
      return { success: true };
    }),
  }),

  // Stripe payment
  stripe: router({
    createCheckout: protectedProcedure
      .input(
        z.object({
          tier: z.enum(["starter", "professional", "enterprise", "ultimate"]),
          billingPeriod: z.enum(["monthly", "yearly"]),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const checkoutUrl = await createCheckoutSession(
          ctx.user.id,
          ctx.user.email || "",
          ctx.user.name || "Customer",
          input.tier,
          input.billingPeriod,
          ctx.req.headers.origin || "http://localhost:3000"
        );
        
        return { checkoutUrl };
      }),
    
    createPortalSession: protectedProcedure
      .input(
        z.object({
          stripeCustomerId: z.string(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const portalUrl = await createCustomerPortalSession(
          input.stripeCustomerId,
          `${ctx.req.headers.origin}/dashboard`
        );
        
        return { portalUrl };
      }),
    
    getTiers: publicProcedure.query(() => {
      return SUBSCRIPTION_TIERS;
    }),
  }),

  // Payments
  payments: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      const payments = await db.getUserPayments(ctx.user.id);
      return payments;
    }),
  }),

  // Video Tutorials
  tutorials: router({
    list: publicProcedure.query(() => {
      return getAllTutorials();
    }),
    
    byCategory: publicProcedure
      .input(z.object({ category: z.enum(["dashboard", "ai-systems", "compliance", "agi", "api", "admin"]) }))
      .query(({ input }) => {
        return getTutorialsByCategory(input.category);
      }),
    
    byId: publicProcedure
      .input(z.object({ id: z.string() }))
      .query(({ input }) => {
        const tutorial = getTutorialById(input.id);
        if (!tutorial) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Tutorial not found" });
        }
        return tutorial;
      }),
  }),

  // Regulation Monitoring
  regulations: router({
    list: protectedProcedure.query(() => {
      return getDetectedRegulations();
    }),
    
    addManual: adminProcedure
      .input(
        z.object({
          title: z.string(),
          description: z.string(),
          url: z.string().url(),
          publishedDate: z.date(),
          severity: z.enum(["critical", "high", "medium", "low"]),
          affectedRiskLevels: z.array(z.enum(["unacceptable", "high", "limited", "minimal", "all"])),
        })
      )
      .mutation(async ({ input }) => {
        const update = addManualRegulationUpdate(input);
        return { success: true, update };
      }),
    
    notify: adminProcedure
      .input(
        z.object({
          regulationId: z.string(),
          emails: z.array(z.string().email()),
        })
      )
      .mutation(async ({ input }) => {
        const regulations = getDetectedRegulations();
        const regulation = regulations.find((r) => r.id === input.regulationId);
        
        if (!regulation) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Regulation not found" });
        }
        
        const results = await Promise.all(
          input.emails.map((email) => sendRegulationUpdateNotification(email, regulation))
        );
        
        const successCount = results.filter((r) => r).length;
        return { success: true, sent: successCount, total: input.emails.length };
      }),
  }),

  // Admin routes
  admin: router({
    stats: adminProcedure.query(async () => {
      const stats = await db.getPlatformStats();
      return stats;
    }),

    users: adminProcedure.query(async () => {
      const users = await db.getAllUsers();
      return users;
    }),

    subscriptions: adminProcedure.query(async () => {
      const subscriptions = await db.getAllSubscriptions();
      return subscriptions;
    }),
    
    uploadVideo: adminProcedure
      .input(
        z.object({
          filename: z.string(),
          fileData: z.string(), // base64 encoded
          title: z.string(),
          description: z.string(),
          category: z.enum(["dashboard", "ai-systems", "compliance", "agi", "api", "admin"]),
          duration: z.number(),
        })
      )
      .mutation(async ({ input }) => {
        // Extract base64 data
        const base64Data = input.fileData.split(",")[1] || input.fileData;
        const buffer = Buffer.from(base64Data, "base64");

        // Generate unique filename
        const ext = input.filename.split(".").pop() || "mp4";
        const uniqueFilename = `tutorials/${input.category}/${Date.now()}-${Math.random().toString(36).substring(7)}.${ext}`;

        // Upload to S3
        const { storagePut } = await import("./storage");
        const { url } = await storagePut(uniqueFilename, buffer, `video/${ext}`);

        // Save to database
        const tutorial = await createVideoTutorial({
          title: input.title,
          description: input.description,
          category: input.category,
          url: url,
          duration: input.duration,
          thumbnail: undefined,
        });

        return tutorial;
      }),
    
    deleteVideo: adminProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ input }) => {
        await deleteVideoTutorial(input.id);
        return { success: true };
      }),
    
    // Email Template Management
    getEmailTemplates: adminProcedure.query(() => {
      return emailTemplates.getAllTemplates();
    }),
    
    getEmailTemplatesByType: adminProcedure
      .input(z.object({ type: z.enum(["regulation_update", "compliance_alert", "risk_level_change", "subscription_confirmation", "subscription_cancelled", "payment_success", "payment_failed", "agi_insight", "welcome", "onboarding_complete"]) }))
      .query(({ input }) => {
        return emailTemplates.getTemplatesByType(input.type);
      }),
    
    getActiveEmailTemplate: adminProcedure
      .input(z.object({ type: z.enum(["regulation_update", "compliance_alert", "risk_level_change", "subscription_confirmation", "subscription_cancelled", "payment_success", "payment_failed", "agi_insight", "welcome", "onboarding_complete"]) }))
      .query(({ input }) => {
        return emailTemplates.getActiveTemplate(input.type);
      }),
    
    saveEmailTemplate: adminProcedure
      .input(
        z.object({
          type: z.enum(["regulation_update", "compliance_alert", "risk_level_change", "subscription_confirmation", "subscription_cancelled", "payment_success", "payment_failed", "agi_insight", "welcome", "onboarding_complete"]),
          name: z.string(),
          subject: z.string(),
          htmlContent: z.string(),
          textContent: z.string(),
          variables: z.array(z.string()),
          isActive: z.boolean(),
          createdBy: z.string().optional(),
        })
      )
      .mutation(({ input }) => {
        const template = emailTemplates.saveTemplate(input);
        return template;
      }),
    
    activateEmailTemplate: adminProcedure
      .input(z.object({ id: z.string() }))
      .mutation(({ input }) => {
        const success = emailTemplates.activateTemplate(input.id);
        return { success };
      }),
    
    deleteEmailTemplate: adminProcedure
      .input(z.object({ id: z.string() }))
      .mutation(({ input }) => {
        const success = emailTemplates.deleteTemplate(input.id);
        return { success };
      }),
    
    previewEmailTemplate: adminProcedure
      .input(
        z.object({
          templateId: z.string(),
          variables: z.record(z.string(), z.string()),
        })
      )
      .query(({ input }) => {
        const template = emailTemplates.getTemplateById(input.templateId);
        if (!template) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Template not found" });
        }
        return emailTemplates.renderTemplate(template, input.variables as any);
      }),
    
    testSendEmailTemplate: adminProcedure
      .input(
        z.object({
          templateId: z.string(),
          testEmail: z.string().email(),
          variables: z.record(z.string(), z.string()),
        })
      )
      .mutation(async ({ input }) => {
        const template = emailTemplates.getTemplateById(input.templateId);
        if (!template) {
          throw new TRPCError({ code: "NOT_FOUND", message: "Template not found" });
        }
        
        const rendered = emailTemplates.renderTemplate(template, input.variables as any);
        const { sendEmail } = await import("./email");
        
        const success = await sendEmail({ to: input.testEmail, subject: rendered.subject, html: rendered.html });
        
        return { success };
      }),
  }),
  
  // Referral Program
  referral: router({
    // Get user's referral code and stats
    getMyReferral: protectedProcedure.query(async ({ ctx }) => {
      return referralProgram.getUserReferralCode(ctx.user.id);
    }),
    
    // Track click on referral link
    trackClick: publicProcedure
      .input(z.object({ code: z.string() }))
      .mutation(async ({ input }) => {
        return referralProgram.trackReferralClick(input.code);
      }),
    
    // Process referral signup
    processSignup: publicProcedure
      .input(z.object({ code: z.string(), userId: z.number() }))
      .mutation(async ({ input }) => {
        return referralProgram.processReferralSignup(input.code, input.userId);
      }),
    
    // Get leaderboard
    getLeaderboard: publicProcedure
      .input(z.object({ limit: z.number().optional() }))
      .query(async ({ input }) => {
        return referralProgram.getReferralLeaderboard(input.limit || 10);
      }),
    
    // Get viral coefficient (admin)
    getViralCoefficient: protectedProcedure.query(async () => {
      return referralProgram.calculateViralCoefficient();
    }),
    
    // Get pending payouts (admin)
    getPendingPayouts: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }
      return referralProgram.getPendingPayouts();
    }),
    
    // Process payout (admin)
    processPayout: protectedProcedure
      .input(z.object({
        rewardIds: z.array(z.number()),
        paymentMethod: z.string(),
        paymentReference: z.string(),
      }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return referralProgram.processRewardPayout(
          input.rewardIds,
          input.paymentMethod,
          input.paymentReference
        );
      }),
  }),
});

export type AppRouter = typeof appRouter;

// Helper functions for risk classification
async function classifyRiskLevel(system: { purpose?: string | null; category?: string | null; dataTypes?: string | null }): Promise<"unacceptable" | "high" | "limited" | "minimal"> {

  const purpose = system.purpose?.toLowerCase() || "";
  const category = system.category?.toLowerCase() || "";
  const dataTypes = system.dataTypes?.toLowerCase() || "";

  // Unacceptable risk (Article 5 EU AI Act)
  if (
    purpose.includes("social scoring") ||
    purpose.includes("subliminal manipulation") ||
    purpose.includes("exploit vulnerabilities") ||
    purpose.includes("real-time biometric identification") ||
    category.includes("social scoring")
  ) {
    return "unacceptable";
  }

  // High risk (Annex III EU AI Act)
  if (
    purpose.includes("biometric") ||
    purpose.includes("critical infrastructure") ||
    purpose.includes("education") ||
    purpose.includes("employment") ||
    purpose.includes("essential services") ||
    purpose.includes("law enforcement") ||
    purpose.includes("migration") ||
    purpose.includes("justice") ||
    category.includes("biometric") ||
    category.includes("critical infrastructure") ||
    dataTypes.includes("biometric") ||
    dataTypes.includes("health") ||
    dataTypes.includes("financial")
  ) {
    return "high";
  }

  // Limited risk (transparency obligations)
  if (purpose.includes("chatbot") || purpose.includes("deepfake") || purpose.includes("emotion recognition") || category.includes("chatbot") || category.includes("generative")) {
    return "limited";
  }

  // Minimal risk (default)
  return "minimal";
}

function getRiskReasoning(riskLevel: string, system: { purpose?: string | null; category?: string | null }): string {
  switch (riskLevel) {
    case "unacceptable":
      return "This AI system falls under prohibited practices according to Article 5 of the EU AI Act. Such systems pose unacceptable risks to fundamental rights and safety.";
    case "high":
      return "This AI system is classified as high-risk according to Annex III of the EU AI Act. It requires strict compliance measures including risk management, data governance, and human oversight.";
    case "limited":
      return "This AI system has limited risk and requires transparency obligations. Users must be informed that they are interacting with an AI system.";
    case "minimal":
      return "This AI system poses minimal risk and has no specific regulatory requirements under the EU AI Act. However, voluntary compliance with ethical guidelines is recommended.";
    default:
      return "Risk classification pending.";
  }
}

// Helper function for compliance checks
async function runComplianceCheck(system: any): Promise<{ status: "passed" | "failed" | "warning"; findings: string[]; recommendations: string; severity: "critical" | "high" | "medium" | "low" }> {
  const findings: string[] = [];
  let status: "passed" | "failed" | "warning" = "passed";
  let severity: "critical" | "high" | "medium" | "low" = "low";

  // Check if risk classification is done
  if (!system.riskLevel) {
    findings.push("Risk classification not completed");
    status = "warning";
    severity = "high";
  }

  // Check for high-risk systems
  if (system.riskLevel === "high") {
    if (!system.description || system.description.length < 50) {
      findings.push("Insufficient documentation for high-risk AI system");
      status = "failed";
      severity = "critical";
    }
  }

  // Check for unacceptable risk
  if (system.riskLevel === "unacceptable") {
    findings.push("This AI system is prohibited under EU AI Act Article 5");
    status = "failed";
    severity = "critical";
  }

  // Check if system is active but not recently checked
  if (system.isActive && system.lastComplianceCheck) {
    const daysSinceCheck = (Date.now() - new Date(system.lastComplianceCheck).getTime()) / (1000 * 60 * 60 * 24);
    if (daysSinceCheck > 90) {
      findings.push("Compliance check overdue (last check > 90 days ago)");
      status = "warning";
      severity = "medium";
    }
  }

  const recommendations =
    findings.length > 0
      ? "Please address the identified issues to ensure full compliance with EU AI Act requirements."
      : "System is compliant. Continue monitoring and maintain documentation.";

  return { status, findings, recommendations, severity };
}

// Helper function for report generation
async function generateReportContent(userId: number, input: any) {
  const systems = await db.getUserAiSystems(userId);
  const stats = await db.getUserComplianceStats(userId);

  return {
    generatedAt: new Date().toISOString(),
    reportType: input.reportType,
    summary: {
      totalSystems: stats.total,
      compliantSystems: stats.compliant,
      nonCompliantSystems: stats.nonCompliant,
      pendingSystems: stats.pending,
    },
    systems: systems.map((s) => ({
      id: s.id,
      name: s.name,
      riskLevel: s.riskLevel,
      complianceStatus: s.complianceStatus,
      lastCheck: s.lastComplianceCheck,
    })),
  };
}
