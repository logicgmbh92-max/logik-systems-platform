/**
 * Autonomous Growth Engine
 * 
 * Orchestrates all growth automation systems for €1B ARR target
 */

import { processScheduledEmails, triggerNurturingSequence } from "./emailNurturing";
import { calculateLeadScore, getHotLeads, upsertLead } from "./leadScoringEngine";
import { calculateViralCoefficient } from "./viralGrowthEngine";

export interface AutomationConfig {
  enabled: boolean;
  intervalMinutes: number;
  maxLeadsPerRun: number;
  aggressiveMode: boolean;
}

export interface AutomationMetrics {
  totalRuns: number;
  lastRunAt: Date | null;
  leadsProcessed: number;
  emailsSent: number;
  hotLeadsDetected: number;
  viralCoefficient: number;
  errors: number;
}

/**
 * Default automation configuration
 */
const DEFAULT_CONFIG: AutomationConfig = {
  enabled: true,
  intervalMinutes: 15, // Run every 15 minutes
  maxLeadsPerRun: 100,
  aggressiveMode: false, // Set to true for €1B target mode
};

let config: AutomationConfig = { ...DEFAULT_CONFIG };
let metrics: AutomationMetrics = {
  totalRuns: 0,
  lastRunAt: null,
  leadsProcessed: 0,
  emailsSent: 0,
  hotLeadsDetected: 0,
  viralCoefficient: 0,
  errors: 0,
};

let automationInterval: NodeJS.Timeout | null = null;

/**
 * Main automation loop
 */
async function runAutomationCycle(): Promise<void> {
  if (!config.enabled) {
    console.log("[AutonomousGrowth] ⏸️  Automation paused");
    return;
  }

  console.log("[AutonomousGrowth] 🤖 Starting automation cycle...");
  metrics.totalRuns++;
  metrics.lastRunAt = new Date();

  try {
    // Step 1: Process scheduled nurturing emails
    const emailResult = await processScheduledEmails();
    metrics.emailsSent += emailResult.sent;
    console.log(
      `[AutonomousGrowth] 📧 Sent ${emailResult.sent} emails, ${emailResult.failed} failed`
    );

    // Step 2: Detect and process hot leads
    const hotLeads = getHotLeads();
    metrics.hotLeadsDetected = hotLeads.length;

    for (const hotLead of hotLeads.slice(0, config.maxLeadsPerRun)) {
      // Trigger hot lead nurturing sequence
      await triggerNurturingSequence(
        hotLead.leadId,
        `lead_${hotLead.leadId}@example.com`,
        `Lead ${hotLead.leadId}`,
        "hot_lead",
        {
          score: hotLead.totalScore,
          qualification: hotLead.qualification,
        }
      );

      metrics.leadsProcessed++;
    }

    console.log(`[AutonomousGrowth] 🔥 Processed ${hotLeads.length} hot leads`);

    // Step 3: Calculate viral coefficient
    // TODO: Get real data from database
    const viralK = calculateViralCoefficient(1000, 2500, 60);
    metrics.viralCoefficient = viralK;

    if (viralK < 1.0) {
      console.log(
        `[AutonomousGrowth] ⚠️  Viral coefficient below target: ${viralK.toFixed(2)} (target: 1.5)`
      );
      // TODO: Trigger viral growth optimization
    } else {
      console.log(
        `[AutonomousGrowth] 🚀 Viral coefficient on track: ${viralK.toFixed(2)}`
      );
    }

    // Step 4: Aggressive growth mode actions
    if (config.aggressiveMode) {
      console.log("[AutonomousGrowth] ⚡ AGGRESSIVE MODE ACTIVE");

      // TODO: Implement aggressive tactics
      // - Increase referral rewards
      // - Launch viral campaigns
      // - Activate influencer outreach
      // - Optimize pricing for conversion
      // - Trigger A/B tests
    }

    console.log(
      `[AutonomousGrowth] ✅ Cycle complete. Total runs: ${metrics.totalRuns}`
    );
  } catch (error) {
    metrics.errors++;
    console.error("[AutonomousGrowth] ❌ Automation cycle failed:", error);
  }
}

/**
 * Start autonomous automation
 */
export function startAutomation(customConfig?: Partial<AutomationConfig>): void {
  if (customConfig) {
    config = { ...config, ...customConfig };
  }

  if (automationInterval) {
    console.log("[AutonomousGrowth] ⚠️  Automation already running");
    return;
  }

  console.log(
    `[AutonomousGrowth] 🚀 Starting automation (interval: ${config.intervalMinutes}min, aggressive: ${config.aggressiveMode})`
  );

  // Run immediately
  runAutomationCycle();

  // Schedule periodic runs
  automationInterval = setInterval(
    runAutomationCycle,
    config.intervalMinutes * 60 * 1000
  );
}

/**
 * Stop autonomous automation
 */
export function stopAutomation(): void {
  if (automationInterval) {
    clearInterval(automationInterval);
    automationInterval = null;
    console.log("[AutonomousGrowth] ⏹️  Automation stopped");
  }
}

/**
 * Update automation configuration
 */
export function updateConfig(newConfig: Partial<AutomationConfig>): void {
  const wasRunning = automationInterval !== null;

  if (wasRunning) {
    stopAutomation();
  }

  config = { ...config, ...newConfig };
  console.log("[AutonomousGrowth] ⚙️  Configuration updated:", config);

  if (wasRunning && config.enabled) {
    startAutomation();
  }
}

/**
 * Get current automation status
 */
export function getAutomationStatus(): {
  config: AutomationConfig;
  metrics: AutomationMetrics;
  isRunning: boolean;
  nextRunIn: number | null; // Minutes
} {
  const isRunning = automationInterval !== null;
  let nextRunIn: number | null = null;

  if (isRunning && metrics.lastRunAt) {
    const nextRun = new Date(
      metrics.lastRunAt.getTime() + config.intervalMinutes * 60 * 1000
    );
    const now = new Date();
    nextRunIn = Math.max(0, Math.round((nextRun.getTime() - now.getTime()) / 60000));
  }

  return {
    config,
    metrics,
    isRunning,
    nextRunIn,
  };
}

/**
 * Activate €1B ARR mode (maximum aggression)
 */
export function activate1BMode(): void {
  console.log("[AutonomousGrowth] 🎯 ACTIVATING €1B ARR MODE");

  updateConfig({
    enabled: true,
    intervalMinutes: 5, // Run every 5 minutes
    maxLeadsPerRun: 500,
    aggressiveMode: true,
  });

  console.log("[AutonomousGrowth] 💰 €1B ARR mode active - maximum growth velocity");
}

/**
 * Reset automation metrics
 */
export function resetMetrics(): void {
  metrics = {
    totalRuns: 0,
    lastRunAt: null,
    leadsProcessed: 0,
    emailsSent: 0,
    hotLeadsDetected: 0,
    viralCoefficient: 0,
    errors: 0,
  };
  console.log("[AutonomousGrowth] 🔄 Metrics reset");
}

/**
 * Get growth projection
 */
export function getGrowthProjection(
  currentUsers: number,
  viralK: number,
  days: number
): {
  projectedUsers: number;
  projectedRevenue: number;
  daysTo1B: number;
  dailyGrowthRate: number;
} {
  // Exponential growth formula: N(t) = N0 * K^t
  const cycles = Math.floor(days / 7); // Weekly cycles
  const projectedUsers = Math.round(currentUsers * Math.pow(viralK, cycles));

  // Assume average revenue per user (ARPU) of €50/month
  const arpu = 50;
  const projectedRevenue = projectedUsers * arpu * 12; // Annual revenue

  // Calculate days to €1B ARR
  const targetRevenue = 1_000_000_000;
  let daysTo1B = 0;

  if (viralK > 1.0) {
    // Solve: targetRevenue = currentUsers * arpu * 12 * K^(days/7)
    const targetUsers = targetRevenue / (arpu * 12);
    const cyclesNeeded = Math.log(targetUsers / currentUsers) / Math.log(viralK);
    daysTo1B = Math.ceil(cyclesNeeded * 7);
  } else {
    daysTo1B = Infinity;
  }

  const dailyGrowthRate = Math.pow(viralK, 1 / 7) - 1;

  return {
    projectedUsers,
    projectedRevenue,
    daysTo1B,
    dailyGrowthRate: dailyGrowthRate * 100, // Percentage
  };
}

console.log("[AutonomousGrowth] ✅ Engine initialized (stopped by default)");
console.log("[AutonomousGrowth] 💡 Call startAutomation() or activate1BMode() to begin");
