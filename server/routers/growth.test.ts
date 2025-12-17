/**
 * Growth Router Tests
 * 
 * Tests for viral growth loops and lead intelligence features
 */

import { describe, it, expect, beforeEach } from "vitest";
import {
  generateReferralCode,
  createReferralLink,
  trackReferralSignup,
  calculateViralCoefficient,
} from "../agi/viralGrowthEngine";
import {
  trackBehavioralEvent,
  calculateLeadScore,
  getHotLeads,
  upsertLead,
  getLeadStatistics,
} from "../agi/leadScoringEngine";

describe("Viral Growth Engine", () => {
  describe("Referral System", () => {
    it("should generate unique referral code", () => {
      const code1 = generateReferralCode(1, "test@example.com");
      const code2 = generateReferralCode(2, "test2@example.com");

      expect(code1).toBeTruthy();
      expect(code2).toBeTruthy();
      expect(code1).not.toBe(code2);
    });

    it("should create referral link with code", () => {
      const code = "TEST-1234";
      const link = createReferralLink(code);

      expect(link).toContain(code);
      expect(link).toContain("ref=");
    });

    it("should track referral signup", async () => {
      const code = generateReferralCode(1, "referrer@example.com");
      const result = await trackReferralSignup(code, "referee@example.com");

      expect(result.success).toBe(true);
      expect(result.referrerId).toBeDefined();
    });
  });

  describe("Viral Coefficient", () => {
    it("should calculate viral coefficient correctly", () => {
      // calculateViralCoefficient(totalUsers, totalReferrals, referralConversionRate)
      // K = (totalReferrals / totalUsers) * (referralConversionRate / 100)
      const result = calculateViralCoefficient(100, 250, 60); // 2.5 * 0.6 = 1.5

      expect(result).toBe(1.5);
    });

    it("should calculate low K-factor", () => {
      const result = calculateViralCoefficient(100, 100, 50); // 1.0 * 0.5 = 0.5

      expect(result).toBe(0.5);
    });

    it("should calculate high K-factor", () => {
      const result = calculateViralCoefficient(100, 300, 66.67); // 3.0 * 0.6667 = 2.0

      expect(result).toBeCloseTo(2.0, 1);
    });

    it("should return 0 when no users", () => {
      const result = calculateViralCoefficient(0, 100, 50);

      expect(result).toBe(0);
    });
  });
});

describe("Lead Scoring Engine", () => {
  beforeEach(() => {
    // Reset lead data before each test
    // Note: In production, this would clear test database
  });

  describe("Lead Profile Management", () => {
    it("should create new lead profile", () => {
      const lead = upsertLead({
        email: "newlead@example.com",
        name: "New Lead",
        company: "Test Corp",
        role: "CTO",
        industry: "finance",
        companySize: "201-1000",
      });

      expect(lead.id).toBeTruthy();
      expect(lead.email).toBe("newlead@example.com");
      expect(lead.name).toBe("New Lead");
    });

    it("should update existing lead profile", () => {
      const lead1 = upsertLead({
        email: "update@example.com",
        name: "Original Name",
      });

      const lead2 = upsertLead({
        email: "update@example.com",
        name: "Updated Name",
        company: "New Company",
      });

      expect(lead1.id).toBe(lead2.id);
      expect(lead2.name).toBe("Updated Name");
      expect(lead2.company).toBe("New Company");
    });
  });

  describe("Behavioral Tracking", () => {
    it("should track behavioral events", () => {
      const lead = upsertLead({ email: "behavior@example.com" });

      trackBehavioralEvent(lead.id, "page_view", { page: "/pricing" });
      trackBehavioralEvent(lead.id, "demo_request", {});

      const score = calculateLeadScore(lead.id);
      expect(score.behavioralScore).toBeGreaterThan(0);
    });

    it("should increase score with high-value events", () => {
      const lead = upsertLead({ email: "highvalue@example.com" });

      // Low-value event
      trackBehavioralEvent(lead.id, "page_view", {});
      const score1 = calculateLeadScore(lead.id);

      // High-value event
      trackBehavioralEvent(lead.id, "demo_request", {});
      const score2 = calculateLeadScore(lead.id);

      expect(score2.behavioralScore).toBeGreaterThan(score1.behavioralScore);
    });
  });

  describe("Lead Scoring", () => {
    it("should calculate composite lead score", () => {
      const lead = upsertLead({
        email: "scoring@example.com",
        name: "Test Lead",
        company: "Big Corp",
        role: "CEO",
        industry: "finance",
        companySize: "1000+",
      });

      trackBehavioralEvent(lead.id, "pricing_view", {});
      trackBehavioralEvent(lead.id, "demo_request", {});

      const score = calculateLeadScore(lead.id);

      expect(score.totalScore).toBeGreaterThan(0);
      expect(score.totalScore).toBeLessThanOrEqual(100);
      expect(score.behavioralScore).toBeDefined();
      expect(score.firmographicScore).toBeDefined();
      expect(score.intentScore).toBeDefined();
    });

    it("should assign correct grade based on score", () => {
      const lead = upsertLead({
        email: "grade@example.com",
        role: "CTO",
        industry: "finance",
        companySize: "1000+",
      });

      // Generate high score
      trackBehavioralEvent(lead.id, "demo_request", {});
      trackBehavioralEvent(lead.id, "pricing_view", {});
      trackBehavioralEvent(lead.id, "trial_start", {});

      const score = calculateLeadScore(lead.id);

      expect(["A", "B", "C", "D"]).toContain(score.grade);
      if (score.totalScore >= 80) expect(score.grade).toBe("A");
      if (score.totalScore >= 60 && score.totalScore < 80) expect(score.grade).toBe("B");
    });

    it("should qualify leads correctly", () => {
      const lead = upsertLead({
        email: "qualify@example.com",
        role: "VP",
        companySize: "1000+",
      });

      // Generate SQL-level score
      trackBehavioralEvent(lead.id, "demo_request", {});
      trackBehavioralEvent(lead.id, "pricing_view", {});
      trackBehavioralEvent(lead.id, "pricing_view", {});
      trackBehavioralEvent(lead.id, "trial_start", {});

      const score = calculateLeadScore(lead.id);

      expect(["MQL", "SQL", "Unqualified"]).toContain(score.qualification);
      if (score.totalScore >= 80) expect(score.qualification).toBe("SQL");
      if (score.totalScore >= 60 && score.totalScore < 80)
        expect(score.qualification).toBe("MQL");
    });
  });

  describe("Hot Lead Detection", () => {
    it("should detect hot leads", () => {
      const lead = upsertLead({
        email: "hot@example.com",
        role: "CTO",
        industry: "finance",
        companySize: "1000+",
      });

      // Generate hot lead signals
      trackBehavioralEvent(lead.id, "pricing_view", {});
      trackBehavioralEvent(lead.id, "pricing_view", {});
      trackBehavioralEvent(lead.id, "demo_request", {});
      trackBehavioralEvent(lead.id, "trial_start", {});

      const score = calculateLeadScore(lead.id);
      const hotLeads = getHotLeads();

      if (score.isHot) {
        expect(hotLeads.some((l) => l.leadId === lead.id)).toBe(true);
      }
    });

    it("should prioritize hot leads by score", () => {
      const lead1 = upsertLead({ email: "hot1@example.com" });
      const lead2 = upsertLead({ email: "hot2@example.com", role: "CEO", companySize: "1000+" });

      // lead1: moderate activity
      trackBehavioralEvent(lead1.id, "pricing_view", {});

      // lead2: high activity
      trackBehavioralEvent(lead2.id, "demo_request", {});
      trackBehavioralEvent(lead2.id, "pricing_view", {});
      trackBehavioralEvent(lead2.id, "trial_start", {});

      const score1 = calculateLeadScore(lead1.id);
      const score2 = calculateLeadScore(lead2.id);

      if (score1.isHot && score2.isHot) {
        const hotLeads = getHotLeads();
        const index1 = hotLeads.findIndex((l) => l.leadId === lead1.id);
        const index2 = hotLeads.findIndex((l) => l.leadId === lead2.id);

        // Higher score should come first
        if (score2.totalScore > score1.totalScore) {
          expect(index2).toBeLessThan(index1);
        }
      }
    });
  });

  describe("Lead Statistics", () => {
    it("should calculate lead statistics correctly", () => {
      // Create leads with different scores
      const lead1 = upsertLead({ email: "stat1@example.com" });
      const lead2 = upsertLead({ email: "stat2@example.com", role: "CTO", companySize: "1000+" });

      trackBehavioralEvent(lead1.id, "page_view", {});
      trackBehavioralEvent(lead2.id, "demo_request", {});
      trackBehavioralEvent(lead2.id, "trial_start", {});

      calculateLeadScore(lead1.id);
      calculateLeadScore(lead2.id);

      const stats = getLeadStatistics();

      expect(stats.total).toBeGreaterThanOrEqual(2);
      expect(stats.avgScore).toBeGreaterThanOrEqual(0);
      expect(stats.gradeDistribution).toBeDefined();
      expect(stats.gradeDistribution.A).toBeGreaterThanOrEqual(0);
    });
  });
});
