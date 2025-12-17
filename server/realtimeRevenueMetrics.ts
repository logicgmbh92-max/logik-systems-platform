/**
 * Real-Time Revenue Metrics
 * 
 * Live calculation of revenue metrics from Stripe and database
 */

import * as db from "./db";

interface RevenueMetrics {
  currentMRR: number;
  currentARR: number;
  totalCustomers: number;
  activeSubscriptions: number;
  subscriptionsByTier: Array<{
    tier: string;
    count: number;
    mrr: number;
  }>;
  trialToPaidConversion: number;
  churnRate: number;
  customerLTV: number;
  cac: number;
  revenueVelocity: number;
  growthRate: number;
  runway: number;
  burnRate: number;
}

interface Milestone {
  value: number;
  label: string;
  achieved: boolean;
  date: Date | null;
}

/**
 * Calculate current MRR from active subscriptions
 */
export async function calculateMRR(): Promise<number> {
  const subscriptions = await db.getAllSubscriptions();
  
  let totalMRR = 0;
  for (const sub of subscriptions) {
    if (sub.status === "active" || sub.status === "trialing") {
      // Get tier price
      const tier = TIER_PRICES[sub.tier as keyof typeof TIER_PRICES];
      if (tier) {
        totalMRR += tier.monthly;
      }
    }
  }
  
  return totalMRR;
}

/**
 * Calculate ARR from MRR
 */
export function calculateARR(mrr: number): number {
  return mrr * 12;
}

/**
 * Get total customer count
 */
export async function getTotalCustomers(): Promise<number> {
  const users = await db.getAllUsers();
  return users.length;
}

/**
 * Get active subscription count
 */
export async function getActiveSubscriptions(): Promise<number> {
  const subscriptions = await db.getAllSubscriptions();
  return subscriptions.filter(
    (s) => s.status === "active" || s.status === "trialing"
  ).length;
}

/**
 * Get subscriptions breakdown by tier
 */
export async function getSubscriptionsByTier(): Promise<
  Array<{ tier: string; count: number; mrr: number }>
> {
  const subscriptions = await db.getAllSubscriptions();
  
  const tierMap: Record<string, { count: number; mrr: number }> = {
    starter: { count: 0, mrr: 0 },
    professional: { count: 0, mrr: 0 },
    enterprise: { count: 0, mrr: 0 },
    ultimate: { count: 0, mrr: 0 },
  };
  
  for (const sub of subscriptions) {
    if (sub.status === "active" || sub.status === "trialing") {
      const tier = sub.tier.toLowerCase();
      if (tierMap[tier]) {
        tierMap[tier].count++;
        const price = TIER_PRICES[sub.tier as keyof typeof TIER_PRICES];
        if (price) {
          tierMap[tier].mrr += price.monthly;
        }
      }
    }
  }
  
  return Object.entries(tierMap).map(([tier, data]) => ({
    tier: tier.charAt(0).toUpperCase() + tier.slice(1),
    count: data.count,
    mrr: data.mrr,
  }));
}

/**
 * Calculate trial-to-paid conversion rate
 */
export async function calculateTrialToPaidConversion(): Promise<number> {
  const subscriptions = await db.getAllSubscriptions();
  
  const trials = subscriptions.filter((s) => s.status === "trialing").length;
  const paid = subscriptions.filter((s) => s.status === "active").length;
  
  if (trials + paid === 0) return 0;
  return (paid / (trials + paid)) * 100;
}

/**
 * Calculate churn rate (30-day rolling)
 */
export async function calculateChurnRate(): Promise<number> {
  const subscriptions = await db.getAllSubscriptions();
  
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  
  const activeAtStart = subscriptions.filter(
    (s) => new Date(s.createdAt) < thirtyDaysAgo
  ).length;
  
  const churned = subscriptions.filter(
    (s) => s.status === "cancelled"
  ).length;
  
  if (activeAtStart === 0) return 0;
  return (churned / activeAtStart) * 100;
}

/**
 * Calculate customer LTV
 */
export async function calculateCustomerLTV(): Promise<number> {
  const mrr = await calculateMRR();
  const activeSubscriptions = await getActiveSubscriptions();
  const churnRate = await calculateChurnRate();
  
  if (activeSubscriptions === 0 || churnRate === 0) return 0;
  
  const avgRevenuePerCustomer = mrr / activeSubscriptions;
  const avgCustomerLifetimeMonths = 100 / churnRate; // 1 / (churnRate / 100)
  
  return avgRevenuePerCustomer * avgCustomerLifetimeMonths;
}

/**
 * Calculate CAC (Customer Acquisition Cost)
 * Note: This is a simplified version. In production, track actual marketing spend.
 */
export async function calculateCAC(): Promise<number> {
  // Mock: Assume €500 CAC for now
  // In production, calculate from marketing spend / new customers
  return 500;
}

/**
 * Calculate revenue velocity (€/day)
 */
export async function calculateRevenueVelocity(): Promise<number> {
  const subscriptions = await db.getAllSubscriptions();
  
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  
  let revenueLastMonth = 0;
  for (const sub of subscriptions) {
    if (
      (sub.status === "active" || sub.status === "trialing") &&
      new Date(sub.createdAt) >= thirtyDaysAgo
    ) {
      const tier = TIER_PRICES[sub.tier as keyof typeof TIER_PRICES];
      if (tier) {
        revenueLastMonth += tier.monthly;
      }
    }
  }
  
  return revenueLastMonth / 30; // Average per day
}

/**
 * Calculate growth rate (month-over-month)
 */
export async function calculateGrowthRate(): Promise<number> {
  const subscriptions = await db.getAllSubscriptions();
  
  const now = new Date();
  const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const twoMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 2, 1);
  
  let lastMonthMRR = 0;
  let twoMonthsAgoMRR = 0;
  
  for (const sub of subscriptions) {
    const createdAt = new Date(sub.createdAt);
    const tier = TIER_PRICES[sub.tier as keyof typeof TIER_PRICES];
    
    if (!tier) continue;
    
    if (createdAt < lastMonth && (sub.status === "active" || sub.status === "trialing")) {
      lastMonthMRR += tier.monthly;
    }
    
    if (createdAt < twoMonthsAgo && (sub.status === "active" || sub.status === "trialing")) {
      twoMonthsAgoMRR += tier.monthly;
    }
  }
  
  if (twoMonthsAgoMRR === 0) return 0;
  return ((lastMonthMRR - twoMonthsAgoMRR) / twoMonthsAgoMRR) * 100;
}

/**
 * Calculate runway (months)
 * Note: Simplified version. In production, track actual cash balance and burn rate.
 */
export async function calculateRunway(): Promise<number> {
  // Mock: Assume infinite runway for now
  // In production: cash_balance / monthly_burn_rate
  return 999;
}

/**
 * Calculate burn rate (€/month)
 * Note: Simplified version. In production, track actual expenses.
 */
export async function calculateBurnRate(): Promise<number> {
  // Mock: Assume €10,000/month burn rate
  // In production: sum of all monthly expenses
  return 10000;
}

/**
 * Get all real-time revenue metrics
 */
export async function getAllRevenueMetrics(): Promise<RevenueMetrics> {
  const mrr = await calculateMRR();
  const arr = calculateARR(mrr);
  
  return {
    currentMRR: mrr,
    currentARR: arr,
    totalCustomers: await getTotalCustomers(),
    activeSubscriptions: await getActiveSubscriptions(),
    subscriptionsByTier: await getSubscriptionsByTier(),
    trialToPaidConversion: await calculateTrialToPaidConversion(),
    churnRate: await calculateChurnRate(),
    customerLTV: await calculateCustomerLTV(),
    cac: await calculateCAC(),
    revenueVelocity: await calculateRevenueVelocity(),
    growthRate: await calculateGrowthRate(),
    runway: await calculateRunway(),
    burnRate: await calculateBurnRate(),
  };
}

/**
 * Get revenue milestones with achievement status
 */
export async function getRevenueMilestones(): Promise<Milestone[]> {
  const mrr = await calculateMRR();
  
  const milestones: Milestone[] = [
    { value: 10000, label: "€10K MRR", achieved: false, date: null },
    { value: 100000, label: "€100K MRR", achieved: false, date: null },
    { value: 1000000, label: "€1M MRR", achieved: false, date: null },
    { value: 10000000, label: "€10M MRR", achieved: false, date: null },
    { value: 100000000, label: "€100M MRR", achieved: false, date: null },
  ];
  
  // Mark achieved milestones
  for (const milestone of milestones) {
    if (mrr >= milestone.value) {
      milestone.achieved = true;
      // In production, track actual achievement date from database
      milestone.date = new Date();
    }
  }
  
  return milestones;
}

/**
 * Calculate days to next milestone
 */
export async function getDaysToNextMilestone(): Promise<number> {
  const mrr = await calculateMRR();
  const growthRate = await calculateGrowthRate();
  const milestones = await getRevenueMilestones();
  
  const nextMilestone = milestones.find((m) => !m.achieved);
  if (!nextMilestone) return Infinity;
  
  if (growthRate <= 0) return Infinity;
  
  const monthlyGrowthMultiplier = 1 + growthRate / 100;
  const targetMRR = nextMilestone.value;
  
  // Calculate months to reach target using compound growth
  const monthsToTarget = Math.log(targetMRR / mrr) / Math.log(monthlyGrowthMultiplier);
  
  return Math.ceil(monthsToTarget * 30); // Convert to days
}

// Tier prices (should match stripe/products.ts)
const TIER_PRICES = {
  STARTER: { monthly: 99, annual: 990 },
  PROFESSIONAL: { monthly: 299, annual: 2990 },
  ENTERPRISE: { monthly: 999, annual: 9990 },
  ULTIMATE: { monthly: 2499, annual: 24990 },
};
