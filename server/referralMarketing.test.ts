import { describe, it, expect } from "vitest";
import * as referralProgram from "./referralProgram";
import * as socialMedia from "./socialMediaAutomation";
import * as campaignManager from "./campaignManager";

describe("Referral Program", () => {
  describe("Code Generation", () => {
    it("should generate unique referral codes", () => {
      const code1 = referralProgram.generateReferralCode();
      const code2 = referralProgram.generateReferralCode();
      
      expect(code1).toHaveLength(8);
      expect(code2).toHaveLength(8);
      expect(code1).not.toBe(code2);
    });
    
    it("should generate valid referral links", () => {
      const code = "TESTCODE";
      const link = referralProgram.generateReferralLink(code);
      
      expect(link).toContain(code);
      expect(link).toContain("ref=");
    });
    
    it("should use custom base URL", () => {
      const code = "TESTCODE";
      const customUrl = "https://custom.domain.com";
      const link = referralProgram.generateReferralLink(code, customUrl);
      
      expect(link).toContain(customUrl);
    });
  });
  
  describe("Reward Configuration", () => {
    it("should have correct referrer rewards", () => {
      const rewards = referralProgram.REFERRAL_REWARDS;
      
      expect(rewards.referrer.signup.amount).toBe(1000); // €10
      expect(rewards.referrer.conversion.amount).toBe(2500); // €25
      expect(rewards.referrer.commission).toBe(0.1); // 10%
    });
    
    it("should have correct referred user rewards", () => {
      const rewards = referralProgram.REFERRAL_REWARDS;
      
      expect(rewards.referred.signup.amount).toBe(2000); // €20 discount
    });
  });
});

describe("Social Media Automation", () => {
  describe("Post Templates", () => {
    it("should have all required template types", () => {
      const templates = socialMedia.POST_TEMPLATES;
      
      expect(templates).toHaveProperty("blogPromotion");
      expect(templates).toHaveProperty("tipOfTheDay");
      expect(templates).toHaveProperty("industryNews");
      expect(templates).toHaveProperty("productUpdate");
    });
    
    it("should generate LinkedIn blog promotion", () => {
      const content = socialMedia.POST_TEMPLATES.blogPromotion.linkedin(
        "Test Article",
        "https://example.com"
      );
      
      expect(content).toContain("Test Article");
      expect(content).toContain("https://example.com");
      expect(content).toContain("#EUAIAct");
    });
    
    it("should generate Twitter tip of the day", () => {
      const tip = "Always document your AI systems";
      const content = socialMedia.POST_TEMPLATES.tipOfTheDay.twitter(tip);
      
      expect(content).toContain(tip);
      expect(content.length).toBeLessThanOrEqual(280); // Twitter limit
    });
  });
  
  describe("Optimal Posting Times", () => {
    it("should have LinkedIn posting times for weekdays", () => {
      const times = socialMedia.OPTIMAL_POSTING_TIMES.linkedin;
      
      expect(times.length).toBeGreaterThanOrEqual(5);
      expect(times.some(t => t.day === 1)).toBe(true); // Monday
      expect(times.some(t => t.day === 5)).toBe(true); // Friday
    });
    
    it("should have Twitter posting times including weekends", () => {
      const times = socialMedia.OPTIMAL_POSTING_TIMES.twitter;
      
      expect(times.some(t => t.day === 0)).toBe(true); // Sunday
      expect(times.some(t => t.day === 6)).toBe(true); // Saturday
    });
  });
  
  describe("Next Optimal Time", () => {
    it("should return a future date", () => {
      const nextTime = socialMedia.getNextOptimalTime("linkedin");
      
      expect(nextTime.getTime()).toBeGreaterThan(Date.now());
    });
  });
});

describe("Campaign Manager", () => {
  describe("Campaign Templates", () => {
    it("should have welcome series template", () => {
      const template = campaignManager.CAMPAIGN_TEMPLATES.welcomeSeries;
      
      expect(template.name).toBe("Welcome Email Series");
      expect(template.type).toBe("email");
      expect(template.trigger).toBe("signup");
      expect(template.sequence.length).toBeGreaterThanOrEqual(4);
    });
    
    it("should have trial conversion template", () => {
      const template = campaignManager.CAMPAIGN_TEMPLATES.trialConversion;
      
      expect(template.name).toBe("Trial Conversion Campaign");
      expect(template.trigger).toBe("trial_start");
      expect(template.sequence.length).toBeGreaterThanOrEqual(3);
    });
    
    it("should have re-engagement template", () => {
      const template = campaignManager.CAMPAIGN_TEMPLATES.reEngagement;
      
      expect(template.name).toBe("Re-Engagement Campaign");
      expect(template.trigger).toBe("inactivity");
    });
  });
  
  describe("Email Sequence Timing", () => {
    it("should have correct delays in welcome series", () => {
      const sequence = campaignManager.CAMPAIGN_TEMPLATES.welcomeSeries.sequence;
      
      expect(sequence[0].delay).toBe(0); // Immediate
      expect(sequence[1].delay).toBe(24 * 60 * 60 * 1000); // 24 hours
      expect(sequence[2].delay).toBe(3 * 24 * 60 * 60 * 1000); // 3 days
    });
    
    it("should have correct delays in trial conversion", () => {
      const sequence = campaignManager.CAMPAIGN_TEMPLATES.trialConversion.sequence;
      
      expect(sequence[0].delay).toBe(7 * 24 * 60 * 60 * 1000); // 7 days
      expect(sequence[1].delay).toBe(11 * 24 * 60 * 60 * 1000); // 11 days
      expect(sequence[2].delay).toBe(13 * 24 * 60 * 60 * 1000); // 13 days
    });
  });
  
  describe("Email Content", () => {
    it("should have subject and content in all sequence steps", () => {
      for (const [key, template] of Object.entries(campaignManager.CAMPAIGN_TEMPLATES)) {
        for (const step of template.sequence) {
          expect(step.subject).toBeTruthy();
          expect(step.content).toBeTruthy();
          expect(step.content).toContain("<");  // Should be HTML
        }
      }
    });
    
    it("should include CTAs in email content", () => {
      const welcomeSequence = campaignManager.CAMPAIGN_TEMPLATES.welcomeSeries.sequence;
      
      for (const step of welcomeSequence) {
        expect(step.content).toContain("href=");
      }
    });
  });
});
