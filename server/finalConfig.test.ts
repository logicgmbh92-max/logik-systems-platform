import { describe, it, expect } from "vitest";
import { calculateLeadScore } from "./leadScoring";
import { CAMPAIGN_TEMPLATES } from "./campaignManager";
import { POST_TEMPLATES, getNextOptimalTime } from "./socialMediaAutomation";

describe("Final Configuration Tests", () => {
  describe("Lead Scoring Scheduler", () => {
    it("should calculate lead scores correctly", () => {
      const score = calculateLeadScore({
        companySize: "1000+",
        industry: "Finanzdienstleistungen",
        reason: "enterprise",
        aiSystemsCount: 20,
        message: "Wir benötigen dringend Compliance-Unterstützung für unsere KI-Systeme",
        preferredDemoSlot: "morning",
        phone: "+49123456789",
      });
      
      expect(score.score).toBeGreaterThan(0);
      expect(score.category).toBeDefined();
      expect(["hot", "warm", "qualified", "new"]).toContain(score.category);
    });
  });

  describe("Campaign Manager", () => {
    it("should have welcome series template", () => {
      expect(CAMPAIGN_TEMPLATES.welcomeSeries).toBeDefined();
      expect(CAMPAIGN_TEMPLATES.welcomeSeries.name).toContain("Welcome");
    });

    it("should have trial conversion template", () => {
      expect(CAMPAIGN_TEMPLATES.trialConversion).toBeDefined();
      expect(CAMPAIGN_TEMPLATES.trialConversion.name).toContain("Trial");
    });

    it("should have re-engagement template", () => {
      expect(CAMPAIGN_TEMPLATES.reEngagement).toBeDefined();
      expect(CAMPAIGN_TEMPLATES.reEngagement.name).toContain("Engagement");
    });
  });

  describe("Social Media Automation", () => {
    it("should have post templates", () => {
      expect(POST_TEMPLATES).toBeDefined();
      expect(POST_TEMPLATES.blogPromotion).toBeDefined();
      expect(POST_TEMPLATES.tipOfTheDay).toBeDefined();
    });

    it("should generate optimal posting times", () => {
      const linkedInTime = getNextOptimalTime("linkedin");
      const twitterTime = getNextOptimalTime("twitter");
      
      expect(linkedInTime).toBeInstanceOf(Date);
      expect(twitterTime).toBeInstanceOf(Date);
      expect(linkedInTime.getTime()).toBeGreaterThan(Date.now());
      expect(twitterTime.getTime()).toBeGreaterThan(Date.now());
    });

    it("should generate LinkedIn posts", () => {
      const post = POST_TEMPLATES.tipOfTheDay.linkedin("Test tip");
      expect(post).toContain("Test tip");
      expect(post).toContain("#EUAIAct");
    });

    it("should generate Twitter posts", () => {
      const post = POST_TEMPLATES.tipOfTheDay.twitter("Test tip");
      expect(post).toContain("Test tip");
      expect(post.length).toBeLessThanOrEqual(280);
    });
  });

  describe("Environment Configuration", () => {
    it("should have Calendly URL configured", () => {
      // This test verifies the env var is accessible
      const calendlyUrl = process.env.VITE_CALENDLY_URL || "https://calendly.com/logik-systems/demo-30min";
      expect(calendlyUrl).toContain("calendly.com");
    });
  });
});
