import { describe, it, expect, vi } from "vitest";
import { calculateLeadScore } from "./leadScoring";
import { calculateSEOScore, analyzeSEO, generateContentCalendar, BLOG_TOPIC_IDEAS } from "./marketing/contentAutomation";
import { calculateViralCoefficient, calculateCAC, calculateLTV, calculateLTVCACRatio, predictGrowthTrajectory, generateGrowthDashboard } from "./marketing/growthAnalytics";

describe("Lead Scoring System", () => {
  it("should calculate high score for enterprise finance company", () => {
    const inquiry = {
      companySize: "1000+",
      industry: "finance",
      reason: "enterprise",
      aiSystemsCount: 20,
      message: "Wir sind ein großes Finanzunternehmen mit über 50 KI-Systemen und suchen eine umfassende Compliance-Lösung für den EU AI Act. Bitte kontaktieren Sie uns für eine Demo.",
      preferredDemoSlot: "morning",
      phone: "+49 123 456789",
    };
    
    const result = calculateLeadScore(inquiry);
    
    expect(result.score).toBeGreaterThan(80);
    expect(result.category).toBe("hot");
    expect(result.priority).toBe(1);
  });
  
  it("should calculate lower score for small retail company", () => {
    const inquiry = {
      companySize: "1-10",
      industry: "retail",
      reason: "other",
      aiSystemsCount: 2,
      message: "Hallo",
    };
    
    const result = calculateLeadScore(inquiry);
    
    expect(result.score).toBeLessThan(50);
    expect(result.category).toBe("new");
    expect(result.priority).toBe(4);
  });
  
  it("should include breakdown of all scoring factors", () => {
    const inquiry = {
      companySize: "201-500",
      industry: "healthcare",
      reason: "demo",
      aiSystemsCount: 5,
      message: "Wir möchten eine Demo für unsere Klinik mit mehreren KI-Anwendungen.",
      preferredDemoSlot: "afternoon",
    };
    
    const result = calculateLeadScore(inquiry);
    
    expect(result.breakdown).toBeDefined();
    expect(result.breakdown.companySize).toBeGreaterThan(0);
    expect(result.breakdown.industry).toBeGreaterThan(0);
    expect(result.breakdown.reason).toBeGreaterThan(0);
  });
});

describe("SEO Content Automation", () => {
  it("should calculate SEO score for well-optimized content", () => {
    const content = `# EU AI Act 2025: Der ultimative Compliance-Leitfaden

## Einführung in den EU AI Act

Der EU AI Act ist die wichtigste KI-Regulierung in Europa. Unternehmen müssen sich auf die Compliance vorbereiten.

## Risikoklassifizierung

Die Risikoklassifizierung ist ein zentraler Bestandteil des EU AI Act. Hochrisiko-KI-Systeme haben besondere Anforderungen.

## Compliance-Anforderungen

- Dokumentationspflichten
- Transparenzanforderungen
- Menschliche Aufsicht

## Fazit

Bereiten Sie sich jetzt auf den EU AI Act vor. [Kontaktieren Sie uns](/contact) für eine Demo.

Mehr Informationen finden Sie auf der [EU-Website](https://ec.europa.eu).`;

    const keywords = ["EU AI Act", "Compliance", "Risikoklassifizierung"];
    const score = calculateSEOScore(content, keywords);
    
    expect(score).toBeGreaterThan(50);
  });
  
  it("should identify SEO issues in poorly optimized content", () => {
    const content = "Dies ist ein kurzer Text ohne Struktur.";
    const keywords = ["EU AI Act", "Compliance"];
    
    const analysis = analyzeSEO(content, keywords);
    
    expect(analysis.issues.length).toBeGreaterThan(0);
    expect(analysis.issues.some(i => i.type === "error")).toBe(true);
    expect(analysis.wordCount).toBeLessThan(100);
  });
  
  it("should generate content calendar with correct structure", () => {
    const startDate = new Date("2024-12-16");
    const calendar = generateContentCalendar(startDate, 3);
    
    expect(calendar.length).toBeGreaterThan(0);
    expect(calendar[0].title).toBeDefined();
    expect(calendar[0].type).toBe("blog");
    expect(calendar[0].status).toBe("idea");
    expect(calendar[0].keywords.length).toBeGreaterThan(0);
  });
  
  it("should have predefined blog topics", () => {
    expect(BLOG_TOPIC_IDEAS.length).toBeGreaterThan(0);
    expect(BLOG_TOPIC_IDEAS[0].title).toBeDefined();
    expect(BLOG_TOPIC_IDEAS[0].keywords).toBeDefined();
    expect(BLOG_TOPIC_IDEAS[0].outline).toBeDefined();
  });
});

describe("Growth Analytics", () => {
  it("should calculate viral coefficient correctly", () => {
    const result = calculateViralCoefficient(100, 20, 50, 100);
    
    // K = (100/50) * (20/100) = 2 * 0.2 = 0.4
    expect(result.viralCoefficient).toBeCloseTo(0.4, 1);
    expect(result.interpretation).toBeDefined();
    expect(result.recommendations.length).toBeGreaterThan(0);
  });
  
  it("should identify exponential growth with K > 1", () => {
    const result = calculateViralCoefficient(500, 200, 100, 100);
    
    // K = (500/100) * (200/500) = 5 * 0.4 = 2.0
    expect(result.viralCoefficient).toBeGreaterThan(1);
    expect(result.interpretation).toContain("Exponentiell");
  });
  
  it("should calculate CAC correctly", () => {
    const result = calculateCAC(10000, 5000, 20);
    
    // CAC = (10000 + 5000) / 20 = 750
    expect(result.cac).toBe(750);
    expect(result.breakdown.marketingCAC).toBe(500);
    expect(result.breakdown.salesCAC).toBe(250);
  });
  
  it("should calculate LTV correctly", () => {
    const result = calculateLTV(100, 0.8, 0.05);
    
    // LTV = (100 * 0.8) / 0.05 = 1600
    expect(result.ltv).toBe(1600);
    expect(result.averageLifespan).toBe(20);
  });
  
  it("should calculate LTV:CAC ratio and health score", () => {
    const result = calculateLTVCACRatio(4000, 1000);
    
    expect(result.ratio).toBe(4);
    expect(result.healthScore).toBeGreaterThan(70);
    expect(result.interpretation).toContain("Gesund");
  });
  
  it("should identify unhealthy unit economics", () => {
    const result = calculateLTVCACRatio(500, 1000);
    
    expect(result.ratio).toBe(0.5);
    expect(result.healthScore).toBe(0);
    expect(result.interpretation).toContain("Unhaltbar");
  });
  
  it("should predict growth trajectory for multiple scenarios", () => {
    const metrics = {
      mrr: 10000,
      customers: 50,
      monthlyGrowthRate: 0.15,
      monthlyChurnRate: 0.03,
      cac: 500,
      arpu: 200,
    };
    
    const predictions = predictGrowthTrajectory(metrics, 12);
    
    expect(predictions.conservative).toBeDefined();
    expect(predictions.base).toBeDefined();
    expect(predictions.optimistic).toBeDefined();
    expect(predictions.base.length).toBe(12);
    expect(predictions.base[11].projectedMRR).toBeGreaterThan(metrics.mrr);
  });
  
  it("should generate growth dashboard with key metrics", () => {
    const metrics = {
      mrr: 45000,
      arr: 540000,
      customers: 127,
      newCustomers: 15,
      churnedCustomers: 3,
      mrrGrowthRate: 0.18,
      customerGrowthRate: 0.15,
      revenueGrowthRate: 0.18,
      cac: 850,
      ltv: 4200,
      ltvCacRatio: 4.9,
      paybackPeriod: 4,
      viralCoefficient: 0.45,
      viralCycleTime: 30,
      organicGrowthRate: 0.08,
      monthlyChurnRate: 0.028,
      netRevenueRetention: 1.1,
      grossRevenueRetention: 0.97,
    };
    
    const dashboard = generateGrowthDashboard(metrics);
    
    expect(dashboard.summary.healthScore).toBeGreaterThan(50);
    expect(dashboard.summary.trend).toBe("up");
    expect(dashboard.keyMetrics.length).toBe(4);
    expect(dashboard.recommendations.length).toBeGreaterThan(0);
  });
});

describe("Follow-up Scheduler", () => {
  it("should have scheduler module available", async () => {
    // Verify the scheduler module can be imported
    const scheduler = await import("./followUpScheduler");
    
    expect(scheduler).toBeDefined();
    expect(scheduler.startFollowUpScheduler).toBeDefined();
  });
});
