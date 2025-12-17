import { describe, it, expect } from "vitest";
import * as emailCampaignAutomation from "./emailCampaignAutomation";
import * as socialMediaBot from "./socialMediaBot";

describe("Phase 90: AGI Command & Control - Full Automation Suite", () => {
  
  // ============================================================================
  // EMAIL CAMPAIGN AUTOMATION TESTS
  // ============================================================================
  
  describe("Email Campaign Automation", () => {
    it("should return all email templates", () => {
      const templates = emailCampaignAutomation.getEmailTemplates();
      
      expect(templates).toBeDefined();
      expect(Array.isArray(templates)).toBe(true);
      expect(templates.length).toBeGreaterThan(0);
    });

    it("should have templates for key categories", () => {
      const templates = emailCampaignAutomation.getEmailTemplates();
      const categories = templates.map(t => t.category);
      
      expect(categories).toContain('welcome');
      expect(categories).toContain('onboarding');
      expect(categories).toContain('conversion');
      expect(categories).toContain('retention');
      expect(categories).toContain('upsell');
    });

    it("should return email template by id", () => {
      const template = emailCampaignAutomation.getEmailTemplate('welcome_1');
      
      expect(template).toBeDefined();
      expect(template?.name).toBe('Willkommen bei LOGIK SYSTEMS');
      expect(template?.variables.length).toBeGreaterThan(0);
    });

    it("should return all email sequences", () => {
      const sequences = emailCampaignAutomation.getEmailSequences();
      
      expect(sequences).toBeDefined();
      expect(Array.isArray(sequences)).toBe(true);
      expect(sequences.length).toBeGreaterThan(0);
    });

    it("should have sequences for key triggers", () => {
      const sequences = emailCampaignAutomation.getEmailSequences();
      const triggers = sequences.map(s => s.trigger);
      
      expect(triggers).toContain('signup');
      expect(triggers).toContain('trial_expiring');
      expect(triggers).toContain('churn_risk_high');
    });

    it("should return campaign stats", () => {
      const stats = emailCampaignAutomation.getCampaignStats();
      
      expect(stats).toBeDefined();
      expect(stats.totalSent).toBeGreaterThan(0);
      expect(stats.openRate).toBeGreaterThanOrEqual(0);
      expect(stats.clickRate).toBeGreaterThanOrEqual(0);
      expect(stats.conversionRate).toBeGreaterThanOrEqual(0);
    });

    it("should toggle sequence status", () => {
      const sequences = emailCampaignAutomation.getEmailSequences();
      const sequence = sequences[0];
      const initialStatus = sequence.isActive;
      
      const toggled = emailCampaignAutomation.toggleSequence(sequence.id);
      expect(toggled?.isActive).toBe(!initialStatus);
      
      // Toggle back
      emailCampaignAutomation.toggleSequence(sequence.id);
    });

    it("should have A/B variants for templates", () => {
      const template = emailCampaignAutomation.getEmailTemplate('welcome_1');
      
      expect(template?.abVariants).toBeDefined();
      expect(template?.abVariants?.length).toBeGreaterThan(0);
    });

    it("should return scheduled emails", () => {
      const scheduled = emailCampaignAutomation.getScheduledEmails();
      
      expect(scheduled).toBeDefined();
      expect(Array.isArray(scheduled)).toBe(true);
    });

    it("should calculate revenue generated from conversions", () => {
      const stats = emailCampaignAutomation.getCampaignStats();
      
      expect(stats.revenueGenerated).toBeGreaterThan(0);
    });
  });

  // ============================================================================
  // SOCIAL MEDIA BOT TESTS
  // ============================================================================
  
  describe("Social Media Bot", () => {
    it("should return all social posts", () => {
      const posts = socialMediaBot.getSocialPosts();
      
      expect(posts).toBeDefined();
      expect(Array.isArray(posts)).toBe(true);
      expect(posts.length).toBeGreaterThan(0);
    });

    it("should return posts with engagement metrics", () => {
      const posts = socialMediaBot.getPublishedPosts();
      
      posts.forEach(post => {
        expect(post.engagement).toBeDefined();
        expect(post.engagement.likes).toBeGreaterThanOrEqual(0);
        expect(post.engagement.impressions).toBeGreaterThanOrEqual(0);
      });
    });

    it("should return scheduled posts", () => {
      const scheduled = socialMediaBot.getScheduledPosts();
      
      expect(scheduled).toBeDefined();
      expect(Array.isArray(scheduled)).toBe(true);
    });

    it("should return published posts", () => {
      const published = socialMediaBot.getPublishedPosts();
      
      expect(published).toBeDefined();
      expect(published.length).toBeGreaterThan(0);
      
      published.forEach(post => {
        expect(post.status).toBe('published');
        expect(post.publishedAt).toBeDefined();
      });
    });

    it("should return content templates", () => {
      const templates = socialMediaBot.getContentTemplates();
      
      expect(templates).toBeDefined();
      expect(templates.length).toBeGreaterThan(0);
    });

    it("should have templates for different platforms", () => {
      const templates = socialMediaBot.getContentTemplates();
      const platforms = templates.map(t => t.platform);
      
      expect(platforms).toContain('linkedin');
      expect(platforms).toContain('twitter');
    });

    it("should have templates for different categories", () => {
      const templates = socialMediaBot.getContentTemplates();
      const categories = templates.map(t => t.category);
      
      expect(categories).toContain('thought_leadership');
      expect(categories).toContain('product_update');
      expect(categories).toContain('case_study');
    });

    it("should return engagement metrics", () => {
      const metrics = socialMediaBot.getEngagementMetrics();
      
      expect(metrics).toBeDefined();
      expect(metrics.totalPosts).toBeGreaterThan(0);
      expect(metrics.totalImpressions).toBeGreaterThan(0);
      expect(metrics.engagementRate).toBeGreaterThanOrEqual(0);
      expect(metrics.platformBreakdown).toBeDefined();
    });

    it("should have platform breakdown in metrics", () => {
      const metrics = socialMediaBot.getEngagementMetrics();
      
      expect(metrics.platformBreakdown.linkedin).toBeDefined();
      expect(metrics.platformBreakdown.twitter).toBeDefined();
    });

    it("should return top performing posts", () => {
      const metrics = socialMediaBot.getEngagementMetrics();
      
      expect(metrics.topPerformingPosts).toBeDefined();
      expect(metrics.topPerformingPosts.length).toBeGreaterThan(0);
    });

    it("should schedule a new post", () => {
      const post = socialMediaBot.schedulePost(
        'Test post content',
        'linkedin',
        ['test', 'automation'],
        new Date(Date.now() + 24 * 60 * 60 * 1000),
        'test_campaign'
      );
      
      expect(post).toBeDefined();
      expect(post.status).toBe('scheduled');
      expect(post.platform).toBe('linkedin');
      expect(post.generatedBy).toBe('agi');
    });

    it("should filter posts by platform", () => {
      const linkedinPosts = socialMediaBot.getPostsByPlatform('linkedin');
      
      linkedinPosts.forEach(post => {
        expect(post.platform === 'linkedin' || post.platform === 'both').toBe(true);
      });
    });

    it("should start and stop auto-posting", () => {
      const startResult = socialMediaBot.startAutoPosting();
      expect(startResult.success).toBe(true);
      
      const isActive = socialMediaBot.isAutoPostingActive();
      expect(isActive).toBe(true);
      
      const stopResult = socialMediaBot.stopAutoPosting();
      expect(stopResult.success).toBe(true);
    });

    it("should delete a post", () => {
      // Create a test post first
      const post = socialMediaBot.schedulePost(
        'Post to delete',
        'twitter',
        ['delete'],
        new Date(Date.now() + 48 * 60 * 60 * 1000)
      );
      
      const deleted = socialMediaBot.deletePost(post.id);
      expect(deleted).toBe(true);
      
      const notFound = socialMediaBot.getSocialPost(post.id);
      expect(notFound).toBeUndefined();
    });
  });
});
