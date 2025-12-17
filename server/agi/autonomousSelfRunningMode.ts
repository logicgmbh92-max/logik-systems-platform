/**
 * AGI Autonomous Self-Running Mode
 * 
 * Activates 100% autonomous operation with:
 * - Real-time scheduler intervals (1-5 minutes)
 * - Auto-execution without human approval
 * - Live webhook integration
 * - Continuous self-optimization
 * - Safety limits and circuit breakers
 */

import { sendOwnerAlert } from "../ownerAlerts";
import { notifyCircuitBreaker } from "./enhancedNotifications";

// Autonomous Mode Configuration
export interface AutonomousConfig {
  autonomyLevel: number; // 0-100%
  autoExecute: boolean;
  schedulerIntervals: {
    socialMedia: number; // milliseconds
    campaigns: number;
    leadScoring: number;
    followUp: number;
    outreach: number;
    proposals: number;
    analytics: number;
  };
  safetyLimits: {
    maxDailyBudget: number; // EUR
    maxEmailsPerDay: number;
    maxLinkedInConnectionsPerDay: number;
    maxDecisionsPerHour: number;
  };
  circuitBreakers: {
    enabled: boolean;
    errorThreshold: number; // Number of errors before triggering
    cooldownPeriod: number; // milliseconds
  };
}

// Default configuration (conservative)
const defaultConfig: AutonomousConfig = {
  autonomyLevel: 50,
  autoExecute: false,
  schedulerIntervals: {
    socialMedia: 5 * 60 * 1000, // 5 minutes
    campaigns: 5 * 60 * 1000, // 5 minutes
    leadScoring: 60 * 60 * 1000, // 1 hour
    followUp: 60 * 60 * 1000, // 1 hour
    outreach: 15 * 60 * 1000, // 15 minutes
    proposals: 2 * 60 * 60 * 1000, // 2 hours
    analytics: 60 * 60 * 1000, // 1 hour
  },
  safetyLimits: {
    maxDailyBudget: 500, // EUR
    maxEmailsPerDay: 100,
    maxLinkedInConnectionsPerDay: 50,
    maxDecisionsPerHour: 20,
  },
  circuitBreakers: {
    enabled: true,
    errorThreshold: 5,
    cooldownPeriod: 15 * 60 * 1000, // 15 minutes
  },
};

// Autonomous Self-Running Mode configuration (MAXIMUM)
const autonomousConfig: AutonomousConfig = {
  autonomyLevel: 100,
  autoExecute: true,
  schedulerIntervals: {
    socialMedia: 1 * 60 * 1000, // 1 minute (AGGRESSIVE)
    campaigns: 2 * 60 * 1000, // 2 minutes (AGGRESSIVE)
    leadScoring: 5 * 60 * 1000, // 5 minutes (REAL-TIME)
    followUp: 10 * 60 * 1000, // 10 minutes (REAL-TIME)
    outreach: 3 * 60 * 1000, // 3 minutes (MAXIMUM)
    proposals: 15 * 60 * 1000, // 15 minutes (FAST)
    analytics: 5 * 60 * 1000, // 5 minutes (REAL-TIME)
  },
  safetyLimits: {
    maxDailyBudget: 5000, // EUR (10x increase)
    maxEmailsPerDay: 1000, // 10x increase
    maxLinkedInConnectionsPerDay: 200, // 4x increase
    maxDecisionsPerHour: 100, // 5x increase
  },
  circuitBreakers: {
    enabled: true,
    errorThreshold: 10, // Higher tolerance
    cooldownPeriod: 5 * 60 * 1000, // 5 minutes (shorter cooldown)
  },
};

// Current active configuration
let activeConfig: AutonomousConfig = defaultConfig;

// Activation state
let isAutonomousModeActive = false;

// Statistics tracking
interface AutonomousStats {
  startTime: Date | null;
  decisionsExecuted: number;
  emailsSent: number;
  linkedInConnections: number;
  budgetSpent: number;
  errors: number;
  lastError: Date | null;
  circuitBreakerTriggered: boolean;
  lastCircuitBreakerReset: Date | null;
}

const stats: AutonomousStats = {
  startTime: null,
  decisionsExecuted: 0,
  emailsSent: 0,
  linkedInConnections: 0,
  budgetSpent: 0,
  errors: 0,
  lastError: null,
  circuitBreakerTriggered: false,
  lastCircuitBreakerReset: null,
};

/**
 * Activate Autonomous Self-Running Mode
 */
export function activateAutonomousMode(): void {
  console.log("🤖 ACTIVATING AUTONOMOUS SELF-RUNNING MODE...");
  
  activeConfig = autonomousConfig;
  isAutonomousModeActive = true;
  stats.startTime = new Date();
  stats.decisionsExecuted = 0;
  stats.emailsSent = 0;
  stats.linkedInConnections = 0;
  stats.budgetSpent = 0;
  stats.errors = 0;
  stats.circuitBreakerTriggered = false;
  
  console.log("✅ Autonomous Mode ACTIVATED");
  console.log(`   Autonomy Level: ${activeConfig.autonomyLevel}%`);
  console.log(`   Auto-Execute: ${activeConfig.autoExecute ? "ENABLED" : "DISABLED"}`);
  console.log(`   Social Media: Every ${activeConfig.schedulerIntervals.socialMedia / 1000}s`);
  console.log(`   Campaigns: Every ${activeConfig.schedulerIntervals.campaigns / 1000}s`);
  console.log(`   Lead Scoring: Every ${activeConfig.schedulerIntervals.leadScoring / 1000}s`);
  console.log(`   Outreach: Every ${activeConfig.schedulerIntervals.outreach / 1000}s`);
  
  // Send owner notification
  sendOwnerAlert(
    "new_lead",
    "🤖 AUTONOMOUS SELF-RUNNING MODE ACTIVATED",
    `AGI System ist jetzt im vollautonomen Selbstläufer-Modus!\n\n` +
    `⚡ **CONFIGURATION:**\n` +
    `- Autonomy Level: 100%\n` +
    `- Auto-Execute: ENABLED\n` +
    `- Safety Limits: ACTIVE\n` +
    `- Circuit Breakers: ENABLED\n\n` +
    `🚀 **SCHEDULER INTERVALS:**\n` +
    `- Social Media: Every 1 minute\n` +
    `- Campaigns: Every 2 minutes\n` +
    `- Lead Scoring: Every 5 minutes\n` +
    `- Outreach: Every 3 minutes\n` +
    `- Proposals: Every 15 minutes\n\n` +
    `💰 **SAFETY LIMITS:**\n` +
    `- Max Daily Budget: €5,000\n` +
    `- Max Emails/Day: 1,000\n` +
    `- Max LinkedIn/Day: 200\n` +
    `- Max Decisions/Hour: 100\n\n` +
    `Das System trifft jetzt alle Entscheidungen selbständig!`
  );
}

/**
 * Deactivate Autonomous Mode
 */
export function deactivateAutonomousMode(): void {
  console.log("🛑 DEACTIVATING AUTONOMOUS MODE...");
  
  activeConfig = defaultConfig;
  isAutonomousModeActive = false;
  
  console.log("✅ Autonomous Mode DEACTIVATED");
  console.log("   Reverted to default configuration");
  
  // Send owner notification
  sendOwnerAlert(
    "new_lead",
    "🛑 AUTONOMOUS MODE DEACTIVATED",
    `AGI System wurde in den Standard-Modus zurückgesetzt.\n\n` +
    `Autonomy Level: 50%\n` +
    `Auto-Execute: DISABLED\n\n` +
    `Alle Entscheidungen erfordern jetzt menschliche Genehmigung.`
  );
}

/**
 * Get current configuration
 */
export function getAutonomousConfig(): AutonomousConfig {
  return activeConfig;
}

/**
 * Check if autonomous mode is active
 */
export function isAutonomous(): boolean {
  return isAutonomousModeActive;
}

/**
 * Get current statistics
 */
export function getAutonomousStats(): AutonomousStats {
  return { ...stats };
}

/**
 * Check if action is allowed based on safety limits
 */
export function isActionAllowed(action: {
  type: "email" | "linkedin" | "decision" | "budget";
  amount?: number;
}): { allowed: boolean; reason?: string } {
  // Check circuit breaker
  if (stats.circuitBreakerTriggered) {
    const timeSinceReset = stats.lastCircuitBreakerReset 
      ? Date.now() - stats.lastCircuitBreakerReset.getTime()
      : 0;
    
    if (timeSinceReset < activeConfig.circuitBreakers.cooldownPeriod) {
      return {
        allowed: false,
        reason: `Circuit breaker active. Cooldown: ${Math.ceil((activeConfig.circuitBreakers.cooldownPeriod - timeSinceReset) / 1000)}s remaining`,
      };
    } else {
      // Reset circuit breaker
      stats.circuitBreakerTriggered = false;
      stats.errors = 0;
      console.log("✅ Circuit breaker reset");
    }
  }
  
  // Check safety limits
  switch (action.type) {
    case "email":
      if (stats.emailsSent >= activeConfig.safetyLimits.maxEmailsPerDay) {
        return {
          allowed: false,
          reason: `Daily email limit reached (${activeConfig.safetyLimits.maxEmailsPerDay})`,
        };
      }
      break;
    
    case "linkedin":
      if (stats.linkedInConnections >= activeConfig.safetyLimits.maxLinkedInConnectionsPerDay) {
        return {
          allowed: false,
          reason: `Daily LinkedIn limit reached (${activeConfig.safetyLimits.maxLinkedInConnectionsPerDay})`,
        };
      }
      break;
    
    case "budget":
      const newBudget = stats.budgetSpent + (action.amount || 0);
      if (newBudget > activeConfig.safetyLimits.maxDailyBudget) {
        return {
          allowed: false,
          reason: `Daily budget limit would be exceeded (€${activeConfig.safetyLimits.maxDailyBudget})`,
        };
      }
      break;
    
    case "decision":
      // Check decisions per hour
      const oneHourAgo = Date.now() - 60 * 60 * 1000;
      const recentDecisions = stats.startTime && stats.startTime.getTime() > oneHourAgo
        ? stats.decisionsExecuted
        : 0;
      
      if (recentDecisions >= activeConfig.safetyLimits.maxDecisionsPerHour) {
        return {
          allowed: false,
          reason: `Hourly decision limit reached (${activeConfig.safetyLimits.maxDecisionsPerHour})`,
        };
      }
      break;
  }
  
  return { allowed: true };
}

/**
 * Record action execution
 */
export function recordAction(action: {
  type: "email" | "linkedin" | "decision" | "budget";
  amount?: number;
  success: boolean;
  error?: string;
}): void {
  if (action.success) {
    switch (action.type) {
      case "email":
        stats.emailsSent++;
        break;
      case "linkedin":
        stats.linkedInConnections++;
        break;
      case "decision":
        stats.decisionsExecuted++;
        break;
      case "budget":
        stats.budgetSpent += action.amount || 0;
        break;
    }
  } else {
    stats.errors++;
    stats.lastError = new Date();
    
    console.error(`❌ Action failed: ${action.type} - ${action.error}`);
    
    // Check circuit breaker
    if (activeConfig.circuitBreakers.enabled && 
        stats.errors >= activeConfig.circuitBreakers.errorThreshold) {
      stats.circuitBreakerTriggered = true;
      stats.lastCircuitBreakerReset = new Date();
      
      console.error(`🔴 CIRCUIT BREAKER TRIGGERED! ${stats.errors} errors detected`);
      console.error(`   Cooldown period: ${activeConfig.circuitBreakers.cooldownPeriod / 1000}s`);
      
      // Send alert via enhanced notifications
      notifyCircuitBreaker(stats.errors, action.error);
    }
  }
}

/**
 * Reset daily statistics (should be called at midnight)
 */
export function resetDailyStats(): void {
  console.log("🔄 Resetting daily statistics...");
  
  stats.emailsSent = 0;
  stats.linkedInConnections = 0;
  stats.budgetSpent = 0;
  
  console.log("✅ Daily stats reset");
}

/**
 * Emergency stop - immediately halt all autonomous operations
 */
export function emergencyStop(): void {
  console.log("🚨 EMERGENCY STOP TRIGGERED!");
  
  deactivateAutonomousMode();
  stats.circuitBreakerTriggered = true;
  stats.lastCircuitBreakerReset = new Date();
  
  sendOwnerAlert(
    "security_alert",
    "🚨 EMERGENCY STOP ACTIVATED",
    `AGI System wurde durch Emergency Stop angehalten!\n\n` +
    `Alle autonomen Operationen sind gestoppt.\n` +
    `Manuelle Intervention erforderlich.`
  );
}
