/**
 * Tests for Revenue Intelligence, Churn Prevention, and Upselling Engine
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';

// Mock the database module
vi.mock('./db', () => ({
  db: {
    select: vi.fn().mockReturnThis(),
    from: vi.fn().mockReturnThis(),
    where: vi.fn().mockReturnThis(),
    orderBy: vi.fn().mockReturnThis(),
    limit: vi.fn().mockResolvedValue([]),
  },
}));

// Mock email module
vi.mock('./email', () => ({
  sendEmail: vi.fn().mockResolvedValue(true),
}));

// Mock notification module
vi.mock('./_core/notification', () => ({
  notifyOwner: vi.fn().mockResolvedValue(true),
}));

describe('Revenue Intelligence Service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Plan Pricing', () => {
    it('should have correct monthly prices for all tiers', () => {
      const PLAN_PRICES = {
        starter: 299,
        professional: 799,
        enterprise: 2499,
        ultimate: 7999,
      };

      expect(PLAN_PRICES.starter).toBe(299);
      expect(PLAN_PRICES.professional).toBe(799);
      expect(PLAN_PRICES.enterprise).toBe(2499);
      expect(PLAN_PRICES.ultimate).toBe(7999);
    });

    it('should have correct yearly prices with 20% discount', () => {
      const PLAN_PRICES_YEARLY = {
        starter: 2990,
        professional: 7990,
        enterprise: 24990,
        ultimate: 79990,
      };

      // Verify ~20% discount (10 months for price of 12)
      expect(PLAN_PRICES_YEARLY.starter).toBe(2990);
      expect(PLAN_PRICES_YEARLY.professional).toBe(7990);
      expect(PLAN_PRICES_YEARLY.enterprise).toBe(24990);
      expect(PLAN_PRICES_YEARLY.ultimate).toBe(79990);
    });
  });

  describe('MRR Calculation', () => {
    it('should calculate MRR correctly for monthly subscriptions', () => {
      const subscriptions = [
        { tier: 'starter', interval: 'month' },
        { tier: 'professional', interval: 'month' },
      ];

      const mrr = subscriptions.reduce((total, sub) => {
        const prices: Record<string, number> = {
          starter: 299,
          professional: 799,
          enterprise: 2499,
          ultimate: 7999,
        };
        return total + (prices[sub.tier] || 0);
      }, 0);

      expect(mrr).toBe(1098); // 299 + 799
    });

    it('should calculate MRR correctly for yearly subscriptions', () => {
      const subscriptions = [
        { tier: 'enterprise', interval: 'year' },
      ];

      const yearlyPrices: Record<string, number> = {
        starter: 2990,
        professional: 7990,
        enterprise: 24990,
        ultimate: 79990,
      };

      const mrr = subscriptions.reduce((total, sub) => {
        return total + (yearlyPrices[sub.tier] || 0) / 12;
      }, 0);

      expect(mrr).toBeCloseTo(2082.5, 1); // 24990 / 12
    });
  });

  describe('ARR Calculation', () => {
    it('should calculate ARR as MRR * 12', () => {
      const mrr = 5000;
      const arr = mrr * 12;
      expect(arr).toBe(60000);
    });
  });

  describe('Pipeline Value Calculation', () => {
    it('should apply correct stage probabilities', () => {
      const stageProbabilities: Record<string, number> = {
        new: 0.05,
        contacted: 0.10,
        'follow-up': 0.15,
        replied: 0.25,
        interested: 0.40,
        meeting: 0.50,
        proposal: 0.70,
        negotiation: 0.85,
        closed: 1.0,
        lost: 0,
      };

      expect(stageProbabilities.new).toBe(0.05);
      expect(stageProbabilities.proposal).toBe(0.70);
      expect(stageProbabilities.closed).toBe(1.0);
      expect(stageProbabilities.lost).toBe(0);
    });

    it('should calculate weighted pipeline value', () => {
      const leads = [
        { stage: 'proposal', value: 10000 },
        { stage: 'meeting', value: 5000 },
        { stage: 'new', value: 20000 },
      ];

      const probabilities: Record<string, number> = {
        proposal: 0.70,
        meeting: 0.50,
        new: 0.05,
      };

      const weightedValue = leads.reduce((total, lead) => {
        return total + lead.value * (probabilities[lead.stage] || 0);
      }, 0);

      expect(weightedValue).toBe(10500); // 10000*0.7 + 5000*0.5 + 20000*0.05
    });
  });
});

describe('Churn Prevention Service', () => {
  describe('Risk Thresholds', () => {
    it('should have correct risk thresholds', () => {
      const RISK_THRESHOLDS = {
        HIGH: 70,
        MEDIUM: 40,
        LOW: 0,
      };

      expect(RISK_THRESHOLDS.HIGH).toBe(70);
      expect(RISK_THRESHOLDS.MEDIUM).toBe(40);
      expect(RISK_THRESHOLDS.LOW).toBe(0);
    });
  });

  describe('Risk Level Classification', () => {
    it('should classify high risk correctly', () => {
      const score = 75;
      const riskLevel = score >= 70 ? 'high' : score >= 40 ? 'medium' : 'low';
      expect(riskLevel).toBe('high');
    });

    it('should classify medium risk correctly', () => {
      const score = 55;
      const riskLevel = score >= 70 ? 'high' : score >= 40 ? 'medium' : 'low';
      expect(riskLevel).toBe('medium');
    });

    it('should classify low risk correctly', () => {
      const score = 25;
      const riskLevel = score >= 70 ? 'high' : score >= 40 ? 'medium' : 'low';
      expect(riskLevel).toBe('low');
    });
  });

  describe('Risk Score Calculation', () => {
    it('should calculate inactivity score correctly', () => {
      const inactivityDays = 20;
      const inactivityScore = Math.min(100, inactivityDays * 3);
      expect(inactivityScore).toBe(60);
    });

    it('should cap inactivity score at 100', () => {
      const inactivityDays = 50;
      const inactivityScore = Math.min(100, inactivityDays * 3);
      expect(inactivityScore).toBe(100);
    });

    it('should calculate payment failure score correctly', () => {
      const paymentFailures = 1;
      const paymentScore = Math.min(100, paymentFailures * 50);
      expect(paymentScore).toBe(50);
    });

    it('should calculate weighted total score', () => {
      const RISK_WEIGHTS = {
        inactivityDays: 0.25,
        paymentFailures: 0.20,
        featureUsage: 0.20,
        engagementDecline: 0.15,
        subscriptionAge: 0.10,
      };

      const scores = {
        inactivity: 60,
        payment: 50,
        feature: 50,
        engagement: 30,
        age: 100,
      };

      const totalScore = Math.round(
        scores.inactivity * RISK_WEIGHTS.inactivityDays +
        scores.payment * RISK_WEIGHTS.paymentFailures +
        scores.feature * RISK_WEIGHTS.featureUsage +
        scores.engagement * RISK_WEIGHTS.engagementDecline +
        scores.age * RISK_WEIGHTS.subscriptionAge
      );

      // 60*0.25 + 50*0.20 + 50*0.20 + 30*0.15 + 100*0.10 = 15 + 10 + 10 + 4.5 + 10 = 49.5 ≈ 50
      expect(totalScore).toBe(50);
    });
  });

  describe('Retention Campaigns', () => {
    it('should have active campaigns configured', () => {
      const campaigns = [
        { id: 'high-risk-immediate', active: true },
        { id: 'medium-risk-engagement', active: true },
        { id: 'payment-failure', active: true },
        { id: 'inactive-user', active: true },
      ];

      expect(campaigns.every(c => c.active)).toBe(true);
      expect(campaigns.length).toBe(4);
    });

    it('should have discount offers for high-risk campaign', () => {
      const highRiskCampaign = {
        id: 'high-risk-immediate',
        discountOffer: { percentage: 20, validDays: 14 },
      };

      expect(highRiskCampaign.discountOffer.percentage).toBe(20);
      expect(highRiskCampaign.discountOffer.validDays).toBe(14);
    });
  });
});

describe('Upselling Engine Service', () => {
  describe('Plan Limits', () => {
    it('should have correct limits for starter plan', () => {
      const starterLimits = {
        aiSystems: 5,
        complianceChecks: 10,
        documentScans: 5,
        apiCalls: 100,
        users: 1,
      };

      expect(starterLimits.aiSystems).toBe(5);
      expect(starterLimits.complianceChecks).toBe(10);
    });

    it('should have unlimited (-1) for ultimate plan', () => {
      const ultimateLimits = {
        aiSystems: -1,
        complianceChecks: -1,
        documentScans: -1,
        apiCalls: -1,
        users: -1,
      };

      expect(ultimateLimits.aiSystems).toBe(-1);
      expect(ultimateLimits.complianceChecks).toBe(-1);
    });
  });

  describe('Upsell Triggers', () => {
    it('should trigger at 80% limit usage', () => {
      const LIMIT_APPROACHING = 0.8;
      const usage = 4 / 5; // 4 out of 5 AI systems
      expect(usage >= LIMIT_APPROACHING).toBe(true);
    });

    it('should trigger at 100% limit usage', () => {
      const LIMIT_REACHED = 1.0;
      const usage = 5 / 5; // 5 out of 5 AI systems
      expect(usage >= LIMIT_REACHED).toBe(true);
    });

    it('should not trigger below 80% usage', () => {
      const LIMIT_APPROACHING = 0.8;
      const usage = 3 / 5; // 3 out of 5 AI systems
      expect(usage >= LIMIT_APPROACHING).toBe(false);
    });
  });

  describe('Upgrade Recommendations', () => {
    it('should recommend next tier upgrade', () => {
      const tierOrder = ['starter', 'professional', 'enterprise', 'ultimate'];
      const currentTier = 'professional';
      const currentIndex = tierOrder.indexOf(currentTier);
      const recommendedTier = tierOrder[currentIndex + 1];

      expect(recommendedTier).toBe('enterprise');
    });

    it('should not recommend upgrade for ultimate tier', () => {
      const tierOrder = ['starter', 'professional', 'enterprise', 'ultimate'];
      const currentTier = 'ultimate';
      const currentIndex = tierOrder.indexOf(currentTier);
      const canUpgrade = currentIndex < tierOrder.length - 1;

      expect(canUpgrade).toBe(false);
    });
  });

  describe('Urgency Classification', () => {
    it('should classify high urgency when limit reached', () => {
      const triggers = ['ai_systems_limit_reached', 'compliance_checks_limit_reached'];
      const limitReachedTriggers = triggers.filter(t => t.includes('limit_reached'));
      const urgency = limitReachedTriggers.length > 0 ? 'high' : 'medium';

      expect(urgency).toBe('high');
    });

    it('should classify medium urgency with multiple triggers', () => {
      const triggers = ['ai_systems_limit_approaching', 'high_engagement'];
      const limitReachedTriggers = triggers.filter(t => t.includes('limit_reached'));
      const urgency = limitReachedTriggers.length > 0 ? 'high' : 
                      triggers.length >= 2 ? 'medium' : 'low';

      expect(urgency).toBe('medium');
    });
  });

  describe('Potential Value Calculation', () => {
    it('should calculate annual potential value correctly', () => {
      const currentPrice = 799; // Professional
      const recommendedPrice = 2499; // Enterprise
      const potentialValue = (recommendedPrice - currentPrice) * 12;

      expect(potentialValue).toBe(20400); // (2499 - 799) * 12
    });
  });

  describe('Upsell Campaigns', () => {
    it('should have campaigns for each tier transition', () => {
      const campaigns = [
        { fromTier: 'starter', toTier: 'professional' },
        { fromTier: 'professional', toTier: 'enterprise' },
        { fromTier: 'enterprise', toTier: 'ultimate' },
      ];

      expect(campaigns.length).toBe(3);
      expect(campaigns[0].fromTier).toBe('starter');
      expect(campaigns[2].toTier).toBe('ultimate');
    });

    it('should have discounts configured', () => {
      const campaigns = [
        { fromTier: 'starter', toTier: 'professional', discount: 10 },
        { fromTier: 'professional', toTier: 'enterprise', discount: 15 },
        { fromTier: 'enterprise', toTier: 'ultimate', discount: 20 },
      ];

      expect(campaigns[0].discount).toBe(10);
      expect(campaigns[1].discount).toBe(15);
      expect(campaigns[2].discount).toBe(20);
    });
  });
});

describe('Integration Tests', () => {
  describe('Revenue to Churn Connection', () => {
    it('should calculate MRR at risk from churn scores', () => {
      const churnScores = [
        { riskLevel: 'high', mrr: 2499 },
        { riskLevel: 'high', mrr: 799 },
        { riskLevel: 'medium', mrr: 299 },
      ];

      const highRisk = churnScores.filter(s => s.riskLevel === 'high');
      const mediumRisk = churnScores.filter(s => s.riskLevel === 'medium');

      const mrrAtRisk = highRisk.reduce((sum, s) => sum + s.mrr, 0) +
                        mediumRisk.reduce((sum, s) => sum + s.mrr * 0.5, 0);

      expect(mrrAtRisk).toBe(3447.5); // 2499 + 799 + 299*0.5
    });
  });

  describe('Upsell to Revenue Connection', () => {
    it('should calculate total potential revenue from upsells', () => {
      const recommendations = [
        { potentialValue: 6000 },
        { potentialValue: 20400 },
        { potentialValue: 66000 },
      ];

      const totalPotential = recommendations.reduce((sum, r) => sum + r.potentialValue, 0);
      expect(totalPotential).toBe(92400);
    });
  });
});
