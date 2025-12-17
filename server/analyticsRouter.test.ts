/**
 * Analytics Router Tests
 * 
 * Tests for Growth Analytics Dashboard endpoints.
 */

import { describe, it, expect, beforeAll } from "vitest";
import { appRouter } from "./routers";
import { getDb } from "./db";
import { users, subscriptions, blogPosts } from "../drizzle/schema";

describe("Analytics Router", () => {
  let adminContext: any;
  let userContext: any;

  beforeAll(async () => {
    const db = await getDb();
    if (!db) throw new Error("Database not available");

    // Create test admin user
    const [admin] = await db
      .insert(users)
      .values({
        openId: `test-admin-${Date.now()}`,
        name: "Test Admin",
        email: "admin@test.com",
        role: "admin",
      })
      .$returningId();

    // Create test regular user
    const [user] = await db
      .insert(users)
      .values({
        openId: `test-user-${Date.now()}`,
        name: "Test User",
        email: "user@test.com",
        role: "user",
      })
      .$returningId();

    adminContext = {
      user: {
        id: admin.id,
        openId: `test-admin-${Date.now()}`,
        name: "Test Admin",
        email: "admin@test.com",
        role: "admin" as const,
      },
    };

    userContext = {
      user: {
        id: user.id,
        openId: `test-user-${Date.now()}`,
        name: "Test User",
        email: "user@test.com",
        role: "user" as const,
      },
    };
  });

  describe("getTrafficMetrics", () => {
    it("should return traffic metrics for admin", async () => {
      const caller = appRouter.createCaller(adminContext);
      const result = await caller.analytics.getTrafficMetrics({
        timeRange: "30d",
      });

      expect(result).toBeDefined();
      expect(result.totalVisitors).toBeGreaterThanOrEqual(0);
      expect(result.totalPageviews).toBeGreaterThanOrEqual(0);
      expect(result.bounceRate).toBeGreaterThanOrEqual(0);
      expect(result.avgSessionDuration).toBeGreaterThanOrEqual(0);
      expect(Array.isArray(result.dailyData)).toBe(true);
      expect(Array.isArray(result.topPages)).toBe(true);
    });

    it("should reject non-admin users", async () => {
      const caller = appRouter.createCaller(userContext);
      await expect(
        caller.analytics.getTrafficMetrics({ timeRange: "30d" })
      ).rejects.toThrow("Admin access required");
    });

    it("should support different time ranges", async () => {
      const caller = appRouter.createCaller(adminContext);
      
      const ranges: Array<"7d" | "30d" | "90d" | "all"> = ["7d", "30d", "90d", "all"];
      
      for (const timeRange of ranges) {
        const result = await caller.analytics.getTrafficMetrics({ timeRange });
        expect(result).toBeDefined();
        expect(result.totalVisitors).toBeGreaterThanOrEqual(0);
      }
    });
  });

  describe("getLeadMetrics", () => {
    it("should return lead metrics for admin", async () => {
      const caller = appRouter.createCaller(adminContext);
      const result = await caller.analytics.getLeadMetrics({
        timeRange: "30d",
      });

      expect(result).toBeDefined();
      expect(result.totalLeads).toBeGreaterThanOrEqual(0);
      expect(result.leadConversionRate).toBeGreaterThanOrEqual(0);
      expect(result.contactFormLeads).toBeGreaterThanOrEqual(0);
      expect(result.demoRequests).toBeGreaterThanOrEqual(0);
      expect(result.trialSignups).toBeGreaterThanOrEqual(0);
      expect(Array.isArray(result.sourceBreakdown)).toBe(true);
      expect(Array.isArray(result.dailyLeads)).toBe(true);
    });

    it("should reject non-admin users", async () => {
      const caller = appRouter.createCaller(userContext);
      await expect(
        caller.analytics.getLeadMetrics({ timeRange: "30d" })
      ).rejects.toThrow("Admin access required");
    });
  });

  describe("getConversionFunnel", () => {
    it("should return conversion funnel for admin", async () => {
      const caller = appRouter.createCaller(adminContext);
      const result = await caller.analytics.getConversionFunnel({
        timeRange: "30d",
      });

      expect(result).toBeDefined();
      expect(Array.isArray(result.stages)).toBe(true);
      expect(result.stages.length).toBeGreaterThan(0);
      expect(result.overallConversionRate).toBeGreaterThanOrEqual(0);
      
      // Verify stage structure
      result.stages.forEach((stage) => {
        expect(stage.name).toBeDefined();
        expect(stage.count).toBeGreaterThanOrEqual(0);
        expect(stage.conversionRate).toBeGreaterThanOrEqual(0);
      });
    });

    it("should reject non-admin users", async () => {
      const caller = appRouter.createCaller(userContext);
      await expect(
        caller.analytics.getConversionFunnel({ timeRange: "30d" })
      ).rejects.toThrow("Admin access required");
    });
  });

  describe("getRevenueMetrics", () => {
    it("should return revenue metrics for admin", async () => {
      const caller = appRouter.createCaller(adminContext);
      const result = await caller.analytics.getRevenueMetrics({
        timeRange: "30d",
      });

      expect(result).toBeDefined();
      expect(result.mrr).toBeGreaterThanOrEqual(0);
      expect(result.arr).toBeGreaterThanOrEqual(0);
      expect(result.activeCustomers).toBeGreaterThanOrEqual(0);
      expect(result.arpu).toBeGreaterThanOrEqual(0);
      expect(Array.isArray(result.monthlyRevenue)).toBe(true);
    });

    it("should calculate ARR as MRR * 12", async () => {
      const caller = appRouter.createCaller(adminContext);
      const result = await caller.analytics.getRevenueMetrics({
        timeRange: "30d",
      });

      expect(result.arr).toBeCloseTo(result.mrr * 12, 2);
    });

    it("should reject non-admin users", async () => {
      const caller = appRouter.createCaller(userContext);
      await expect(
        caller.analytics.getRevenueMetrics({ timeRange: "30d" })
      ).rejects.toThrow("Admin access required");
    });
  });
});
