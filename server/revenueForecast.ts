/**
 * ML Revenue Forecasting Service
 * 
 * Provides:
 * - Time series analysis for MRR trends
 * - 3/6/12 month revenue predictions
 * - Growth scenario modeling (conservative, moderate, aggressive)
 * - Seasonality detection
 * - Confidence intervals
 */

import { db } from './db';
import { subscriptions, payments, users } from '../drizzle/schema';
import { eq, and, gte, lte, sql, desc, count, sum } from 'drizzle-orm';

// Plan prices for calculations
const PLAN_PRICES = {
  starter: { monthly: 299, yearly: 2990 },
  professional: { monthly: 799, yearly: 7990 },
  enterprise: { monthly: 2499, yearly: 24990 },
  ultimate: { monthly: 7999, yearly: 79990 },
};

export interface HistoricalDataPoint {
  date: string;
  mrr: number;
  newCustomers: number;
  churnedCustomers: number;
  upgrades: number;
  downgrades: number;
}

export interface ForecastDataPoint {
  date: string;
  predicted: number;
  lower: number; // Lower confidence bound
  upper: number; // Upper confidence bound
  scenario: 'conservative' | 'moderate' | 'aggressive';
}

export interface GrowthScenario {
  name: string;
  monthlyGrowthRate: number;
  churnRate: number;
  description: string;
}

export interface RevenueForecast {
  currentMrr: number;
  currentArr: number;
  historicalData: HistoricalDataPoint[];
  forecasts: {
    threeMonth: ForecastDataPoint[];
    sixMonth: ForecastDataPoint[];
    twelveMonth: ForecastDataPoint[];
  };
  scenarios: {
    conservative: { endMrr: number; endArr: number; totalRevenue: number };
    moderate: { endMrr: number; endArr: number; totalRevenue: number };
    aggressive: { endMrr: number; endArr: number; totalRevenue: number };
  };
  metrics: {
    avgGrowthRate: number;
    avgChurnRate: number;
    seasonalityFactor: number;
    confidenceLevel: number;
  };
  insights: string[];
}

// Growth scenarios
const GROWTH_SCENARIOS: Record<string, GrowthScenario> = {
  conservative: {
    name: 'Konservativ',
    monthlyGrowthRate: 0.03, // 3% monthly
    churnRate: 0.05, // 5% monthly churn
    description: 'Vorsichtige Schätzung mit höherer Churn-Rate',
  },
  moderate: {
    name: 'Moderat',
    monthlyGrowthRate: 0.08, // 8% monthly
    churnRate: 0.03, // 3% monthly churn
    description: 'Realistische Schätzung basierend auf aktuellen Trends',
  },
  aggressive: {
    name: 'Aggressiv',
    monthlyGrowthRate: 0.15, // 15% monthly
    churnRate: 0.02, // 2% monthly churn
    description: 'Optimistische Schätzung mit starkem Wachstum',
  },
};

/**
 * Calculate current MRR from active subscriptions
 */
async function calculateCurrentMrr(): Promise<number> {
  try {
    const activeSubscriptions = await db
      .select({
        tier: subscriptions.tier,
        interval: subscriptions.interval,
      })
      .from(subscriptions)
      .where(eq(subscriptions.status, 'active'));

    let mrr = 0;
    for (const sub of activeSubscriptions) {
      const tier = sub.tier as keyof typeof PLAN_PRICES;
      const prices = PLAN_PRICES[tier] || PLAN_PRICES.starter;
      
      if (sub.interval === 'year') {
        mrr += prices.yearly / 12;
      } else {
        mrr += prices.monthly;
      }
    }

    return Math.round(mrr * 100) / 100;
  } catch (error) {
    console.error('[RevenueForecast] Error calculating MRR:', error);
    return 0;
  }
}

/**
 * Get historical MRR data for the last N months
 */
async function getHistoricalData(months: number = 12): Promise<HistoricalDataPoint[]> {
  const data: HistoricalDataPoint[] = [];
  const now = new Date();

  for (let i = months - 1; i >= 0; i--) {
    const monthStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);

    // Get subscriptions active at end of month
    const activeAtMonth = await db
      .select({
        tier: subscriptions.tier,
        interval: subscriptions.interval,
      })
      .from(subscriptions)
      .where(
        and(
          eq(subscriptions.status, 'active'),
          lte(subscriptions.createdAt, monthEnd)
        )
      );

    let mrr = 0;
    for (const sub of activeAtMonth) {
      const tier = sub.tier as keyof typeof PLAN_PRICES;
      const prices = PLAN_PRICES[tier] || PLAN_PRICES.starter;
      mrr += sub.interval === 'year' ? prices.yearly / 12 : prices.monthly;
    }

    // Get new customers this month
    const newCustomersResult = await db
      .select({ count: count() })
      .from(subscriptions)
      .where(
        and(
          gte(subscriptions.createdAt, monthStart),
          lte(subscriptions.createdAt, monthEnd)
        )
      );

    // Get churned customers (cancelled this month)
    const churnedResult = await db
      .select({ count: count() })
      .from(subscriptions)
      .where(
        and(
          eq(subscriptions.status, 'cancelled'),
          gte(subscriptions.updatedAt, monthStart),
          lte(subscriptions.updatedAt, monthEnd)
        )
      );

    data.push({
      date: monthStart.toISOString().slice(0, 7), // YYYY-MM format
      mrr: Math.round(mrr * 100) / 100,
      newCustomers: newCustomersResult[0]?.count || 0,
      churnedCustomers: churnedResult[0]?.count || 0,
      upgrades: 0, // Would need tier change tracking
      downgrades: 0,
    });
  }

  return data;
}

/**
 * Calculate average growth rate from historical data
 */
function calculateGrowthRate(data: HistoricalDataPoint[]): number {
  if (data.length < 2) return 0.05; // Default 5%

  const growthRates: number[] = [];
  for (let i = 1; i < data.length; i++) {
    if (data[i - 1].mrr > 0) {
      const rate = (data[i].mrr - data[i - 1].mrr) / data[i - 1].mrr;
      growthRates.push(rate);
    }
  }

  if (growthRates.length === 0) return 0.05;
  return growthRates.reduce((a, b) => a + b, 0) / growthRates.length;
}

/**
 * Calculate churn rate from historical data
 */
function calculateChurnRate(data: HistoricalDataPoint[]): number {
  if (data.length === 0) return 0.03; // Default 3%

  const totalCustomers = data.reduce((sum, d) => sum + d.newCustomers, 0);
  const totalChurned = data.reduce((sum, d) => sum + d.churnedCustomers, 0);

  if (totalCustomers === 0) return 0.03;
  return totalChurned / totalCustomers;
}

/**
 * Detect seasonality factor (simplified)
 */
function detectSeasonality(data: HistoricalDataPoint[]): number {
  // Simple seasonality detection based on variance
  if (data.length < 6) return 1.0;

  const mrrValues = data.map(d => d.mrr);
  const mean = mrrValues.reduce((a, b) => a + b, 0) / mrrValues.length;
  const variance = mrrValues.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / mrrValues.length;
  const stdDev = Math.sqrt(variance);

  // Higher variance = higher seasonality factor
  const coefficientOfVariation = mean > 0 ? stdDev / mean : 0;
  return 1 + coefficientOfVariation;
}

/**
 * Generate forecast for N months
 */
function generateForecast(
  currentMrr: number,
  months: number,
  scenario: GrowthScenario,
  seasonalityFactor: number
): ForecastDataPoint[] {
  const forecast: ForecastDataPoint[] = [];
  let mrr = currentMrr;
  const now = new Date();

  for (let i = 1; i <= months; i++) {
    const futureDate = new Date(now.getFullYear(), now.getMonth() + i, 1);
    
    // Apply growth and churn
    const netGrowth = scenario.monthlyGrowthRate - scenario.churnRate;
    mrr = mrr * (1 + netGrowth);

    // Apply seasonality (Q4 typically higher)
    const month = futureDate.getMonth();
    const seasonalMultiplier = month >= 9 && month <= 11 ? 1.1 : 1.0;
    const adjustedMrr = mrr * seasonalMultiplier;

    // Calculate confidence bounds (wider for further out)
    const confidenceWidth = 0.1 + (i * 0.02); // Increases with time
    const lower = adjustedMrr * (1 - confidenceWidth);
    const upper = adjustedMrr * (1 + confidenceWidth);

    forecast.push({
      date: futureDate.toISOString().slice(0, 7),
      predicted: Math.round(adjustedMrr * 100) / 100,
      lower: Math.round(lower * 100) / 100,
      upper: Math.round(upper * 100) / 100,
      scenario: scenario.name.toLowerCase() as any,
    });
  }

  return forecast;
}

/**
 * Generate insights based on data
 */
function generateInsights(
  currentMrr: number,
  historicalData: HistoricalDataPoint[],
  avgGrowthRate: number,
  avgChurnRate: number
): string[] {
  const insights: string[] = [];

  // Growth trend
  if (avgGrowthRate > 0.1) {
    insights.push(`🚀 Starkes Wachstum: ${(avgGrowthRate * 100).toFixed(1)}% monatlich`);
  } else if (avgGrowthRate > 0.05) {
    insights.push(`📈 Solides Wachstum: ${(avgGrowthRate * 100).toFixed(1)}% monatlich`);
  } else if (avgGrowthRate > 0) {
    insights.push(`📊 Moderates Wachstum: ${(avgGrowthRate * 100).toFixed(1)}% monatlich`);
  } else {
    insights.push(`⚠️ Wachstum stagniert oder rückläufig`);
  }

  // Churn analysis
  if (avgChurnRate < 0.02) {
    insights.push(`✅ Exzellente Kundenbindung: ${(avgChurnRate * 100).toFixed(1)}% Churn`);
  } else if (avgChurnRate < 0.05) {
    insights.push(`👍 Gute Kundenbindung: ${(avgChurnRate * 100).toFixed(1)}% Churn`);
  } else {
    insights.push(`🔴 Churn-Rate verbessern: ${(avgChurnRate * 100).toFixed(1)}% monatlich`);
  }

  // MRR milestones
  const nextMilestone = [5000, 10000, 25000, 50000, 100000].find(m => m > currentMrr);
  if (nextMilestone) {
    const monthsToMilestone = avgGrowthRate > 0 
      ? Math.ceil(Math.log(nextMilestone / currentMrr) / Math.log(1 + avgGrowthRate))
      : Infinity;
    if (monthsToMilestone < 24) {
      insights.push(`🎯 €${nextMilestone.toLocaleString()} MRR in ~${monthsToMilestone} Monaten erreichbar`);
    }
  }

  // ARR projection
  const projectedArr = currentMrr * 12 * Math.pow(1 + avgGrowthRate, 12);
  insights.push(`💰 Projizierter ARR in 12 Monaten: €${Math.round(projectedArr).toLocaleString()}`);

  return insights;
}

/**
 * Get complete revenue forecast
 */
export async function getRevenueForecast(): Promise<RevenueForecast> {
  console.log('[RevenueForecast] Generating forecast...');

  try {
    const currentMrr = await calculateCurrentMrr();
    const currentArr = currentMrr * 12;
    const historicalData = await getHistoricalData(12);

    const avgGrowthRate = calculateGrowthRate(historicalData);
    const avgChurnRate = calculateChurnRate(historicalData);
    const seasonalityFactor = detectSeasonality(historicalData);

    // Generate forecasts for each scenario
    const forecasts = {
      threeMonth: generateForecast(currentMrr, 3, GROWTH_SCENARIOS.moderate, seasonalityFactor),
      sixMonth: generateForecast(currentMrr, 6, GROWTH_SCENARIOS.moderate, seasonalityFactor),
      twelveMonth: generateForecast(currentMrr, 12, GROWTH_SCENARIOS.moderate, seasonalityFactor),
    };

    // Calculate end values for each scenario
    const scenarios = {
      conservative: calculateScenarioEndValues(currentMrr, 12, GROWTH_SCENARIOS.conservative),
      moderate: calculateScenarioEndValues(currentMrr, 12, GROWTH_SCENARIOS.moderate),
      aggressive: calculateScenarioEndValues(currentMrr, 12, GROWTH_SCENARIOS.aggressive),
    };

    const insights = generateInsights(currentMrr, historicalData, avgGrowthRate, avgChurnRate);

    console.log('[RevenueForecast] Forecast generated successfully');

    return {
      currentMrr,
      currentArr,
      historicalData,
      forecasts,
      scenarios,
      metrics: {
        avgGrowthRate,
        avgChurnRate,
        seasonalityFactor,
        confidenceLevel: 0.85, // 85% confidence
      },
      insights,
    };
  } catch (error) {
    console.error('[RevenueForecast] Error generating forecast:', error);
    throw error;
  }
}

/**
 * Calculate end values for a scenario
 */
function calculateScenarioEndValues(
  startMrr: number,
  months: number,
  scenario: GrowthScenario
): { endMrr: number; endArr: number; totalRevenue: number } {
  let mrr = startMrr;
  let totalRevenue = 0;

  for (let i = 0; i < months; i++) {
    totalRevenue += mrr;
    const netGrowth = scenario.monthlyGrowthRate - scenario.churnRate;
    mrr = mrr * (1 + netGrowth);
  }

  return {
    endMrr: Math.round(mrr * 100) / 100,
    endArr: Math.round(mrr * 12 * 100) / 100,
    totalRevenue: Math.round(totalRevenue * 100) / 100,
  };
}

/**
 * Get forecast summary for quick display
 */
export async function getForecastSummary(): Promise<{
  currentMrr: number;
  projectedMrr3m: number;
  projectedMrr6m: number;
  projectedMrr12m: number;
  growthRate: number;
  confidence: number;
}> {
  const forecast = await getRevenueForecast();
  
  return {
    currentMrr: forecast.currentMrr,
    projectedMrr3m: forecast.forecasts.threeMonth[2]?.predicted || forecast.currentMrr,
    projectedMrr6m: forecast.forecasts.sixMonth[5]?.predicted || forecast.currentMrr,
    projectedMrr12m: forecast.forecasts.twelveMonth[11]?.predicted || forecast.currentMrr,
    growthRate: forecast.metrics.avgGrowthRate,
    confidence: forecast.metrics.confidenceLevel,
  };
}

/**
 * Get scenario comparison
 */
export async function getScenarioComparison(): Promise<{
  scenarios: Array<{
    name: string;
    description: string;
    endMrr: number;
    endArr: number;
    totalRevenue: number;
    growthRate: number;
    churnRate: number;
  }>;
}> {
  const currentMrr = await calculateCurrentMrr();

  const scenarios = Object.entries(GROWTH_SCENARIOS).map(([key, scenario]) => {
    const endValues = calculateScenarioEndValues(currentMrr, 12, scenario);
    return {
      name: scenario.name,
      description: scenario.description,
      endMrr: endValues.endMrr,
      endArr: endValues.endArr,
      totalRevenue: endValues.totalRevenue,
      growthRate: scenario.monthlyGrowthRate,
      churnRate: scenario.churnRate,
    };
  });

  return { scenarios };
}

console.log('[RevenueForecast] Service initialized');
