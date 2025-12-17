/**
 * Customer Success Workflows Service
 * 
 * Automatische Zuweisung von CSMs basierend auf Account-Wert und Health-Score.
 * Workload-Balancing, Eskalations-Workflows und Performance-Tracking.
 */

import { db } from './db';
import { users, subscriptions } from '../drizzle/schema';
import { eq, and, desc, sql } from 'drizzle-orm';
import { notifyOwner } from './_core/notification';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

export interface CSMProfile {
  id: string;
  name: string;
  email: string;
  role: 'csm' | 'senior_csm' | 'csm_manager';
  maxAccounts: number;
  currentAccounts: number;
  specializations: string[];
  languages: string[];
  timezone: string;
  isAvailable: boolean;
  performanceScore: number; // 0-100
  assignedCustomers: number[];
}

export interface CustomerAccount {
  userId: number;
  companyName: string;
  email: string;
  tier: string;
  mrr: number;
  healthScore: number;
  assignedCsmId?: string;
  accountValue: 'low' | 'medium' | 'high' | 'strategic';
  riskLevel: 'low' | 'medium' | 'high' | 'critical';
  lastContactDate?: Date;
  nextActionDate?: Date;
  notes: string[];
}

export interface CSMTask {
  id: string;
  csmId: string;
  customerId: number;
  type: 'onboarding' | 'check_in' | 'escalation' | 'renewal' | 'upsell' | 'at_risk';
  priority: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  dueDate: Date;
  status: 'pending' | 'in_progress' | 'completed' | 'overdue';
  createdAt: Date;
  completedAt?: Date;
}

export interface EscalationRule {
  id: string;
  name: string;
  trigger: {
    type: 'health_score' | 'inactivity' | 'payment_failed' | 'support_ticket';
    threshold: number;
  };
  escalateTo: 'senior_csm' | 'csm_manager' | 'owner';
  actions: string[];
  isActive: boolean;
}

export interface CSMPerformanceMetrics {
  csmId: string;
  period: 'weekly' | 'monthly' | 'quarterly';
  metrics: {
    accountsManaged: number;
    avgHealthScore: number;
    churnRate: number;
    expansionRevenue: number;
    nps: number;
    responseTime: number; // hours
    tasksCompleted: number;
    tasksOverdue: number;
  };
}

// ============================================================================
// CSM TEAM DATABASE
// ============================================================================

let csmTeam: CSMProfile[] = [
  {
    id: 'csm-001',
    name: 'Anna Schmidt',
    email: 'anna.schmidt@logik-systems.com',
    role: 'senior_csm',
    maxAccounts: 30,
    currentAccounts: 0,
    specializations: ['Enterprise', 'Finance', 'Healthcare'],
    languages: ['German', 'English'],
    timezone: 'Europe/Berlin',
    isAvailable: true,
    performanceScore: 95,
    assignedCustomers: []
  },
  {
    id: 'csm-002',
    name: 'Michael Weber',
    email: 'michael.weber@logik-systems.com',
    role: 'csm',
    maxAccounts: 40,
    currentAccounts: 0,
    specializations: ['SMB', 'Technology', 'Manufacturing'],
    languages: ['German', 'English', 'French'],
    timezone: 'Europe/Berlin',
    isAvailable: true,
    performanceScore: 88,
    assignedCustomers: []
  },
  {
    id: 'csm-003',
    name: 'Lisa Müller',
    email: 'lisa.mueller@logik-systems.com',
    role: 'csm',
    maxAccounts: 40,
    currentAccounts: 0,
    specializations: ['Mid-Market', 'Retail', 'Automotive'],
    languages: ['German', 'English'],
    timezone: 'Europe/Berlin',
    isAvailable: true,
    performanceScore: 92,
    assignedCustomers: []
  },
  {
    id: 'csm-004',
    name: 'Thomas Bauer',
    email: 'thomas.bauer@logik-systems.com',
    role: 'csm_manager',
    maxAccounts: 15,
    currentAccounts: 0,
    specializations: ['Strategic', 'Enterprise', 'Government'],
    languages: ['German', 'English', 'Spanish'],
    timezone: 'Europe/Berlin',
    isAvailable: true,
    performanceScore: 97,
    assignedCustomers: []
  }
];

let customerAccounts: CustomerAccount[] = [];
let csmTasks: CSMTask[] = [];

// ============================================================================
// ESCALATION RULES
// ============================================================================

const ESCALATION_RULES: EscalationRule[] = [
  {
    id: 'esc-001',
    name: 'Critical Health Score',
    trigger: { type: 'health_score', threshold: 30 },
    escalateTo: 'senior_csm',
    actions: ['Immediate outreach', 'Executive sponsor notification', 'Recovery plan creation'],
    isActive: true
  },
  {
    id: 'esc-002',
    name: 'Extended Inactivity',
    trigger: { type: 'inactivity', threshold: 14 }, // days
    escalateTo: 'senior_csm',
    actions: ['Check-in call', 'Usage review', 'Re-engagement campaign'],
    isActive: true
  },
  {
    id: 'esc-003',
    name: 'Payment Failure',
    trigger: { type: 'payment_failed', threshold: 1 },
    escalateTo: 'csm_manager',
    actions: ['Payment recovery outreach', 'Alternative payment options', 'Grace period discussion'],
    isActive: true
  },
  {
    id: 'esc-004',
    name: 'Strategic Account Risk',
    trigger: { type: 'health_score', threshold: 50 },
    escalateTo: 'owner',
    actions: ['Executive escalation', 'Custom retention offer', 'On-site meeting'],
    isActive: true
  }
];

// ============================================================================
// CSM ASSIGNMENT ALGORITHM
// ============================================================================

export function calculateAccountValue(mrr: number, tier: string): CustomerAccount['accountValue'] {
  if (tier === 'Ultimate' || mrr >= 5000) return 'strategic';
  if (tier === 'Enterprise' || mrr >= 2000) return 'high';
  if (tier === 'Professional' || mrr >= 500) return 'medium';
  return 'low';
}

export function calculateRiskLevel(healthScore: number): CustomerAccount['riskLevel'] {
  if (healthScore < 30) return 'critical';
  if (healthScore < 50) return 'high';
  if (healthScore < 70) return 'medium';
  return 'low';
}

export function findBestCSM(account: CustomerAccount): CSMProfile | null {
  // Filter available CSMs with capacity
  const availableCSMs = csmTeam.filter(csm => 
    csm.isAvailable && 
    csm.currentAccounts < csm.maxAccounts
  );
  
  if (availableCSMs.length === 0) return null;
  
  // Score each CSM based on multiple factors
  const scoredCSMs = availableCSMs.map(csm => {
    let score = 0;
    
    // 1. Account value matching (strategic accounts need senior CSMs)
    if (account.accountValue === 'strategic' && csm.role === 'csm_manager') {
      score += 30;
    } else if (account.accountValue === 'high' && csm.role === 'senior_csm') {
      score += 25;
    } else if (account.accountValue === 'medium' && csm.role === 'csm') {
      score += 20;
    } else if (account.accountValue === 'low' && csm.role === 'csm') {
      score += 15;
    }
    
    // 2. Workload balance (prefer CSMs with more capacity)
    const capacityRatio = 1 - (csm.currentAccounts / csm.maxAccounts);
    score += capacityRatio * 20;
    
    // 3. Performance score
    score += (csm.performanceScore / 100) * 20;
    
    // 4. Risk level matching (high-risk accounts need experienced CSMs)
    if (account.riskLevel === 'critical' && csm.role !== 'csm') {
      score += 15;
    } else if (account.riskLevel === 'high' && csm.performanceScore > 90) {
      score += 10;
    }
    
    // 5. Language match (German is primary)
    if (csm.languages.includes('German')) {
      score += 10;
    }
    
    return { csm, score };
  });
  
  // Sort by score and return best match
  scoredCSMs.sort((a, b) => b.score - a.score);
  return scoredCSMs[0]?.csm || null;
}

export async function assignCSMToCustomer(
  userId: number,
  healthScore: number
): Promise<{ success: boolean; csmId?: string; csmName?: string; reason?: string }> {
  try {
    // Get user and subscription info
    const userResult = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email
      })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);
    
    if (!userResult.length) {
      return { success: false, reason: 'User not found' };
    }
    
    const subResult = await db
      .select({
        tier: subscriptions.tier,
        amount: subscriptions.amount
      })
      .from(subscriptions)
      .where(and(
        eq(subscriptions.userId, userId),
        eq(subscriptions.status, 'active')
      ))
      .limit(1);
    
    const tier = subResult[0]?.tier || 'Starter';
    const mrr = subResult[0]?.amount || 299;
    
    // Create customer account profile
    const account: CustomerAccount = {
      userId,
      companyName: userResult[0].name || 'Unknown',
      email: userResult[0].email || '',
      tier,
      mrr,
      healthScore,
      accountValue: calculateAccountValue(mrr, tier),
      riskLevel: calculateRiskLevel(healthScore),
      notes: []
    };
    
    // Find best CSM
    const bestCSM = findBestCSM(account);
    
    if (!bestCSM) {
      return { success: false, reason: 'No available CSM with capacity' };
    }
    
    // Assign CSM
    account.assignedCsmId = bestCSM.id;
    bestCSM.currentAccounts++;
    bestCSM.assignedCustomers.push(userId);
    
    // Store account
    const existingIndex = customerAccounts.findIndex(a => a.userId === userId);
    if (existingIndex >= 0) {
      customerAccounts[existingIndex] = account;
    } else {
      customerAccounts.push(account);
    }
    
    // Create initial task
    createTask({
      csmId: bestCSM.id,
      customerId: userId,
      type: 'onboarding',
      priority: account.accountValue === 'strategic' ? 'high' : 'medium',
      title: `Onboarding: ${account.companyName}`,
      description: `Neuer Kunde zugewiesen. Account Value: ${account.accountValue}, Health Score: ${healthScore}`,
      dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000) // Tomorrow
    });
    
    console.log(`[CSM] Assigned ${bestCSM.name} to customer ${userId} (${account.companyName})`);
    
    return {
      success: true,
      csmId: bestCSM.id,
      csmName: bestCSM.name
    };
    
  } catch (error) {
    console.error('[CSM] Assignment error:', error);
    return { success: false, reason: 'Internal error' };
  }
}

// ============================================================================
// TASK MANAGEMENT
// ============================================================================

export function createTask(params: {
  csmId: string;
  customerId: number;
  type: CSMTask['type'];
  priority: CSMTask['priority'];
  title: string;
  description: string;
  dueDate: Date;
}): CSMTask {
  const task: CSMTask = {
    id: `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    ...params,
    status: 'pending',
    createdAt: new Date()
  };
  
  csmTasks.push(task);
  console.log(`[CSM] Task created: ${task.title}`);
  
  return task;
}

export function getTasksForCSM(csmId: string): CSMTask[] {
  return csmTasks
    .filter(t => t.csmId === csmId)
    .sort((a, b) => {
      // Sort by priority first, then by due date
      const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
      if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
        return priorityOrder[a.priority] - priorityOrder[b.priority];
      }
      return a.dueDate.getTime() - b.dueDate.getTime();
    });
}

export function completeTask(taskId: string): boolean {
  const task = csmTasks.find(t => t.id === taskId);
  if (!task) return false;
  
  task.status = 'completed';
  task.completedAt = new Date();
  return true;
}

export function getOverdueTasks(): CSMTask[] {
  const now = new Date();
  return csmTasks.filter(t => 
    t.status === 'pending' && 
    t.dueDate < now
  );
}

// ============================================================================
// ESCALATION WORKFLOWS
// ============================================================================

export async function checkEscalations(
  userId: number,
  healthScore: number,
  inactivityDays?: number,
  paymentFailed?: boolean
): Promise<{ escalated: boolean; escalateTo?: string; actions?: string[] }> {
  const account = customerAccounts.find(a => a.userId === userId);
  if (!account) return { escalated: false };
  
  for (const rule of ESCALATION_RULES) {
    if (!rule.isActive) continue;
    
    let shouldEscalate = false;
    
    switch (rule.trigger.type) {
      case 'health_score':
        if (healthScore <= rule.trigger.threshold) {
          // Only escalate strategic/high value accounts to owner
          if (rule.escalateTo === 'owner' && 
              (account.accountValue === 'strategic' || account.accountValue === 'high')) {
            shouldEscalate = true;
          } else if (rule.escalateTo !== 'owner') {
            shouldEscalate = true;
          }
        }
        break;
      
      case 'inactivity':
        if (inactivityDays && inactivityDays >= rule.trigger.threshold) {
          shouldEscalate = true;
        }
        break;
      
      case 'payment_failed':
        if (paymentFailed) {
          shouldEscalate = true;
        }
        break;
    }
    
    if (shouldEscalate) {
      // Find escalation target
      let targetCSM: CSMProfile | undefined;
      
      if (rule.escalateTo === 'owner') {
        // Notify owner directly
        await notifyOwner({
          title: `🚨 Eskalation: ${account.companyName}`,
          content: `Kunde erfordert Executive Attention.\n\nHealth Score: ${healthScore}\nAccount Value: ${account.accountValue}\nAktionen: ${rule.actions.join(', ')}`
        });
      } else {
        targetCSM = csmTeam.find(csm => 
          csm.role === rule.escalateTo && csm.isAvailable
        );
        
        if (targetCSM) {
          // Create escalation task
          createTask({
            csmId: targetCSM.id,
            customerId: userId,
            type: 'escalation',
            priority: 'critical',
            title: `ESKALATION: ${account.companyName}`,
            description: `Regel: ${rule.name}\nAktionen: ${rule.actions.join(', ')}`,
            dueDate: new Date(Date.now() + 4 * 60 * 60 * 1000) // 4 hours
          });
        }
      }
      
      console.log(`[CSM] Escalation triggered: ${rule.name} for customer ${userId}`);
      
      return {
        escalated: true,
        escalateTo: rule.escalateTo,
        actions: rule.actions
      };
    }
  }
  
  return { escalated: false };
}

// ============================================================================
// WORKLOAD BALANCING
// ============================================================================

export function getWorkloadDistribution(): {
  csmId: string;
  csmName: string;
  role: string;
  currentLoad: number;
  maxLoad: number;
  utilizationPercent: number;
  strategicAccounts: number;
  atRiskAccounts: number;
}[] {
  return csmTeam.map(csm => {
    const accounts = customerAccounts.filter(a => a.assignedCsmId === csm.id);
    
    return {
      csmId: csm.id,
      csmName: csm.name,
      role: csm.role,
      currentLoad: csm.currentAccounts,
      maxLoad: csm.maxAccounts,
      utilizationPercent: Math.round((csm.currentAccounts / csm.maxAccounts) * 100),
      strategicAccounts: accounts.filter(a => a.accountValue === 'strategic').length,
      atRiskAccounts: accounts.filter(a => a.riskLevel === 'critical' || a.riskLevel === 'high').length
    };
  });
}

export function rebalanceWorkload(): {
  reassignments: { customerId: number; fromCsm: string; toCsm: string }[];
} {
  const reassignments: { customerId: number; fromCsm: string; toCsm: string }[] = [];
  
  // Find overloaded CSMs
  const overloadedCSMs = csmTeam.filter(csm => 
    csm.currentAccounts > csm.maxAccounts * 0.9
  );
  
  // Find underloaded CSMs
  const underloadedCSMs = csmTeam.filter(csm => 
    csm.currentAccounts < csm.maxAccounts * 0.5 && csm.isAvailable
  );
  
  for (const overloaded of overloadedCSMs) {
    // Get low-value accounts that can be reassigned
    const reassignableAccounts = customerAccounts
      .filter(a => 
        a.assignedCsmId === overloaded.id && 
        a.accountValue === 'low' &&
        a.riskLevel === 'low'
      )
      .slice(0, 5); // Max 5 reassignments per CSM
    
    for (const account of reassignableAccounts) {
      const targetCSM = underloadedCSMs.find(csm => 
        csm.currentAccounts < csm.maxAccounts
      );
      
      if (targetCSM) {
        // Reassign
        account.assignedCsmId = targetCSM.id;
        overloaded.currentAccounts--;
        targetCSM.currentAccounts++;
        
        reassignments.push({
          customerId: account.userId,
          fromCsm: overloaded.name,
          toCsm: targetCSM.name
        });
      }
    }
  }
  
  if (reassignments.length > 0) {
    console.log(`[CSM] Workload rebalanced: ${reassignments.length} accounts reassigned`);
  }
  
  return { reassignments };
}

// ============================================================================
// PERFORMANCE TRACKING
// ============================================================================

export function getCSMPerformance(csmId: string): CSMPerformanceMetrics | null {
  const csm = csmTeam.find(c => c.id === csmId);
  if (!csm) return null;
  
  const accounts = customerAccounts.filter(a => a.assignedCsmId === csmId);
  const tasks = csmTasks.filter(t => t.csmId === csmId);
  
  const completedTasks = tasks.filter(t => t.status === 'completed');
  const overdueTasks = tasks.filter(t => 
    t.status === 'pending' && t.dueDate < new Date()
  );
  
  const avgHealthScore = accounts.length > 0
    ? accounts.reduce((sum, a) => sum + a.healthScore, 0) / accounts.length
    : 0;
  
  return {
    csmId,
    period: 'monthly',
    metrics: {
      accountsManaged: accounts.length,
      avgHealthScore: Math.round(avgHealthScore),
      churnRate: 0, // Would calculate from historical data
      expansionRevenue: 0, // Would calculate from upsells
      nps: 0, // Would calculate from surveys
      responseTime: 4, // Average hours
      tasksCompleted: completedTasks.length,
      tasksOverdue: overdueTasks.length
    }
  };
}

export function getTeamPerformance(): {
  totalAccounts: number;
  avgHealthScore: number;
  avgUtilization: number;
  totalTasks: number;
  completedTasks: number;
  overdueTasks: number;
  topPerformer: { name: string; score: number };
}[] {
  const totalAccounts = customerAccounts.length;
  const avgHealthScore = totalAccounts > 0
    ? customerAccounts.reduce((sum, a) => sum + a.healthScore, 0) / totalAccounts
    : 0;
  
  const avgUtilization = csmTeam.reduce((sum, csm) => 
    sum + (csm.currentAccounts / csm.maxAccounts), 0
  ) / csmTeam.length * 100;
  
  const totalTasks = csmTasks.length;
  const completedTasks = csmTasks.filter(t => t.status === 'completed').length;
  const overdueTasks = csmTasks.filter(t => 
    t.status === 'pending' && t.dueDate < new Date()
  ).length;
  
  const topPerformer = csmTeam.reduce((best, csm) => 
    csm.performanceScore > best.score ? { name: csm.name, score: csm.performanceScore } : best,
    { name: '', score: 0 }
  );
  
  return [{
    totalAccounts,
    avgHealthScore: Math.round(avgHealthScore),
    avgUtilization: Math.round(avgUtilization),
    totalTasks,
    completedTasks,
    overdueTasks,
    topPerformer
  }];
}

// ============================================================================
// GETTERS
// ============================================================================

export function getCSMTeam(): CSMProfile[] {
  return csmTeam;
}

export function getCSM(id: string): CSMProfile | undefined {
  return csmTeam.find(c => c.id === id);
}

export function getCustomerAccounts(): CustomerAccount[] {
  return customerAccounts;
}

export function getCustomerAccount(userId: number): CustomerAccount | undefined {
  return customerAccounts.find(a => a.userId === userId);
}

export function getAllTasks(): CSMTask[] {
  return csmTasks;
}

export function getEscalationRules(): EscalationRule[] {
  return ESCALATION_RULES;
}

// ============================================================================
// SCHEDULER
// ============================================================================

export async function runCSMWorkflowScheduler(): Promise<void> {
  console.log('[CSMWorkflow] Running scheduled tasks...');
  
  try {
    // 1. Check for overdue tasks
    const overdue = getOverdueTasks();
    if (overdue.length > 0) {
      console.log(`[CSMWorkflow] ${overdue.length} overdue tasks found`);
      // Mark as overdue
      overdue.forEach(task => {
        task.status = 'overdue';
      });
    }
    
    // 2. Rebalance workload if needed
    const { reassignments } = rebalanceWorkload();
    if (reassignments.length > 0) {
      console.log(`[CSMWorkflow] ${reassignments.length} accounts rebalanced`);
    }
    
    // 3. Check escalations for at-risk accounts
    const atRiskAccounts = customerAccounts.filter(a => 
      a.riskLevel === 'critical' || a.riskLevel === 'high'
    );
    
    for (const account of atRiskAccounts) {
      await checkEscalations(account.userId, account.healthScore);
    }
    
    console.log('[CSMWorkflow] Scheduled tasks completed');
    
  } catch (error) {
    console.error('[CSMWorkflow] Scheduler error:', error);
  }
}

export function initializeCSMWorkflowScheduler(): void {
  // Run every hour
  setInterval(runCSMWorkflowScheduler, 60 * 60 * 1000);
  console.log('[CSMWorkflow] Scheduler initialized - Running every hour');
}
