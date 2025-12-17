/**
 * Referral Program System
 * 
 * Enables viral growth through user referrals with:
 * - Unique referral codes and links
 * - Multi-tier rewards (credit, discount, free month, commission)
 * - Conversion tracking
 * - Viral coefficient optimization
 */

import { db } from "./db";
import { referrals, referralRewards, users } from "../drizzle/schema";
import { eq, sql, desc, and, gte, lte } from "drizzle-orm";
import { nanoid } from "nanoid";

// Reward configuration
export const REFERRAL_REWARDS = {
  referrer: {
    signup: { type: "credit" as const, amount: 1000 }, // €10 credit when referred user signs up
    conversion: { type: "credit" as const, amount: 2500 }, // €25 credit when referred user converts
    commission: 0.1, // 10% commission on first payment
  },
  referred: {
    signup: { type: "discount" as const, amount: 2000 }, // €20 discount on first purchase
  },
};

// Generate unique referral code
export function generateReferralCode(): string {
  return nanoid(8).toUpperCase();
}

// Generate referral link
export function generateReferralLink(code: string, baseUrl: string = "https://logik-systems.com"): string {
  return `${baseUrl}?ref=${code}`;
}

// Create referral for user
export async function createReferral(userId: number, source?: string, campaign?: string) {
  
  const code = generateReferralCode();
  const link = generateReferralLink(code);
  
  // Set expiry to 90 days from now
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 90);
  
  const [result] = await db.insert(referrals).values({
    referrerId: userId,
    referralCode: code,
    referralLink: link,
    source: source || "direct",
    campaign,
    expiresAt,
  });
  
  return {
    id: result.insertId,
    code,
    link,
    expiresAt,
  };
}

// Get user's referral code (create if doesn't exist)
export async function getUserReferralCode(userId: number): Promise<{
  code: string;
  link: string;
  stats: {
    clicks: number;
    signups: number;
    conversions: number;
    totalEarned: number;
  };
}> {
  
  
  // Find existing active referral
  const [existing] = await db.select()
    .from(referrals)
    .where(and(
      eq(referrals.referrerId, userId),
      eq(referrals.status, "pending")
    ))
    .limit(1);
  
  if (existing) {
    // Get stats
    const stats = await getReferralStats(userId);
    return {
      code: existing.referralCode,
      link: existing.referralLink,
      stats,
    };
  }
  
  // Create new referral
  const newReferral = await createReferral(userId);
  return {
    code: newReferral.code,
    link: newReferral.link,
    stats: {
      clicks: 0,
      signups: 0,
      conversions: 0,
      totalEarned: 0,
    },
  };
}

// Track referral click
export async function trackReferralClick(code: string): Promise<boolean> {
  
  
  const [referral] = await db.select()
    .from(referrals)
    .where(eq(referrals.referralCode, code))
    .limit(1);
  
  if (!referral || referral.status === "expired") {
    return false;
  }
  
  await db.update(referrals)
    .set({ clicks: sql`${referrals.clicks} + 1` })
    .where(eq(referrals.id, referral.id));
  
  return true;
}

// Process referral signup
export async function processReferralSignup(code: string, newUserId: number): Promise<{
  success: boolean;
  referrerId?: number;
  discount?: number;
}> {
  
  
  const [referral] = await db.select()
    .from(referrals)
    .where(eq(referrals.referralCode, code))
    .limit(1);
  
  if (!referral || referral.status !== "pending") {
    return { success: false };
  }
  
  // Update referral status
  await db.update(referrals)
    .set({
      referredUserId: newUserId,
      status: "signed_up",
      signedUpAt: new Date(),
    })
    .where(eq(referrals.id, referral.id));
  
  // Create reward for referrer (signup bonus)
  await db.insert(referralRewards).values({
    userId: referral.referrerId,
    referralId: referral.id,
    rewardType: REFERRAL_REWARDS.referrer.signup.type,
    amount: REFERRAL_REWARDS.referrer.signup.amount,
    description: `Empfehlungsbonus: Neuer Benutzer hat sich angemeldet`,
    status: "approved",
  });
  
  return {
    success: true,
    referrerId: referral.referrerId,
    discount: REFERRAL_REWARDS.referred.signup.amount,
  };
}

// Process referral conversion (first payment)
export async function processReferralConversion(
  referredUserId: number,
  paymentAmount: number
): Promise<boolean> {
  
  
  const [referral] = await db.select()
    .from(referrals)
    .where(and(
      eq(referrals.referredUserId, referredUserId),
      eq(referrals.status, "signed_up")
    ))
    .limit(1);
  
  if (!referral) {
    return false;
  }
  
  // Calculate commission
  const commission = Math.round(paymentAmount * REFERRAL_REWARDS.referrer.commission);
  
  // Update referral status
  await db.update(referrals)
    .set({
      status: "converted",
      convertedAt: new Date(),
      conversionValue: paymentAmount,
    })
    .where(eq(referrals.id, referral.id));
  
  // Create conversion reward for referrer
  await db.insert(referralRewards).values({
    userId: referral.referrerId,
    referralId: referral.id,
    rewardType: "commission",
    amount: commission,
    description: `Provision: 10% von €${(paymentAmount / 100).toFixed(2)}`,
    status: "approved",
  });
  
  // Create conversion bonus
  await db.insert(referralRewards).values({
    userId: referral.referrerId,
    referralId: referral.id,
    rewardType: REFERRAL_REWARDS.referrer.conversion.type,
    amount: REFERRAL_REWARDS.referrer.conversion.amount,
    description: `Conversion-Bonus: Empfohlener Benutzer hat abonniert`,
    status: "approved",
  });
  
  return true;
}

// Get referral statistics for user
export async function getReferralStats(userId: number): Promise<{
  clicks: number;
  signups: number;
  conversions: number;
  totalEarned: number;
  pendingRewards: number;
}> {
  
  
  // Get all referrals by user
  const userReferrals = await db.select()
    .from(referrals)
    .where(eq(referrals.referrerId, userId));
  
  const clicks = userReferrals.reduce((sum, r) => sum + r.clicks, 0);
  const signups = userReferrals.filter(r => r.status !== "pending").length;
  const conversions = userReferrals.filter(r => r.status === "converted" || r.status === "rewarded").length;
  
  // Get rewards
  const rewards = await db.select()
    .from(referralRewards)
    .where(eq(referralRewards.userId, userId));
  
  const totalEarned = rewards
    .filter(r => r.status === "paid")
    .reduce((sum, r) => sum + r.amount, 0);
  
  const pendingRewards = rewards
    .filter(r => r.status === "approved" || r.status === "pending")
    .reduce((sum, r) => sum + r.amount, 0);
  
  return {
    clicks,
    signups,
    conversions,
    totalEarned,
    pendingRewards,
  };
}

// Get leaderboard
export async function getReferralLeaderboard(limit: number = 10): Promise<Array<{
  userId: number;
  userName: string;
  conversions: number;
  totalEarned: number;
}>> {
  
  
  const results = await db.select({
    userId: referrals.referrerId,
    conversions: sql<number>`COUNT(CASE WHEN ${referrals.status} IN ('converted', 'rewarded') THEN 1 END)`,
  })
    .from(referrals)
    .groupBy(referrals.referrerId)
    .orderBy(desc(sql`conversions`))
    .limit(limit);
  
  // Get user names and total earned
  const leaderboard = await Promise.all(
    results.map(async (r) => {
      const [user] = await db.select({ name: users.name })
        .from(users)
        .where(eq(users.id, r.userId))
        .limit(1);
      
      const rewards = await db.select({ amount: referralRewards.amount })
        .from(referralRewards)
        .where(and(
          eq(referralRewards.userId, r.userId),
          eq(referralRewards.status, "paid")
        ));
      
      return {
        userId: r.userId,
        userName: user?.name || "Anonymous",
        conversions: r.conversions,
        totalEarned: rewards.reduce((sum, rw) => sum + rw.amount, 0),
      };
    })
  );
  
  return leaderboard;
}

// Calculate viral coefficient
export async function calculateViralCoefficient(days: number = 30): Promise<{
  coefficient: number;
  invitesSent: number;
  signups: number;
  conversions: number;
  trend: "up" | "down" | "stable";
}> {
  
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  
  // Get referrals in period
  const periodReferrals = await db.select()
    .from(referrals)
    .where(gte(referrals.createdAt, startDate));
  
  const invitesSent = periodReferrals.length;
  const signups = periodReferrals.filter(r => r.status !== "pending").length;
  const conversions = periodReferrals.filter(r => 
    r.status === "converted" || r.status === "rewarded"
  ).length;
  
  // Viral coefficient = (invites per user) * (conversion rate)
  // Simplified: signups / active users who invited
  const uniqueReferrers = new Set(periodReferrals.map(r => r.referrerId)).size;
  const coefficient = uniqueReferrers > 0 
    ? signups / uniqueReferrers 
    : 0;
  
  // Calculate trend (compare to previous period)
  const previousStartDate = new Date(startDate);
  previousStartDate.setDate(previousStartDate.getDate() - days);
  
  const previousReferrals = await db.select()
    .from(referrals)
    .where(and(
      gte(referrals.createdAt, previousStartDate),
      lte(referrals.createdAt, startDate)
    ));
  
  const previousSignups = previousReferrals.filter(r => r.status !== "pending").length;
  const previousUniqueReferrers = new Set(previousReferrals.map(r => r.referrerId)).size;
  const previousCoefficient = previousUniqueReferrers > 0 
    ? previousSignups / previousUniqueReferrers 
    : 0;
  
  let trend: "up" | "down" | "stable" = "stable";
  if (coefficient > previousCoefficient * 1.1) trend = "up";
  else if (coefficient < previousCoefficient * 0.9) trend = "down";
  
  return {
    coefficient: Math.round(coefficient * 100) / 100,
    invitesSent,
    signups,
    conversions,
    trend,
  };
}

// Get pending rewards for payout
export async function getPendingPayouts(): Promise<Array<{
  userId: number;
  userName: string;
  email: string;
  totalPending: number;
  rewards: Array<{
    id: number;
    amount: number;
    description: string;
    createdAt: Date;
  }>;
}>> {
  
  
  const pendingRewards = await db.select()
    .from(referralRewards)
    .where(eq(referralRewards.status, "approved"))
    .orderBy(desc(referralRewards.createdAt));
  
  // Group by user
  const userRewards = new Map<number, typeof pendingRewards>();
  for (const reward of pendingRewards) {
    const existing = userRewards.get(reward.userId) || [];
    existing.push(reward);
    userRewards.set(reward.userId, existing);
  }
  
  // Get user details
  const payouts = await Promise.all(
    Array.from(userRewards.entries()).map(async ([uId, rewards]) => {
      const [user] = await db.select({ name: users.name, email: users.email })
        .from(users)
        .where(eq(users.id, uId))
        .limit(1);
      
      return {
        userId: uId,
        userName: user?.name || "Unknown",
        email: user?.email || "",
        totalPending: rewards.reduce((sum, r) => sum + r.amount, 0),
        rewards: rewards.map(r => ({
          id: r.id,
          amount: r.amount,
          description: r.description,
          createdAt: r.createdAt,
        })),
      };
    })
  );
  
  return payouts.sort((a, b) => b.totalPending - a.totalPending);
}

// Process payout
export async function processRewardPayout(
  rewardIds: number[],
  paymentMethod: string,
  paymentReference: string
): Promise<boolean> {
  
  
  for (const rewardId of rewardIds) {
    await db.update(referralRewards)
      .set({
        status: "paid",
        paidAt: new Date(),
        paymentMethod,
        paymentReference,
      })
      .where(eq(referralRewards.id, rewardId));
  }
  
  return true;
}
