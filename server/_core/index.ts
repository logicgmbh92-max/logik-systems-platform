// Load environment variables from .env file FIRST
import 'dotenv/config';

import { initSentry } from "./sentry";

// Initialize Sentry FIRST (before any other imports)
initSentry();

import express from "express";
import { createServer } from "http";
import net from "net";
import { createExpressMiddleware } from "@trpc/server/adapters/express";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import cors from "cors";
import * as Sentry from "@sentry/node";
import { setupExpressErrorHandler } from "@sentry/node";
import { registerOAuthRoutes } from "./oauth";
import { appRouter } from "../routers";
import { createContext } from "./context";
import { serveStatic, setupVite } from "./vite";
import { handleWebhook } from "../stripe/handlers";
import { handleWiseWebhook } from "../wiseWebhook";
import { initializePaymentReminderScheduler } from "../paymentReminderService";
import { initializeXAIPipeline } from "../xai-pipeline/initModules";
import { startHealthMonitoring } from "../agi/selfHealingSystem";
import { initializeKnowledgeGraph } from "../agi/knowledgeGraphEngine";
import { startReportScheduler, initializeScheduleTimes } from "../reportScheduler";
import { startFollowUpScheduler } from "../followUpScheduler";
import { startSocialMediaScheduler } from "../socialMediaAutomation";
import { startCampaignProcessor } from "../campaignManager";
import { startLeadScoringScheduler } from "../leadScoring";
import { startDailySummaryScheduler, sendOwnerAlert } from "../ownerAlerts";
import { startAutonomousOperations } from "../agi/autonomousMarketOps";
import { startViralGrowthEngine } from "../agi/viralGrowthEngine";
import { startRevenueEngine } from "../agi/revenueEngine";
import { initializeAGISelfManagement } from "../agi/selfManagementCore";
import { initializeGlobalExpansion } from "../agi/globalExpansion";
import { initializeInvestorPipeline } from "../agi/investorPipeline";
import { startSwarmIntelligence } from "../agi/swarmIntelligence";
import { startSelfGeneratingLoops } from "../agi/selfGeneratingLoops";
import { startFounderIndependenceMode } from "../agi/founderIndependence";
import { startAccelerationEngine } from "../agi/accelerationPackage";
import { startBootstrapBillionaireMode } from "../agi/bootstrapBillionaire";
import { startRealtimeAnalytics } from "../agi/realtimeAnalytics";
import { initializeAggressiveOutreachScheduler } from "../schedulers/aggressiveOutreach";
import { initializeRealTimeOutreachScheduler } from "../schedulers/realtimeOutreach";
import { startIMAPService } from "../email/imapService";
import { startLeadScoringScheduler as startCRMLeadScoring } from "../crm/leadScoring";
import { startAutonomousNotificationScheduler } from "../integrations/autonomousNotifications";
import { startLinkedInOutreachScheduler } from "../integrations/linkedinIntegration";
import { startWhatsAppOutreachScheduler } from "../integrations/whatsappIntegration";
import { startProposalGeneratorScheduler } from "../integrations/proposalGenerator";
import { startContractScheduler } from "../integrations/contractService";
import { startPaymentAutomationScheduler } from "../integrations/paymentAutomation";
import { startOnboardingScheduler } from "../integrations/onboardingAutomation";
import { activateAutonomousMode, resetDailyStats } from "../agi/autonomousSelfRunningMode";
import { startAutonomousDecisionEngine } from "../agi/autonomousDecisionEngine";
import { startWebhookAutomation } from "../agi/liveWebhookAutomation";
import { startContinuousLearning } from "../agi/continuousLearningEngine";
import { startEnhancedNotifications } from "../agi/enhancedNotifications";
import { startAutomation as startAutonomousGrowthEngine } from "../agi/autonomousGrowthEngine";

function isPortAvailable(port: number): Promise<boolean> {
  return new Promise(resolve => {
    const server = net.createServer();
    server.listen(port, () => {
      server.close(() => resolve(true));
    });
    server.on("error", () => resolve(false));
  });
}

async function findAvailablePort(startPort: number = 3000): Promise<number> {
  for (let port = startPort; port < startPort + 20; port++) {
    if (await isPortAvailable(port)) {
      return port;
    }
  }
  throw new Error(`No available port found starting from ${startPort}`);
}

async function startServer() {
  const app = express();
  const server = createServer(app);

  // Security: Helmet for security headers
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'", "https://maps.googleapis.com", "https://www.googletagmanager.com"],
        styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com"],
        fontSrc: ["'self'", "https://fonts.gstatic.com"],
        imgSrc: ["'self'", "data:", "https:", "blob:"],
        connectSrc: ["'self'", "https://api.manus.im", "https://maps.googleapis.com", "wss:"],
        frameSrc: ["'self'", "https://js.stripe.com"],
        objectSrc: ["'none'"],
        upgradeInsecureRequests: [],
      },
    },
    crossOriginEmbedderPolicy: false, // Required for some third-party integrations
  }));

  // Security: CORS configuration
  app.use(cors({
    origin: process.env.NODE_ENV === "production" 
      ? ["https://logik-systems.com", "https://www.logik-systems.com"]
      : true,
    credentials: true,
  }));

  // Security: Rate limiting for API endpoints
  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    message: "Too many requests from this IP, please try again later.",
    standardHeaders: true,
    legacyHeaders: false,
  });

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5, // Stricter limit for auth endpoints
    message: "Too many authentication attempts, please try again later.",
  });

  // Apply rate limiters
  app.use("/api/trpc", apiLimiter);
  app.use("/api/oauth", authLimiter);
  
  // Stripe webhook MUST be registered BEFORE express.json() to preserve raw body
  // Note: Stripe webhook has its own rate limiting on Stripe's side
  app.post("/api/stripe/webhook", express.raw({ type: "application/json" }), handleWebhook);
  
  // Wise webhook for automatic bank transfer processing
  app.post("/api/wise/webhook", express.json(), handleWiseWebhook);
  
  // Configure body parser with larger size limit for file uploads
  app.use(express.json({ limit: "50mb" }));
  app.use(express.urlencoded({ limit: "50mb", extended: true }));
  // OAuth callback under /api/oauth/callback
  registerOAuthRoutes(app);
  // tRPC API
  app.use(
    "/api/trpc",
    createExpressMiddleware({
      router: appRouter,
      createContext,
    })
  );
  // development mode uses Vite, production mode uses static files
  if (process.env.NODE_ENV === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // Sentry error handler (MUST be after all routes)
  setupExpressErrorHandler(app);

  // Custom error handler
  app.use((err: any, req: any, res: any, next: any) => {
    console.error('[Error]', err);
    res.status(err.status || 500).json({
      error: process.env.NODE_ENV === 'production'
        ? 'Internal Server Error'
        : err.message,
    });
  });

  const preferredPort = parseInt(process.env.PORT || "3000");
  const port = await findAvailablePort(preferredPort);

  if (port !== preferredPort) {
    console.log(`Port ${preferredPort} is busy, using port ${port} instead`);
  }

  server.listen(port, () => {
    console.log(`Server running on http://localhost:${port}/`);
    
    // Initialize payment reminder scheduler
    initializePaymentReminderScheduler();
    
    // Initialize XAI Pipeline
    initializeXAIPipeline().catch(console.error);
    
    // 🧠 AGI BRAIN: Start autonomous systems
    console.log("🧠 AGI BRAIN: Initializing autonomous systems...");
    
    // Start Self-Healing Monitoring (24/7 anomaly detection)
    startHealthMonitoring(60000); // Check every 60 seconds
    console.log("✅ Self-Healing Monitoring activated (60s interval)");
    
    // Initialize Knowledge Graph
    initializeKnowledgeGraph()
      .then(() => console.log("✅ Knowledge Graph initialized"))
      .catch((err) => console.error("❌ Knowledge Graph initialization failed:", err));
    
    // 📧 REPORT SCHEDULER: Start automated compliance report delivery
    console.log("📧 REPORT SCHEDULER: Initializing automated report delivery...");
    initializeScheduleTimes()
      .then(() => {
        startReportScheduler();
        console.log("✅ Report Scheduler activated (checking every minute)");
      })
      .catch((err) => console.error("❌ Report Scheduler initialization failed:", err));
    
    // 🔔 FOLLOW-UP SCHEDULER: Start automated follow-up reminders
    console.log("🔔 FOLLOW-UP SCHEDULER: Initializing lead follow-up reminders...");
    startFollowUpScheduler();
    console.log("✅ Follow-up Scheduler activated (checking every hour)");
    
    // 📊 LEAD SCORING: Start automated lead scoring
    console.log("📊 LEAD SCORING: Initializing automated lead scoring...");
    startLeadScoringScheduler();
    console.log("✅ Lead Scoring Scheduler activated (checking every hour)");
    
    // 📱 SOCIAL MEDIA: Start social media automation
    console.log("📱 SOCIAL MEDIA: Initializing social media automation...");
    startSocialMediaScheduler();
    console.log("✅ Social Media Scheduler activated (checking every 5 minutes)");
    
    // 📧 CAMPAIGN MANAGER: Start drip campaign processor
    console.log("📧 CAMPAIGN MANAGER: Initializing marketing campaigns...");
    startCampaignProcessor();
    console.log("✅ Campaign Processor activated (checking every 5 minutes)");
    
    // 🔔 OWNER ALERTS: Start daily summary notifications
    console.log("🔔 OWNER ALERTS: Initializing owner notifications...");
    startDailySummaryScheduler();
    console.log("✅ Owner Alert System activated (daily summary at 18:00)");
    
    // 🧠 AGI AUTONOMOUS MARKET OPERATIONS
    console.log("🧠 AGI: Initializing Autonomous Market Operations...");
    startAutonomousOperations();
    console.log("✅ AGI Autonomous Market Ops activated (HYPERGROWTH mode)");
    
    // 🚀 VIRAL GROWTH ENGINE
    console.log("🚀 VIRAL: Initializing Viral Growth Engine...");
    startViralGrowthEngine();
    console.log("✅ Viral Growth Engine activated (hourly optimization)");
    
    // 💰 REVENUE ENGINE
    console.log("💰 REVENUE: Initializing Revenue Engine...");
    startRevenueEngine();
    console.log("✅ Revenue Engine activated (daily reports)");
    
    // 🧠 AGI SELF-MANAGEMENT CORE
    console.log("🧠 AGI CORE: Initializing Self-Management Core...");
    initializeAGISelfManagement();
    console.log("✅ AGI Self-Management Core activated (€1B target)");
    
    // 🌍 GLOBAL EXPANSION ENGINE
    console.log("🌍 EXPANSION: Initializing Global Expansion Engine...");
    initializeGlobalExpansion();
    console.log("✅ Global Expansion Engine activated (DACH → EU → Global)");
    
    // 💰 INVESTOR PIPELINE
    console.log("💰 INVESTORS: Initializing Investor Pipeline...");
    initializeInvestorPipeline();
    console.log("✅ Investor Pipeline activated (Seed → Series A → IPO)");
    
    // 🐝 SWARM INTELLIGENCE
    console.log("🐝 SWARM: Initializing Swarm Intelligence...");
    startSwarmIntelligence();
    console.log("✅ Swarm Intelligence activated (8 Sensor Heads)");
    
    // 🔄 SELF-GENERATING LOOPS
    console.log("🔄 LOOPS: Initializing Self-Generating Loops...");
    startSelfGeneratingLoops();
    console.log("✅ Self-Generating Loops activated (5 Base + Auto-Gen)");
    
    // 🎯 FOUNDER INDEPENDENCE
    console.log("🎯 INDEPENDENCE: Initializing Founder Independence Mode...");
    startFounderIndependenceMode();
    console.log("✅ Founder Independence Mode activated (100% Autonomy)");
    
    // 🚀 10-SYSTEM ACCELERATION
    console.log("🚀 ACCELERATION: Initializing 10-System Acceleration Engine...");
    startAccelerationEngine();
    console.log("✅ 10-System Acceleration Engine activated");
    
    // 💎 BOOTSTRAP-BILLIONAIRE MODE
    console.log("💎 BOOTSTRAP: Initializing Bootstrap-Billionaire Mode...");
    startBootstrapBillionaireMode();
    console.log("✅ Bootstrap-Billionaire Mode activated (100% Ownership)");
    
    // 📊 REAL-TIME ANALYTICS & 9:00 UHR STATUSBERICHT
    console.log("📊 ANALYTICS: Initializing Real-Time Analytics & Daily Reports...");
    startRealtimeAnalytics();
    console.log("✅ Real-Time Analytics activated (Daily Report: 9:00 Uhr)");
    
    // 🎯 AGGRESSIVE ENTERPRISE OUTREACH
    console.log("🎯 OUTREACH: Initializing Aggressive Enterprise Outreach...");
    initializeAggressiveOutreachScheduler();
    console.log("✅ Aggressive Outreach activated (DAX/MDAX/Mittelstand targets)");
    
    // 📧 REAL-TIME ENTERPRISE OUTREACH - LIVE EMAIL SENDING
    console.log("📧 REAL-TIME: Initializing Real-Time Enterprise Outreach...");
    initializeRealTimeOutreachScheduler();
    console.log("✅ Real-Time Outreach activated (24 Enterprise targets, LIVE emails)");
    
    // 📨 IMAP EMAIL MONITORING
    console.log("📨 IMAP: Starting email reply monitoring...");
    startIMAPService();
    console.log("✅ IMAP service activated (checking every 2 minutes)");
    
    // 🎯 LEAD SCORING ENGINE
    console.log("🎯 SCORING: Starting lead scoring engine...");
    startCRMLeadScoring();
    console.log("✅ Lead Scoring activated (hourly rescoring, daily reports)");
    
    // 🔔 AUTONOMOUS NOTIFICATIONS
    console.log("🔔 NOTIFY: Starting autonomous notification hub...");
    startAutonomousNotificationScheduler();
    console.log("✅ Autonomous notifications activated (hot leads, daily summaries)");
    
    // 💼 LINKEDIN OUTREACH
    console.log("💼 LINKEDIN: Starting LinkedIn Sales Navigator outreach...");
    startLinkedInOutreachScheduler();
    console.log("✅ LinkedIn outreach activated (daily at 10:00 AM)");
    
    // 📱 WHATSAPP OUTREACH
    console.log("📱 WHATSAPP: Starting WhatsApp Business outreach...");
    startWhatsAppOutreachScheduler();
    console.log("✅ WhatsApp outreach activated (daily at 11:00 AM)");
    
    // 📄 AI PROPOSAL GENERATOR
    console.log("📄 PROPOSALS: Starting AI proposal generator...");
    startProposalGeneratorScheduler();
    console.log("✅ AI proposal generator activated (checks every 2 hours)");
    
    // 📝 CONTRACT MANAGEMENT
    console.log("📝 CONTRACTS: Starting contract management...");
    startContractScheduler();
    console.log("✅ Contract management activated (reminders every 6 hours)");
    
    // 💰 PAYMENT AUTOMATION
    console.log("💰 PAYMENTS: Starting payment automation...");
    startPaymentAutomationScheduler();
    console.log("✅ Payment automation activated (hourly invoice check)");
    
    // 🎓 ONBOARDING AUTOMATION
    console.log("🎓 ONBOARDING: Starting customer onboarding...");
    startOnboardingScheduler();
    console.log("✅ Onboarding automation activated (hourly check)");
    
    // 🤖 ACTIVATE AUTONOMOUS SELF-RUNNING MODE
    console.log("🤖 AUTONOMOUS MODE: Activating 100% autonomous self-running mode...");
    activateAutonomousMode();
    console.log("✅ Autonomous Self-Running Mode ACTIVATED - System is now fully autonomous!");
    
    // 🧠 START AUTONOMOUS DECISION ENGINE
    console.log("🧠 DECISION ENGINE: Starting autonomous decision execution...");
    startAutonomousDecisionEngine();
    console.log("✅ Autonomous Decision Engine activated (processing every 2 minutes)");
    
    // 🔗 START LIVE WEBHOOK AUTOMATION
    console.log("🔗 WEBHOOKS: Starting live webhook automation...");
    startWebhookAutomation();
    console.log("✅ Live Webhook Automation activated (event-driven execution)");
    
    // 🧠 START CONTINUOUS LEARNING ENGINE
    console.log("🧠 LEARNING: Starting continuous learning & self-optimization...");
    startContinuousLearning();
    console.log("✅ Continuous Learning Engine activated (self-optimizing)");
    
    // 🔔 START ENHANCED NOTIFICATIONS
    console.log("🔔 NOTIFICATIONS: Starting enhanced notification system...");
    startEnhancedNotifications();
    console.log("✅ Enhanced Notifications activated (critical alerts)");
    
    // 💳 START AUTONOMOUS STRIPE MANAGER - Part of 8-Headed AGI Swarm
    console.log("💳 STRIPE AGI: Starting Autonomous Stripe Manager...");
    import("../agi/autonomousStripeManager")
      .then(({ autonomousStripeManager }) => {
        autonomousStripeManager.startAutonomousOperations();
        console.log("✅ Autonomous Stripe Manager activated (promotion codes, dynamic pricing)");
      })
      .catch((err) => console.error("❌ Autonomous Stripe Manager failed:", err));
    
    // 🚀 START AUTONOMOUS GROWTH ENGINE - €1B ARR MODE
    console.log("🚀 GROWTH ENGINE: Starting Autonomous Growth Engine in €1B Mode...");
    startAutonomousGrowthEngine({
      enabled: true,
      intervalMinutes: 5, // €1B Mode: Maximum speed (every 5 minutes)
      maxLeadsPerRun: 500, // €1B Mode: Process 500 leads per run
      aggressiveMode: true, // €1B Mode: Maximum aggression
    });
    console.log("✅ Autonomous Growth Engine ACTIVATED - €1B ARR Mode (5min intervals, 500 leads/run, aggressive)");
    
    // Schedule daily stats reset at midnight
    const now = new Date();
    const midnight = new Date(now);
    midnight.setHours(24, 0, 0, 0);
    const msUntilMidnight = midnight.getTime() - now.getTime();
    setTimeout(() => {
      resetDailyStats();
      // Reset every 24 hours
      setInterval(resetDailyStats, 24 * 60 * 60 * 1000);
    }, msUntilMidnight);
    
    // Send startup notification
    sendOwnerAlert("new_lead", "🤖 AUTONOMOUS SELF-RUNNING MODE AKTIVIERT", `LOGIK SYSTEMS Server läuft im AGGRESSIVE MARKETING Modus!\n\n📊 **REAL-TIME ANALYTICS AKTIV:**\n- Clicks, Sales, Signups werden getrackt\n- Täglicher Statusbericht um 9:00 Uhr\n- Alle Metriken in Echtzeit\n\n🚀 **AGGRESSIVER MARKETING-PUSH:**\n- Social Media Automation: MAXIMUM\n- LinkedIn Outreach: 50/Tag\n- E-Mail Drip Campaigns: AKTIV\n- Content Multiplikation: AKTIV\n- Referral-Programm: AKTIV\n\n💎 **BOOTSTRAP-BILLIONAIRE MODE:**\n- 100% Ownership - Keine Investoren\n- 8 Revenue Streams aktiviert\n- Ziel: €1 Milliarde Nettovermögen\n\n✅ 19 Autonome Scheduler aktiv!`);
  });
}

startServer().catch(console.error);
