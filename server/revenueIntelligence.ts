/**
 * Revenue Intelligence Service
 * 
 * Comprehensive revenue analytics for the LOGIK SYSTEMS platform:
 * - MRR (Monthly Recurring Revenue) calculation
 * - ARR (Annual Recurring Revenue) calculation
 * - Pipeline value from outreach leads
 * - Churn rate tracking
 * - Revenue trends and forecasting
 * - Customer cohort analysis
 */

import { db } from './db';
import { subscriptions, payments, users, contactInquiries } from '../drizzle/schema';
import { eq, and, gte, lte, sql, desc, count, sum } from 'drizzle-orm';

// Plan pricing (monthly)
const PLAN_PRICES: Record<string, number> = {
  starter: 299,
  professional: 799,
  enterprise: 2499,
  ultimate: 7999,
};

// Plan pricing (yearly - 20% discount)
const PLAN_PRICES_YEARLY: Record<string, number> = {
  starter: 2990,
  professional: 7990,
  enterprise: 24990,
  ultimate: 79990,
};

export interface RevenueMetrics {
  mrr: number;
  arr: number;
  pipelineValue: number;
  activeSubscriptions: number;
  churnRate: number;
  avgRevenuePerUser: number;
  lifetimeValue: number;
  monthlyGrowthRate: number;
}

export interface RevenueTrend {
  date: string;
  mrr: number;
  newMrr: number;
  churnedMrr: number;
  netMrr: number;
  subscriptions: number;
}

export interface CohortData {
  cohort: string;
  month0: number;
  month1: number;
  month2: number;
  month3: number;
  month4: number;
  month5: number;
  month6: number;
}

export interface PipelineStage {
  stage: string;
  count: number;
  value: number;
  probability: number;
  weightedValue: number;
}

/**
 * Calculate current MRR from active subscriptions
 */
export async function calculateMRR(): Promise<number> {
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
      const tier = sub.tier?.toLowerCase() || 'starter';
      if (sub.interval === 'year') {
        // Yearly subscriptions contribute monthly equivalent
        mrr += (PLAN_PRICES_YEARLY[tier] || 299) / 12;
      } else {
        mrr += PLAN_PRICES[tier] || 299;
      }
    }

    return Math.round(mrr * 100) / 100;
  } catch (error) {
    console.error('[RevenueIntelligence] Error calculating MRR:', error);
    return 0;
  }
}

/**
 * Calculate ARR (Annual Recurring Revenue)
 */
export async function calculateARR(): Promise<number> {
  const mrr = await calculateMRR();
  return Math.round(mrr * 12 * 100) / 100;
}

/**
 * Calculate pipeline value from outreach leads
 */
export async function calculatePipelineValue(): Promise<{ total: number; weighted: number; byStage: PipelineStage[] }> {
  try {
    // Stage probabilities for weighted pipeline
    const stageProbabilities: Record<string, number> = {
      new: 0.05,
      contacted: 0.10,
      'follow-up': 0.15,
      replied: 0.25,
      interested: 0.40,
      meeting: 0.50,
      proposal: 0.70,
      negotiation: 0.85,
      closed: 1.0,
      lost: 0,
    };

    // Use contactInquiries as pipeline source
    // Map inquiry status to pipeline stages
    const inquiries = await db
      .select({
        status: contactInquiries.status,
        reason: contactInquiries.reason,
      })
      .from(contactInquiries)
      .where(sql`${contactInquiries.status} != 'closed'`);

    // Map status to pipeline stages and estimate values
    const statusToStage: Record<string, string> = {
      new: 'new',
      in_progress: 'contacted',
      pending: 'follow-up',
      resolved: 'closed',
    };
    
    // Estimate value based on inquiry reason
    const reasonValues: Record<string, number> = {
      demo: 2499 * 12, // Enterprise yearly
      enterprise: 7999 * 12, // Ultimate yearly
      partnership: 50000,
      support: 799 * 12, // Professional yearly
      press: 0,
      other: 299 * 12, // Starter yearly
    };

    const leads = inquiries.map(inq => ({
      stage: statusToStage[inq.status || 'new'] || 'new',
      estimatedValue: reasonValues[inq.reason || 'other'] || 3588,
    }));

    const byStage: Record<string, { count: number; value: number }> = {};
    let totalValue = 0;
    let weightedValue = 0;

    for (const lead of leads) {
      const stage = lead.stage || 'new';
      const value = lead.estimatedValue || 0;
      const probability = stageProbabilities[stage] || 0.1;

      if (!byStage[stage]) {
        byStage[stage] = { count: 0, value: 0 };
      }
      byStage[stage].count++;
      byStage[stage].value += value;
      totalValue += value;
      weightedValue += value * probability;
    }

    const stageData: PipelineStage[] = Object.entries(byStage).map(([stage, data]) => ({
      stage,
      count: data.count,
      value: data.value,
      probability: stageProbabilities[stage] || 0.1,
      weightedValue: data.value * (stageProbabilities[stage] || 0.1),
    }));

    return {
      total: Math.round(totalValue * 100) / 100,
      weighted: Math.round(weightedValue * 100) / 100,
      byStage: stageData,
    };
  } catch (error) {
    console.error('[RevenueIntelligence] Error calculating pipeline:', error);
    return { total: 0, weighted: 0, byStage: [] };
  }
}

/**
 * Calculate churn rate (30-day rolling)
 */
export async function calculateChurnRate(): Promise<number> {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    // Count churned subscriptions in last 30 days
    const churned = await db
      .select({ count: count() })
      .from(subscriptions)
      .where(
        and(
          eq(subscriptions.status, 'cancelled'),
          gte(subscriptions.updatedAt, thirtyDaysAgo)
        )
      );

    // Count total subscriptions at start of period
    const total = await db
      .select({ count: count() })
      .from(subscriptions)
      .where(
        and(
          sql`${subscriptions.status} IN ('active', 'cancelled')`,
          lte(subscriptions.createdAt, thirtyDaysAgo)
        )
      );

    const churnedCount = churned[0]?.count || 0;
    const totalCount = total[0]?.count || 1;

    return Math.round((churnedCount / totalCount) * 100 * 100) / 100;
  } catch (error) {
    console.error('[RevenueIntelligence] Error calculating churn rate:', error);
    return 0;
  }
}

/**
 * Get comprehensive revenue metrics
 */
export async function getRevenueMetrics(): Promise<RevenueMetrics> {
  const [mrr, arr, pipeline, churnRate] = await Promise.all([
    calculateMRR(),
    calculateARR(),
    calculatePipelineValue(),
    calculateChurnRate(),
  ]);

  // Count active subscriptions
  const activeSubsResult = await db
    .select({ count: count() })
    .from(subscriptions)
    .where(eq(subscriptions.status, 'active'));
  const activeSubscriptions = activeSubsResult[0]?.count || 0;

  // Calculate ARPU
  const avgRevenuePerUser = activeSubscriptions > 0 ? mrr / activeSubscriptions : 0;

  // Estimate LTV (assuming 24 month average lifetime)
  const avgLifetimeMonths = 24;
  const lifetimeValue = avgRevenuePerUser * avgLifetimeMonths;

  // Calculate monthly growth rate (compare to last month)
  const lastMonth = new Date();
  lastMonth.setMonth(lastMonth.getMonth() - 1);
  
  const lastMonthSubs = await db
    .select({ count: count() })
    .from(subscriptions)
    .where(
      and(
        eq(subscriptions.status, 'active'),
        lte(subscriptions.createdAt, lastMonth)
      )
    );
  const lastMonthCount = lastMonthSubs[0]?.count || 1;
  const monthlyGrowthRate = ((activeSubscriptions - lastMonthCount) / lastMonthCount) * 100;

  return {
    mrr: Math.round(mrr * 100) / 100,
    arr: Math.round(arr * 100) / 100,
    pipelineValue: pipeline.weighted,
    activeSubscriptions,
    churnRate: Math.round(churnRate * 100) / 100,
    avgRevenuePerUser: Math.round(avgRevenuePerUser * 100) / 100,
    lifetimeValue: Math.round(lifetimeValue * 100) / 100,
    monthlyGrowthRate: Math.round(monthlyGrowthRate * 100) / 100,
  };
}

/**
 * Get revenue trends over time (last 6 months)
 */
export async function getRevenueTrends(months: number = 6): Promise<RevenueTrend[]> {
  const trends: RevenueTrend[] = [];
  const now = new Date();

  for (let i = months - 1; i >= 0; i--) {
    const monthStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);
    const monthKey = monthStart.toISOString().slice(0, 7);

    // Get subscriptions active during this month
    const activeSubs = await db
      .select({
        tier: subscriptions.tier,
        interval: subscriptions.interval,
      })
      .from(subscriptions)
      .where(
        and(
          lte(subscriptions.createdAt, monthEnd),
          sql`(${subscriptions.status} = 'active' OR ${subscriptions.updatedAt} > ${monthEnd})`
        )
      );

    let monthMrr = 0;
    for (const sub of activeSubs) {
      const tier = sub.tier?.toLowerCase() || 'starter';
      if (sub.interval === 'year') {
        monthMrr += (PLAN_PRICES_YEARLY[tier] || 299) / 12;
      } else {
        monthMrr += PLAN_PRICES[tier] || 299;
      }
    }

    // Get new subscriptions this month
    const newSubs = await db
      .select({
        tier: subscriptions.tier,
        interval: subscriptions.interval,
      })
      .from(subscriptions)
      .where(
        and(
          gte(subscriptions.createdAt, monthStart),
          lte(subscriptions.createdAt, monthEnd)
        )
      );

    let newMrr = 0;
    for (const sub of newSubs) {
      const tier = sub.tier?.toLowerCase() || 'starter';
      if (sub.interval === 'year') {
        newMrr += (PLAN_PRICES_YEARLY[tier] || 299) / 12;
      } else {
        newMrr += PLAN_PRICES[tier] || 299;
      }
    }

    // Get churned subscriptions this month
    const churnedSubs = await db
      .select({
        tier: subscriptions.tier,
        interval: subscriptions.interval,
      })
      .from(subscriptions)
      .where(
        and(
          eq(subscriptions.status, 'cancelled'),
          gte(subscriptions.updatedAt, monthStart),
          lte(subscriptions.updatedAt, monthEnd)
        )
      );

    let churnedMrr = 0;
    for (const sub of churnedSubs) {
      const tier = sub.tier?.toLowerCase() || 'starter';
      if (sub.interval === 'year') {
        churnedMrr += (PLAN_PRICES_YEARLY[tier] || 299) / 12;
      } else {
        churnedMrr += PLAN_PRICES[tier] || 299;
      }
    }

    trends.push({
      date: monthKey,
      mrr: Math.round(monthMrr * 100) / 100,
      newMrr: Math.round(newMrr * 100) / 100,
      churnedMrr: Math.round(churnedMrr * 100) / 100,
      netMrr: Math.round((newMrr - churnedMrr) * 100) / 100,
      subscriptions: activeSubs.length,
    });
  }

  return trends;
}

/**
 * Get customer cohort analysis
 */
export async function getCohortAnalysis(): Promise<CohortData[]> {
  const cohorts: CohortData[] = [];
  const now = new Date();

  // Analyze last 6 cohorts
  for (let i = 6; i >= 0; i--) {
    const cohortMonth = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const cohortKey = cohortMonth.toISOString().slice(0, 7);
    const cohortEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0);

    // Get users who signed up in this cohort
    const cohortUsers = await db
      .select({ id: users.id })
      .from(users)
      .where(
        and(
          gte(users.createdAt, cohortMonth),
          lte(users.createdAt, cohortEnd)
        )
      );

    const cohortSize = cohortUsers.length;
    if (cohortSize === 0) continue;

    const cohortData: CohortData = {
      cohort: cohortKey,
      month0: 100, // 100% retention at month 0
      month1: 0,
      month2: 0,
      month3: 0,
      month4: 0,
      month5: 0,
      month6: 0,
    };

    // Calculate retention for each subsequent month
    for (let m = 1; m <= 6 && m <= i; m++) {
      const checkMonth = new Date(now.getFullYear(), now.getMonth() - i + m, 1);
      
      // Count users still active (have subscription or activity)
      const activeCount = await db
        .select({ count: count() })
        .from(subscriptions)
        .where(
          and(
            sql`${subscriptions.userId} IN (${cohortUsers.map(u => u.id).join(',') || '0'})`,
            eq(subscriptions.status, 'active'),
            lte(subscriptions.createdAt, checkMonth)
          )
        );

      const retention = (activeCount[0]?.count || 0) / cohortSize * 100;
      (cohortData as any)[`month${m}`] = Math.round(retention);
    }

    cohorts.push(cohortData);
  }

  return cohorts;
}

/**
 * Get revenue forecast for next 12 months
 */
export async function getRevenueForecast(months: number = 12): Promise<{ month: string; projected: number; conservative: number; optimistic: number }[]> {
  const metrics = await getRevenueMetrics();
  const trends = await getRevenueTrends(3);
  
  // Calculate average growth rate from trends
  let avgGrowthRate = metrics.monthlyGrowthRate / 100;
  if (trends.length >= 2) {
    const growthRates = [];
    for (let i = 1; i < trends.length; i++) {
      if (trends[i - 1].mrr > 0) {
        growthRates.push((trends[i].mrr - trends[i - 1].mrr) / trends[i - 1].mrr);
      }
    }
    if (growthRates.length > 0) {
      avgGrowthRate = growthRates.reduce((a, b) => a + b, 0) / growthRates.length;
    }
  }

  const forecast: { month: string; projected: number; conservative: number; optimistic: number }[] = [];
  let currentMrr = metrics.mrr;
  const now = new Date();

  for (let i = 1; i <= months; i++) {
    const forecastMonth = new Date(now.getFullYear(), now.getMonth() + i, 1);
    const monthKey = forecastMonth.toISOString().slice(0, 7);

    // Apply growth rate with churn adjustment
    const churnAdjustment = 1 - (metrics.churnRate / 100);
    const projectedMrr = currentMrr * (1 + avgGrowthRate) * churnAdjustment;
    const conservativeMrr = currentMrr * (1 + avgGrowthRate * 0.5) * churnAdjustment;
    const optimisticMrr = currentMrr * (1 + avgGrowthRate * 1.5) * churnAdjustment;

    forecast.push({
      month: monthKey,
      projected: Math.round(projectedMrr * 100) / 100,
      conservative: Math.round(conservativeMrr * 100) / 100,
      optimistic: Math.round(optimisticMrr * 100) / 100,
    });

    currentMrr = projectedMrr;
  }

  return forecast;
}

/**
 * Get revenue by plan tier
 */
export async function getRevenueByTier(): Promise<{ tier: string; mrr: number; count: number; percentage: number }[]> {
  const tiers = ['starter', 'professional', 'enterprise', 'ultimate'];
  const result: { tier: string; mrr: number; count: number; percentage: number }[] = [];
  let totalMrr = 0;

  for (const tier of tiers) {
    const subs = await db
      .select({
        interval: subscriptions.interval,
      })
      .from(subscriptions)
      .where(
        and(
          eq(subscriptions.status, 'active'),
          sql`${subscriptions.tier} = ${tier}`
        )
      );

    let tierMrr = 0;
    for (const sub of subs) {
      if (sub.interval === 'year') {
        tierMrr += (PLAN_PRICES_YEARLY[tier] || 299) / 12;
      } else {
        tierMrr += PLAN_PRICES[tier] || 299;
      }
    }

    totalMrr += tierMrr;
    result.push({
      tier,
      mrr: Math.round(tierMrr * 100) / 100,
      count: subs.length,
      percentage: 0, // Will calculate after
    });
  }

  // Calculate percentages
  for (const item of result) {
    item.percentage = totalMrr > 0 ? Math.round((item.mrr / totalMrr) * 100) : 0;
  }

  return result;
}

console.log('[RevenueIntelligence] Service initialized');
