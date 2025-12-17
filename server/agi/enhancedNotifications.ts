/**
 * Enhanced Notification System for Autonomous Mode
 * 
 * Sends real-time alerts for critical autonomous actions:
 * - Large budget allocations
 * - Circuit breaker triggers
 * - Daily limit warnings
 * - A/B test winners
 * - Strategy optimizations
 */

import { sendOwnerAlert } from "../ownerAlerts";
import { getAutonomousStats, getAutonomousConfig } from "./autonomousSelfRunningMode";
import { Decision } from "./autonomousDecisionEngine";

// Notification preferences
interface NotificationPreferences {
  criticalDecisions: boolean; // Budget > €1000
  circuitBreaker: boolean;
  dailyLimitWarning: boolean; // 80% reached
  abTestWinner: boolean;
  strategyOptimization: boolean;
  allDecisions: boolean; // Every decision (verbose)
}

// Default preferences
const defaultPreferences: NotificationPreferences = {
  criticalDecisions: true,
  circuitBreaker: true,
  dailyLimitWarning: true,
  abTestWinner: true,
  strategyOptimization: true,
  allDecisions: false, // Too verbose by default
};

let currentPreferences: NotificationPreferences = { ...defaultPreferences };

// Tracking for warnings (to avoid spam)
const warningsSent = {
  emailLimit: false,
  linkedInLimit: false,
  budgetLimit: false,
};

/**
 * Notify about critical decision
 */
export async function notifyCriticalDecision(decision: Decision): Promise<void> {
  if (!currentPreferences.criticalDecisions) return;

  // Only notify if budget > €1000 or urgency is critical
  if (decision.estimatedCost < 1000 && decision.urgency !== "critical") {
    return;
  }

  await sendOwnerAlert(
    "new_lead",
    `🚨 Critical AGI Decision: ${decision.title}`,
    `AGI hat eine kritische Entscheidung getroffen!\n\n` +
    `**Typ:** ${decision.type}\n` +
    `**Confidence:** ${decision.confidence}%\n` +
    `**Urgency:** ${decision.urgency}\n\n` +
    `**Erwarteter Impact:**\n` +
    `- Revenue: €${decision.expectedImpact.revenue?.toLocaleString() || 0}\n` +
    `- Customers: ${decision.expectedImpact.customers || 0}\n` +
    `- Conversion: ${decision.expectedImpact.conversion || 0}%\n\n` +
    `**Kosten:** €${decision.estimatedCost.toLocaleString()}\n\n` +
    `**Required Actions:**\n${decision.requiredActions.map((a, i) => `${i + 1}. ${a}`).join("\n")}\n\n` +
    `Status: ${decision.status === "executed" ? "✅ Ausgeführt" : "⏳ Pending"}`
  );
}

/**
 * Notify about all decisions (if enabled)
 */
export async function notifyDecision(decision: Decision): Promise<void> {
  if (!currentPreferences.allDecisions) return;

  await sendOwnerAlert(
    "new_lead",
    `🤖 AGI Decision: ${decision.title}`,
    `AGI Entscheidung:\n\n` +
    `**Typ:** ${decision.type}\n` +
    `**Confidence:** ${decision.confidence}%\n` +
    `**Kosten:** €${decision.estimatedCost}\n` +
    `**Status:** ${decision.status}`
  );
}

/**
 * Notify about circuit breaker trigger
 */
export async function notifyCircuitBreaker(errors: number, lastError?: string): Promise<void> {
  if (!currentPreferences.circuitBreaker) return;

  await sendOwnerAlert(
    "security_alert",
    "🔴 Circuit Breaker Triggered!",
    `AGI System hat den Circuit Breaker ausgelöst!\n\n` +
    `**Fehleranzahl:** ${errors}\n` +
    `**Letzter Fehler:** ${lastError || "Unknown"}\n\n` +
    `Alle autonomen Aktionen sind pausiert.\n` +
    `Cooldown: 5 Minuten\n\n` +
    `Bitte überprüfen Sie die Logs und beheben Sie das Problem.`
  );
}

/**
 * Check and notify about daily limit warnings
 */
export async function checkDailyLimitWarnings(): Promise<void> {
  if (!currentPreferences.dailyLimitWarning) return;

  const stats = getAutonomousStats();
  const config = getAutonomousConfig();

  // Email limit warning (80%)
  const emailUsage = (stats.emailsSent / config.safetyLimits.maxEmailsPerDay) * 100;
  if (emailUsage >= 80 && !warningsSent.emailLimit) {
    await sendOwnerAlert(
      "system_error",
      "⚠️ Email Limit Warning",
      `Email-Limit bald erreicht!\n\n` +
      `**Gesendet:** ${stats.emailsSent}\n` +
      `**Limit:** ${config.safetyLimits.maxEmailsPerDay}\n` +
      `**Usage:** ${emailUsage.toFixed(1)}%\n\n` +
      `Das System wird bei 100% keine weiteren Emails senden.`
    );
    warningsSent.emailLimit = true;
  }

  // LinkedIn limit warning (80%)
  const linkedInUsage = (stats.linkedInConnections / config.safetyLimits.maxLinkedInConnectionsPerDay) * 100;
  if (linkedInUsage >= 80 && !warningsSent.linkedInLimit) {
    await sendOwnerAlert(
      "system_error",
      "⚠️ LinkedIn Limit Warning",
      `LinkedIn-Limit bald erreicht!\n\n` +
      `**Connections:** ${stats.linkedInConnections}\n` +
      `**Limit:** ${config.safetyLimits.maxLinkedInConnectionsPerDay}\n` +
      `**Usage:** ${linkedInUsage.toFixed(1)}%\n\n` +
      `Das System wird bei 100% keine weiteren Connections senden.`
    );
    warningsSent.linkedInLimit = true;
  }

  // Budget limit warning (80%)
  const budgetUsage = (stats.budgetSpent / config.safetyLimits.maxDailyBudget) * 100;
  if (budgetUsage >= 80 && !warningsSent.budgetLimit) {
    await sendOwnerAlert(
      "system_error",
      "⚠️ Budget Limit Warning",
      `Tagesbudget bald erreicht!\n\n` +
      `**Ausgegeben:** €${stats.budgetSpent.toLocaleString()}\n` +
      `**Limit:** €${config.safetyLimits.maxDailyBudget.toLocaleString()}\n` +
      `**Usage:** ${budgetUsage.toFixed(1)}%\n\n` +
      `Das System wird bei 100% keine weiteren Budget-Entscheidungen treffen.`
    );
    warningsSent.budgetLimit = true;
  }
}

/**
 * Reset daily warning flags (called at midnight)
 */
export function resetDailyWarnings(): void {
  warningsSent.emailLimit = false;
  warningsSent.linkedInLimit = false;
  warningsSent.budgetLimit = false;
}

/**
 * Notify about A/B test winner
 */
export async function notifyABTestWinner(
  testId: string,
  winner: "A" | "B",
  variantName: string,
  conversionRate: number,
  confidence: number
): Promise<void> {
  if (!currentPreferences.abTestWinner) return;

  await sendOwnerAlert(
    "new_lead",
    `🏆 A/B Test Winner: ${variantName}`,
    `A/B Test abgeschlossen!\n\n` +
    `**Test ID:** ${testId}\n` +
    `**Winner:** Variant ${winner} - ${variantName}\n` +
    `**Conversion Rate:** ${conversionRate.toFixed(2)}%\n` +
    `**Confidence:** ${confidence.toFixed(1)}%\n\n` +
    `AGI hat automatisch die Gewinner-Variante deployed.`
  );
}

/**
 * Notify about strategy optimization
 */
export async function notifyStrategyOptimization(
  scaledStrategies: string[],
  pausedStrategies: string[]
): Promise<void> {
  if (!currentPreferences.strategyOptimization) return;

  await sendOwnerAlert(
    "new_lead",
    "🔄 AGI Strategy Optimization Complete",
    `AGI hat Strategien automatisch optimiert!\n\n` +
    `📈 **SCALED (Top Performers):**\n${scaledStrategies.length > 0 ? scaledStrategies.join("\n") : "None"}\n\n` +
    `⏸️ **PAUSED/STOPPED (Underperformers):**\n${pausedStrategies.length > 0 ? pausedStrategies.join("\n") : "None"}\n\n` +
    `System optimiert sich kontinuierlich selbst.`
  );
}

/**
 * Notify about daily summary
 */
export async function notifyDailySummary(): Promise<void> {
  const stats = getAutonomousStats();
  const config = getAutonomousConfig();

  const emailUsage = ((stats.emailsSent / config.safetyLimits.maxEmailsPerDay) * 100).toFixed(1);
  const linkedInUsage = ((stats.linkedInConnections / config.safetyLimits.maxLinkedInConnectionsPerDay) * 100).toFixed(1);
  const budgetUsage = ((stats.budgetSpent / config.safetyLimits.maxDailyBudget) * 100).toFixed(1);

  await sendOwnerAlert(
    "new_lead",
    "📊 AGI Daily Summary",
    `Tägliche Zusammenfassung der autonomen Operationen:\n\n` +
    `**Entscheidungen:**\n` +
    `- Ausgeführt: ${stats.decisionsExecuted}\n` +
    `- Fehler: ${stats.errors}\n\n` +
    `**Aktivitäten:**\n` +
    `- Emails: ${stats.emailsSent} (${emailUsage}% of limit)\n` +
    `- LinkedIn: ${stats.linkedInConnections} (${linkedInUsage}% of limit)\n` +
    `- Budget: €${stats.budgetSpent.toLocaleString()} (${budgetUsage}% of limit)\n\n` +
    `**Status:**\n` +
    `- Circuit Breaker: ${stats.circuitBreakerTriggered ? "🔴 TRIGGERED" : "✅ OK"}\n` +
    `- Letzter Fehler: ${stats.lastError ? new Date(stats.lastError).toLocaleString() : "None"}\n\n` +
    `System läuft ${config.autonomyLevel}% autonom.`
  );
}

/**
 * Get notification preferences
 */
export function getNotificationPreferences(): NotificationPreferences {
  return { ...currentPreferences };
}

/**
 * Update notification preferences
 */
export function updateNotificationPreferences(preferences: Partial<NotificationPreferences>): void {
  currentPreferences = {
    ...currentPreferences,
    ...preferences,
  };
}

/**
 * Start enhanced notification monitoring
 */
export function startEnhancedNotifications(): void {
  console.log("🔔 Starting Enhanced Notification System...");

  // Check daily limit warnings every 10 minutes
  setInterval(async () => {
    await checkDailyLimitWarnings();
  }, 10 * 60 * 1000);

  // Send daily summary at 18:00
  const now = new Date();
  const next18 = new Date(now);
  next18.setHours(18, 0, 0, 0);
  if (next18 < now) {
    next18.setDate(next18.getDate() + 1);
  }
  const msUntil18 = next18.getTime() - now.getTime();

  setTimeout(() => {
    notifyDailySummary();
    // Repeat daily
    setInterval(notifyDailySummary, 24 * 60 * 60 * 1000);
  }, msUntil18);

  // Reset warnings at midnight
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const msUntilMidnight = midnight.getTime() - now.getTime();

  setTimeout(() => {
    resetDailyWarnings();
    // Repeat daily
    setInterval(resetDailyWarnings, 24 * 60 * 60 * 1000);
  }, msUntilMidnight);

  console.log("✅ Enhanced Notification System started");
  console.log("   - Daily limit warnings: Every 10 minutes");
  console.log("   - Daily summary: 18:00");
  console.log("   - Warning reset: Midnight");
}
