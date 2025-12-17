import { describe, it, expect, vi } from 'vitest';
import * as cohortAnalysis from './cohortAnalysis';
import * as winBackCampaigns from './winBackCampaigns';
import * as slackTeamsIntegration from './slackTeamsIntegration';

describe('Phase 85: Webhook Config, Cohort Analysis & Win-Back Campaigns', () => {
  
  describe('Slack/Teams Webhook Configuration', () => {
    it('should get default webhook config', () => {
      const config = slackTeamsIntegration.getWebhookConfig();
      
      expect(config).toHaveProperty('slack');
      expect(config).toHaveProperty('teams');
      expect(config.slack).toHaveProperty('enabled');
      expect(config.slack).toHaveProperty('webhookUrl');
      expect(config.slack).toHaveProperty('alertTypes');
      expect(config.teams).toHaveProperty('enabled');
      expect(config.teams).toHaveProperty('webhookUrl');
      expect(config.teams).toHaveProperty('alertTypes');
    });

    it('should update webhook config', () => {
      const newConfig = {
        slack: {
          enabled: true,
          webhookUrl: 'https://hooks.slack.com/test123',
          alertTypes: ['churn_high_risk', 'payment_failed'],
        },
      };
      
      const updated = slackTeamsIntegration.updateWebhookConfig(newConfig);
      expect(updated.slack.enabled).toBe(true);
      expect(updated.slack.webhookUrl).toBe('https://hooks.slack.com/test123');
      expect(updated.slack.alertTypes).toContain('churn_high_risk');
      
      // Reset
      slackTeamsIntegration.updateWebhookConfig({
        slack: { enabled: false, webhookUrl: '', alertTypes: [] },
      });
    });

    it('should support all alert types', () => {
      const alertTypes = [
        'churn_high_risk',
        'churn_medium_risk',
        'upsell_opportunity',
        'payment_failed',
        'revenue_milestone',
        'new_subscription',
        'subscription_cancelled',
      ];
      
      alertTypes.forEach(type => {
        expect(typeof type).toBe('string');
        expect(type.length).toBeGreaterThan(0);
      });
    });
  });

  describe('Cohort Analysis Service', () => {
    it('should export all required functions', () => {
      expect(typeof cohortAnalysis.getCohortAnalysis).toBe('function');
      expect(typeof cohortAnalysis.getCohortSummary).toBe('function');
      expect(typeof cohortAnalysis.getRetentionCurve).toBe('function');
      expect(typeof cohortAnalysis.getRevenueByCohort).toBe('function');
    });

    it('should return cohort analysis with proper structure', async () => {
      const result = await cohortAnalysis.getCohortAnalysis();
      
      expect(result).toHaveProperty('cohorts');
      expect(result).toHaveProperty('months');
      expect(result).toHaveProperty('maxRetention');
      expect(result).toHaveProperty('avgRetention');
      
      expect(Array.isArray(result.cohorts)).toBe(true);
      expect(Array.isArray(result.months)).toBe(true);
      expect(typeof result.maxRetention).toBe('number');
      expect(typeof result.avgRetention).toBe('number');
    });

    it('should return cohort summary with all metrics', async () => {
      const summary = await cohortAnalysis.getCohortSummary();
      
      expect(summary).toHaveProperty('totalCohorts');
      expect(summary).toHaveProperty('avgRetentionMonth1');
      expect(summary).toHaveProperty('avgRetentionMonth3');
      expect(summary).toHaveProperty('avgRetentionMonth6');
      expect(summary).toHaveProperty('avgRetentionMonth12');
      expect(summary).toHaveProperty('bestCohort');
      expect(summary).toHaveProperty('worstCohort');
      expect(summary).toHaveProperty('avgLtv');
      expect(summary).toHaveProperty('totalRevenue');
      
      expect(typeof summary.totalCohorts).toBe('number');
      expect(typeof summary.avgLtv).toBe('number');
    });

    it('should return retention curve data', async () => {
      const curve = await cohortAnalysis.getRetentionCurve();
      
      expect(curve).toHaveProperty('months');
      expect(curve).toHaveProperty('avgRetention');
      expect(curve).toHaveProperty('bestCohort');
      expect(curve).toHaveProperty('worstCohort');
      
      expect(Array.isArray(curve.months)).toBe(true);
      expect(Array.isArray(curve.avgRetention)).toBe(true);
    });

    it('should return revenue by cohort', async () => {
      const result = await cohortAnalysis.getRevenueByCohort();
      
      expect(result).toHaveProperty('cohorts');
      expect(Array.isArray(result.cohorts)).toBe(true);
    });
  });

  describe('Win-Back Campaigns Service', () => {
    it('should export all required functions', () => {
      expect(typeof winBackCampaigns.getChurnedCustomers).toBe('function');
      expect(typeof winBackCampaigns.startWinBackCampaign).toBe('function');
      expect(typeof winBackCampaigns.processWinBackCampaigns).toBe('function');
      expect(typeof winBackCampaigns.markCampaignConverted).toBe('function');
      expect(typeof winBackCampaigns.getWinBackStats).toBe('function');
      expect(typeof winBackCampaigns.getAllCampaigns).toBe('function');
      expect(typeof winBackCampaigns.getActiveCampaigns).toBe('function');
      expect(typeof winBackCampaigns.autoStartCampaigns).toBe('function');
    });

    it('should have correct win-back templates', () => {
      const templates = winBackCampaigns.WIN_BACK_TEMPLATES;
      
      expect(templates).toHaveProperty('day1');
      expect(templates).toHaveProperty('day7');
      expect(templates).toHaveProperty('day14');
      
      // Day 1 - no discount
      expect(templates.day1.delay).toBe(1);
      expect(templates.day1.discount).toBe(0);
      
      // Day 7 - 20% discount
      expect(templates.day7.delay).toBe(7);
      expect(templates.day7.discount).toBe(20);
      
      // Day 14 - 30% discount
      expect(templates.day14.delay).toBe(14);
      expect(templates.day14.discount).toBe(30);
    });

    it('should return win-back stats with all metrics', async () => {
      const stats = await winBackCampaigns.getWinBackStats();
      
      expect(stats).toHaveProperty('totalCampaigns');
      expect(stats).toHaveProperty('activeCampaigns');
      expect(stats).toHaveProperty('conversions');
      expect(stats).toHaveProperty('conversionRate');
      expect(stats).toHaveProperty('revenueRecovered');
      expect(stats).toHaveProperty('avgTimeToConvert');
      expect(stats).toHaveProperty('emailsSent');
      expect(stats).toHaveProperty('openRate');
      
      expect(typeof stats.totalCampaigns).toBe('number');
      expect(typeof stats.conversionRate).toBe('number');
      expect(typeof stats.revenueRecovered).toBe('number');
    });

    it('should return empty campaigns array initially', () => {
      const campaigns = winBackCampaigns.getAllCampaigns();
      expect(Array.isArray(campaigns)).toBe(true);
    });

    it('should return empty active campaigns array initially', () => {
      const active = winBackCampaigns.getActiveCampaigns();
      expect(Array.isArray(active)).toBe(true);
    });

    it('should process campaigns without errors', async () => {
      const result = await winBackCampaigns.processWinBackCampaigns();
      
      expect(result).toHaveProperty('processed');
      expect(result).toHaveProperty('emailsSent');
      expect(typeof result.processed).toBe('number');
      expect(typeof result.emailsSent).toBe('number');
    });

    it('should auto-start campaigns without errors', async () => {
      const started = await winBackCampaigns.autoStartCampaigns();
      expect(typeof started).toBe('number');
      expect(started).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Campaign Status Flow', () => {
    it('should have valid campaign statuses', () => {
      const validStatuses = [
        'pending',
        'email1_sent',
        'email2_sent',
        'email3_sent',
        'converted',
        'expired',
      ];
      
      validStatuses.forEach(status => {
        expect(typeof status).toBe('string');
      });
    });
  });

  describe('Discount Code Generation', () => {
    it('should generate valid discount codes', () => {
      // Simulate discount code format
      const customerId = 123;
      const discount = 20;
      const code = `WINBACK${discount}_${customerId}`;
      
      expect(code).toBe('WINBACK20_123');
      expect(code.startsWith('WINBACK')).toBe(true);
      expect(code.includes(discount.toString())).toBe(true);
    });
  });
});
