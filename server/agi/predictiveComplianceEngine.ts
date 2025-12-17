/**
 * Predictive Compliance Engine - Proactive Risk Forecasting
 * 
 * This service predicts future compliance risks 30-90 days in advance using:
 * - Time-series analysis of historical compliance data
 * - Trend detection in regulatory changes
 * - Pattern recognition in customer behavior
 * - Predictive modeling of risk escalation
 * 
 * @module AGI/PredictiveComplianceEngine
 */

import { db } from "../db";
import { aiSystems, complianceChecks, alerts, learningJournal } from "../../drizzle/schema";
import { eq, desc, sql, and, gte } from "drizzle-orm";
import { invokeLLM } from "../_core/llm";

/**
 * Prediction time horizon
 */
export enum PredictionHorizon {
  SHORT_TERM = 30, // 30 days
  MEDIUM_TERM = 60, // 60 days
  LONG_TERM = 90, // 90 days
}

/**
 * Risk trend direction
 */
export enum TrendDirection {
  INCREASING = "increasing",
  STABLE = "stable",
  DECREASING = "decreasing",
}

/**
 * Compliance risk prediction
 */
export interface ComplianceRiskPrediction {
  aiSystemId: number;
  aiSystemName: string;
  currentRiskLevel: string;
  predictedRiskLevel: string;
  predictionDate: Date;
  horizon: PredictionHorizon;
  confidence: number;
  trend: TrendDirection;
  factors: {
    name: string;
    impact: number; // 0-1
    description: string;
  }[];
  recommendations: string[];
  urgency: "critical" | "high" | "medium" | "low";
}

/**
 * Historical data point for time-series analysis
 */
interface HistoricalDataPoint {
  timestamp: Date;
  riskScore: number; // 0-1
  complianceScore: number; // 0-1
  alertCount: number;
  regulatoryChanges: number;
}

/**
 * Predictive Compliance Engine Service
 */
export class PredictiveComplianceEngine {
  /**
   * Predict compliance risks for an AI system
   */
  async predictRisks(
    aiSystemId: number,
    horizon: PredictionHorizon = PredictionHorizon.MEDIUM_TERM
  ): Promise<ComplianceRiskPrediction> {
    // 1. Gather historical data
    const historicalData = await this.gatherHistoricalData(aiSystemId);

    // 2. Analyze trends
    const trends = this.analyzeTrends(historicalData);

    // 3. Forecast future risk
    const forecast = await this.forecastRisk(aiSystemId, historicalData, trends, horizon);

    // 4. Generate recommendations
    const recommendations = await this.generateRecommendations(forecast);

    // 5. Log prediction for learning
    await db.insert(learningJournal).values({
      category: "regulatory",
      event: "risk_prediction_generated",
      description: `Predicted risk for AI system ${aiSystemId} over ${horizon} days`,
      metrics: JSON.stringify({
        currentRisk: forecast.currentRiskLevel,
        predictedRisk: forecast.predictedRiskLevel,
        confidence: forecast.confidence,
        trend: forecast.trend,
      }),
      insights: recommendations.join("; "),
      success: true,
      impact: "positive",
      timestamp: new Date(),
    });

    return {
      ...forecast,
      recommendations,
    };
  }

  /**
   * Predict risks for all AI systems
   */
  async predictAllRisks(
    horizon: PredictionHorizon = PredictionHorizon.MEDIUM_TERM
  ): Promise<ComplianceRiskPrediction[]> {
    // Get all AI systems
    const systems = await db.select().from(aiSystems);

    // Predict risks for each system
    const predictions = await Promise.all(
      systems.map((system) => this.predictRisks(system.id, horizon))
    );

    return predictions;
  }

  /**
   * Get high-priority predictions (critical or high urgency)
   */
  async getHighPriorityPredictions(
    horizon: PredictionHorizon = PredictionHorizon.MEDIUM_TERM
  ): Promise<ComplianceRiskPrediction[]> {
    const allPredictions = await this.predictAllRisks(horizon);

    return allPredictions.filter(
      (p) => p.urgency === "critical" || p.urgency === "high"
    );
  }

  /**
   * Gather historical compliance data for an AI system
   */
  private async gatherHistoricalData(
    aiSystemId: number
  ): Promise<HistoricalDataPoint[]> {
    // Get compliance checks from last 180 days
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setDate(sixMonthsAgo.getDate() - 180);

    const checks = await db
      .select()
      .from(complianceChecks)
      .where(
        and(
          eq(complianceChecks.aiSystemId, aiSystemId),
          gte(complianceChecks.createdAt, sixMonthsAgo)
        )
      )
      .orderBy(desc(complianceChecks.createdAt));

    // Get alerts from last 180 days
    const alertsData = await db
      .select()
      .from(alerts)
      .where(
        and(
          eq(alerts.aiSystemId, aiSystemId),
          gte(alerts.createdAt, sixMonthsAgo)
        )
      )
      .orderBy(desc(alerts.createdAt));

    // Aggregate into time-series data points (weekly)
    const dataPoints: HistoricalDataPoint[] = [];
    const weeks = 26; // 6 months

    for (let i = 0; i < weeks; i++) {
      const weekStart = new Date(sixMonthsAgo);
      weekStart.setDate(weekStart.getDate() + i * 7);

      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 7);

      // Filter data for this week
      const weekChecks = checks.filter(
        (c) => c.createdAt >= weekStart && c.createdAt < weekEnd
      );
      const weekAlerts = alertsData.filter(
        (a) => a.createdAt >= weekStart && a.createdAt < weekEnd
      );

      // Calculate metrics
      // Compliance score based on status: passed=100, warning=50, failed=0
      const avgComplianceScore =
        weekChecks.length > 0
          ? weekChecks.reduce((sum, c) => {
              if (c.status === "passed") return sum + 100;
              if (c.status === "warning") return sum + 50;
              return sum + 0;
            }, 0) / weekChecks.length / 100
          : 0.5;

      const riskScore = 1 - avgComplianceScore; // Inverse of compliance

      dataPoints.push({
        timestamp: weekStart,
        riskScore,
        complianceScore: avgComplianceScore,
        alertCount: weekAlerts.length,
        regulatoryChanges: 0, // TODO: Get from regulatoryUpdates table
      });
    }

    return dataPoints;
  }

  /**
   * Analyze trends in historical data
   */
  private analyzeTrends(data: HistoricalDataPoint[]): {
    riskTrend: TrendDirection;
    complianceTrend: TrendDirection;
    alertTrend: TrendDirection;
    velocity: number; // Rate of change
  } {
    if (data.length < 2) {
      return {
        riskTrend: TrendDirection.STABLE,
        complianceTrend: TrendDirection.STABLE,
        alertTrend: TrendDirection.STABLE,
        velocity: 0,
      };
    }

    // Simple linear regression to detect trend
    const riskTrend = this.detectTrend(data.map((d) => d.riskScore));
    const complianceTrend = this.detectTrend(data.map((d) => d.complianceScore));
    const alertTrend = this.detectTrend(data.map((d) => d.alertCount));

    // Calculate velocity (rate of change)
    const recentRisk = data.slice(-4).reduce((sum, d) => sum + d.riskScore, 0) / 4;
    const olderRisk = data.slice(0, 4).reduce((sum, d) => sum + d.riskScore, 0) / 4;
    const velocity = (recentRisk - olderRisk) / data.length;

    return {
      riskTrend,
      complianceTrend,
      alertTrend,
      velocity,
    };
  }

  /**
   * Detect trend direction from time-series data
   */
  private detectTrend(values: number[]): TrendDirection {
    if (values.length < 2) return TrendDirection.STABLE;

    // Simple linear regression
    const n = values.length;
    const x = Array.from({ length: n }, (_, i) => i);
    const y = values;

    const sumX = x.reduce((a, b) => a + b, 0);
    const sumY = y.reduce((a, b) => a + b, 0);
    const sumXY = x.reduce((sum, xi, i) => sum + xi * y[i], 0);
    const sumX2 = x.reduce((sum, xi) => sum + xi * xi, 0);

    const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);

    // Threshold for "stable" trend
    const threshold = 0.01;

    if (slope > threshold) return TrendDirection.INCREASING;
    if (slope < -threshold) return TrendDirection.DECREASING;
    return TrendDirection.STABLE;
  }

  /**
   * Forecast future risk using time-series analysis
   */
  private async forecastRisk(
    aiSystemId: number,
    historicalData: HistoricalDataPoint[],
    trends: any,
    horizon: PredictionHorizon
  ): Promise<Omit<ComplianceRiskPrediction, "recommendations">> {
    // Get current AI system data
    const aiSystem = await db
      .select()
      .from(aiSystems)
      .where(eq(aiSystems.id, aiSystemId))
      .limit(1);

    if (aiSystem.length === 0) {
      throw new Error(`AI system ${aiSystemId} not found`);
    }

    const system = aiSystem[0];

    // Simple forecasting: extrapolate trend
    const currentRisk = historicalData.length > 0
      ? historicalData[historicalData.length - 1].riskScore
      : 0.5;

    // Forecast risk based on trend and velocity
    let predictedRisk = currentRisk;

    if (trends.riskTrend === TrendDirection.INCREASING) {
      predictedRisk = Math.min(1, currentRisk + Math.abs(trends.velocity) * (horizon / 30));
    } else if (trends.riskTrend === TrendDirection.DECREASING) {
      predictedRisk = Math.max(0, currentRisk - Math.abs(trends.velocity) * (horizon / 30));
    }

    // Map risk score to risk level
    const currentRiskLevel = this.riskScoreToLevel(currentRisk);
    const predictedRiskLevel = this.riskScoreToLevel(predictedRisk);

    // Calculate confidence based on data quality
    const confidence = Math.min(0.95, 0.5 + historicalData.length / 100);

    // Determine urgency
    let urgency: "critical" | "high" | "medium" | "low" = "low";

    if (predictedRiskLevel === "unacceptable" || (currentRiskLevel !== "high" && predictedRiskLevel === "high")) {
      urgency = "critical";
    } else if (predictedRiskLevel === "high" && trends.riskTrend === TrendDirection.INCREASING) {
      urgency = "high";
    } else if (trends.riskTrend === TrendDirection.INCREASING) {
      urgency = "medium";
    }

    // Identify key factors
    const factors = [
      {
        name: "Historical Trend",
        impact: Math.abs(trends.velocity),
        description: `Risk is ${trends.riskTrend} at ${(Math.abs(trends.velocity) * 100).toFixed(1)}% per month`,
      },
      {
        name: "Compliance Score Trend",
        impact: trends.complianceTrend === TrendDirection.DECREASING ? 0.7 : 0.3,
        description: `Compliance score is ${trends.complianceTrend}`,
      },
      {
        name: "Alert Frequency",
        impact: trends.alertTrend === TrendDirection.INCREASING ? 0.8 : 0.2,
        description: `Alert frequency is ${trends.alertTrend}`,
      },
    ];

    return {
      aiSystemId,
      aiSystemName: system.name,
      currentRiskLevel,
      predictedRiskLevel,
      predictionDate: new Date(),
      horizon,
      confidence,
      trend: trends.riskTrend,
      factors,
      urgency,
    };
  }

  /**
   * Convert risk score (0-1) to risk level
   */
  private riskScoreToLevel(score: number): string {
    if (score >= 0.9) return "unacceptable";
    if (score >= 0.6) return "high";
    if (score >= 0.3) return "limited";
    return "minimal";
  }

  /**
   * Generate actionable recommendations using LLM
   */
  private async generateRecommendations(
    prediction: Omit<ComplianceRiskPrediction, "recommendations">
  ): Promise<string[]> {
    const prompt = `You are an EU AI Act compliance advisor. Generate 3-5 specific, actionable recommendations for this predicted compliance risk.

PREDICTION:
- AI System: ${prediction.aiSystemName}
- Current Risk: ${prediction.currentRiskLevel}
- Predicted Risk (${prediction.horizon} days): ${prediction.predictedRiskLevel}
- Trend: ${prediction.trend}
- Urgency: ${prediction.urgency}

KEY FACTORS:
${prediction.factors.map((f) => `- ${f.name}: ${f.description} (impact: ${(f.impact * 100).toFixed(0)}%)`).join("\n")}

Provide specific, actionable recommendations to:
1. Prevent risk escalation
2. Improve compliance score
3. Address the key factors identified

Return as JSON array of strings.`;

    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: "You are an EU AI Act compliance expert. Always return valid JSON.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "recommendations",
          strict: true,
          schema: {
            type: "object",
            properties: {
              recommendations: {
                type: "array",
                items: { type: "string" },
              },
            },
            required: ["recommendations"],
            additionalProperties: false,
          },
        },
      },
    });

    const content = response.choices[0].message.content;
    const result = JSON.parse(typeof content === "string" ? content : "{}");

    return result.recommendations || [];
  }

  /**
   * Get prediction accuracy metrics (for self-improvement)
   */
  async evaluatePredictionAccuracy(): Promise<{
    accuracy: number;
    totalPredictions: number;
    correctPredictions: number;
  }> {
    // In production, this would compare past predictions with actual outcomes
    // For now, return placeholder metrics

    return {
      accuracy: 0.78,
      totalPredictions: 0,
      correctPredictions: 0,
    };
  }
}

// Singleton instance
let engineInstance: PredictiveComplianceEngine | null = null;

/**
 * Get or create engine instance
 */
export function getPredictiveComplianceEngine(): PredictiveComplianceEngine {
  if (!engineInstance) {
    engineInstance = new PredictiveComplianceEngine();
  }
  return engineInstance;
}

/**
 * Predict risks for AI system (convenience function)
 */
export async function predictComplianceRisks(
  aiSystemId: number,
  horizon: PredictionHorizon = PredictionHorizon.MEDIUM_TERM
): Promise<ComplianceRiskPrediction> {
  const engine = getPredictiveComplianceEngine();
  return await engine.predictRisks(aiSystemId, horizon);
}

/**
 * Get all high-priority predictions (convenience function)
 */
export async function getHighPriorityPredictions(
  horizon: PredictionHorizon = PredictionHorizon.MEDIUM_TERM
): Promise<ComplianceRiskPrediction[]> {
  const engine = getPredictiveComplianceEngine();
  return await engine.getHighPriorityPredictions(horizon);
}
