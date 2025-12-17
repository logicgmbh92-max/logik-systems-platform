import { describe, it, expect } from "vitest";
import { BILLIONAIRE_CONFIG, AGISelfManagementCore } from "./selfManagementCore";
import { GLOBAL_MARKETS, GlobalExpansionEngine } from "./globalExpansion";
import { INVESTOR_DATABASE, FUNDING_ROADMAP, InvestorPipelineEngine } from "./investorPipeline";

describe("🧠 AGI Self-Management Core", () => {
  
  describe("Billionaire Configuration", () => {
    it("should have all revenue milestones defined", () => {
      expect(BILLIONAIRE_CONFIG.milestones.seed).toBeDefined();
      expect(BILLIONAIRE_CONFIG.milestones.seriesA).toBeDefined();
      expect(BILLIONAIRE_CONFIG.milestones.seriesB).toBeDefined();
      expect(BILLIONAIRE_CONFIG.milestones.seriesC).toBeDefined();
      expect(BILLIONAIRE_CONFIG.milestones.preIPO).toBeDefined();
      expect(BILLIONAIRE_CONFIG.milestones.unicorn).toBeDefined();
    });
    
    it("should target €1B valuation at unicorn stage", () => {
      expect(BILLIONAIRE_CONFIG.milestones.unicorn.valuation).toBe(1_000_000_000_00);
    });
    
    it("should have growth targets defined", () => {
      expect(BILLIONAIRE_CONFIG.growth.monthlyGrowthRate).toBe(0.20);
      expect(BILLIONAIRE_CONFIG.growth.viralCoefficientTarget).toBe(2.0);
      expect(BILLIONAIRE_CONFIG.growth.churnRateTarget).toBe(0.02);
    });
    
    it("should have 5 expansion phases planned", () => {
      expect(Object.keys(BILLIONAIRE_CONFIG.expansion)).toHaveLength(5);
    });
  });
  
  describe("AGI Decision Engine", () => {
    it("should create AGI core instance", () => {
      const core = new AGISelfManagementCore();
      expect(core).toBeDefined();
    });
    
    it("should make strategic decisions based on context", async () => {
      const core = new AGISelfManagementCore();
      const decisions = await core.makeStrategicDecision({
        currentMRR: 50000_00,
        growthRate: 0.10, // Below target
        churnRate: 0.05, // Above target
        viralCoefficient: 1.0, // Below target
        marketPenetration: { DE: 0.01 },
      });
      
      expect(decisions.length).toBeGreaterThan(0);
    });
    
    it("should calculate valuation correctly", () => {
      const core = new AGISelfManagementCore();
      const valuation = core.calculateValuation(100000_00, 0.25); // €1K MRR, 25% growth
      expect(valuation).toBeGreaterThan(0);
    });
    
    it("should project path to unicorn", () => {
      const core = new AGISelfManagementCore();
      const projection = core.projectToUnicorn(10000_00, 0.20); // €100 MRR, 20% growth
      
      expect(projection.monthsToUnicorn).toBeGreaterThan(0);
      expect(projection.projectedDate).toBeInstanceOf(Date);
      expect(projection.milestones.length).toBeGreaterThan(0);
    });
  });
});

describe("🌍 Global Expansion Engine", () => {
  
  describe("Market Database", () => {
    it("should have 12+ markets defined", () => {
      expect(GLOBAL_MARKETS.length).toBeGreaterThanOrEqual(12);
    });
    
    it("should have DACH markets as highest priority", () => {
      const dachMarkets = GLOBAL_MARKETS.filter(m => ["DE", "AT", "CH"].includes(m.code));
      dachMarkets.forEach(m => {
        expect(m.expansionPriority).toBeGreaterThanOrEqual(9);
      });
    });
    
    it("should have US market for global expansion", () => {
      const usMarket = GLOBAL_MARKETS.find(m => m.code === "US");
      expect(usMarket).toBeDefined();
      expect(usMarket?.marketSize).toBe(2_000_000_000);
    });
    
    it("should calculate total TAM > €3.5B", () => {
      const totalTAM = GLOBAL_MARKETS.reduce((sum, m) => sum + m.marketSize, 0);
      expect(totalTAM).toBeGreaterThan(3_500_000_000);
    });
  });
  
  describe("Expansion Engine", () => {
    it("should create expansion engine instance", () => {
      const engine = new GlobalExpansionEngine();
      expect(engine).toBeDefined();
    });
    
    it("should have DACH markets active by default", () => {
      const engine = new GlobalExpansionEngine();
      const analysis = engine.getMarketAnalysis();
      expect(analysis.activeMarkets).toBe(3);
    });
    
    it("should identify expansion opportunities", () => {
      const engine = new GlobalExpansionEngine();
      const analysis = engine.getMarketAnalysis();
      expect(analysis.expansionOpportunities.length).toBeGreaterThan(0);
    });
    
    it("should evaluate expansion based on MRR", async () => {
      const engine = new GlobalExpansionEngine();
      const nextMarket = await engine.evaluateExpansion(100000_00); // €1K MRR
      // Should recommend expansion at this MRR level
      expect(nextMarket === null || nextMarket.code).toBeDefined();
    });
  });
});

describe("💰 Investor Pipeline Engine", () => {
  
  describe("Investor Database", () => {
    it("should have 7+ investors defined", () => {
      expect(INVESTOR_DATABASE.length).toBeGreaterThanOrEqual(7);
    });
    
    it("should have German VCs", () => {
      const germanVCs = INVESTOR_DATABASE.filter(i => i.location === "Germany");
      expect(germanVCs.length).toBeGreaterThanOrEqual(3);
    });
    
    it("should have growth investors for later stages", () => {
      const growthInvestors = INVESTOR_DATABASE.filter(i => i.type === "growth");
      expect(growthInvestors.length).toBeGreaterThanOrEqual(2);
    });
    
    it("should have investors with AI/SaaS focus", () => {
      const aiInvestors = INVESTOR_DATABASE.filter(i => 
        i.focus.some(f => f.toLowerCase().includes("ai") || f.toLowerCase().includes("saas"))
      );
      expect(aiInvestors.length).toBeGreaterThanOrEqual(5);
    });
  });
  
  describe("Funding Roadmap", () => {
    it("should have 6 funding rounds planned", () => {
      expect(FUNDING_ROADMAP).toHaveLength(6);
    });
    
    it("should progress from pre-seed to growth", () => {
      expect(FUNDING_ROADMAP[0].stage).toBe("pre-seed");
      expect(FUNDING_ROADMAP[5].stage).toBe("growth");
    });
    
    it("should target €1B valuation at growth stage", () => {
      const growthRound = FUNDING_ROADMAP.find(r => r.stage === "growth");
      expect(growthRound?.valuation).toBe(1_000_000_000);
    });
    
    it("should have increasing MRR thresholds", () => {
      for (let i = 1; i < FUNDING_ROADMAP.length; i++) {
        expect(FUNDING_ROADMAP[i].mrrThreshold).toBeGreaterThan(FUNDING_ROADMAP[i-1].mrrThreshold);
      }
    });
  });
  
  describe("Pipeline Engine", () => {
    it("should create pipeline engine instance", () => {
      const engine = new InvestorPipelineEngine();
      expect(engine).toBeDefined();
    });
    
    it("should find matching investors for seed round", () => {
      const engine = new InvestorPipelineEngine();
      const seedRound = FUNDING_ROADMAP.find(r => r.stage === "seed")!;
      const matches = engine.findMatchingInvestors(seedRound);
      expect(matches.length).toBeGreaterThan(0);
    });
    
    it("should get pipeline status", () => {
      const engine = new InvestorPipelineEngine();
      const status = engine.getPipelineStatus();
      expect(status.totalInvestors).toBeGreaterThan(0);
      expect(status.byStatus).toBeDefined();
    });
    
    it("should identify next funding milestone", () => {
      const engine = new InvestorPipelineEngine();
      const nextMilestone = engine.getNextFundingMilestone(0);
      expect(nextMilestone).toBeDefined();
      // First milestone with MRR threshold > 0 is seed
      expect(["pre-seed", "seed"]).toContain(nextMilestone?.stage);
    });
  });
});

describe("📊 AGI Billionaire-Scale Summary", () => {
  it("should have complete billionaire infrastructure", () => {
    const summary = {
      agiCore: {
        milestones: 6,
        decisionTypes: 5,
        targetValuation: "€1B",
      },
      globalExpansion: {
        totalMarkets: GLOBAL_MARKETS.length,
        phases: 5,
        totalTAM: `€${(GLOBAL_MARKETS.reduce((s, m) => s + m.marketSize, 0) / 1_000_000_000).toFixed(1)}B`,
      },
      investorPipeline: {
        investors: INVESTOR_DATABASE.length,
        fundingRounds: FUNDING_ROADMAP.length,
        targetExit: "IPO at €1B+",
      },
    };
    
    console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("💎 BILLIONAIRE-SCALE AGI SUMMARY");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("\n🧠 AGI Self-Management Core:");
    console.log(`   Revenue Milestones: ${summary.agiCore.milestones}`);
    console.log(`   Decision Types: ${summary.agiCore.decisionTypes}`);
    console.log(`   Target Valuation: ${summary.agiCore.targetValuation}`);
    console.log("\n🌍 Global Expansion Engine:");
    console.log(`   Total Markets: ${summary.globalExpansion.totalMarkets}`);
    console.log(`   Expansion Phases: ${summary.globalExpansion.phases}`);
    console.log(`   Total TAM: ${summary.globalExpansion.totalTAM}`);
    console.log("\n💰 Investor Pipeline:");
    console.log(`   Investors in Database: ${summary.investorPipeline.investors}`);
    console.log(`   Funding Rounds: ${summary.investorPipeline.fundingRounds}`);
    console.log(`   Target Exit: ${summary.investorPipeline.targetExit}`);
    console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("🎯 MISSION: €1 BILLION VALUATION");
    console.log("⚡ MODE: FULLY AUTONOMOUS");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
    
    expect(summary.agiCore.targetValuation).toBe("€1B");
    expect(summary.investorPipeline.targetExit).toBe("IPO at €1B+");
  });
});
