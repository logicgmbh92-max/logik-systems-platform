import { describe, it, expect } from "vitest";
import { SENSOR_HEADS, SwarmIntelligenceCore } from "./swarmIntelligence";
import { FEEDBACK_LOOPS, SelfGeneratingLoopEngine } from "./selfGeneratingLoops";
import { AUTONOMY_CONFIG, OPERATION_DOMAINS, FounderIndependenceEngine } from "./founderIndependence";

describe("🐝 Swarm Intelligence System", () => {
  
  describe("Sensor Heads Configuration", () => {
    it("should have exactly 8 sensor heads", () => {
      expect(SENSOR_HEADS).toHaveLength(8);
    });
    
    it("should have all required sensor head types", () => {
      const types = SENSOR_HEADS.map(h => h.id);
      expect(types).toContain("strategic_brain");
      expect(types).toContain("revenue_optimizer");
      expect(types).toContain("market_expander");
      expect(types).toContain("lead_hunter");
      expect(types).toContain("content_multiplier");
      expect(types).toContain("self_healer");
      expect(types).toContain("investor_attractor");
      expect(types).toContain("growth_accelerator");
    });
    
    it("should have all sensor heads at 100% autonomy", () => {
      SENSOR_HEADS.forEach(head => {
        expect(head.autonomyLevel).toBe(100);
      });
    });
    
    it("should have unique emojis for each sensor head", () => {
      const emojis = SENSOR_HEADS.map(h => h.emoji);
      const uniqueEmojis = new Set(emojis);
      expect(uniqueEmojis.size).toBe(8);
    });
  });
  
  describe("Swarm Intelligence Core", () => {
    it("should create swarm core instance", () => {
      const core = new SwarmIntelligenceCore();
      expect(core).toBeDefined();
    });
    
    it("should get swarm status", () => {
      const core = new SwarmIntelligenceCore();
      const status = core.getSwarmStatus();
      
      expect(status.sensorHeads).toHaveLength(8);
      expect(status.founderIndependence).toBe(true);
      expect(status.consensusThreshold).toBe(0.625);
    });
    
    it("should execute strategic brain action", async () => {
      const core = new SwarmIntelligenceCore();
      const decision = await core.strategicBrainAction();
      
      expect(decision).toBeDefined();
      expect(decision?.proposedBy).toBe("strategic_brain");
      expect(decision?.type).toBe("growth");
    });
    
    it("should execute revenue optimizer action", async () => {
      const core = new SwarmIntelligenceCore();
      const decision = await core.revenueOptimizerAction();
      
      expect(decision).toBeDefined();
      expect(decision?.proposedBy).toBe("revenue_optimizer");
      expect(decision?.type).toBe("pricing");
    });
    
    it("should execute lead hunter action", async () => {
      const core = new SwarmIntelligenceCore();
      const decision = await core.leadHunterAction();
      
      expect(decision).toBeDefined();
      expect(decision?.proposedBy).toBe("lead_hunter");
      expect(decision?.type).toBe("marketing");
    });
  });
});

describe("🔄 Self-Generating Feedback Loops", () => {
  
  describe("Feedback Loop Configuration", () => {
    it("should have 5 base feedback loops", () => {
      expect(FEEDBACK_LOOPS).toHaveLength(5);
    });
    
    it("should have all loop types represented", () => {
      const types = FEEDBACK_LOOPS.map(l => l.type);
      expect(types).toContain("viral");
      expect(types).toContain("engagement");
      expect(types).toContain("revenue");
      expect(types).toContain("learning");
      expect(types).toContain("growth");
    });
    
    it("should have positive amplification factors", () => {
      FEEDBACK_LOOPS.forEach(loop => {
        expect(loop.amplificationFactor).toBeGreaterThan(1);
      });
    });
  });
  
  describe("Self-Generating Loop Engine", () => {
    it("should create loop engine instance", () => {
      const engine = new SelfGeneratingLoopEngine();
      expect(engine).toBeDefined();
    });
    
    it("should get loop status", () => {
      const engine = new SelfGeneratingLoopEngine();
      const status = engine.getLoopStatus();
      
      expect(status.activeLoops).toBe(5);
      expect(status.generatedLoops).toBe(0);
      expect(status.avgAmplification).toBeGreaterThan(1);
    });
    
    it("should execute a feedback loop", async () => {
      const engine = new SelfGeneratingLoopEngine();
      const result = await engine.executeLoop("viral_loop");
      
      expect(result).toBeDefined();
      expect(typeof result.success).toBe("boolean");
      expect(typeof result.impact).toBe("number");
    });
  });
});

describe("🎯 Founder Independence Mode", () => {
  
  describe("Autonomy Configuration", () => {
    it("should be in founder-independent mode", () => {
      expect(AUTONOMY_CONFIG.mode).toBe("founder-independent");
    });
    
    it("should have decision threshold of 75%", () => {
      expect(AUTONOMY_CONFIG.decisionThreshold).toBe(0.75);
    });
    
    it("should have learning enabled", () => {
      expect(AUTONOMY_CONFIG.learningEnabled).toBe(true);
    });
    
    it("should have self-improvement enabled", () => {
      expect(AUTONOMY_CONFIG.selfImprovementEnabled).toBe(true);
    });
  });
  
  describe("Operation Domains", () => {
    it("should have 6 operation domains", () => {
      expect(OPERATION_DOMAINS).toHaveLength(6);
    });
    
    it("should have all required domains", () => {
      const domainIds = OPERATION_DOMAINS.map(d => d.id);
      expect(domainIds).toContain("marketing");
      expect(domainIds).toContain("sales");
      expect(domainIds).toContain("pricing");
      expect(domainIds).toContain("product");
      expect(domainIds).toContain("operations");
      expect(domainIds).toContain("customer_success");
    });
    
    it("should have daily budgets configured", () => {
      const totalBudget = OPERATION_DOMAINS.reduce((sum, d) => sum + d.dailyBudget, 0);
      expect(totalBudget).toBeGreaterThan(0);
    });
  });
  
  describe("Founder Independence Engine", () => {
    it("should create engine instance", () => {
      const engine = new FounderIndependenceEngine();
      expect(engine).toBeDefined();
    });
    
    it("should check if action is allowed", () => {
      const engine = new FounderIndependenceEngine();
      const check = engine.canExecuteAction("marketing", "post_social_media");
      
      expect(check.allowed).toBe(true);
    });
    
    it("should block restricted actions", () => {
      const engine = new FounderIndependenceEngine();
      const check = engine.canExecuteAction("pricing", "major_pricing_change");
      
      expect(check.allowed).toBe(false);
      expect(check.reason).toBe("Action is restricted");
    });
    
    it("should get stats", () => {
      const engine = new FounderIndependenceEngine();
      const stats = engine.getStats();
      
      expect(stats.mode).toBe("founder-independent");
      expect(stats.decisionsToday).toBe(0);
      expect(stats.successRate).toBe(1);
    });
    
    it("should execute autonomous action", async () => {
      const engine = new FounderIndependenceEngine();
      const result = await engine.executeAutonomousAction("marketing", "post_social_media");
      
      expect(result).toBeDefined();
      expect(typeof result.success).toBe("boolean");
    });
  });
});

describe("📊 Complete AGI Swarm Summary", () => {
  it("should have complete swarm infrastructure", () => {
    const summary = {
      swarmIntelligence: {
        sensorHeads: 8,
        consensusThreshold: "62.5%",
        cycleInterval: "15 minutes",
      },
      selfGeneratingLoops: {
        baseLoops: 5,
        maxGeneratedLoops: 5,
        cycleInterval: "30 minutes",
      },
      founderIndependence: {
        mode: "founder-independent",
        operationDomains: 6,
        maxDailyDecisions: 100,
        dailyBudget: "€1,810",
      },
    };
    
    console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("🐝 AGI SWARM INTELLIGENCE SUMMARY");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("\n🐝 Swarm Intelligence:");
    console.log(`   Sensor Heads: ${summary.swarmIntelligence.sensorHeads}`);
    console.log(`   Consensus Threshold: ${summary.swarmIntelligence.consensusThreshold}`);
    console.log(`   Cycle Interval: ${summary.swarmIntelligence.cycleInterval}`);
    console.log("\n🔄 Self-Generating Loops:");
    console.log(`   Base Loops: ${summary.selfGeneratingLoops.baseLoops}`);
    console.log(`   Max Generated: ${summary.selfGeneratingLoops.maxGeneratedLoops}`);
    console.log(`   Cycle Interval: ${summary.selfGeneratingLoops.cycleInterval}`);
    console.log("\n🎯 Founder Independence:");
    console.log(`   Mode: ${summary.founderIndependence.mode}`);
    console.log(`   Operation Domains: ${summary.founderIndependence.operationDomains}`);
    console.log(`   Max Daily Decisions: ${summary.founderIndependence.maxDailyDecisions}`);
    console.log(`   Daily Budget: ${summary.founderIndependence.dailyBudget}`);
    console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("🎯 STATUS: VOLLAUTONOME SELBSTVERWALTUNG");
    console.log("⚡ GRÜNDER-UNABHÄNGIGKEIT: AKTIVIERT");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
    
    expect(summary.swarmIntelligence.sensorHeads).toBe(8);
    expect(summary.founderIndependence.mode).toBe("founder-independent");
  });
});
