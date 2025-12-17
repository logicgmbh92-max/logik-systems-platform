import Stripe from "stripe";
import { getDb } from "./db";
import { subscriptions, payments } from "../drizzle/schema";
import { eq, and, gte, lte, sql, desc } from "drizzle-orm";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-11-17.clover",
});

export interface RevenueMetrics {
  today: number;
  thisMonth: number;
  mrr: number;
  arr: number;
  activeSubscriptions: number;
  newCustomersToday: number;
  newCustomersThisMonth: number;
  churnRate: number;
  averageLTV: number;
}

export interface RevenueTrend {
  date: string;
  revenue: number;
  subscriptions: number;
}

export interface SubscriptionBreakdown {
  plan: string;
  count: number;
  revenue: number;
  percentage: number;
}

export interface RecentTransaction {
  id: string;
  type: "payment" | "subscription" | "refund";
  amount: number;
  currency: string;
  customerEmail: string;
  status: string;
  createdAt: Date;
  plan?: string;
}

/**
 * Calculate Monthly Recurring Revenue (MRR)
 */
export async function calculateMRR(): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not initialized");
  const activeSubscriptions = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.status, "active"));

  let mrr = 0;

  for (const sub of activeSubscriptions) {
    const amount = sub.amount || 0;
    const interval = sub.interval || "month";

    // Normalize to monthly revenue
    if (interval === "year") {
      mrr += amount / 12;
    } else {
      mrr += amount;
    }
  }

  return Math.round(mrr) / 100; // Convert from cents to dollars
}

/**
 * Calculate Annual Recurring Revenue (ARR)
 */
export async function calculateARR(): Promise<number> {
  const mrr = await calculateMRR();
  return mrr * 12;
}

/**
 * Calculate churn rate (percentage of cancelled subscriptions)
 */
export async function calculateChurnRate(): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not initialized");
  const now = new Date();
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const [totalSubs] = await db
    .select({ count: sql<number>`count(*)` })
    .from(subscriptions)
    .where(gte(subscriptions.createdAt, thirtyDaysAgo));

  const [cancelledSubs] = await db
    .select({ count: sql<number>`count(*)` })
    .from(subscriptions)
    .where(
      and(
        eq(subscriptions.status, "cancelled"),
        gte(subscriptions.updatedAt, thirtyDaysAgo)
      )
    );

  const total = Number(totalSubs?.count || 0);
  const cancelled = Number(cancelledSubs?.count || 0);

  if (total === 0) return 0;

  return Math.round((cancelled / total) * 100 * 100) / 100; // Round to 2 decimals
}

/**
 * Calculate average Customer Lifetime Value (LTV)
 */
export async function calculateAverageLTV(): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not initialized");
  const allPayments = await db
    .select()
    .from(payments)
    .where(eq(payments.status, "succeeded"));

  if (allPayments.length === 0) return 0;

  const totalRevenue = allPayments.reduce(
    (sum: number, payment: typeof allPayments[0]) => sum + (payment.amount || 0),
    0
  );

  const uniqueCustomers = new Set(
    allPayments.map((p: typeof allPayments[0]) => p.stripeCustomerId)
  ).size;

  if (uniqueCustomers === 0) return 0;

  return Math.round((totalRevenue / uniqueCustomers) / 100); // Convert from cents
}

/**
 * Get revenue metrics for dashboard
 */
export async function getRevenueMetrics(): Promise<RevenueMetrics> {
  const db = await getDb();
  if (!db) throw new Error("Database not initialized");
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  // Today's revenue
  const todayPayments = await db
    .select()
    .from(payments)
    .where(
      and(
        eq(payments.status, "succeeded"),
        gte(payments.createdAt, startOfToday)
      )
    );

  const todayRevenue = todayPayments.reduce(
    (sum: number, p: typeof todayPayments[0]) => sum + (p.amount || 0),
    0
  ) / 100;

  // This month's revenue
  const monthPayments = await db
    .select()
    .from(payments)
    .where(
      and(
        eq(payments.status, "succeeded"),
        gte(payments.createdAt, startOfMonth)
      )
    );

  const monthRevenue = monthPayments.reduce(
    (sum: number, p: typeof monthPayments[0]) => sum + (p.amount || 0),
    0
  ) / 100;

  // Active subscriptions
  const [activeSubs] = await db
    .select({ count: sql<number>`count(*)` })
    .from(subscriptions)
    .where(eq(subscriptions.status, "active"));

  // New customers today
  const [newToday] = await db
    .select({ count: sql<number>`count(*)` })
    .from(subscriptions)
    .where(
      and(
        eq(subscriptions.status, "active"),
        gte(subscriptions.createdAt, startOfToday)
      )
    );

  // New customers this month
  const [newMonth] = await db
    .select({ count: sql<number>`count(*)` })
    .from(subscriptions)
    .where(
      and(
        eq(subscriptions.status, "active"),
        gte(subscriptions.createdAt, startOfMonth)
      )
    );

  const mrr = await calculateMRR();
  const arr = await calculateARR();
  const churnRate = await calculateChurnRate();
  const averageLTV = await calculateAverageLTV();

  return {
    today: Math.round(todayRevenue * 100) / 100,
    thisMonth: Math.round(monthRevenue * 100) / 100,
    mrr: Math.round(mrr * 100) / 100,
    arr: Math.round(arr * 100) / 100,
    activeSubscriptions: Number(activeSubs?.count || 0),
    newCustomersToday: Number(newToday?.count || 0),
    newCustomersThisMonth: Number(newMonth?.count || 0),
    churnRate,
    averageLTV,
  };
}

/**
 * Get revenue trend for the last 30 days
 */
export async function getRevenueTrend(days: number = 30): Promise<RevenueTrend[]> {
  const db = await getDb();
  if (!db) throw new Error("Database not initialized");
  const now = new Date();
  const startDate = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

  const paymentsData = await db
    .select()
    .from(payments)
    .where(
      and(
        eq(payments.status, "succeeded"),
        gte(payments.createdAt, startDate)
      )
    )
    .orderBy(payments.createdAt);

  const subscriptionsData = await db
    .select()
    .from(subscriptions)
    .where(gte(subscriptions.createdAt, startDate))
    .orderBy(subscriptions.createdAt);

  // Group by date
  const trendMap = new Map<string, { revenue: number; subscriptions: number }>();

  // Initialize all dates
  for (let i = 0; i < days; i++) {
    const date = new Date(startDate.getTime() + i * 24 * 60 * 60 * 1000);
    const dateStr = date.toISOString().split("T")[0];
    trendMap.set(dateStr, { revenue: 0, subscriptions: 0 });
  }

  // Add payment data
  for (const payment of paymentsData) {
    const dateStr = payment.createdAt.toISOString().split("T")[0];
    const current = trendMap.get(dateStr) || { revenue: 0, subscriptions: 0 };
    current.revenue += (payment.amount || 0) / 100;
    trendMap.set(dateStr, current);
  }

  // Add subscription data
  for (const sub of subscriptionsData) {
    const dateStr = sub.createdAt.toISOString().split("T")[0];
    const current = trendMap.get(dateStr) || { revenue: 0, subscriptions: 0 };
    current.subscriptions += 1;
    trendMap.set(dateStr, current);
  }

  return Array.from(trendMap.entries())
    .map(([date, data]) => ({
      date,
      revenue: Math.round(data.revenue * 100) / 100,
      subscriptions: data.subscriptions,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));
}

/**
 * Get subscription breakdown by plan
 */
export async function getSubscriptionBreakdown(): Promise<SubscriptionBreakdown[]> {
  const db = await getDb();
  if (!db) throw new Error("Database not initialized");
  const activeSubs = await db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.status, "active"));

  const breakdownMap = new Map<string, { count: number; revenue: number }>();

  for (const sub of activeSubs) {
    const plan = sub.tier || "Unknown";
    const current = breakdownMap.get(plan) || { count: 0, revenue: 0 };

    current.count += 1;

    // Calculate monthly revenue
    const amount = (sub.amount || 0) / 100;
    const interval = sub.interval || "month";
    const monthlyRevenue = interval === "year" ? amount / 12 : amount;

    current.revenue += monthlyRevenue;
    breakdownMap.set(plan, current);
  }

  const total = Array.from(breakdownMap.values()).reduce(
    (sum, item) => sum + item.revenue,
    0
  );

  return Array.from(breakdownMap.entries())
    .map(([plan, data]) => ({
      plan,
      count: data.count,
      revenue: Math.round(data.revenue * 100) / 100,
      percentage: total > 0 ? Math.round((data.revenue / total) * 100 * 100) / 100 : 0,
    }))
    .sort((a, b) => b.revenue - a.revenue);
}

/**
 * Get recent transactions
 */
export async function getRecentTransactions(limit: number = 20): Promise<RecentTransaction[]> {
  const db = await getDb();
  if (!db) throw new Error("Database not initialized");
  const recentPayments = await db
    .select()
    .from(payments)
    .orderBy(desc(payments.createdAt))
    .limit(limit);

  const transactions: RecentTransaction[] = [];

  for (const payment of recentPayments) {
    // Get customer email from Stripe
    let customerEmail = "Unknown";
    try {
      if (payment.stripeCustomerId) {
        const customer = await stripe.customers.retrieve(payment.stripeCustomerId);
        if (customer && !customer.deleted) {
          customerEmail = customer.email || "Unknown";
        }
      }
    } catch (error) {
      console.error("Error fetching customer:", error);
    }

    transactions.push({
      id: payment.id.toString(),
      type: payment.status === "refunded" ? "refund" : "payment",
      amount: (payment.amount || 0) / 100,
      currency: payment.currency || "usd",
      customerEmail,
      status: payment.status || "unknown",
      createdAt: payment.createdAt,
    });
  }

  return transactions;
}

/**
 * Get cashflow projection for next 12 months
 */
export async function getCashflowProjection(): Promise<{ month: string; projected: number }[]> {
  const mrr = await calculateMRR();
  const churnRate = await calculateChurnRate() / 100; // Convert to decimal

  const projection: { month: string; projected: number }[] = [];
  const now = new Date();

  for (let i = 0; i < 12; i++) {
    const month = new Date(now.getFullYear(), now.getMonth() + i, 1);
    const monthStr = month.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
    });

    // Simple projection: MRR * (1 - churn)^months
    const projected = mrr * Math.pow(1 - churnRate, i);

    projection.push({
      month: monthStr,
      projected: Math.round(projected * 100) / 100,
    });
  }

  return projection;
}
