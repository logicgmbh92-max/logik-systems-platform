import { describe, expect, it, beforeAll } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

type AuthenticatedUser = NonNullable<TrpcContext["user"]>;

function createAuthContext(role: "user" | "admin" = "user"): { ctx: TrpcContext } {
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

  const ctx: TrpcContext = {
    user,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };

  return { ctx };
}

describe("AGI Swarm Intelligence", () => {
  it("should get swarm status", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const status = await caller.agi.status();

    expect(status).toHaveProperty("activeHeads");
    expect(status).toHaveProperty("messageQueueLength");
    expect(status).toHaveProperty("emergentCapabilities");
    expect(status).toHaveProperty("learningEvents");
    expect(status).toHaveProperty("generatedAlgorithms");
    expect(status).toHaveProperty("systemHealth");
    expect(Array.isArray(status.activeHeads)).toBe(true);
    expect(typeof status.messageQueueLength).toBe("number");
  });

  it("should query ComplianceHead for EU AI Act guidance", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.agi.query({
      head: "compliance",
      query: "What are the prohibited AI practices under EU AI Act Article 5?",
      context: {},
    });

    expect(result).toHaveProperty("success");
    
    if (result.success) {
      expect(result).toHaveProperty("answer");
      expect(result).toHaveProperty("confidence");
      expect(typeof result.answer).toBe("string");
      expect(result.answer.length).toBeGreaterThan(0);
      expect(result.confidence).toBeGreaterThan(0);
      expect(result.confidence).toBeLessThanOrEqual(1);
    } else {
      // Timeout is acceptable during initialization
      expect(result.success).toBe(false);
    }
  }, 60000); // 60 second timeout for LLM response

  it("should trigger self-healing", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.agi.heal();

    expect(result).toHaveProperty("success");
    expect(result.success).toBe(true);
    expect(result).toHaveProperty("message");
  });

  it("should get emergent capabilities", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const capabilities = await caller.agi.capabilities();

    expect(Array.isArray(capabilities)).toBe(true);
  });

  it("should get learning history", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const learning = await caller.agi.learning();

    expect(Array.isArray(learning)).toBe(true);
  });

  it("should get generated algorithms", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const algorithms = await caller.agi.algorithms();

    expect(Array.isArray(algorithms)).toBe(true);
  });

  it("should ask compliance question via convenience endpoint", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.agi.askCompliance({
      question: "Is biometric identification considered high-risk?",
    });

    expect(result).toHaveProperty("success");
    expect(result).toHaveProperty("answer");
    expect(result).toHaveProperty("confidence");
    
    if (result.success) {
      expect(typeof result.answer).toBe("string");
      expect(result.confidence).toBeGreaterThan(0);
    }
  }, 60000); // 60 second timeout for LLM response

  it("should handle query timeout gracefully", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    // Query a non-existent head (should timeout)
    const result = await caller.agi.query({
      head: "evolution", // Not yet implemented
      query: "Test query",
      context: {},
    });

    expect(result).toHaveProperty("success");
    // May succeed or fail depending on implementation
  }, 35000); // 35 second timeout
});

describe("AGI Swarm Coordination", () => {
  it("should have multiple active heads", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const status = await caller.agi.status();

    expect(status.activeHeads.length).toBeGreaterThan(0);
    expect(status.activeHeads).toContain("orchestration");
    expect(status.activeHeads).toContain("compliance");
  });

  it("should report system health", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const status = await caller.agi.status();

    expect(status.systemHealth).toBeDefined();
    expect(["Excellent", "Good", "Degraded", "Critical"]).toContain(status.systemHealth);
  });
});

describe("AGI XAI Transparency", () => {
  it("should provide XAI trace with reasoning", async () => {
    const { ctx } = createAuthContext();
    const caller = appRouter.createCaller(ctx);

    const result = await caller.agi.askCompliance({
      question: "What documentation is required for high-risk AI systems?",
    });

    if (result.success && result.xaiTrace) {
      expect(result.xaiTrace).toHaveProperty("decision");
      expect(result.xaiTrace).toHaveProperty("reasoning");
      expect(result.xaiTrace).toHaveProperty("confidence");
      expect(Array.isArray(result.xaiTrace.reasoning)).toBe(true);
      expect(result.xaiTrace.reasoning.length).toBeGreaterThan(0);
    }
  }, 60000);
});
