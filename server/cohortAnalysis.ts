/**
 * Cohort Analysis Service
 * 
 * Tracks customers by acquisition month and calculates:
 * - Retention rates per cohort
 * - Revenue per cohort
 * - Churn patterns
 * - LTV by cohort
 */

import { db } from './db';
import { subscriptions, users, payments } from '../drizzle/schema';
import { eq, and, gte, lte, sql, desc, count, sum } from 'drizzle-orm';

// Plan prices for calculations
const PLAN_PRICES = {
  starter: { monthly: 299, yearly: 2990 },
  professional: { monthly: 799, yearly: 7990 },
  enterprise: { monthly: 2499, yearly: 24990 },
  ultimate: { monthly: 7999, yearly: 79990 },
};

export interface CohortData {
  cohortMonth: string; // YYYY-MM format
  totalCustomers: number;
  retentionByMonth: number[]; // Array of retention percentages for each month since acquisition
  revenueByMonth: number[]; // Array of revenue for each month
  avgLtv: number;
  churnRate: number;
}

export interface CohortHeatmapData {
  cohorts: CohortData[];
  months: string[]; // Column headers (Month 0, Month 1, etc.)
  maxRetention: number;
  avgRetention: number;
}

export interface CohortSummary {
  totalCohorts: number;
  avgRetentionMonth1: number;
  avgRetentionMonth3: number;
  avgRetentionMonth6: number;
  avgRetentionMonth12: number;
  bestCohort: { month: string; retention: number };
  worstCohort: { month: string; retention: number };
  avgLtv: number;
  totalRevenue: number;
}

/**
 * Get all cohorts with retention data
 */
export async function getCohortAnalysis(monthsBack: number = 12): Promise<CohortHeatmapData> {
  console.log('[CohortAnalysis] Generating cohort analysis...');

  const cohorts: CohortData[] = [];
  const now = new Date();
  
  // Generate cohorts for the last N months
  for (let i = monthsBack - 1; i >= 0; i--) {
    const cohortDate = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const cohortMonth = cohortDate.toISOString().slice(0, 7);
    
    const cohortData = await calculateCohortData(cohortDate, now);
    if (cohortData.totalCustomers > 0) {
      cohorts.push({
        cohortMonth,
        ...cohortData,
      });
    }
  }

  // Generate month headers
  const maxMonths = Math.max(...cohorts.map(c => c.retentionByMonth.length), 1);
  const months = Array.from({ length: maxMonths }, (_, i) => `Monat ${i}`);

  // Calculate max and avg retention
  const allRetentions = cohorts.flatMap(c => c.retentionByMonth.filter(r => r > 0));
  const maxRetention = allRetentions.length > 0 ? Math.max(...allRetentions) : 100;
  const avgRetention = allRetentions.length > 0 
    ? allRetentions.reduce((a, b) => a + b, 0) / allRetentions.length 
    : 0;

  console.log(`[CohortAnalysis] Generated ${cohorts.length} cohorts`);

  return {
    cohorts,
    months,
    maxRetention,
    avgRetention,
  };
}

/**
 * Calculate data for a single cohort
 */
async function calculateCohortData(
  cohortDate: Date,
  currentDate: Date
): Promise<Omit<CohortData, 'cohortMonth'>> {
  const cohortStart = new Date(cohortDate.getFullYear(), cohortDate.getMonth(), 1);
  const cohortEnd = new Date(cohortDate.getFullYear(), cohortDate.getMonth() + 1, 0);

  // Get customers acquired in this cohort month
  const cohortCustomers = await db
    .select({
      userId: subscriptions.userId,
      tier: subscriptions.tier,
      interval: subscriptions.interval,
      status: subscriptions.status,
      createdAt: subscriptions.createdAt,
    })
    .from(subscriptions)
    .where(
      and(
        gte(subscriptions.createdAt, cohortStart),
        lte(subscriptions.createdAt, cohortEnd)
      )
    );

  const totalCustomers = cohortCustomers.length;
  if (totalCustomers === 0) {
    return {
      totalCustomers: 0,
      retentionByMonth: [],
      revenueByMonth: [],
      avgLtv: 0,
      churnRate: 0,
    };
  }

  // Calculate retention and revenue for each subsequent month
  const monthsSinceCohort = Math.floor(
    (currentDate.getTime() - cohortStart.getTime()) / (30 * 24 * 60 * 60 * 1000)
  );

  const retentionByMonth: number[] = [];
  const revenueByMonth: number[] = [];
  let totalRevenue = 0;

  for (let month = 0; month <= Math.min(monthsSinceCohort, 12); month++) {
    const checkDate = new Date(cohortStart.getFullYear(), cohortStart.getMonth() + month, 15);
    
    // Count active customers at this point
    let activeCount = 0;
    let monthRevenue = 0;

    for (const customer of cohortCustomers) {
      // Check if customer was still active at checkDate
      const isActive = customer.status === 'active' || 
        (customer.status === 'cancelled' && new Date(customer.createdAt) > checkDate);
      
      if (isActive || month === 0) {
        activeCount++;
        const tier = customer.tier as keyof typeof PLAN_PRICES;
        const prices = PLAN_PRICES[tier] || PLAN_PRICES.starter;
        monthRevenue += customer.interval === 'year' ? prices.yearly / 12 : prices.monthly;
      }
    }

    const retention = (activeCount / totalCustomers) * 100;
    retentionByMonth.push(Math.round(retention * 10) / 10);
    revenueByMonth.push(Math.round(monthRevenue * 100) / 100);
    totalRevenue += monthRevenue;
  }

  // Calculate churn rate (1 - final retention / 100)
  const finalRetention = retentionByMonth[retentionByMonth.length - 1] || 100;
  const churnRate = (100 - finalRetention) / 100;

  // Calculate average LTV
  const avgLtv = totalCustomers > 0 ? totalRevenue / totalCustomers : 0;

  return {
    totalCustomers,
    retentionByMonth,
    revenueByMonth,
    avgLtv: Math.round(avgLtv * 100) / 100,
    churnRate: Math.round(churnRate * 1000) / 1000,
  };
}

/**
 * Get cohort summary statistics
 */
export async function getCohortSummary(): Promise<CohortSummary> {
  const analysis = await getCohortAnalysis(12);
  const cohorts = analysis.cohorts;

  if (cohorts.length === 0) {
    return {
      totalCohorts: 0,
      avgRetentionMonth1: 0,
      avgRetentionMonth3: 0,
      avgRetentionMonth6: 0,
      avgRetentionMonth12: 0,
      bestCohort: { month: '-', retention: 0 },
      worstCohort: { month: '-', retention: 0 },
      avgLtv: 0,
      totalRevenue: 0,
    };
  }

  // Calculate average retention at different months
  const getAvgRetentionAtMonth = (monthIndex: number) => {
    const retentions = cohorts
      .filter(c => c.retentionByMonth.length > monthIndex)
      .map(c => c.retentionByMonth[monthIndex]);
    return retentions.length > 0 
      ? retentions.reduce((a, b) => a + b, 0) / retentions.length 
      : 0;
  };

  // Find best and worst cohorts (by month 3 retention)
  const cohortsWithRetention = cohorts
    .filter(c => c.retentionByMonth.length >= 3)
    .map(c => ({ month: c.cohortMonth, retention: c.retentionByMonth[2] || 0 }));

  const bestCohort = cohortsWithRetention.length > 0
    ? cohortsWithRetention.reduce((best, c) => c.retention > best.retention ? c : best)
    : { month: '-', retention: 0 };

  const worstCohort = cohortsWithRetention.length > 0
    ? cohortsWithRetention.reduce((worst, c) => c.retention < worst.retention ? c : worst)
    : { month: '-', retention: 0 };

  // Calculate totals
  const avgLtv = cohorts.reduce((sum, c) => sum + c.avgLtv, 0) / cohorts.length;
  const totalRevenue = cohorts.reduce((sum, c) => 
    sum + c.revenueByMonth.reduce((a, b) => a + b, 0), 0
  );

  return {
    totalCohorts: cohorts.length,
    avgRetentionMonth1: Math.round(getAvgRetentionAtMonth(1) * 10) / 10,
    avgRetentionMonth3: Math.round(getAvgRetentionAtMonth(3) * 10) / 10,
    avgRetentionMonth6: Math.round(getAvgRetentionAtMonth(6) * 10) / 10,
    avgRetentionMonth12: Math.round(getAvgRetentionAtMonth(12) * 10) / 10,
    bestCohort,
    worstCohort,
    avgLtv: Math.round(avgLtv * 100) / 100,
    totalRevenue: Math.round(totalRevenue * 100) / 100,
  };
}

/**
 * Get revenue by cohort for visualization
 */
export async function getRevenueByCohort(): Promise<{
  cohorts: Array<{ month: string; revenue: number; customers: number }>;
}> {
  const analysis = await getCohortAnalysis(12);
  
  return {
    cohorts: analysis.cohorts.map(c => ({
      month: c.cohortMonth,
      revenue: c.revenueByMonth.reduce((a, b) => a + b, 0),
      customers: c.totalCustomers,
    })),
  };
}

/**
 * Get retention curve data for chart
 */
export async function getRetentionCurve(): Promise<{
  months: string[];
  avgRetention: number[];
  bestCohort: number[];
  worstCohort: number[];
}> {
  const analysis = await getCohortAnalysis(12);
  const cohorts = analysis.cohorts.filter(c => c.retentionByMonth.length >= 6);

  if (cohorts.length === 0) {
    return {
      months: [],
      avgRetention: [],
      bestCohort: [],
      worstCohort: [],
    };
  }

  const maxMonths = Math.min(12, Math.max(...cohorts.map(c => c.retentionByMonth.length)));
  const months = Array.from({ length: maxMonths }, (_, i) => `M${i}`);

  // Calculate average retention at each month
  const avgRetention = months.map((_, i) => {
    const retentions = cohorts
      .filter(c => c.retentionByMonth.length > i)
      .map(c => c.retentionByMonth[i]);
    return retentions.length > 0 
      ? Math.round(retentions.reduce((a, b) => a + b, 0) / retentions.length * 10) / 10
      : 0;
  });

  // Find best and worst cohorts
  const sortedByRetention = [...cohorts].sort((a, b) => {
    const aRet = a.retentionByMonth[5] || 0;
    const bRet = b.retentionByMonth[5] || 0;
    return bRet - aRet;
  });

  const bestCohort = sortedByRetention[0]?.retentionByMonth.slice(0, maxMonths) || [];
  const worstCohort = sortedByRetention[sortedByRetention.length - 1]?.retentionByMonth.slice(0, maxMonths) || [];

  return {
    months,
    avgRetention,
    bestCohort,
    worstCohort,
  };
}

console.log('[CohortAnalysis] Service initialized');
