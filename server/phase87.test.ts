/**
 * Phase 87 Tests: Automated Playbooks, Competitor Intelligence, Customer Success Workflows
 */

import { describe, it, expect, beforeEach } from 'vitest';
import * as automatedPlaybooks from './automatedPlaybooks';
import * as competitorIntelligence from './competitorIntelligence';
import * as customerSuccessWorkflows from './customerSuccessWorkflows';

describe('Automated Playbooks', () => {
  describe('Playbook Management', () => {
    it('should return default playbooks', () => {
      const playbooks = automatedPlaybooks.getPlaybooks();
      expect(playbooks).toBeDefined();
      expect(playbooks.length).toBeGreaterThan(0);
    });

    it('should have at-risk critical playbook', () => {
      const playbook = automatedPlaybooks.getPlaybook('at-risk-critical');
      expect(playbook).toBeDefined();
      expect(playbook?.name).toBe('Kritischer Kunde - Sofortmaßnahmen');
      expect(playbook?.category).toBe('at_risk');
    });

    it('should have expansion opportunity playbook', () => {
      const playbook = automatedPlaybooks.getPlaybook('expansion-opportunity');
      expect(playbook).toBeDefined();
      expect(playbook?.category).toBe('expansion');
    });

    it('should toggle playbook active status', () => {
      const playbook = automatedPlaybooks.getPlaybook('at-risk-critical');
      const originalStatus = playbook?.isActive;
      
      const toggled = automatedPlaybooks.togglePlaybook('at-risk-critical');
      expect(toggled?.isActive).toBe(!originalStatus);
      
      // Toggle back
      automatedPlaybooks.togglePlaybook('at-risk-critical');
    });
  });

  describe('Trigger Evaluation', () => {
    it('should evaluate health score trigger (less than)', () => {
      const trigger: automatedPlaybooks.PlaybookTrigger = {
        type: 'health_score',
        condition: { operator: 'lt', value: 30 }
      };
      
      expect(automatedPlaybooks.evaluateTrigger(trigger, { healthScore: 25 })).toBe(true);
      expect(automatedPlaybooks.evaluateTrigger(trigger, { healthScore: 35 })).toBe(false);
    });

    it('should evaluate health score trigger (between)', () => {
      const trigger: automatedPlaybooks.PlaybookTrigger = {
        type: 'health_score',
        condition: { operator: 'between', value: [30, 50] }
      };
      
      expect(automatedPlaybooks.evaluateTrigger(trigger, { healthScore: 40 })).toBe(true);
      expect(automatedPlaybooks.evaluateTrigger(trigger, { healthScore: 25 })).toBe(false);
      expect(automatedPlaybooks.evaluateTrigger(trigger, { healthScore: 55 })).toBe(false);
    });

    it('should evaluate event trigger', () => {
      const trigger: automatedPlaybooks.PlaybookTrigger = {
        type: 'event',
        eventType: 'onboarding_incomplete_7_days'
      };
      
      expect(automatedPlaybooks.evaluateTrigger(trigger, { event: 'onboarding_incomplete_7_days' })).toBe(true);
      expect(automatedPlaybooks.evaluateTrigger(trigger, { event: 'other_event' })).toBe(false);
    });
  });

  describe('Playbook Stats', () => {
    it('should return playbook statistics', () => {
      const stats = automatedPlaybooks.getPlaybookStats();
      
      expect(stats.totalPlaybooks).toBeGreaterThan(0);
      expect(stats.activePlaybooks).toBeGreaterThanOrEqual(0);
      expect(stats.totalExecutions).toBeGreaterThanOrEqual(0);
    });
  });
});

describe('Competitor Intelligence', () => {
  describe('Competitor Profiles', () => {
    it('should return all competitors', () => {
      const competitors = competitorIntelligence.getCompetitors();
      expect(competitors).toBeDefined();
      expect(competitors.length).toBeGreaterThan(0);
    });

    it('should have OneTrust competitor', () => {
      const onetrust = competitorIntelligence.getCompetitor('onetrust');
      expect(onetrust).toBeDefined();
      expect(onetrust?.name).toBe('OneTrust');
      expect(onetrust?.pricing.length).toBeGreaterThan(0);
    });

    it('should have TrustArc competitor', () => {
      const trustarc = competitorIntelligence.getCompetitor('trustarc');
      expect(trustarc).toBeDefined();
      expect(trustarc?.name).toBe('TrustArc');
    });

    it('should have LOGIK SYSTEMS profile', () => {
      const profile = competitorIntelligence.LOGIK_SYSTEMS_PROFILE;
      expect(profile).toBeDefined();
      expect(profile.name).toBe('LOGIK SYSTEMS');
      expect(profile.pricing.length).toBe(4); // 4 tiers
    });
  });

  describe('Battle Cards', () => {
    it('should return all battle cards', () => {
      const cards = competitorIntelligence.getBattleCards();
      expect(cards).toBeDefined();
      expect(cards.length).toBeGreaterThan(0);
    });

    it('should have OneTrust battle card', () => {
      const card = competitorIntelligence.getBattleCard('onetrust');
      expect(card).toBeDefined();
      expect(card?.competitorName).toBe('OneTrust');
      expect(card?.keyDifferentiators.length).toBeGreaterThan(0);
      expect(card?.objectionHandling.length).toBeGreaterThan(0);
    });

    it('should have pricing comparison in battle card', () => {
      const card = competitorIntelligence.getBattleCard('onetrust');
      expect(card?.pricingComparison).toBeDefined();
      expect(card?.pricingComparison.theirPrice).toBeDefined();
      expect(card?.pricingComparison.ourPrice).toBeDefined();
    });
  });

  describe('Competitive Analysis', () => {
    it('should return feature comparison', () => {
      const comparison = competitorIntelligence.getFeatureComparison();
      expect(comparison).toBeDefined();
      expect(comparison.length).toBeGreaterThan(0);
      
      // Check structure
      const firstFeature = comparison[0];
      expect(firstFeature.feature).toBeDefined();
      expect(firstFeature.logikSystems).toBeDefined();
      expect(firstFeature.competitors).toBeDefined();
    });

    it('should return pricing comparison', () => {
      const comparison = competitorIntelligence.getPricingComparison();
      expect(comparison).toBeDefined();
      expect(comparison.length).toBe(3); // 3 tiers compared
    });

    it('should return competitive analysis', () => {
      const analysis = competitorIntelligence.getCompetitiveAnalysis();
      expect(analysis).toBeDefined();
      expect(analysis.overallPosition).toBe('leader');
      expect(analysis.competitiveAdvantages.length).toBeGreaterThan(0);
    });

    it('should generate competitive report', () => {
      const report = competitorIntelligence.generateCompetitiveReport();
      expect(report).toBeDefined();
      expect(report).toContain('LOGIK SYSTEMS');
      expect(report).toContain('Feature-Vergleich');
      expect(report).toContain('Preisvergleich');
    });
  });
});

describe('Customer Success Workflows', () => {
  describe('CSM Team', () => {
    it('should return CSM team', () => {
      const team = customerSuccessWorkflows.getCSMTeam();
      expect(team).toBeDefined();
      expect(team.length).toBeGreaterThan(0);
    });

    it('should have CSM with correct structure', () => {
      const team = customerSuccessWorkflows.getCSMTeam();
      const csm = team[0];
      
      expect(csm.id).toBeDefined();
      expect(csm.name).toBeDefined();
      expect(csm.email).toBeDefined();
      expect(csm.role).toBeDefined();
      expect(csm.maxAccounts).toBeGreaterThan(0);
    });

    it('should have different CSM roles', () => {
      const team = customerSuccessWorkflows.getCSMTeam();
      const roles = team.map(csm => csm.role);
      
      expect(roles).toContain('csm');
      expect(roles).toContain('senior_csm');
      expect(roles).toContain('csm_manager');
    });
  });

  describe('Account Value Calculation', () => {
    it('should calculate strategic account value', () => {
      expect(customerSuccessWorkflows.calculateAccountValue(5000, 'Ultimate')).toBe('strategic');
      expect(customerSuccessWorkflows.calculateAccountValue(6000, 'Enterprise')).toBe('strategic');
    });

    it('should calculate high account value', () => {
      expect(customerSuccessWorkflows.calculateAccountValue(2500, 'Enterprise')).toBe('high');
    });

    it('should calculate medium account value', () => {
      expect(customerSuccessWorkflows.calculateAccountValue(799, 'Professional')).toBe('medium');
    });

    it('should calculate low account value', () => {
      expect(customerSuccessWorkflows.calculateAccountValue(299, 'Starter')).toBe('low');
    });
  });

  describe('Risk Level Calculation', () => {
    it('should calculate critical risk level', () => {
      expect(customerSuccessWorkflows.calculateRiskLevel(25)).toBe('critical');
    });

    it('should calculate high risk level', () => {
      expect(customerSuccessWorkflows.calculateRiskLevel(45)).toBe('high');
    });

    it('should calculate medium risk level', () => {
      expect(customerSuccessWorkflows.calculateRiskLevel(65)).toBe('medium');
    });

    it('should calculate low risk level', () => {
      expect(customerSuccessWorkflows.calculateRiskLevel(85)).toBe('low');
    });
  });

  describe('Workload Distribution', () => {
    it('should return workload distribution', () => {
      const workload = customerSuccessWorkflows.getWorkloadDistribution();
      expect(workload).toBeDefined();
      expect(workload.length).toBeGreaterThan(0);
      
      const first = workload[0];
      expect(first.csmId).toBeDefined();
      expect(first.csmName).toBeDefined();
      expect(first.currentLoad).toBeDefined();
      expect(first.maxLoad).toBeDefined();
      expect(first.utilizationPercent).toBeDefined();
    });
  });

  describe('Escalation Rules', () => {
    it('should return escalation rules', () => {
      const rules = customerSuccessWorkflows.getEscalationRules();
      expect(rules).toBeDefined();
      expect(rules.length).toBeGreaterThan(0);
    });

    it('should have critical health score escalation rule', () => {
      const rules = customerSuccessWorkflows.getEscalationRules();
      const criticalRule = rules.find(r => r.name === 'Critical Health Score');
      
      expect(criticalRule).toBeDefined();
      expect(criticalRule?.trigger.type).toBe('health_score');
      expect(criticalRule?.trigger.threshold).toBe(30);
    });

    it('should have payment failure escalation rule', () => {
      const rules = customerSuccessWorkflows.getEscalationRules();
      const paymentRule = rules.find(r => r.name === 'Payment Failure');
      
      expect(paymentRule).toBeDefined();
      expect(paymentRule?.trigger.type).toBe('payment_failed');
    });
  });

  describe('Task Management', () => {
    it('should create task', () => {
      const task = customerSuccessWorkflows.createTask({
        csmId: 'csm-001',
        customerId: 999,
        type: 'check_in',
        priority: 'medium',
        title: 'Test Task',
        description: 'Test description',
        dueDate: new Date(Date.now() + 86400000)
      });
      
      expect(task).toBeDefined();
      expect(task.id).toBeDefined();
      expect(task.status).toBe('pending');
    });

    it('should get tasks for CSM', () => {
      const tasks = customerSuccessWorkflows.getTasksForCSM('csm-001');
      expect(tasks).toBeDefined();
      expect(Array.isArray(tasks)).toBe(true);
    });

    it('should complete task', () => {
      const task = customerSuccessWorkflows.createTask({
        csmId: 'csm-002',
        customerId: 998,
        type: 'onboarding',
        priority: 'high',
        title: 'Complete Test',
        description: 'Test',
        dueDate: new Date()
      });
      
      const result = customerSuccessWorkflows.completeTask(task.id);
      expect(result).toBe(true);
    });
  });

  describe('Team Performance', () => {
    it('should return team performance metrics', () => {
      const performance = customerSuccessWorkflows.getTeamPerformance();
      expect(performance).toBeDefined();
      expect(performance.length).toBeGreaterThan(0);
      
      const metrics = performance[0];
      expect(metrics.totalAccounts).toBeDefined();
      expect(metrics.avgHealthScore).toBeDefined();
      expect(metrics.avgUtilization).toBeDefined();
    });
  });
});
