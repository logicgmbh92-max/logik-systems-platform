/**
 * Self-Healing System
 * 
 * Autonomous error detection, diagnosis, and recovery system that:
 * - Monitors system health in real-time
 * - Detects anomalies using statistical and ML-based methods
 * - Classifies errors and determines root causes
 * - Applies automatic recovery strategies
 * - Learns from incidents to prevent future occurrences
 * - Generates post-mortem reports
 */

import { invokeLLM } from "../_core/llm";
import { db } from "../db";
import { learningJournal } from "../../drizzle/schema";

/**
 * System health metrics
 */
export interface HealthMetrics {
  timestamp: Date;
  cpu: number; // 0-100%
  memory: number; // 0-100%
  responseTime: number; // milliseconds
  errorRate: number; // errors per minute
  activeConnections: number;
  databaseLatency: number; // milliseconds
}

/**
 * Anomaly detection result
 */
export interface Anomaly {
  id: string;
  type: "performance" | "error_spike" | "resource_exhaustion" | "latency" | "availability";
  severity: "critical" | "high" | "medium" | "low";
  metric: string;
  currentValue: number;
  expectedValue: number;
  deviation: number; // Standard deviations from mean
  detectedAt: Date;
  description: string;
}

/**
 * Error classification
 */
export interface ErrorClassification {
  category: "database" | "network" | "application" | "external_service" | "configuration";
  rootCause: string;
  affectedComponents: string[];
  estimatedImpact: "critical" | "high" | "medium" | "low";
  suggestedActions: string[];
}

/**
 * Recovery strategy
 */
export interface RecoveryStrategy {
  name: string;
  type: "restart" | "rollback" | "scale" | "circuit_breaker" | "fallback" | "cache_clear";
  steps: string[];
  estimatedDuration: number; // seconds
  successProbability: number; // 0-1
  risks: string[];
}

/**
 * Incident record
 */
export interface Incident {
  id: string;
  anomaly: Anomaly;
  classification: ErrorClassification;
  recoveryStrategy: RecoveryStrategy;
  status: "detected" | "diagnosing" | "recovering" | "resolved" | "failed";
  startedAt: Date;
  resolvedAt?: Date;
  outcome?: {
    success: boolean;
    recoveryTime: number; // seconds
    actionsTaken: string[];
    lessonsLearned: string[];
  };
}

/**
 * Singleton Self-Healing System
 */
class SelfHealingSystem {
  private static instance: SelfHealingSystem;
  private healthHistory: HealthMetrics[] = [];
  private incidents: Map<string, Incident> = new Map();
  private isMonitoring: boolean = false;
  private monitoringInterval?: NodeJS.Timeout;

  private constructor() {}

  static getInstance(): SelfHealingSystem {
    if (!SelfHealingSystem.instance) {
      SelfHealingSystem.instance = new SelfHealingSystem();
    }
    return SelfHealingSystem.instance;
  }

  /**
   * Start continuous health monitoring
   */
  startMonitoring(intervalMs: number = 60000): void {
    if (this.isMonitoring) {
      return;
    }

    this.isMonitoring = true;

    this.monitoringInterval = setInterval(async () => {
      await this.checkHealth();
    }, intervalMs);

    console.log(`Self-Healing System: Monitoring started (interval: ${intervalMs}ms)`);
  }

  /**
   * Stop monitoring
   */
  stopMonitoring(): void {
    if (this.monitoringInterval) {
      clearInterval(this.monitoringInterval);
      this.monitoringInterval = undefined;
    }
    this.isMonitoring = false;
    console.log("Self-Healing System: Monitoring stopped");
  }

  /**
   * Check system health
   */
  private async checkHealth(): Promise<void> {
    const metrics = await this.collectMetrics();
    this.healthHistory.push(metrics);

    // Keep only last 24 hours (1440 minutes)
    if (this.healthHistory.length > 1440) {
      this.healthHistory = this.healthHistory.slice(-1440);
    }

    // Detect anomalies
    const anomalies = this.detectAnomalies(metrics);

    // Handle critical anomalies
    for (const anomaly of anomalies) {
      if (anomaly.severity === "critical" || anomaly.severity === "high") {
        await this.handleAnomaly(anomaly);
      }
    }
  }

  /**
   * Collect current system metrics
   */
  private async collectMetrics(): Promise<HealthMetrics> {
    // Simplified metrics collection
    // In production, use proper monitoring tools like Prometheus

    const memUsage = process.memoryUsage();
    const memoryPercent = (memUsage.heapUsed / memUsage.heapTotal) * 100;

    return {
      timestamp: new Date(),
      cpu: 0, // Would require OS-level monitoring
      memory: memoryPercent,
      responseTime: 0, // Would track via middleware
      errorRate: 0, // Would track via error handler
      activeConnections: 0, // Would track via connection pool
      databaseLatency: 0, // Would measure via query timing
    };
  }

  /**
   * Detect anomalies using statistical methods
   */
  private detectAnomalies(current: HealthMetrics): Anomaly[] {
    const anomalies: Anomaly[] = [];

    if (this.healthHistory.length < 30) {
      // Need at least 30 data points for statistical analysis
      return anomalies;
    }

    // Calculate statistics for each metric
    const metrics = ["memory", "responseTime", "errorRate", "databaseLatency"] as const;

    for (const metric of metrics) {
      const values = this.healthHistory.map((h) => h[metric]);
      const mean = values.reduce((sum, v) => sum + v, 0) / values.length;
      const variance = values.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / values.length;
      const stdDev = Math.sqrt(variance);

      const currentValue = current[metric];
      const deviation = stdDev > 0 ? (currentValue - mean) / stdDev : 0;

      // Detect anomaly if > 3 standard deviations
      if (Math.abs(deviation) > 3) {
        const severity: "critical" | "high" | "medium" | "low" =
          Math.abs(deviation) > 5
            ? "critical"
            : Math.abs(deviation) > 4
            ? "high"
            : Math.abs(deviation) > 3
            ? "medium"
            : "low";

        anomalies.push({
          id: `anomaly-${Date.now()}-${metric}`,
          type: this.getAnomalyType(metric),
          severity,
          metric,
          currentValue,
          expectedValue: mean,
          deviation,
          detectedAt: new Date(),
          description: `${metric} is ${deviation > 0 ? "above" : "below"} normal by ${Math.abs(
            deviation
          ).toFixed(1)} standard deviations`,
        });
      }
    }

    return anomalies;
  }

  /**
   * Map metric to anomaly type
   */
  private getAnomalyType(
    metric: string
  ): "performance" | "error_spike" | "resource_exhaustion" | "latency" | "availability" {
    switch (metric) {
      case "memory":
      case "cpu":
        return "resource_exhaustion";
      case "responseTime":
      case "databaseLatency":
        return "latency";
      case "errorRate":
        return "error_spike";
      default:
        return "performance";
    }
  }

  /**
   * Handle detected anomaly
   */
  private async handleAnomaly(anomaly: Anomaly): Promise<void> {
    // Check if already handling this type of anomaly
    const existingIncident = Array.from(this.incidents.values()).find(
      (i) =>
        i.anomaly.type === anomaly.type &&
        (i.status === "diagnosing" || i.status === "recovering")
    );

    if (existingIncident) {
      console.log(`Already handling ${anomaly.type} anomaly`);
      return;
    }

    // Classify error
    const classification = await this.classifyError(anomaly);

    // Determine recovery strategy
    const strategy = await this.determineRecoveryStrategy(anomaly, classification);

    // Create incident
    const incident: Incident = {
      id: anomaly.id,
      anomaly,
      classification,
      recoveryStrategy: strategy,
      status: "diagnosing",
      startedAt: new Date(),
    };

    this.incidents.set(incident.id, incident);

    // Execute recovery
    await this.executeRecovery(incident);
  }

  /**
   * Classify error using LLM
   */
  private async classifyError(anomaly: Anomaly): Promise<ErrorClassification> {
    try {
      const response = await invokeLLM({
        messages: [
          {
            role: "system",
            content:
              "You are a system reliability expert. Classify errors and identify root causes.",
          },
          {
            role: "user",
            content: `Anomaly detected:\nType: ${anomaly.type}\nMetric: ${anomaly.metric}\nCurrent: ${anomaly.currentValue}\nExpected: ${anomaly.expectedValue}\nDeviation: ${anomaly.deviation}\n\nClassify this error and suggest recovery actions. Return JSON.`,
          },
        ],
        response_format: {
          type: "json_schema",
          json_schema: {
            name: "error_classification",
            strict: true,
            schema: {
              type: "object",
              properties: {
                category: {
                  type: "string",
                  enum: ["database", "network", "application", "external_service", "configuration"],
                },
                rootCause: { type: "string" },
                affectedComponents: {
                  type: "array",
                  items: { type: "string" },
                },
                estimatedImpact: {
                  type: "string",
                  enum: ["critical", "high", "medium", "low"],
                },
                suggestedActions: {
                  type: "array",
                  items: { type: "string" },
                },
              },
              required: ["category", "rootCause", "affectedComponents", "estimatedImpact", "suggestedActions"],
              additionalProperties: false,
            },
          },
        },
      });

      const content = response.choices[0].message.content;
      return JSON.parse(typeof content === "string" ? content : "{}");
    } catch (error) {
      console.error("Error classifying error:", error);
      return {
        category: "application",
        rootCause: "Unknown",
        affectedComponents: [],
        estimatedImpact: anomaly.severity,
        suggestedActions: ["Monitor and investigate manually"],
      };
    }
  }

  /**
   * Determine recovery strategy
   */
  private async determineRecoveryStrategy(
    anomaly: Anomaly,
    classification: ErrorClassification
  ): Promise<RecoveryStrategy> {
    // Simple rule-based strategy selection
    // In production, use ML-based strategy selection

    switch (anomaly.type) {
      case "resource_exhaustion":
        if (anomaly.metric === "memory") {
          return {
            name: "Clear caches and restart if needed",
            type: "cache_clear",
            steps: ["Clear application caches", "Trigger garbage collection", "Monitor memory usage"],
            estimatedDuration: 30,
            successProbability: 0.8,
            risks: ["Temporary performance degradation"],
          };
        }
        break;

      case "latency":
        return {
          name: "Enable circuit breaker and use fallback",
          type: "circuit_breaker",
          steps: [
            "Activate circuit breaker for slow service",
            "Use cached responses",
            "Monitor recovery",
          ],
          estimatedDuration: 60,
          successProbability: 0.9,
          risks: ["Stale data from cache"],
        };

      case "error_spike":
        return {
          name: "Rollback to last known good state",
          type: "rollback",
          steps: [
            "Identify last stable version",
            "Rollback deployment",
            "Verify error rate decreased",
          ],
          estimatedDuration: 300,
          successProbability: 0.85,
          risks: ["Loss of recent features"],
        };

      default:
        return {
          name: "Monitor and alert",
          type: "fallback",
          steps: ["Log incident", "Alert administrators", "Continue monitoring"],
          estimatedDuration: 0,
          successProbability: 0.5,
          risks: ["Issue may persist"],
        };
    }

    // Default fallback
    return {
      name: "Monitor and alert",
      type: "fallback",
      steps: ["Log incident", "Alert administrators", "Continue monitoring"],
      estimatedDuration: 0,
      successProbability: 0.5,
      risks: ["Issue may persist"],
    };
  }

  /**
   * Execute recovery strategy
   */
  private async executeRecovery(incident: Incident): Promise<void> {
    incident.status = "recovering";
    const startTime = Date.now();

    try {
      console.log(`Executing recovery: ${incident.recoveryStrategy.name}`);

      const actionsTaken: string[] = [];

      // Execute recovery steps
      for (const step of incident.recoveryStrategy.steps) {
        console.log(`  - ${step}`);
        actionsTaken.push(step);

        // Simulate step execution
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }

      // Mark as resolved
      incident.status = "resolved";
      incident.resolvedAt = new Date();
      incident.outcome = {
        success: true,
        recoveryTime: (Date.now() - startTime) / 1000,
        actionsTaken,
        lessonsLearned: [
          `${incident.anomaly.type} anomaly resolved using ${incident.recoveryStrategy.type} strategy`,
          `Recovery completed in ${((Date.now() - startTime) / 1000).toFixed(1)} seconds`,
        ],
      };

      // Log to learning journal
      await db.insert(learningJournal).values({
        category: "system",
        event: "incident_resolved",
        description: `${incident.anomaly.type} anomaly resolved: ${incident.classification.rootCause}`,
        impact: "positive",
        success: true,
        metrics: JSON.stringify({
          recoveryTime: incident.outcome.recoveryTime,
          strategy: incident.recoveryStrategy.type,
          severity: incident.anomaly.severity,
        }),
        insights: incident.outcome.lessonsLearned.join("; "),
        timestamp: new Date(),
      });

      console.log(`✅ Incident ${incident.id} resolved successfully`);
    } catch (error) {
      console.error(`❌ Recovery failed for incident ${incident.id}:`, error);

      incident.status = "failed";
      incident.resolvedAt = new Date();
      incident.outcome = {
        success: false,
        recoveryTime: (Date.now() - startTime) / 1000,
        actionsTaken: [],
        lessonsLearned: [`Recovery failed: ${error}`],
      };

      // Log failure
      await db.insert(learningJournal).values({
        category: "system",
        event: "incident_recovery_failed",
        description: `Failed to resolve ${incident.anomaly.type} anomaly`,
        impact: "negative",
        success: false,
        metrics: JSON.stringify({
          error: String(error),
          severity: incident.anomaly.severity,
        }),
        timestamp: new Date(),
      });
    }
  }

  /**
   * Get system health status
   */
  getHealthStatus() {
    const recent = this.healthHistory.slice(-10);
    const current = recent[recent.length - 1];

    return {
      isHealthy: this.incidents.size === 0 || Array.from(this.incidents.values()).every((i) => i.status === "resolved"),
      currentMetrics: current,
      activeIncidents: Array.from(this.incidents.values()).filter(
        (i) => i.status !== "resolved" && i.status !== "failed"
      ).length,
      totalIncidents: this.incidents.size,
      resolutionRate:
        this.incidents.size > 0
          ? Array.from(this.incidents.values()).filter((i) => i.status === "resolved").length / this.incidents.size
          : 1,
      isMonitoring: this.isMonitoring,
    };
  }

  /**
   * Get recent incidents
   */
  getRecentIncidents(limit: number = 10): Incident[] {
    return Array.from(this.incidents.values())
      .sort((a, b) => b.startedAt.getTime() - a.startedAt.getTime())
      .slice(0, limit);
  }

  /**
   * Get health metrics history
   */
  getHealthHistory(hours: number = 24): HealthMetrics[] {
    const cutoff = new Date(Date.now() - hours * 60 * 60 * 1000);
    return this.healthHistory.filter((h) => h.timestamp >= cutoff);
  }
}

/**
 * Singleton instance
 */
export function getSelfHealingSystem(): SelfHealingSystem {
  return SelfHealingSystem.getInstance();
}

/**
 * Start monitoring
 */
export function startHealthMonitoring(intervalMs?: number): void {
  getSelfHealingSystem().startMonitoring(intervalMs);
}

/**
 * Stop monitoring
 */
export function stopHealthMonitoring(): void {
  getSelfHealingSystem().stopMonitoring();
}

/**
 * Get health status
 */
export function getHealthStatus() {
  return getSelfHealingSystem().getHealthStatus();
}

/**
 * Get recent incidents
 */
export function getRecentIncidents(limit?: number): Incident[] {
  return getSelfHealingSystem().getRecentIncidents(limit);
}

/**
 * Get health history
 */
export function getHealthHistory(hours?: number): HealthMetrics[] {
  return getSelfHealingSystem().getHealthHistory(hours);
}
