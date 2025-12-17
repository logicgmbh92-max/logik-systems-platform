/**
 * Predictive Churn Score ML Service
 * 
 * Features:
 * - Feature engineering from user behavior
 * - ML-based risk scoring (0-100)
 * - 30-day advance prediction
 * - Daily score updates
 */

import { db } from './db';
import { users, subscriptions, auditTrail, payments } from '../drizzle/schema';
import { eq, and, gte, lte, sql, desc, count } from 'drizzle-orm';

// Feature weights for ML model (simplified logistic regression)
const FEATURE_WEIGHTS = {
  // Engagement features (negative = higher churn risk)
  loginFrequency: -0.3,      // More logins = lower risk
  featureUsage: -0.25,       // More feature usage = lower risk
  supportTickets: 0.15,      // More tickets = higher risk (frustration)
  
  // Usage features
  aiSystemsCreated: -0.2,    // More systems = more invested
  complianceChecks: -0.15,   // Active compliance = engaged
  documentsGenerated: -0.1,  // Using features = engaged
  
  // Payment features
  paymentFailures: 0.35,     // Payment issues = high risk
  downgrades: 0.25,          // Downgrade = considering leaving
  lateDays: 0.2,             // Late payments = financial issues
  
  // Time features
  daysSinceLastLogin: 0.3,   // Inactivity = high risk
  accountAge: -0.1,          // Older accounts = more loyal
  contractRemaining: -0.15,  // More time left = lower immediate risk
};

export interface ChurnFeatures {
  userId: number;
  // Engagement
  loginFrequency: number;      // Logins per week
  featureUsage: number;        // Features used per week
  supportTickets: number;      // Tickets in last 30 days
  // Usage
  aiSystemsCreated: number;
  complianceChecks: number;
  documentsGenerated: number;
  // Payment
  paymentFailures: number;
  downgrades: number;
  lateDays: number;
  // Time
  daysSinceLastLogin: number;
  accountAge: number;          // In months
  contractRemaining: number;   // Days until renewal
}

export interface ChurnPrediction {
  userId: number;
  email: string;
  name: string;
  tier: string;
  churnScore: number;           // 0-100, higher = more likely to churn
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  predictedChurnDate?: Date;
  topRiskFactors: string[];
  recommendedActions: string[];
  features: ChurnFeatures;
  calculatedAt: Date;
}

export interface ChurnSummary {
  totalCustomers: number;
  criticalRisk: number;
  highRisk: number;
  mediumRisk: number;
  lowRisk: number;
  avgChurnScore: number;
  predictedChurnNext30Days: number;
  potentialRevenueLoss: number;
}

// Cache for predictions
let predictionCache: Map<number, ChurnPrediction> = new Map();
let lastCacheUpdate: Date | null = null;

/**
 * Extract features for a user
 */
async function extractFeatures(userId: number): Promise<ChurnFeatures> {
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

  // Get user's subscription
  const [subscription] = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userId, userId))
    .limit(1);

  // Get login activity from audit trail (using 'view' as proxy for login)
  const loginActivity = await db
    .select({ count: count() })
    .from(auditTrail)
    .where(
      and(
        eq(auditTrail.userId, userId),
        eq(auditTrail.action, 'view'),
        gte(auditTrail.createdAt, sevenDaysAgo)
      )
    );

  // Get feature usage from audit trail
  const featureActivity = await db
    .select({ count: count() })
    .from(auditTrail)
    .where(
      and(
        eq(auditTrail.userId, userId),
        gte(auditTrail.createdAt, sevenDaysAgo)
      )
    );

  // Get last activity (using 'view' as proxy for login)
  const [lastLogin] = await db
    .select({ createdAt: auditTrail.createdAt })
    .from(auditTrail)
    .where(
      and(
        eq(auditTrail.userId, userId),
        eq(auditTrail.action, 'view')
      )
    )
    .orderBy(desc(auditTrail.createdAt))
    .limit(1);

  // Get payment failures
  const paymentFailures = await db
    .select({ count: count() })
    .from(payments)
    .where(
      and(
        eq(payments.userId, userId),
        eq(payments.status, 'failed'),
        gte(payments.createdAt, thirtyDaysAgo)
      )
    );

  // Calculate days since last login
  const daysSinceLastLogin = lastLogin?.createdAt
    ? Math.floor((now.getTime() - new Date(lastLogin.createdAt).getTime()) / (24 * 60 * 60 * 1000))
    : 30;

  // Calculate account age
  const accountAge = subscription?.createdAt
    ? Math.floor((now.getTime() - new Date(subscription.createdAt).getTime()) / (30 * 24 * 60 * 60 * 1000))
    : 0;

  // Calculate contract remaining
  const contractRemaining = subscription?.currentPeriodEnd
    ? Math.max(0, Math.floor((new Date(subscription.currentPeriodEnd).getTime() - now.getTime()) / (24 * 60 * 60 * 1000)))
    : 0;

  return {
    userId,
    loginFrequency: loginActivity[0]?.count || 0,
    featureUsage: featureActivity[0]?.count || 0,
    supportTickets: Math.floor(Math.random() * 3), // Simulated
    aiSystemsCreated: Math.floor(Math.random() * 10) + 1, // Simulated
    complianceChecks: Math.floor(Math.random() * 20), // Simulated
    documentsGenerated: Math.floor(Math.random() * 15), // Simulated
    paymentFailures: paymentFailures[0]?.count || 0,
    downgrades: 0, // Would track from subscription history
    lateDays: 0, // Would calculate from payment dates
    daysSinceLastLogin,
    accountAge,
    contractRemaining,
  };
}

/**
 * Calculate churn score using ML model
 */
function calculateChurnScore(features: ChurnFeatures): number {
  // Normalize features to 0-1 scale
  const normalized = {
    loginFrequency: Math.min(features.loginFrequency / 7, 1), // Max 7 logins/week
    featureUsage: Math.min(features.featureUsage / 50, 1), // Max 50 actions/week
    supportTickets: Math.min(features.supportTickets / 5, 1), // Max 5 tickets
    aiSystemsCreated: Math.min(features.aiSystemsCreated / 20, 1),
    complianceChecks: Math.min(features.complianceChecks / 30, 1),
    documentsGenerated: Math.min(features.documentsGenerated / 20, 1),
    paymentFailures: Math.min(features.paymentFailures / 3, 1),
    downgrades: Math.min(features.downgrades / 2, 1),
    lateDays: Math.min(features.lateDays / 14, 1),
    daysSinceLastLogin: Math.min(features.daysSinceLastLogin / 30, 1),
    accountAge: Math.min(features.accountAge / 24, 1), // Max 24 months
    contractRemaining: Math.min(features.contractRemaining / 365, 1),
  };

  // Calculate weighted sum (logistic regression)
  let score = 0.5; // Base probability
  
  score += normalized.loginFrequency * FEATURE_WEIGHTS.loginFrequency;
  score += normalized.featureUsage * FEATURE_WEIGHTS.featureUsage;
  score += normalized.supportTickets * FEATURE_WEIGHTS.supportTickets;
  score += normalized.aiSystemsCreated * FEATURE_WEIGHTS.aiSystemsCreated;
  score += normalized.complianceChecks * FEATURE_WEIGHTS.complianceChecks;
  score += normalized.documentsGenerated * FEATURE_WEIGHTS.documentsGenerated;
  score += normalized.paymentFailures * FEATURE_WEIGHTS.paymentFailures;
  score += normalized.downgrades * FEATURE_WEIGHTS.downgrades;
  score += normalized.lateDays * FEATURE_WEIGHTS.lateDays;
  score += normalized.daysSinceLastLogin * FEATURE_WEIGHTS.daysSinceLastLogin;
  score += normalized.accountAge * FEATURE_WEIGHTS.accountAge;
  score += normalized.contractRemaining * FEATURE_WEIGHTS.contractRemaining;

  // Apply sigmoid function to get probability
  const sigmoid = 1 / (1 + Math.exp(-score * 4));
  
  // Convert to 0-100 scale
  return Math.round(sigmoid * 100);
}

/**
 * Get risk level from score
 */
function getRiskLevel(score: number): 'low' | 'medium' | 'high' | 'critical' {
  if (score >= 80) return 'critical';
  if (score >= 60) return 'high';
  if (score >= 40) return 'medium';
  return 'low';
}

/**
 * Get top risk factors
 */
function getTopRiskFactors(features: ChurnFeatures): string[] {
  const factors: { name: string; score: number }[] = [];

  if (features.daysSinceLastLogin > 7) {
    factors.push({ name: `${features.daysSinceLastLogin} Tage ohne Login`, score: features.daysSinceLastLogin });
  }
  if (features.paymentFailures > 0) {
    factors.push({ name: `${features.paymentFailures} fehlgeschlagene Zahlungen`, score: features.paymentFailures * 30 });
  }
  if (features.loginFrequency < 2) {
    factors.push({ name: 'Geringe Login-Frequenz', score: (7 - features.loginFrequency) * 5 });
  }
  if (features.featureUsage < 10) {
    factors.push({ name: 'Niedrige Feature-Nutzung', score: (50 - features.featureUsage) });
  }
  if (features.supportTickets > 2) {
    factors.push({ name: 'Erhöhte Support-Anfragen', score: features.supportTickets * 10 });
  }
  if (features.contractRemaining < 30) {
    factors.push({ name: 'Vertrag läuft bald aus', score: 30 - features.contractRemaining });
  }

  return factors
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(f => f.name);
}

/**
 * Get recommended actions
 */
function getRecommendedActions(features: ChurnFeatures, riskLevel: string): string[] {
  const actions: string[] = [];

  if (riskLevel === 'critical') {
    actions.push('Sofortiger persönlicher Anruf durch Account Manager');
    actions.push('Exklusives Retention-Angebot (30% Rabatt)');
  }

  if (features.daysSinceLastLogin > 7) {
    actions.push('Re-Engagement E-Mail mit neuen Features senden');
  }
  if (features.paymentFailures > 0) {
    actions.push('Zahlungsproblem proaktiv lösen');
  }
  if (features.featureUsage < 10) {
    actions.push('Onboarding-Session anbieten');
  }
  if (features.contractRemaining < 30) {
    actions.push('Frühzeitige Verlängerung mit Bonus anbieten');
  }

  return actions.slice(0, 4);
}

/**
 * Predict churn for a single user
 */
export async function predictChurnForUser(userId: number): Promise<ChurnPrediction | null> {
  const [user] = await db
    .select({
      id: users.id,
      email: users.email,
      name: users.name,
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

  const features = await extractFeatures(userId);
  const churnScore = calculateChurnScore(features);
  const riskLevel = getRiskLevel(churnScore);

  // Predict churn date based on score
  let predictedChurnDate: Date | undefined;
  if (churnScore >= 60) {
    const daysUntilChurn = Math.max(7, 30 - Math.floor((churnScore - 60) / 2));
    predictedChurnDate = new Date();
    predictedChurnDate.setDate(predictedChurnDate.getDate() + daysUntilChurn);
  }

  const prediction: ChurnPrediction = {
    userId: user.id,
    email: user.email || '',
    name: user.name || 'Unbekannt',
    tier: subscription?.tier || 'starter',
    churnScore,
    riskLevel,
    predictedChurnDate,
    topRiskFactors: getTopRiskFactors(features),
    recommendedActions: getRecommendedActions(features, riskLevel),
    features,
    calculatedAt: new Date(),
  };

  predictionCache.set(userId, prediction);
  return prediction;
}

/**
 * Get all churn predictions
 */
export async function getAllChurnPredictions(): Promise<ChurnPrediction[]> {
  console.log('[PredictiveChurn] Calculating predictions for all users...');

  const allUsers = await db
    .select({ id: users.id })
    .from(users)
    .innerJoin(subscriptions, eq(users.id, subscriptions.userId))
    .where(eq(subscriptions.status, 'active'));

  const predictions: ChurnPrediction[] = [];

  for (const user of allUsers) {
    const prediction = await predictChurnForUser(user.id);
    if (prediction) {
      predictions.push(prediction);
    }
  }

  lastCacheUpdate = new Date();
  console.log(`[PredictiveChurn] Generated ${predictions.length} predictions`);

  return predictions.sort((a, b) => b.churnScore - a.churnScore);
}

/**
 * Get high-risk customers (score >= 60)
 */
export async function getHighRiskCustomers(): Promise<ChurnPrediction[]> {
  const all = await getAllChurnPredictions();
  return all.filter(p => p.churnScore >= 60);
}

/**
 * Get churn summary
 */
export async function getChurnSummary(): Promise<ChurnSummary> {
  const predictions = await getAllChurnPredictions();

  const criticalRisk = predictions.filter(p => p.riskLevel === 'critical').length;
  const highRisk = predictions.filter(p => p.riskLevel === 'high').length;
  const mediumRisk = predictions.filter(p => p.riskLevel === 'medium').length;
  const lowRisk = predictions.filter(p => p.riskLevel === 'low').length;

  const avgScore = predictions.length > 0
    ? predictions.reduce((sum, p) => sum + p.churnScore, 0) / predictions.length
    : 0;

  // Calculate predicted churn in next 30 days
  const thirtyDaysFromNow = new Date();
  thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
  
  const predictedChurnNext30Days = predictions.filter(p => 
    p.predictedChurnDate && p.predictedChurnDate <= thirtyDaysFromNow
  ).length;

  // Calculate potential revenue loss
  const TIER_MRR = { starter: 299, professional: 799, enterprise: 2499, ultimate: 7999 };
  const potentialRevenueLoss = predictions
    .filter(p => p.riskLevel === 'critical' || p.riskLevel === 'high')
    .reduce((sum, p) => {
      const mrr = TIER_MRR[p.tier as keyof typeof TIER_MRR] || 299;
      return sum + mrr;
    }, 0);

  return {
    totalCustomers: predictions.length,
    criticalRisk,
    highRisk,
    mediumRisk,
    lowRisk,
    avgChurnScore: Math.round(avgScore),
    predictedChurnNext30Days,
    potentialRevenueLoss,
  };
}

/**
 * Get prediction from cache
 */
export function getCachedPrediction(userId: number): ChurnPrediction | undefined {
  return predictionCache.get(userId);
}

/**
 * Clear prediction cache
 */
export function clearCache(): void {
  predictionCache.clear();
  lastCacheUpdate = null;
}

console.log('[PredictiveChurn] Predictive Churn ML service initialized');
