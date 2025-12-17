/**
 * Continuous Learning & Self-Optimization Engine
 * 
 * Enables the AGI system to learn from outcomes and optimize itself automatically:
 * - A/B test auto-winner selection
 * - Performance-based strategy adjustment
 * - Feedback loop for all actions
 * - Self-optimization algorithms
 */

import { isAutonomous } from "./autonomousSelfRunningMode";
import { getExecutedDecisions, Decision } from "./autonomousDecisionEngine";
import { sendOwnerAlert } from "../ownerAlerts";
import { notifyABTestWinner, notifyStrategyOptimization } from "./enhancedNotifications";
import { invokeLLM } from "../_core/llm";

// Learning metrics
interface LearningMetrics {
  totalDecisions: number;
  successfulDecisions: number;
  failedDecisions: number;
  successRate: number;
  averageConfidence: number;
  averageImpact: {
    revenue: number;
    customers: number;
    conversion: number;
  };
  topPerformingStrategies: string[];
  underperformingStrategies: string[];
}

// A/B Test result
interface ABTestResult {
  testId: string;
  variantA: {
    name: string;
    conversions: number;
    impressions: number;
    conversionRate: number;
  };
  variantB: {
    name: string;
    conversions: number;
    impressions: number;
    conversionRate: number;
  };
  winner: "A" | "B" | "tie";
  confidence: number; // Statistical confidence %
  createdAt: Date;
  completedAt?: Date;
}

// Strategy performance
interface StrategyPerformance {
  strategy: string;
  executions: number;
  successes: number;
  failures: number;
  successRate: number;
  averageImpact: number;
  trend: "improving" | "declining" | "stable";
  recommendation: "scale" | "optimize" | "pause" | "stop";
}

// In-memory storage
const abTests: ABTestResult[] = [];
const strategyPerformance: Map<string, StrategyPerformance> = new Map();
const learningHistory: LearningMetrics[] = [];

/**
 * Analyze decision outcomes and extract learning
 */
export async function analyzeDecisionOutcomes(): Promise<LearningMetrics> {
  const decisions = getExecutedDecisions(100); // Last 100 decisions
  
  if (decisions.length === 0) {
    return {
      totalDecisions: 0,
      successfulDecisions: 0,
      failedDecisions: 0,
      successRate: 0,
      averageConfidence: 0,
      averageImpact: { revenue: 0, customers: 0, conversion: 0 },
      topPerformingStrategies: [],
      underperformingStrategies: [],
    };
  }
  
  const successful = decisions.filter((d) => d.result?.success);
  const failed = decisions.filter((d) => !d.result?.success);
  
  const avgConfidence = decisions.reduce((sum, d) => sum + d.confidence, 0) / decisions.length;
  
  const avgRevenue = successful.reduce((sum, d) => sum + (d.result?.actualImpact?.revenue || 0), 0) / successful.length || 0;
  const avgCustomers = successful.reduce((sum, d) => sum + (d.result?.actualImpact?.customers || 0), 0) / successful.length || 0;
  const avgConversion = successful.reduce((sum, d) => sum + (d.result?.actualImpact?.conversion || 0), 0) / successful.length || 0;
  
  // Update strategy performance
  decisions.forEach((decision) => {
    const strategy = decision.type;
    const existing = strategyPerformance.get(strategy) || {
      strategy,
      executions: 0,
      successes: 0,
      failures: 0,
      successRate: 0,
      averageImpact: 0,
      trend: "stable" as const,
      recommendation: "optimize" as const,
    };
    
    existing.executions++;
    if (decision.result?.success) {
      existing.successes++;
    } else {
      existing.failures++;
    }
    existing.successRate = (existing.successes / existing.executions) * 100;
    
    strategyPerformance.set(strategy, existing);
  });
  
  // Determine top and underperforming strategies
  const strategies = Array.from(strategyPerformance.values());
  strategies.sort((a, b) => b.successRate - a.successRate);
  
  const topPerforming = strategies.slice(0, 3).map((s) => s.strategy);
  const underperforming = strategies.slice(-3).map((s) => s.strategy);
  
  const metrics: LearningMetrics = {
    totalDecisions: decisions.length,
    successfulDecisions: successful.length,
    failedDecisions: failed.length,
    successRate: (successful.length / decisions.length) * 100,
    averageConfidence: avgConfidence,
    averageImpact: {
      revenue: avgRevenue,
      customers: avgCustomers,
      conversion: avgConversion,
    },
    topPerformingStrategies: topPerforming,
    underperformingStrategies: underperforming,
  };
  
  learningHistory.push(metrics);
  
  return metrics;
}

/**
 * Auto-select A/B test winner based on statistical significance
 */
export async function autoSelectABTestWinner(testId: string): Promise<ABTestResult | null> {
  const test = abTests.find((t) => t.testId === testId);
  
  if (!test) {
    console.error(`❌ A/B test not found: ${testId}`);
    return null;
  }
  
  // Calculate conversion rates
  const rateA = test.variantA.conversions / test.variantA.impressions;
  const rateB = test.variantB.conversions / test.variantB.impressions;
  
  // Simple statistical significance check (Z-test approximation)
  const pooledRate = (test.variantA.conversions + test.variantB.conversions) / 
                     (test.variantA.impressions + test.variantB.impressions);
  
  const seA = Math.sqrt(pooledRate * (1 - pooledRate) / test.variantA.impressions);
  const seB = Math.sqrt(pooledRate * (1 - pooledRate) / test.variantB.impressions);
  const seDiff = Math.sqrt(seA * seA + seB * seB);
  
  const zScore = Math.abs(rateA - rateB) / seDiff;
  const confidence = (1 - 2 * (1 - normalCDF(zScore))) * 100; // Two-tailed test
  
  // Determine winner (95% confidence threshold)
  let winner: "A" | "B" | "tie" = "tie";
  if (confidence >= 95) {
    winner = rateA > rateB ? "A" : "B";
  }
  
  test.winner = winner;
  test.confidence = confidence;
  test.completedAt = new Date();
  
  console.log(`✅ A/B Test ${testId} completed: Winner = ${winner} (${confidence.toFixed(1)}% confidence)`);
  
  // Auto-execute winner if autonomous mode is active
  if (isAutonomous() && winner !== "tie") {
    const winningVariant = winner === "A" ? test.variantA : test.variantB;
    console.log(`🚀 Auto-deploying winning variant: ${winningVariant.name}`);
    
    await notifyABTestWinner(
      testId,
      winner,
      winningVariant.name,
      (winningVariant.conversions / winningVariant.impressions) * 100,
      confidence
    );
  }
  
  return test;
}

/**
 * Normal CDF approximation (for Z-test)
 */
function normalCDF(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp(-z * z / 2);
  const p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return z > 0 ? 1 - p : p;
}

/**
 * Generate optimization recommendations using LLM
 */
export async function generateOptimizationRecommendations(): Promise<string[]> {
  const metrics = await analyzeDecisionOutcomes();
  
  const prompt = `You are an AGI optimization expert. Analyze the following performance metrics and generate 5 specific, actionable recommendations to improve system performance.

Performance Metrics:
- Total Decisions: ${metrics.totalDecisions}
- Success Rate: ${metrics.successRate.toFixed(2)}%
- Average Confidence: ${metrics.averageConfidence.toFixed(2)}%
- Average Revenue Impact: €${metrics.averageImpact.revenue.toFixed(2)}
- Top Performing Strategies: ${metrics.topPerformingStrategies.join(", ")}
- Underperforming Strategies: ${metrics.underperformingStrategies.join(", ")}

Generate 5 specific recommendations to:
1. Increase success rate
2. Improve decision confidence
3. Maximize revenue impact
4. Scale top-performing strategies
5. Fix or pause underperforming strategies

Return as JSON array of strings.`;

  try {
    const response = await invokeLLM({
      messages: [
        { role: "system", content: "You are an AGI optimization expert. Always respond with valid JSON." },
        { role: "user", content: prompt },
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
    const contentStr = typeof content === 'string' ? content : JSON.stringify(content);
    const data = JSON.parse(contentStr || "{}");

    return data.recommendations || [];
  } catch (error) {
    console.error("❌ Failed to generate optimization recommendations:", error);
    return [];
  }
}

/**
 * Auto-optimize strategies based on performance
 */
export async function autoOptimizeStrategies(): Promise<void> {
  console.log("🔄 Auto-optimizing strategies based on performance...");
  
  const strategies = Array.from(strategyPerformance.values());
  
  for (const strategy of strategies) {
    // Determine recommendation
    if (strategy.successRate >= 80) {
      strategy.recommendation = "scale";
      console.log(`✅ Strategy "${strategy.strategy}": SCALE (${strategy.successRate.toFixed(1)}% success)`);
    } else if (strategy.successRate >= 60) {
      strategy.recommendation = "optimize";
      console.log(`⚠️  Strategy "${strategy.strategy}": OPTIMIZE (${strategy.successRate.toFixed(1)}% success)`);
    } else if (strategy.successRate >= 40) {
      strategy.recommendation = "pause";
      console.log(`⏸️  Strategy "${strategy.strategy}": PAUSE (${strategy.successRate.toFixed(1)}% success)`);
    } else {
      strategy.recommendation = "stop";
      console.log(`🛑 Strategy "${strategy.strategy}": STOP (${strategy.successRate.toFixed(1)}% success)`);
    }
    
    strategyPerformance.set(strategy.strategy, strategy);
  }
  
  // Send optimization report
  const topStrategies = strategies
    .filter((s) => s.recommendation === "scale")
    .map((s) => `${s.strategy} (${s.successRate.toFixed(1)}%)`)
    .join("\n");
  
  const pausedStrategies = strategies
    .filter((s) => s.recommendation === "pause" || s.recommendation === "stop")
    .map((s) => `${s.strategy} (${s.successRate.toFixed(1)}%)`)
    .join("\n");
  
  if (isAutonomous()) {
    const scaledList = strategies
      .filter((s) => s.recommendation === "scale")
      .map((s) => `${s.strategy} (${s.successRate.toFixed(1)}%)`);
    
    const pausedList = strategies
      .filter((s) => s.recommendation === "pause" || s.recommendation === "stop")
      .map((s) => `${s.strategy} (${s.successRate.toFixed(1)}%)`);
    
    await notifyStrategyOptimization(scaledList, pausedList);
  }
}

/**
 * Create A/B test
 */
export function createABTest(
  testId: string,
  variantA: { name: string },
  variantB: { name: string }
): ABTestResult {
  const test: ABTestResult = {
    testId,
    variantA: {
      name: variantA.name,
      conversions: 0,
      impressions: 0,
      conversionRate: 0,
    },
    variantB: {
      name: variantB.name,
      conversions: 0,
      impressions: 0,
      conversionRate: 0,
    },
    winner: "tie",
    confidence: 0,
    createdAt: new Date(),
  };
  
  abTests.push(test);
  console.log(`✅ A/B Test created: ${testId}`);
  
  return test;
}

/**
 * Record A/B test result
 */
export function recordABTestResult(
  testId: string,
  variant: "A" | "B",
  conversion: boolean
): void {
  const test = abTests.find((t) => t.testId === testId);
  
  if (!test) {
    console.error(`❌ A/B test not found: ${testId}`);
    return;
  }
  
  const variantData = variant === "A" ? test.variantA : test.variantB;
  variantData.impressions++;
  if (conversion) {
    variantData.conversions++;
  }
  variantData.conversionRate = variantData.conversions / variantData.impressions;
  
  // Auto-select winner if enough data (minimum 100 impressions per variant)
  if (test.variantA.impressions >= 100 && test.variantB.impressions >= 100 && !test.completedAt) {
    if (isAutonomous()) {
      autoSelectABTestWinner(testId);
    }
  }
}

/**
 * Get learning metrics
 */
export function getLearningMetrics(): LearningMetrics | null {
  return learningHistory[learningHistory.length - 1] || null;
}

/**
 * Get strategy performance
 */
export function getStrategyPerformance(): StrategyPerformance[] {
  return Array.from(strategyPerformance.values());
}

/**
 * Get A/B tests
 */
export function getABTests(): ABTestResult[] {
  return [...abTests];
}

/**
 * Start continuous learning engine
 */
export function startContinuousLearning(): void {
  console.log("🧠 Starting Continuous Learning & Self-Optimization Engine...");
  
  // Analyze outcomes every 10 minutes
  setInterval(async () => {
    if (isAutonomous()) {
      const metrics = await analyzeDecisionOutcomes();
      console.log(`📊 Learning Metrics: ${metrics.successRate.toFixed(1)}% success rate, ${metrics.totalDecisions} decisions`);
    }
  }, 10 * 60 * 1000);
  
  // Auto-optimize strategies every hour
  setInterval(async () => {
    if (isAutonomous()) {
      await autoOptimizeStrategies();
    }
  }, 60 * 60 * 1000);
  
  // Generate recommendations every 6 hours
  setInterval(async () => {
    if (isAutonomous()) {
      const recommendations = await generateOptimizationRecommendations();
      console.log(`💡 Optimization Recommendations:`);
      recommendations.forEach((rec, i) => console.log(`   ${i + 1}. ${rec}`));
    }
  }, 6 * 60 * 60 * 1000);
  
  console.log("✅ Continuous Learning Engine started");
  console.log("   - Outcome analysis: Every 10 minutes");
  console.log("   - Strategy optimization: Every hour");
  console.log("   - Recommendations: Every 6 hours");
}
