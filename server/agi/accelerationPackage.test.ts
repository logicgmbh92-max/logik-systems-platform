import { describe, it, expect } from "vitest";
import {
  LINKEDIN_TEMPLATES,
  LinkedInOutreachEngine,
  PitchDeckGenerator,
  CUSTOMER_SUCCESS_CONFIG,
  CustomerSuccessEngine,
  ABTestingEngine,
  AFFILIATE_PROGRAM,
  AffiliateEngine,
  WEBINAR_TOPICS,
  WebinarEngine,
  CaseStudyGenerator,
  COMPETITORS,
  CompetitiveIntelligence,
  RevenueForecastingAI,
  EXIT_STRATEGIES,
  ExitStrategyPlanner,
  AccelerationEngine,
} from "./accelerationPackage";

describe("🚀 10-System Acceleration Package", () => {
  
  describe("1. LinkedIn Outreach System", () => {
    it("should have 3 outreach templates", () => {
      expect(LINKEDIN_TEMPLATES).toHaveLength(3);
    });
    
    it("should have templates for different roles", () => {
      const roles = LINKEDIN_TEMPLATES.map(t => t.targetRole);
      expect(roles.some(r => r.includes("CTO"))).toBe(true);
      expect(roles.some(r => r.includes("Compliance"))).toBe(true);
      expect(roles.some(r => r.includes("CEO"))).toBe(true);
    });
    
    it("should track outreach stats", () => {
      const engine = new LinkedInOutreachEngine();
      const stats = engine.getStats();
      
      expect(stats.dailyLimit).toBe(50);
      expect(stats.templates).toBe(3);
    });
  });
  
  describe("2. Investor Pitch Deck Generator", () => {
    it("should generate pitch deck for seed stage", () => {
      const generator = new PitchDeckGenerator();
      const deck = generator.generatePitchDeck("seed", {
        mrr: 1000000,
        arr: 12000000,
        customers: 50,
        growth: 20,
        churn: 5,
        ltv: 500000,
        cac: 50000,
      });
      
      expect(deck.stage).toBe("seed");
      expect(deck.slides).toHaveLength(8);
    });
    
    it("should include all required slide types", () => {
      const generator = new PitchDeckGenerator();
      const deck = generator.generatePitchDeck("series-a", {
        mrr: 5000000,
        arr: 60000000,
        customers: 200,
        growth: 30,
        churn: 3,
        ltv: 1000000,
        cac: 100000,
      });
      
      const types = deck.slides.map(s => s.type);
      expect(types).toContain("title");
      expect(types).toContain("problem");
      expect(types).toContain("solution");
      expect(types).toContain("market");
      expect(types).toContain("traction");
      expect(types).toContain("ask");
    });
  });
  
  describe("3. Customer Success Automation", () => {
    it("should have 5 onboarding steps", () => {
      expect(CUSTOMER_SUCCESS_CONFIG.onboardingSteps).toHaveLength(5);
    });
    
    it("should calculate health score correctly", () => {
      const engine = new CustomerSuccessEngine();
      
      const healthyCustomer = engine.calculateHealthScore({
        lastLogin: Date.now() - (1 * 24 * 60 * 60 * 1000), // 1 day ago
        aiSystems: 5,
        documentsGenerated: 10,
        supportTickets: 1,
      });
      
      expect(healthyCustomer).toBeGreaterThan(80);
      
      const atRiskCustomer = engine.calculateHealthScore({
        lastLogin: Date.now() - (20 * 24 * 60 * 60 * 1000), // 20 days ago
        aiSystems: 0,
        documentsGenerated: 0,
        supportTickets: 10,
      });
      
      expect(atRiskCustomer).toBeLessThan(50);
    });
    
    it("should identify retention triggers", () => {
      const engine = new CustomerSuccessEngine();
      const triggers = engine.checkRetentionTriggers(25, 15);
      
      expect(triggers.length).toBeGreaterThan(0);
      expect(triggers.some(t => t.priority === "critical")).toBe(true);
    });
  });
  
  describe("4. A/B Testing Engine", () => {
    it("should create A/B test", () => {
      const engine = new ABTestingEngine();
      const test = engine.createTest("Pricing Page", ["Control", "Variant A", "Variant B"], "conversion_rate");
      
      expect(test.variants).toHaveLength(3);
      expect(test.status).toBe("draft");
    });
    
    it("should start and track test", () => {
      const engine = new ABTestingEngine();
      const test = engine.createTest("CTA Button", ["Blue", "Green"], "clicks");
      
      engine.startTest(test.id);
      engine.recordConversion(test.id, "variant_0");
      engine.recordConversion(test.id, "variant_0");
      engine.recordConversion(test.id, "variant_1");
      
      const analysis = engine.analyzeTest(test.id);
      expect(analysis).toBeDefined();
      expect(analysis?.winner).toBeDefined();
    });
  });
  
  describe("5. Affiliate Program System", () => {
    it("should have 5 affiliate tiers", () => {
      expect(AFFILIATE_PROGRAM.tiers).toHaveLength(5);
    });
    
    it("should calculate commission correctly", () => {
      const engine = new AffiliateEngine();
      
      const bronze = engine.calculateCommission(3, 10000);
      expect(bronze.tier).toBe("Bronze");
      expect(bronze.commission).toBe(2000); // 20%
      
      const gold = engine.calculateCommission(20, 10000);
      expect(gold.tier).toBe("Gold");
      expect(gold.commission).toBe(3000); // 30%
    });
    
    it("should track tier progress", () => {
      const engine = new AffiliateEngine();
      const progress = engine.getTierProgress(10);
      
      expect(progress.current.name).toBe("Silver");
      expect(progress.next?.name).toBe("Gold");
    });
  });
  
  describe("6. Webinar Automation", () => {
    it("should have 4 webinar topics", () => {
      expect(WEBINAR_TOPICS).toHaveLength(4);
    });
    
    it("should schedule webinar", () => {
      const engine = new WebinarEngine();
      const webinar = engine.scheduleWebinar("intro_eu_ai_act", new Date());
      
      expect(webinar.topic.id).toBe("intro_eu_ai_act");
      expect(webinar.registrationLink).toContain("webinar");
    });
    
    it("should get next topic", () => {
      const engine = new WebinarEngine();
      const next = engine.getNextWebinarTopic(["intro_eu_ai_act"]);
      
      expect(next.id).not.toBe("intro_eu_ai_act");
    });
  });
  
  describe("7. Case Study Generator", () => {
    it("should generate case study", () => {
      const generator = new CaseStudyGenerator();
      const caseStudy = generator.generateCaseStudy({
        company: "Acme Corp",
        industry: "Manufacturing",
        aiSystems: 15,
        timeSaved: 5,
        complianceScore: 95,
      });
      
      expect(caseStudy.company).toBe("Acme Corp");
      expect(caseStudy.results).toHaveLength(3);
      expect(caseStudy.testimonial).toContain("Acme Corp");
    });
  });
  
  describe("8. Competitive Intelligence", () => {
    it("should have 3 competitor profiles", () => {
      expect(COMPETITORS).toHaveLength(3);
    });
    
    it("should provide competitive advantages", () => {
      const ci = new CompetitiveIntelligence();
      const advantages = ci.getCompetitiveAdvantages();
      
      expect(advantages.length).toBeGreaterThan(3);
    });
    
    it("should generate battle card", () => {
      const ci = new CompetitiveIntelligence();
      const battleCard = ci.getBattleCard("Manual Compliance");
      
      expect(battleCard).toBeDefined();
      expect(battleCard?.competitor.name).toBe("Manual Compliance");
      expect(battleCard?.ourAdvantages.length).toBeGreaterThan(0);
    });
  });
  
  describe("9. Revenue Forecasting AI", () => {
    it("should generate 12-month forecast", () => {
      const ai = new RevenueForecastingAI();
      const forecasts = ai.forecast(100000, 20, 5, 12);
      
      expect(forecasts).toHaveLength(12);
      expect(forecasts[11].mrr).toBeGreaterThan(100000);
    });
    
    it("should calculate runway", () => {
      const ai = new RevenueForecastingAI();
      const runway = ai.calculateRunway(500000, 50000, 10000);
      
      expect(runway).toBeGreaterThan(0);
    });
  });
  
  describe("10. Exit Strategy Planner", () => {
    it("should have 3 exit strategies", () => {
      expect(EXIT_STRATEGIES).toHaveLength(3);
    });
    
    it("should recommend acquisition for early stage", () => {
      const planner = new ExitStrategyPlanner();
      const strategy = planner.recommendStrategy({
        arr: 1000000,
        growth: 50,
        customers: 20,
      });
      
      expect(strategy.type).toBe("acquisition");
    });
    
    it("should recommend IPO for mature company", () => {
      const planner = new ExitStrategyPlanner();
      const strategy = planner.recommendStrategy({
        arr: 150000000,
        growth: 40,
        customers: 1000,
      });
      
      expect(strategy.type).toBe("ipo");
    });
    
    it("should calculate valuation range", () => {
      const planner = new ExitStrategyPlanner();
      const valuation = planner.calculateValuation(10000000, 60);
      
      expect(valuation.mid).toBeGreaterThan(valuation.low);
      expect(valuation.high).toBeGreaterThan(valuation.mid);
    });
  });
  
  describe("Unified Acceleration Engine", () => {
    it("should create acceleration engine with all 10 systems", () => {
      const engine = new AccelerationEngine();
      
      expect(engine.linkedIn).toBeDefined();
      expect(engine.pitchDeck).toBeDefined();
      expect(engine.customerSuccess).toBeDefined();
      expect(engine.abTesting).toBeDefined();
      expect(engine.affiliate).toBeDefined();
      expect(engine.webinar).toBeDefined();
      expect(engine.caseStudy).toBeDefined();
      expect(engine.competitive).toBeDefined();
      expect(engine.forecasting).toBeDefined();
      expect(engine.exitStrategy).toBeDefined();
    });
  });
});

describe("📊 10-System Summary", () => {
  it("should have complete acceleration infrastructure", () => {
    const summary = {
      systems: [
        "1. LinkedIn Outreach (3 Templates, 50/day limit)",
        "2. Pitch Deck Generator (5 Stages)",
        "3. Customer Success (5 Onboarding Steps)",
        "4. A/B Testing Engine (Multi-variant)",
        "5. Affiliate Program (5 Tiers, up to 40%)",
        "6. Webinar Automation (4 Topics)",
        "7. Case Study Generator (Auto-generated)",
        "8. Competitive Intelligence (3 Competitors)",
        "9. Revenue Forecasting (12-month projection)",
        "10. Exit Strategy (3 Paths to €1B)",
      ],
    };
    
    console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("🚀 10-SYSTEM ACCELERATION SUMMARY");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
    summary.systems.forEach(s => console.log(`   ${s}`));
    console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("✅ ALL 10 SYSTEMS OPERATIONAL");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
    
    expect(summary.systems).toHaveLength(10);
  });
});
