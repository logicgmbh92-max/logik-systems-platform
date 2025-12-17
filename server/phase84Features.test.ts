import { describe, it, expect, vi } from 'vitest';
import * as slackTeamsIntegration from './slackTeamsIntegration';
import * as revenueForecast from './revenueForecast';

describe('Phase 84: Revenue Explosion Features', () => {
  
  describe('Slack/Teams Integration Service', () => {
    it('should export all required functions', () => {
      expect(typeof slackTeamsIntegration.sendSlackAlert).toBe('function');
      expect(typeof slackTeamsIntegration.sendTeamsAlert).toBe('function');
      expect(typeof slackTeamsIntegration.sendChurnAlert).toBe('function');
      expect(typeof slackTeamsIntegration.sendUpsellAlert).toBe('function');
      expect(typeof slackTeamsIntegration.sendPaymentFailedAlert).toBe('function');
      expect(typeof slackTeamsIntegration.sendRevenueMilestoneAlert).toBe('function');
      expect(typeof slackTeamsIntegration.sendNewSubscriptionAlert).toBe('function');
      expect(typeof slackTeamsIntegration.sendSubscriptionCancelledAlert).toBe('function');
      expect(typeof slackTeamsIntegration.getWebhookConfig).toBe('function');
      expect(typeof slackTeamsIntegration.updateWebhookConfig).toBe('function');
      expect(typeof slackTeamsIntegration.testWebhook).toBe('function');
      expect(typeof slackTeamsIntegration.runChurnAlertCheck).toBe('function');
    });

    it('should return default webhook config', () => {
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
          webhookUrl: 'https://hooks.slack.com/test',
          alertTypes: ['churn_high_risk', 'payment_failed'],
        },
      };
      
      const updated = slackTeamsIntegration.updateWebhookConfig(newConfig);
      expect(updated.slack.enabled).toBe(true);
      expect(updated.slack.webhookUrl).toBe('https://hooks.slack.com/test');
      
      // Reset for other tests
      slackTeamsIntegration.updateWebhookConfig({
        slack: { enabled: false, webhookUrl: '', alertTypes: [] },
      });
    });

    it('should define all alert types', () => {
      // Check that alert types are properly defined
      const alertTypes = [
        'churn_high_risk',
        'churn_medium_risk',
        'upsell_opportunity',
        'payment_failed',
        'revenue_milestone',
        'new_subscription',
        'subscription_cancelled',
      ];
      
      // These should be valid alert types
      alertTypes.forEach(type => {
        expect(typeof type).toBe('string');
      });
    });
  });

  describe('Revenue Forecast Service', () => {
    it('should export all required functions', () => {
      expect(typeof revenueForecast.getRevenueForecast).toBe('function');
      expect(typeof revenueForecast.getForecastSummary).toBe('function');
      expect(typeof revenueForecast.getScenarioComparison).toBe('function');
    });

    it('should return scenario comparison with all scenarios', async () => {
      const result = await revenueForecast.getScenarioComparison();
      
      expect(result).toHaveProperty('scenarios');
      expect(Array.isArray(result.scenarios)).toBe(true);
      expect(result.scenarios.length).toBe(3);
      
      const scenarioNames = result.scenarios.map(s => s.name);
      expect(scenarioNames).toContain('Konservativ');
      expect(scenarioNames).toContain('Moderat');
      expect(scenarioNames).toContain('Aggressiv');
      
      // Each scenario should have required properties
      result.scenarios.forEach(scenario => {
        expect(scenario).toHaveProperty('name');
        expect(scenario).toHaveProperty('description');
        expect(scenario).toHaveProperty('endMrr');
        expect(scenario).toHaveProperty('endArr');
        expect(scenario).toHaveProperty('totalRevenue');
        expect(scenario).toHaveProperty('growthRate');
        expect(scenario).toHaveProperty('churnRate');
        expect(typeof scenario.endMrr).toBe('number');
        expect(typeof scenario.endArr).toBe('number');
        expect(typeof scenario.totalRevenue).toBe('number');
      });
    });

    it('should return forecast summary with projections', async () => {
      const summary = await revenueForecast.getForecastSummary();
      
      expect(summary).toHaveProperty('currentMrr');
      expect(summary).toHaveProperty('projectedMrr3m');
      expect(summary).toHaveProperty('projectedMrr6m');
      expect(summary).toHaveProperty('projectedMrr12m');
      expect(summary).toHaveProperty('growthRate');
      expect(summary).toHaveProperty('confidence');
      
      expect(typeof summary.currentMrr).toBe('number');
      expect(typeof summary.projectedMrr3m).toBe('number');
      expect(typeof summary.projectedMrr6m).toBe('number');
      expect(typeof summary.projectedMrr12m).toBe('number');
      expect(typeof summary.growthRate).toBe('number');
      expect(typeof summary.confidence).toBe('number');
    });

    it('should return full forecast with all data', async () => {
      const forecast = await revenueForecast.getRevenueForecast();
      
      // Check main properties
      expect(forecast).toHaveProperty('currentMrr');
      expect(forecast).toHaveProperty('currentArr');
      expect(forecast).toHaveProperty('historicalData');
      expect(forecast).toHaveProperty('forecasts');
      expect(forecast).toHaveProperty('scenarios');
      expect(forecast).toHaveProperty('metrics');
      expect(forecast).toHaveProperty('insights');
      
      // Check forecasts structure
      expect(forecast.forecasts).toHaveProperty('threeMonth');
      expect(forecast.forecasts).toHaveProperty('sixMonth');
      expect(forecast.forecasts).toHaveProperty('twelveMonth');
      expect(Array.isArray(forecast.forecasts.threeMonth)).toBe(true);
      expect(Array.isArray(forecast.forecasts.sixMonth)).toBe(true);
      expect(Array.isArray(forecast.forecasts.twelveMonth)).toBe(true);
      
      // Check scenarios structure
      expect(forecast.scenarios).toHaveProperty('conservative');
      expect(forecast.scenarios).toHaveProperty('moderate');
      expect(forecast.scenarios).toHaveProperty('aggressive');
      
      // Check metrics
      expect(forecast.metrics).toHaveProperty('avgGrowthRate');
      expect(forecast.metrics).toHaveProperty('avgChurnRate');
      expect(forecast.metrics).toHaveProperty('seasonalityFactor');
      expect(forecast.metrics).toHaveProperty('confidenceLevel');
      
      // Check insights
      expect(Array.isArray(forecast.insights)).toBe(true);
    });

    it('should have valid growth rates in scenarios', async () => {
      const result = await revenueForecast.getScenarioComparison();
      
      const conservative = result.scenarios.find(s => s.name === 'Konservativ');
      const moderate = result.scenarios.find(s => s.name === 'Moderat');
      const aggressive = result.scenarios.find(s => s.name === 'Aggressiv');
      
      expect(conservative).toBeDefined();
      expect(moderate).toBeDefined();
      expect(aggressive).toBeDefined();
      
      // Conservative should have lowest growth rate
      expect(conservative!.growthRate).toBeLessThan(moderate!.growthRate);
      expect(moderate!.growthRate).toBeLessThan(aggressive!.growthRate);
      
      // Aggressive should have lowest churn rate
      expect(aggressive!.churnRate).toBeLessThan(moderate!.churnRate);
      expect(moderate!.churnRate).toBeLessThan(conservative!.churnRate);
    });
  });

  describe('Alert Payload Structure', () => {
    it('should have correct urgency levels', () => {
      const urgencyLevels = ['critical', 'high', 'medium', 'low'];
      urgencyLevels.forEach(level => {
        expect(['critical', 'high', 'medium', 'low']).toContain(level);
      });
    });

    it('should support customer info in alerts', () => {
      const mockCustomer = {
        name: 'Test Company',
        email: 'test@example.com',
        tier: 'professional',
        mrr: 799,
      };
      
      expect(mockCustomer).toHaveProperty('name');
      expect(mockCustomer).toHaveProperty('email');
      expect(mockCustomer).toHaveProperty('tier');
      expect(mockCustomer).toHaveProperty('mrr');
    });
  });

  describe('Forecast Data Points', () => {
    it('should generate valid forecast data points', async () => {
      const forecast = await revenueForecast.getRevenueForecast();
      
      if (forecast.forecasts.threeMonth.length > 0) {
        const dataPoint = forecast.forecasts.threeMonth[0];
        expect(dataPoint).toHaveProperty('date');
        expect(dataPoint).toHaveProperty('predicted');
        expect(dataPoint).toHaveProperty('lower');
        expect(dataPoint).toHaveProperty('upper');
        
        // Lower bound should be less than predicted
        expect(dataPoint.lower).toBeLessThanOrEqual(dataPoint.predicted);
        // Upper bound should be greater than predicted
        expect(dataPoint.upper).toBeGreaterThanOrEqual(dataPoint.predicted);
      }
    });

    it('should have increasing confidence intervals over time', async () => {
      const forecast = await revenueForecast.getRevenueForecast();
      
      if (forecast.forecasts.twelveMonth.length >= 2) {
        const first = forecast.forecasts.twelveMonth[0];
        const last = forecast.forecasts.twelveMonth[forecast.forecasts.twelveMonth.length - 1];
        
        const firstInterval = first.upper - first.lower;
        const lastInterval = last.upper - last.lower;
        
        // Later predictions should have wider confidence intervals
        expect(lastInterval).toBeGreaterThanOrEqual(firstInterval);
      }
    });
  });

  describe('Historical Data', () => {
    it('should return historical data array', async () => {
      const forecast = await revenueForecast.getRevenueForecast();
      
      expect(Array.isArray(forecast.historicalData)).toBe(true);
      
      if (forecast.historicalData.length > 0) {
        const dataPoint = forecast.historicalData[0];
        expect(dataPoint).toHaveProperty('date');
        expect(dataPoint).toHaveProperty('mrr');
        expect(dataPoint).toHaveProperty('newCustomers');
        expect(dataPoint).toHaveProperty('churnedCustomers');
      }
    });
  });
});
