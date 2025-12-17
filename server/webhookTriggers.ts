/**
 * WEBHOOK TRIGGERS - Event-Driven Automation System
 * Automatic actions triggered by customer events
 * MAXIMUM AGGRESSIVE MODE - Instant response to every opportunity
 */

import { getSwarmAgents, executeAgentAction, makeSwarmDecision } from "./agiSwarmCore";
import { launchCampaign, initiateReferralCascade } from "./exponentialMarketing";

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

export type TriggerEvent = 
  | 'new_lead'
  | 'signup'
  | 'trial_started'
  | 'trial_expiring'
  | 'trial_expired'
  | 'subscription_created'
  | 'subscription_upgraded'
  | 'subscription_downgraded'
  | 'subscription_cancelled'
  | 'payment_success'
  | 'payment_failed'
  | 'feature_used'
  | 'inactivity_detected'
  | 'churn_risk_high'
  | 'health_score_drop'
  | 'expansion_opportunity'
  | 'referral_made'
  | 'support_ticket_created'
  | 'demo_requested'
  | 'pricing_page_viewed';

export interface WebhookTrigger {
  id: string;
  event: TriggerEvent;
  name: string;
  description: string;
  actions: TriggerAction[];
  conditions: TriggerCondition[];
  isActive: boolean;
  priority: 'low' | 'medium' | 'high' | 'critical';
  cooldownMinutes: number;
  lastTriggered?: Date;
  triggerCount: number;
  successCount: number;
}

export interface TriggerAction {
  id: string;
  type: 'email' | 'sms' | 'slack' | 'assign_csm' | 'create_task' | 'launch_campaign' | 'adjust_pricing' | 'agi_decision';
  config: Record<string, any>;
  delayMinutes: number;
  condition?: string;
}

export interface TriggerCondition {
  field: string;
  operator: 'equals' | 'not_equals' | 'greater_than' | 'less_than' | 'contains' | 'in';
  value: any;
}

export interface TriggerExecution {
  id: string;
  triggerId: string;
  event: TriggerEvent;
  payload: Record<string, any>;
  actions: { actionId: string; status: 'pending' | 'executing' | 'completed' | 'failed'; result?: any }[];
  startedAt: Date;
  completedAt?: Date;
  success: boolean;
}

export interface EventPayload {
  event: TriggerEvent;
  userId?: number;
  email?: string;
  data: Record<string, any>;
  timestamp: Date;
  source: string;
}

// ============================================================================
// WEBHOOK TRIGGERS ENGINE
// ============================================================================

class WebhookTriggersEngine {
  private triggers: WebhookTrigger[] = [];
  private executions: TriggerExecution[] = [];
  private eventQueue: EventPayload[] = [];
  private isProcessing = false;

  constructor() {
    this.initializeTriggers();
    console.log('[WEBHOOK TRIGGERS] ⚡ Engine initialized - AGGRESSIVE MODE');
  }

  private initializeTriggers(): void {
    this.triggers = [
      // NEW LEAD → INSTANT QUALIFICATION
      {
        id: 'trigger_new_lead',
        event: 'new_lead',
        name: 'New Lead → Instant Qualification',
        description: 'Immediately qualify and score new leads, assign to sales',
        actions: [
          { id: 'action_1', type: 'agi_decision', config: { agent: 'LEAD_HUNTER', action: 'qualify_lead' }, delayMinutes: 0 },
          { id: 'action_2', type: 'email', config: { template: 'lead_welcome', subject: 'Welcome to LOGIK SYSTEMS' }, delayMinutes: 1 },
          { id: 'action_3', type: 'create_task', config: { type: 'follow_up', priority: 'high' }, delayMinutes: 5 },
          { id: 'action_4', type: 'slack', config: { channel: 'sales', message: 'New qualified lead!' }, delayMinutes: 0 }
        ],
        conditions: [],
        isActive: true,
        priority: 'critical',
        cooldownMinutes: 0,
        triggerCount: 0,
        successCount: 0
      },

      // SIGNUP → ONBOARDING SEQUENCE
      {
        id: 'trigger_signup',
        event: 'signup',
        name: 'Signup → Aggressive Onboarding',
        description: 'Start aggressive onboarding sequence to maximize activation',
        actions: [
          { id: 'action_1', type: 'email', config: { template: 'welcome_series_1', subject: 'Welcome! Let\'s get started' }, delayMinutes: 0 },
          { id: 'action_2', type: 'agi_decision', config: { agent: 'CONVERSION_OPTIMIZER', action: 'personalize_onboarding' }, delayMinutes: 5 },
          { id: 'action_3', type: 'email', config: { template: 'welcome_series_2', subject: 'Quick win: Your first AI system' }, delayMinutes: 60 },
          { id: 'action_4', type: 'email', config: { template: 'welcome_series_3', subject: 'Pro tip: Automate your compliance' }, delayMinutes: 1440 },
          { id: 'action_5', type: 'assign_csm', config: { tier: 'onboarding' }, delayMinutes: 0 }
        ],
        conditions: [],
        isActive: true,
        priority: 'high',
        cooldownMinutes: 0,
        triggerCount: 0,
        successCount: 0
      },

      // TRIAL EXPIRING → CONVERSION PUSH
      {
        id: 'trigger_trial_expiring',
        event: 'trial_expiring',
        name: 'Trial Expiring → Conversion Push',
        description: 'Aggressive conversion sequence for expiring trials',
        actions: [
          { id: 'action_1', type: 'email', config: { template: 'trial_expiring_3days', subject: '⏰ Your trial ends in 3 days' }, delayMinutes: 0 },
          { id: 'action_2', type: 'agi_decision', config: { agent: 'CONVERSION_OPTIMIZER', action: 'generate_offer' }, delayMinutes: 5 },
          { id: 'action_3', type: 'email', config: { template: 'trial_expiring_1day', subject: '🔥 Last chance: 20% off today only' }, delayMinutes: 2880 },
          { id: 'action_4', type: 'create_task', config: { type: 'call_trial', priority: 'critical' }, delayMinutes: 0 }
        ],
        conditions: [{ field: 'daysRemaining', operator: 'less_than', value: 4 }],
        isActive: true,
        priority: 'critical',
        cooldownMinutes: 1440,
        triggerCount: 0,
        successCount: 0
      },

      // CHURN RISK → RETENTION ACTION
      {
        id: 'trigger_churn_risk',
        event: 'churn_risk_high',
        name: 'Churn Risk → Immediate Retention',
        description: 'Trigger retention playbook for high churn risk customers',
        actions: [
          { id: 'action_1', type: 'agi_decision', config: { agent: 'RETENTION_GUARDIAN', action: 'analyze_churn_reason' }, delayMinutes: 0 },
          { id: 'action_2', type: 'assign_csm', config: { tier: 'retention_specialist' }, delayMinutes: 0 },
          { id: 'action_3', type: 'email', config: { template: 'retention_offer', subject: 'We miss you! Special offer inside' }, delayMinutes: 30 },
          { id: 'action_4', type: 'create_task', config: { type: 'retention_call', priority: 'critical' }, delayMinutes: 0 },
          { id: 'action_5', type: 'slack', config: { channel: 'retention', message: '🚨 High churn risk detected!' }, delayMinutes: 0 }
        ],
        conditions: [{ field: 'churnRisk', operator: 'greater_than', value: 0.5 }],
        isActive: true,
        priority: 'critical',
        cooldownMinutes: 60,
        triggerCount: 0,
        successCount: 0
      },

      // PAYMENT SUCCESS → UPSELL
      {
        id: 'trigger_payment_success',
        event: 'payment_success',
        name: 'Payment Success → Upsell Opportunity',
        description: 'Identify upsell opportunities after successful payment',
        actions: [
          { id: 'action_1', type: 'email', config: { template: 'payment_confirmation', subject: 'Payment confirmed ✓' }, delayMinutes: 0 },
          { id: 'action_2', type: 'agi_decision', config: { agent: 'EXPANSION_ARCHITECT', action: 'identify_upsell' }, delayMinutes: 60 },
          { id: 'action_3', type: 'launch_campaign', config: { type: 'referral_cascade', target: 'happy_customer' }, delayMinutes: 1440 }
        ],
        conditions: [],
        isActive: true,
        priority: 'medium',
        cooldownMinutes: 0,
        triggerCount: 0,
        successCount: 0
      },

      // INACTIVITY → RE-ENGAGEMENT
      {
        id: 'trigger_inactivity',
        event: 'inactivity_detected',
        name: 'Inactivity → Re-engagement Campaign',
        description: 'Re-engage inactive users before they churn',
        actions: [
          { id: 'action_1', type: 'email', config: { template: 'reengagement_1', subject: 'We noticed you\'ve been away...' }, delayMinutes: 0 },
          { id: 'action_2', type: 'agi_decision', config: { agent: 'RETENTION_GUARDIAN', action: 'personalize_reengagement' }, delayMinutes: 30 },
          { id: 'action_3', type: 'email', config: { template: 'reengagement_2', subject: 'New features you\'re missing!' }, delayMinutes: 2880 },
          { id: 'action_4', type: 'create_task', config: { type: 'reengagement_call', priority: 'high' }, delayMinutes: 4320 }
        ],
        conditions: [{ field: 'inactiveDays', operator: 'greater_than', value: 7 }],
        isActive: true,
        priority: 'high',
        cooldownMinutes: 10080,
        triggerCount: 0,
        successCount: 0
      },

      // DEMO REQUESTED → FAST RESPONSE
      {
        id: 'trigger_demo_requested',
        event: 'demo_requested',
        name: 'Demo Request → Lightning Response',
        description: 'Respond to demo requests within minutes',
        actions: [
          { id: 'action_1', type: 'email', config: { template: 'demo_confirmation', subject: 'Your demo is confirmed!' }, delayMinutes: 0 },
          { id: 'action_2', type: 'slack', config: { channel: 'sales', message: '🎯 New demo request - respond NOW!' }, delayMinutes: 0 },
          { id: 'action_3', type: 'agi_decision', config: { agent: 'SALES_DOMINATOR', action: 'prepare_demo' }, delayMinutes: 5 },
          { id: 'action_4', type: 'create_task', config: { type: 'demo_prep', priority: 'critical' }, delayMinutes: 0 }
        ],
        conditions: [],
        isActive: true,
        priority: 'critical',
        cooldownMinutes: 0,
        triggerCount: 0,
        successCount: 0
      },

      // PRICING PAGE VIEWED → CONVERSION NUDGE
      {
        id: 'trigger_pricing_viewed',
        event: 'pricing_page_viewed',
        name: 'Pricing Page → Conversion Nudge',
        description: 'Nudge users who viewed pricing but didn\'t convert',
        actions: [
          { id: 'action_1', type: 'agi_decision', config: { agent: 'CONVERSION_OPTIMIZER', action: 'analyze_intent' }, delayMinutes: 5 },
          { id: 'action_2', type: 'email', config: { template: 'pricing_followup', subject: 'Questions about our pricing?' }, delayMinutes: 60 },
          { id: 'action_3', type: 'launch_campaign', config: { type: 'retargeting', audience: 'pricing_viewers' }, delayMinutes: 120 }
        ],
        conditions: [{ field: 'viewCount', operator: 'greater_than', value: 2 }],
        isActive: true,
        priority: 'high',
        cooldownMinutes: 1440,
        triggerCount: 0,
        successCount: 0
      },

      // EXPANSION OPPORTUNITY → UPSELL CAMPAIGN
      {
        id: 'trigger_expansion',
        event: 'expansion_opportunity',
        name: 'Expansion Opportunity → Upsell Campaign',
        description: 'Launch targeted upsell campaign for expansion opportunities',
        actions: [
          { id: 'action_1', type: 'agi_decision', config: { agent: 'EXPANSION_ARCHITECT', action: 'design_offer' }, delayMinutes: 0 },
          { id: 'action_2', type: 'email', config: { template: 'upsell_offer', subject: 'Unlock more power for your team' }, delayMinutes: 30 },
          { id: 'action_3', type: 'assign_csm', config: { tier: 'expansion_specialist' }, delayMinutes: 0 },
          { id: 'action_4', type: 'create_task', config: { type: 'expansion_call', priority: 'high' }, delayMinutes: 60 }
        ],
        conditions: [{ field: 'expansionPotential', operator: 'greater_than', value: 0.6 }],
        isActive: true,
        priority: 'high',
        cooldownMinutes: 2880,
        triggerCount: 0,
        successCount: 0
      },

      // REFERRAL MADE → AMPLIFY
      {
        id: 'trigger_referral',
        event: 'referral_made',
        name: 'Referral Made → Amplify & Reward',
        description: 'Reward referrers and amplify viral loop',
        actions: [
          { id: 'action_1', type: 'email', config: { template: 'referral_thank_you', subject: '🎉 Thanks for referring!' }, delayMinutes: 0 },
          { id: 'action_2', type: 'agi_decision', config: { agent: 'GROWTH_HACKER', action: 'amplify_referral' }, delayMinutes: 5 },
          { id: 'action_3', type: 'launch_campaign', config: { type: 'referral_cascade', initiator: 'referrer' }, delayMinutes: 30 }
        ],
        conditions: [],
        isActive: true,
        priority: 'high',
        cooldownMinutes: 0,
        triggerCount: 0,
        successCount: 0
      }
    ];
  }

  // ============================================================================
  // EVENT PROCESSING
  // ============================================================================

  async processEvent(payload: EventPayload): Promise<TriggerExecution | null> {
    const trigger = this.triggers.find(t => 
      t.event === payload.event && 
      t.isActive && 
      this.checkConditions(t.conditions, payload.data) &&
      this.checkCooldown(t)
    );

    if (!trigger) {
      console.log(`[WEBHOOK TRIGGERS] No active trigger for event: ${payload.event}`);
      return null;
    }

    console.log(`[WEBHOOK TRIGGERS] ⚡ Executing trigger: ${trigger.name}`);

    const execution: TriggerExecution = {
      id: `exec_${Date.now()}`,
      triggerId: trigger.id,
      event: payload.event,
      payload: payload.data,
      actions: trigger.actions.map(a => ({ actionId: a.id, status: 'pending' as const })),
      startedAt: new Date(),
      success: false
    };

    // Execute actions
    for (const action of trigger.actions) {
      const actionExec = execution.actions.find(a => a.actionId === action.id);
      if (!actionExec) continue;

      try {
        actionExec.status = 'executing';
        
        // Delay if needed
        if (action.delayMinutes > 0) {
          await this.scheduleAction(action, payload, action.delayMinutes);
          actionExec.status = 'completed';
          actionExec.result = { scheduled: true, delayMinutes: action.delayMinutes };
          continue;
        }

        const result = await this.executeAction(action, payload);
        actionExec.status = 'completed';
        actionExec.result = result;
      } catch (error) {
        actionExec.status = 'failed';
        actionExec.result = { error: String(error) };
      }
    }

    execution.completedAt = new Date();
    execution.success = execution.actions.every(a => a.status === 'completed');

    // Update trigger stats
    trigger.triggerCount++;
    if (execution.success) trigger.successCount++;
    trigger.lastTriggered = new Date();

    this.executions.push(execution);

    console.log(`[WEBHOOK TRIGGERS] ✅ Trigger executed: ${trigger.name} - Success: ${execution.success}`);

    return execution;
  }

  private checkConditions(conditions: TriggerCondition[], data: Record<string, any>): boolean {
    if (conditions.length === 0) return true;

    return conditions.every(condition => {
      const value = data[condition.field];
      switch (condition.operator) {
        case 'equals': return value === condition.value;
        case 'not_equals': return value !== condition.value;
        case 'greater_than': return value > condition.value;
        case 'less_than': return value < condition.value;
        case 'contains': return String(value).includes(condition.value);
        case 'in': return Array.isArray(condition.value) && condition.value.includes(value);
        default: return true;
      }
    });
  }

  private checkCooldown(trigger: WebhookTrigger): boolean {
    if (!trigger.lastTriggered || trigger.cooldownMinutes === 0) return true;
    const cooldownMs = trigger.cooldownMinutes * 60 * 1000;
    return Date.now() - trigger.lastTriggered.getTime() > cooldownMs;
  }

  private async scheduleAction(action: TriggerAction, payload: EventPayload, delayMinutes: number): Promise<void> {
    // In production, this would use a job queue like Bull or Agenda
    console.log(`[WEBHOOK TRIGGERS] 📅 Scheduled action ${action.type} for ${delayMinutes} minutes`);
  }

  private async executeAction(action: TriggerAction, payload: EventPayload): Promise<any> {
    switch (action.type) {
      case 'email':
        return this.sendEmail(action.config, payload);
      
      case 'slack':
        return this.sendSlackNotification(action.config, payload);
      
      case 'assign_csm':
        return this.assignCSM(action.config, payload);
      
      case 'create_task':
        return this.createTask(action.config, payload);
      
      case 'launch_campaign':
        return this.launchCampaignAction(action.config, payload);
      
      case 'agi_decision':
        return this.triggerAGIDecision(action.config, payload);
      
      case 'adjust_pricing':
        return this.adjustPricing(action.config, payload);
      
      default:
        return { executed: true, type: action.type };
    }
  }

  // ============================================================================
  // ACTION IMPLEMENTATIONS
  // ============================================================================

  private async sendEmail(config: Record<string, any>, payload: EventPayload): Promise<any> {
    console.log(`[WEBHOOK TRIGGERS] 📧 Sending email: ${config.template} to ${payload.email}`);
    return { sent: true, template: config.template, recipient: payload.email };
  }

  private async sendSlackNotification(config: Record<string, any>, payload: EventPayload): Promise<any> {
    console.log(`[WEBHOOK TRIGGERS] 💬 Slack notification to #${config.channel}: ${config.message}`);
    return { sent: true, channel: config.channel };
  }

  private async assignCSM(config: Record<string, any>, payload: EventPayload): Promise<any> {
    console.log(`[WEBHOOK TRIGGERS] 👤 Assigning CSM tier: ${config.tier} to user ${payload.userId}`);
    return { assigned: true, tier: config.tier, userId: payload.userId };
  }

  private async createTask(config: Record<string, any>, payload: EventPayload): Promise<any> {
    console.log(`[WEBHOOK TRIGGERS] 📋 Creating task: ${config.type} with priority ${config.priority}`);
    return { created: true, type: config.type, priority: config.priority };
  }

  private async launchCampaignAction(config: Record<string, any>, payload: EventPayload): Promise<any> {
    console.log(`[WEBHOOK TRIGGERS] 🚀 Launching campaign: ${config.type}`);
    
    if (config.type === 'referral_cascade' && payload.userId) {
      await initiateReferralCascade(String(payload.userId));
    } else {
      await launchCampaign(`Auto: ${config.type}`, 'viral_loop');
    }
    
    return { launched: true, type: config.type };
  }

  private async triggerAGIDecision(config: Record<string, any>, payload: EventPayload): Promise<any> {
    console.log(`[WEBHOOK TRIGGERS] 🤖 AGI Decision: ${config.agent} - ${config.action}`);
    
    const agents = getSwarmAgents();
    const agent = agents.find((a: any) => a.role === config.agent);
    
    if (agent) {
      const result = await executeAgentAction(agent.id, config.action);
      return { agiExecuted: true, agent: config.agent, result };
    }
    
    // Fallback to swarm decision
    const decision = await makeSwarmDecision(
      config.action,
      10000,
      'webhook_trigger'
    );
    
    return { agiExecuted: true, decision };
  }

  private async adjustPricing(config: Record<string, any>, payload: EventPayload): Promise<any> {
    console.log(`[WEBHOOK TRIGGERS] 💰 Adjusting pricing: ${JSON.stringify(config)}`);
    return { adjusted: true, config };
  }

  // ============================================================================
  // PUBLIC API
  // ============================================================================

  getTriggers(): WebhookTrigger[] {
    return [...this.triggers];
  }

  getTrigger(id: string): WebhookTrigger | undefined {
    return this.triggers.find(t => t.id === id);
  }

  getExecutions(limit: number = 50): TriggerExecution[] {
    return this.executions.slice(-limit);
  }

  toggleTrigger(id: string): WebhookTrigger | null {
    const trigger = this.triggers.find(t => t.id === id);
    if (trigger) {
      trigger.isActive = !trigger.isActive;
      console.log(`[WEBHOOK TRIGGERS] Trigger ${id} is now ${trigger.isActive ? 'ACTIVE' : 'INACTIVE'}`);
    }
    return trigger || null;
  }

  getStats(): {
    totalTriggers: number;
    activeTriggers: number;
    totalExecutions: number;
    successRate: number;
    topTriggers: { id: string; name: string; count: number }[];
  } {
    const activeTriggers = this.triggers.filter(t => t.isActive).length;
    const totalExecutions = this.executions.length;
    const successfulExecutions = this.executions.filter(e => e.success).length;
    
    const topTriggers = this.triggers
      .sort((a, b) => b.triggerCount - a.triggerCount)
      .slice(0, 5)
      .map(t => ({ id: t.id, name: t.name, count: t.triggerCount }));

    return {
      totalTriggers: this.triggers.length,
      activeTriggers,
      totalExecutions,
      successRate: totalExecutions > 0 ? successfulExecutions / totalExecutions : 0,
      topTriggers
    };
  }
}

// Singleton instance
export const webhookTriggers = new WebhookTriggersEngine();

// Export functions for tRPC
export function getWebhookTriggers() {
  return webhookTriggers.getTriggers();
}

export function getWebhookTrigger(id: string) {
  return webhookTriggers.getTrigger(id);
}

export function getWebhookExecutions(limit?: number) {
  return webhookTriggers.getExecutions(limit);
}

export function toggleWebhookTrigger(id: string) {
  return webhookTriggers.toggleTrigger(id);
}

export function getWebhookStats() {
  return webhookTriggers.getStats();
}

export async function fireWebhookEvent(payload: EventPayload) {
  return webhookTriggers.processEvent(payload);
}

// Convenience functions for common events
export async function onNewLead(email: string, data: Record<string, any>) {
  return webhookTriggers.processEvent({
    event: 'new_lead',
    email,
    data,
    timestamp: new Date(),
    source: 'api'
  });
}

export async function onSignup(userId: number, email: string, data: Record<string, any>) {
  return webhookTriggers.processEvent({
    event: 'signup',
    userId,
    email,
    data,
    timestamp: new Date(),
    source: 'api'
  });
}

export async function onTrialExpiring(userId: number, email: string, daysRemaining: number) {
  return webhookTriggers.processEvent({
    event: 'trial_expiring',
    userId,
    email,
    data: { daysRemaining },
    timestamp: new Date(),
    source: 'scheduler'
  });
}

export async function onChurnRiskHigh(userId: number, email: string, churnRisk: number) {
  return webhookTriggers.processEvent({
    event: 'churn_risk_high',
    userId,
    email,
    data: { churnRisk },
    timestamp: new Date(),
    source: 'analytics'
  });
}

export async function onPaymentSuccess(userId: number, email: string, amount: number) {
  return webhookTriggers.processEvent({
    event: 'payment_success',
    userId,
    email,
    data: { amount },
    timestamp: new Date(),
    source: 'stripe'
  });
}

export async function onDemoRequested(email: string, company: string, data: Record<string, any>) {
  return webhookTriggers.processEvent({
    event: 'demo_requested',
    email,
    data: { company, ...data },
    timestamp: new Date(),
    source: 'website'
  });
}
