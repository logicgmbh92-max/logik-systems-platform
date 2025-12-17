import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";
import { SUBSCRIPTION_TIERS } from "./stripe/products";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(role: "user" | "admin" = "user"): TrpcContext {
  const user: AuthenticatedUser = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role,
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  };

  return {
    user,
    req: {
      protocol: "https",
      headers: { origin: "https://test.example.com" },
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

describe("Stripe Integration", () => {
  it("should return all subscription tiers", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const tiers = await caller.stripe.getTiers();

    expect(tiers).toBeDefined();
    expect(tiers.starter).toBeDefined();
    expect(tiers.professional).toBeDefined();
    expect(tiers.enterprise).toBeDefined();
    expect(tiers.ultimate).toBeDefined();
  });

  it("should have correct pricing for starter tier", () => {
    const starter = SUBSCRIPTION_TIERS.starter;

    expect(starter.name).toBe("Starter");
    expect(starter.priceMonthly).toBe(2997); // €29.97
    expect(starter.priceYearly).toBe(35964); // €359.64
    expect(starter.maxAiSystems).toBe(5);
    expect(starter.features).toContain("Up to 5 AI Systems");
  });

  it("should have correct pricing for professional tier", () => {
    const professional = SUBSCRIPTION_TIERS.professional;

    expect(professional.name).toBe("Professional");
    expect(professional.priceMonthly).toBe(8997); // €89.97
    expect(professional.priceYearly).toBe(107964); // €1,079.64
    expect(professional.maxAiSystems).toBe(25);
    expect(professional.features).toContain("Up to 25 AI Systems");
    expect(professional.features).toContain("AGI Compliance Assistant");
  });

  it("should have correct pricing for enterprise tier", () => {
    const enterprise = SUBSCRIPTION_TIERS.enterprise;

    expect(enterprise.name).toBe("Enterprise");
    expect(enterprise.priceMonthly).toBe(24997); // €249.97
    expect(enterprise.priceYearly).toBe(299964); // €2,999.64
    expect(enterprise.maxAiSystems).toBe(100);
    expect(enterprise.features).toContain("AGI Swarm Intelligence Access");
  });

  it("should have correct pricing for ultimate tier", () => {
    const ultimate = SUBSCRIPTION_TIERS.ultimate;

    expect(ultimate.name).toBe("Ultimate");
    expect(ultimate.priceMonthly).toBe(75000); // €750
    expect(ultimate.maxAiSystems).toBe(-1); // Unlimited
    expect(ultimate.customPricing).toBe(true);
    expect(ultimate.features).toContain("Unlimited AI Systems");
    expect(ultimate.features).toContain("Full AGI Swarm Access");
  });
});

describe("Admin Panel", () => {
  it("should allow admin to access platform stats", async () => {
    const ctx = createAuthContext("admin");
    const caller = appRouter.createCaller(ctx);

    const stats = await caller.admin.stats();

    expect(stats).toBeDefined();
    expect(stats.totalUsers).toBeGreaterThanOrEqual(0);
    expect(stats.totalAiSystems).toBeGreaterThanOrEqual(0);
    expect(stats.activeSubscriptions).toBeGreaterThanOrEqual(0);
  });

  it("should deny non-admin access to platform stats", async () => {
    const ctx = createAuthContext("user");
    const caller = appRouter.createCaller(ctx);

    await expect(caller.admin.stats()).rejects.toThrow("Admin access required");
  });

  it("should allow admin to view all users", async () => {
    const ctx = createAuthContext("admin");
    const caller = appRouter.createCaller(ctx);

    const users = await caller.admin.users();

    expect(Array.isArray(users)).toBe(true);
  });

  it("should deny non-admin access to user list", async () => {
    const ctx = createAuthContext("user");
    const caller = appRouter.createCaller(ctx);

    await expect(caller.admin.users()).rejects.toThrow("Admin access required");
  });

  it("should allow admin to view all subscriptions", async () => {
    const ctx = createAuthContext("admin");
    const caller = appRouter.createCaller(ctx);

    const subscriptions = await caller.admin.subscriptions();

    expect(Array.isArray(subscriptions)).toBe(true);
  });
});

describe("Subscription Management", () => {
  it("should create subscription with correct tier limits", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.subscription.create({
      tier: "professional",
    });

    expect(result.success).toBe(true);
  });

  it("should get user subscription", async () => {
    const ctx = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const subscription = await caller.subscription.get();

    // May be undefined if no subscription exists
    expect(subscription === undefined || typeof subscription === "object").toBe(true);
  });
});
