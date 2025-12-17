/**
 * Customer Health Score Service
 * 
 * Combines multiple signals into a single health score:
 * - Engagement Score (logins, feature usage)
 * - Usage Score (AI systems, compliance checks)
 * - Payment Score (on-time payments, no failures)
 */

import { db } from './db';
import { users, subscriptions, auditTrail, payments } from '../drizzle/schema';
import { eq, and, gte, desc, count, sql } from 'drizzle-orm';

export interface HealthScoreBreakdown {
  engagement: number;      // 0-100
  usage: number;           // 0-100
  payment: number;         // 0-100
  overall: number;         // 0-100 (weighted average)
}

export interface CustomerHealthScore {
  userId: number;
  email: string;
  name: string;
  tier: string;
  mrr: number;
  scores: HealthScoreBreakdown;
  healthLevel: 'excellent' | 'good' | 'fair' | 'poor' | 'critical';
  trend: 'improving' | 'stable' | 'declining';
  lastActivity: Date | null;
  accountAge: number;        // In days
  insights: string[];
  calculatedAt: Date;
}

export interface HealthScoreSummary {
  totalCustomers: number;
  avgHealthScore: number;
  excellent: number;
  good: number;
  fair: number;
  poor: number;
  critical: number;
  improving: number;
  stable: number;
  declining: number;
  atRiskRevenue: number;
}

// Score weights
const WEIGHTS = {
  engagement: 0.35,
  usage: 0.40,
  payment: 0.25,
};

// Tier MRR values
const TIER_MRR = {
  starter: 299,
  professional: 799,
  enterprise: 2499,
  ultimate: 7999,
};

// Cache for health scores
let healthScoreCache: Map<number, CustomerHealthScore> = new Map();

/**
 * Calculate engagement score
 */
async function calculateEngagementScore(userId: number): Promise<number> {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  // Count activities in last 7 days
  const [activity] = await db
    .select({ count: count() })
    .from(auditTrail)
    .where(
      and(
        eq(auditTrail.userId, userId),
        gte(auditTrail.createdAt, sevenDaysAgo)
      )
    );

  const activityCount = activity?.count || 0;

  // Score based on activity levels
  // 0 activities = 0, 1-5 = 20-50, 6-15 = 50-80, 16+ = 80-100
  if (activityCount === 0) return 10;
  if (activityCount <= 5) return 20 + (activityCount * 6);
  if (activityCount <= 15) return 50 + ((activityCount - 5) * 3);
  return Math.min(100, 80 + ((activityCount - 15) * 1));
}

/**
 * Calculate usage score
 */
async function calculateUsageScore(userId: number): Promise<number> {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  // Count different action types
  const [createActions] = await db
    .select({ count: count() })
    .from(auditTrail)
    .where(
      and(
        eq(auditTrail.userId, userId),
        eq(auditTrail.action, 'create'),
        gte(auditTrail.createdAt, thirtyDaysAgo)
      )
    );

  const [exportActions] = await db
    .select({ count: count() })
    .from(auditTrail)
    .where(
      and(
        eq(auditTrail.userId, userId),
        eq(auditTrail.action, 'export'),
        gte(auditTrail.createdAt, thirtyDaysAgo)
      )
    );

  const creates = createActions?.count || 0;
  const exports = exportActions?.count || 0;

  // Weight different actions
  const usagePoints = (creates * 10) + (exports * 5);
  
  // Convert to 0-100 scale
  if (usagePoints === 0) return 15;
  if (usagePoints <= 20) return 30 + usagePoints;
  if (usagePoints <= 50) return 50 + ((usagePoints - 20) * 1);
  return Math.min(100, 80 + ((usagePoints - 50) * 0.4));
}

/**
 * Calculate payment score
 */
async function calculatePaymentScore(userId: number): Promise<number> {
  const ninetyDaysAgo = new Date();
  ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

  // Get payment history
  const paymentHistory = await db
    .select({
      status: payments.status,
      count: count(),
    })
    .from(payments)
    .where(
      and(
        eq(payments.userId, userId),
        gte(payments.createdAt, ninetyDaysAgo)
      )
    )
    .groupBy(payments.status);

  let succeeded = 0;
  let failed = 0;

  for (const p of paymentHistory) {
    if (p.status === 'succeeded') succeeded = p.count;
    if (p.status === 'failed') failed = p.count;
  }

  const total = succeeded + failed;
  
  if (total === 0) return 80; // No payment history = assume good
  
  const successRate = succeeded / total;
  
  // Score based on success rate
  if (successRate >= 1) return 100;
  if (successRate >= 0.9) return 90;
  if (successRate >= 0.8) return 75;
  if (successRate >= 0.6) return 50;
  return 25;
}

/**
 * Get health level from score
 */
function getHealthLevel(score: number): 'excellent' | 'good' | 'fair' | 'poor' | 'critical' {
  if (score >= 80) return 'excellent';
  if (score >= 65) return 'good';
  if (score >= 50) return 'fair';
  if (score >= 35) return 'poor';
  return 'critical';
}

/**
 * Generate insights based on scores
 */
function generateInsights(scores: HealthScoreBreakdown): string[] {
  const insights: string[] = [];

  if (scores.engagement < 40) {
    insights.push('Niedrige Engagement-Rate - Re-Engagement-Kampagne empfohlen');
  } else if (scores.engagement >= 80) {
    insights.push('Hervorragendes Engagement - Upsell-Kandidat');
  }

  if (scores.usage < 40) {
    insights.push('Geringe Feature-Nutzung - Onboarding-Session anbieten');
  } else if (scores.usage >= 80) {
    insights.push('Power User - für Testimonial oder Case Study anfragen');
  }

  if (scores.payment < 60) {
    insights.push('Zahlungsprobleme - proaktiv kontaktieren');
  }

  if (scores.overall >= 85) {
    insights.push('Idealer Kandidat für Referral-Programm');
  }

  if (scores.overall < 40) {
    insights.push('Churn-Risiko - sofortige Intervention erforderlich');
  }

  return insights;
}

/**
 * Calculate health score for a single customer
 */
export async function calculateHealthScore(userId: number): Promise<CustomerHealthScore | null> {
  const [user] = await db
    .select({
      id: users.id,
      email: users.email,
      name: users.name,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (!user) return null;

  const [subscription] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userId, userId))
    .limit(1);

  // Get last activity
  const [lastActivity] = await db
    .select({ createdAt: auditTrail.createdAt })
    .from(auditTrail)
    .where(eq(auditTrail.userId, userId))
    .orderBy(desc(auditTrail.createdAt))
    .limit(1);

  // Calculate individual scores
  const engagement = await calculateEngagementScore(userId);
  const usage = await calculateUsageScore(userId);
  const payment = await calculatePaymentScore(userId);

  // Calculate weighted overall score
  const overall = Math.round(
    (engagement * WEIGHTS.engagement) +
    (usage * WEIGHTS.usage) +
    (payment * WEIGHTS.payment)
  );

  const scores: HealthScoreBreakdown = {
    engagement,
    usage,
    payment,
    overall,
  };

  // Calculate account age
  const accountAge = user.createdAt
    ? Math.floor((Date.now() - new Date(user.createdAt).getTime()) / (24 * 60 * 60 * 1000))
    : 0;

  // Determine trend (simplified - would compare with historical data)
  const trend: 'improving' | 'stable' | 'declining' = 
    overall >= 70 ? 'stable' : overall >= 50 ? 'stable' : 'declining';

  const tier = subscription?.tier || 'starter';
  const mrr = TIER_MRR[tier as keyof typeof TIER_MRR] || 299;

  const healthScore: CustomerHealthScore = {
    userId: user.id,
    email: user.email || '',
    name: user.name || 'Unbekannt',
    tier,
    mrr,
    scores,
    healthLevel: getHealthLevel(overall),
    trend,
    lastActivity: lastActivity?.createdAt || null,
    accountAge,
    insights: generateInsights(scores),
    calculatedAt: new Date(),
  };

  healthScoreCache.set(userId, healthScore);
  return healthScore;
}

/**
 * Get all customer health scores
 */
export async function getAllHealthScores(): Promise<CustomerHealthScore[]> {
  console.log('[HealthScore] Calculating health scores for all customers...');

  const allUsers = await db
    .select({ id: users.id })
    .from(users)
    .innerJoin(subscriptions, eq(users.id, subscriptions.userId))
    .where(eq(subscriptions.status, 'active'));

  const scores: CustomerHealthScore[] = [];

  for (const user of allUsers) {
    const score = await calculateHealthScore(user.id);
    if (score) {
      scores.push(score);
    }
  }

  console.log(`[HealthScore] Calculated ${scores.length} health scores`);
  return scores.sort((a, b) => a.scores.overall - b.scores.overall);
}

/**
 * Get health score summary
 */
export async function getHealthScoreSummary(): Promise<HealthScoreSummary> {
  const scores = await getAllHealthScores();

  const excellent = scores.filter(s => s.healthLevel === 'excellent').length;
  const good = scores.filter(s => s.healthLevel === 'good').length;
  const fair = scores.filter(s => s.healthLevel === 'fair').length;
  const poor = scores.filter(s => s.healthLevel === 'poor').length;
  const critical = scores.filter(s => s.healthLevel === 'critical').length;

  const improving = scores.filter(s => s.trend === 'improving').length;
  const stable = scores.filter(s => s.trend === 'stable').length;
  const declining = scores.filter(s => s.trend === 'declining').length;

  const avgScore = scores.length > 0
    ? Math.round(scores.reduce((sum, s) => sum + s.scores.overall, 0) / scores.length)
    : 0;

  // Calculate at-risk revenue (poor + critical customers)
  const atRiskRevenue = scores
    .filter(s => s.healthLevel === 'poor' || s.healthLevel === 'critical')
    .reduce((sum, s) => sum + s.mrr, 0);

  return {
    totalCustomers: scores.length,
    avgHealthScore: avgScore,
    excellent,
    good,
    fair,
    poor,
    critical,
    improving,
    stable,
    declining,
    atRiskRevenue,
  };
}

/**
 * Get customers by health level
 */
export async function getCustomersByHealthLevel(
  level: 'excellent' | 'good' | 'fair' | 'poor' | 'critical'
): Promise<CustomerHealthScore[]> {
  const all = await getAllHealthScores();
  return all.filter(s => s.healthLevel === level);
}

/**
 * Get cached health score
 */
export function getCachedHealthScore(userId: number): CustomerHealthScore | undefined {
  return healthScoreCache.get(userId);
}

console.log('[HealthScore] Customer Health Score service initialized');
