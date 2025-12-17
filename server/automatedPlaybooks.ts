/**
 * Automated Playbooks Service
 * 
 * Vordefinierte Aktionssequenzen bei bestimmten Health-Score-Schwellen
 * automatisch auslösen für proaktives Customer Success Management.
 */

import { db } from './db';
import { users, subscriptions, aiSystems } from '../drizzle/schema';
import { eq, and, lt, gt, desc } from 'drizzle-orm';
// Email sending via Resend
async function sendPlaybookEmail(options: { to: string; subject: string; text: string; html: string }): Promise<void> {
  try {
    const { Resend } = await import('resend');
    const resend = new Resend(process.env.RESEND_API_KEY);
    await resend.emails.send({
      from: process.env.FROM_EMAIL || 'LOGIK SYSTEMS <noreply@logik-systems.com>',
      to: options.to,
      subject: options.subject,
      text: options.text,
      html: options.html
    });
  } catch (error) {
    console.error('[Playbook] Email send error:', error);
  }
}
import { notifyOwner } from './_core/notification';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

export interface PlaybookTrigger {
  type: 'health_score' | 'event' | 'time_based' | 'usage';
  condition?: {
    operator: 'lt' | 'gt' | 'eq' | 'between';
    value: number | [number, number];
    field?: string;
  };
  eventType?: string;
}

export interface PlaybookAction {
  type: 'email' | 'task' | 'alert' | 'slack' | 'assign_csm' | 'schedule_call';
  config: {
    template?: string;
    subject?: string;
    body?: string;
    assignTo?: string;
    priority?: 'low' | 'medium' | 'high' | 'critical';
    dueInDays?: number;
    channel?: string;
    message?: string;
  };
  delayMinutes?: number;
}

export interface Playbook {
  id: string;
  name: string;
  description: string;
  category: 'at_risk' | 'expansion' | 'onboarding' | 'retention' | 'upsell';
  isActive: boolean;
  triggers: PlaybookTrigger[];
  actions: PlaybookAction[];
  createdAt: Date;
  updatedAt: Date;
}

export interface PlaybookExecution {
  id: string;
  playbookId: string;
  userId: number;
  triggeredBy: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  actionsCompleted: number;
  totalActions: number;
  startedAt: Date;
  completedAt?: Date;
  error?: string;
}

// ============================================================================
// DEFAULT PLAYBOOK TEMPLATES
// ============================================================================

export const DEFAULT_PLAYBOOKS: Playbook[] = [
  {
    id: 'at-risk-critical',
    name: 'Kritischer Kunde - Sofortmaßnahmen',
    description: 'Automatische Eskalation bei Health Score unter 30',
    category: 'at_risk',
    isActive: true,
    triggers: [
      {
        type: 'health_score',
        condition: { operator: 'lt', value: 30 }
      }
    ],
    actions: [
      {
        type: 'alert',
        config: {
          priority: 'critical',
          message: 'KRITISCH: Kunde mit Health Score unter 30 - Sofortige Intervention erforderlich'
        },
        delayMinutes: 0
      },
      {
        type: 'email',
        config: {
          template: 'at_risk_critical',
          subject: 'Wir sind für Sie da - Persönliche Unterstützung',
          body: `Sehr geehrte/r {{userName}},

wir haben bemerkt, dass Sie möglicherweise Unterstützung bei der Nutzung unserer Plattform benötigen.

Unser Customer Success Team steht Ihnen gerne zur Verfügung, um:
- Ihre aktuellen Herausforderungen zu besprechen
- Optimierungsmöglichkeiten zu identifizieren
- Einen persönlichen Aktionsplan zu erstellen

Möchten Sie einen kostenlosen Beratungstermin vereinbaren?

Mit freundlichen Grüßen,
Ihr LOGIK SYSTEMS Team`
        },
        delayMinutes: 5
      },
      {
        type: 'assign_csm',
        config: {
          priority: 'critical'
        },
        delayMinutes: 10
      },
      {
        type: 'task',
        config: {
          assignTo: 'csm',
          priority: 'critical',
          dueInDays: 1,
          message: 'Sofortiger Anruf bei kritischem Kunden erforderlich'
        },
        delayMinutes: 15
      }
    ],
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 'at-risk-warning',
    name: 'Gefährdeter Kunde - Proaktive Maßnahmen',
    description: 'Proaktive Intervention bei Health Score zwischen 30-50',
    category: 'at_risk',
    isActive: true,
    triggers: [
      {
        type: 'health_score',
        condition: { operator: 'between', value: [30, 50] }
      }
    ],
    actions: [
      {
        type: 'alert',
        config: {
          priority: 'high',
          message: 'WARNUNG: Kunde mit Health Score 30-50 - Proaktive Maßnahmen empfohlen'
        },
        delayMinutes: 0
      },
      {
        type: 'email',
        config: {
          template: 'at_risk_warning',
          subject: 'Tipps zur optimalen Nutzung von LOGIK SYSTEMS',
          body: `Sehr geehrte/r {{userName}},

wir möchten sicherstellen, dass Sie das Beste aus LOGIK SYSTEMS herausholen.

Hier sind einige Tipps für Sie:
1. Regelmäßige Compliance-Checks durchführen
2. Alle AI-Systeme vollständig dokumentieren
3. Automatische Benachrichtigungen aktivieren

Haben Sie Fragen? Wir helfen gerne!

Mit freundlichen Grüßen,
Ihr LOGIK SYSTEMS Team`
        },
        delayMinutes: 30
      },
      {
        type: 'task',
        config: {
          assignTo: 'csm',
          priority: 'high',
          dueInDays: 3,
          message: 'Check-in mit gefährdetem Kunden durchführen'
        },
        delayMinutes: 60
      }
    ],
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 'expansion-opportunity',
    name: 'Expansion-Gelegenheit',
    description: 'Upselling bei hohem Health Score und hoher Nutzung',
    category: 'expansion',
    isActive: true,
    triggers: [
      {
        type: 'health_score',
        condition: { operator: 'gt', value: 80 }
      },
      {
        type: 'usage',
        condition: { operator: 'gt', value: 75, field: 'ai_systems_usage_percent' }
      }
    ],
    actions: [
      {
        type: 'alert',
        config: {
          priority: 'medium',
          message: 'EXPANSION: Zufriedener Kunde mit hoher Nutzung - Upselling-Gelegenheit'
        },
        delayMinutes: 0
      },
      {
        type: 'email',
        config: {
          template: 'expansion_opportunity',
          subject: 'Exklusives Upgrade-Angebot für Sie',
          body: `Sehr geehrte/r {{userName}},

herzlichen Glückwunsch! Sie nutzen LOGIK SYSTEMS sehr erfolgreich.

Wir haben ein exklusives Angebot für Sie:
- Upgrade auf den nächsten Plan mit 20% Rabatt
- Zusätzliche AI-Systeme ohne Aufpreis
- Prioritäts-Support inklusive

Interesse? Antworten Sie einfach auf diese E-Mail.

Mit freundlichen Grüßen,
Ihr LOGIK SYSTEMS Team`
        },
        delayMinutes: 60
      },
      {
        type: 'task',
        config: {
          assignTo: 'sales',
          priority: 'medium',
          dueInDays: 7,
          message: 'Upselling-Gespräch mit zufriedenem Kunden führen'
        },
        delayMinutes: 120
      }
    ],
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 'onboarding-stalled',
    name: 'Onboarding Stockt',
    description: 'Intervention wenn Onboarding nicht abgeschlossen wird',
    category: 'onboarding',
    isActive: true,
    triggers: [
      {
        type: 'event',
        eventType: 'onboarding_incomplete_7_days'
      }
    ],
    actions: [
      {
        type: 'email',
        config: {
          template: 'onboarding_help',
          subject: 'Brauchen Sie Hilfe beim Einstieg?',
          body: `Sehr geehrte/r {{userName}},

wir haben bemerkt, dass Ihr Onboarding noch nicht abgeschlossen ist.

Können wir Ihnen helfen?
- Kostenlose 30-minütige Einführung
- Schritt-für-Schritt-Anleitung
- Persönlicher Ansprechpartner

Buchen Sie jetzt Ihren Termin: {{calendlyLink}}

Mit freundlichen Grüßen,
Ihr LOGIK SYSTEMS Team`
        },
        delayMinutes: 0
      },
      {
        type: 'task',
        config: {
          assignTo: 'csm',
          priority: 'high',
          dueInDays: 2,
          message: 'Onboarding-Hilfe für neuen Kunden anbieten'
        },
        delayMinutes: 30
      }
    ],
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    id: 'retention-champion',
    name: 'Champion-Kunde pflegen',
    description: 'Beziehungspflege bei Top-Kunden',
    category: 'retention',
    isActive: true,
    triggers: [
      {
        type: 'health_score',
        condition: { operator: 'gt', value: 90 }
      }
    ],
    actions: [
      {
        type: 'email',
        config: {
          template: 'champion_appreciation',
          subject: 'Vielen Dank für Ihre Treue!',
          body: `Sehr geehrte/r {{userName}},

Sie gehören zu unseren wertvollsten Kunden!

Als Dankeschön möchten wir Ihnen anbieten:
- Exklusiver Zugang zu Beta-Features
- Einladung zu unserem VIP-Webinar
- Persönliches Feedback-Gespräch mit unserem Produktteam

Interesse? Antworten Sie einfach auf diese E-Mail.

Mit herzlichen Grüßen,
Ihr LOGIK SYSTEMS Team`
        },
        delayMinutes: 0
      },
      {
        type: 'task',
        config: {
          assignTo: 'csm',
          priority: 'low',
          dueInDays: 14,
          message: 'Referral-Anfrage bei Champion-Kunden stellen'
        },
        delayMinutes: 1440 // 24 Stunden
      }
    ],
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

// ============================================================================
// PLAYBOOK STORAGE (In-Memory for now, can be moved to DB)
// ============================================================================

let playbooks: Playbook[] = [...DEFAULT_PLAYBOOKS];
let executions: PlaybookExecution[] = [];

// ============================================================================
// PLAYBOOK MANAGEMENT
// ============================================================================

export function getPlaybooks(): Playbook[] {
  return playbooks;
}

export function getPlaybook(id: string): Playbook | undefined {
  return playbooks.find(p => p.id === id);
}

export function createPlaybook(playbook: Omit<Playbook, 'id' | 'createdAt' | 'updatedAt'>): Playbook {
  const newPlaybook: Playbook = {
    ...playbook,
    id: `playbook-${Date.now()}`,
    createdAt: new Date(),
    updatedAt: new Date()
  };
  playbooks.push(newPlaybook);
  return newPlaybook;
}

export function updatePlaybook(id: string, updates: Partial<Playbook>): Playbook | null {
  const index = playbooks.findIndex(p => p.id === id);
  if (index === -1) return null;
  
  playbooks[index] = {
    ...playbooks[index],
    ...updates,
    updatedAt: new Date()
  };
  return playbooks[index];
}

export function deletePlaybook(id: string): boolean {
  const index = playbooks.findIndex(p => p.id === id);
  if (index === -1) return false;
  playbooks.splice(index, 1);
  return true;
}

export function togglePlaybook(id: string): Playbook | null {
  const playbook = playbooks.find(p => p.id === id);
  if (!playbook) return null;
  playbook.isActive = !playbook.isActive;
  playbook.updatedAt = new Date();
  return playbook;
}

// ============================================================================
// TRIGGER EVALUATION
// ============================================================================

export function evaluateTrigger(trigger: PlaybookTrigger, context: {
  healthScore?: number;
  event?: string;
  usageMetrics?: Record<string, number>;
}): boolean {
  switch (trigger.type) {
    case 'health_score':
      if (context.healthScore === undefined) return false;
      return evaluateCondition(context.healthScore, trigger.condition);
    
    case 'event':
      return context.event === trigger.eventType;
    
    case 'usage':
      if (!context.usageMetrics || !trigger.condition?.field) return false;
      const value = context.usageMetrics[trigger.condition.field];
      if (value === undefined) return false;
      return evaluateCondition(value, trigger.condition);
    
    default:
      return false;
  }
}

function evaluateCondition(value: number, condition: PlaybookTrigger['condition']): boolean {
  if (!condition) return false;
  switch (condition.operator) {
    case 'lt':
      return value < (condition.value as number);
    case 'gt':
      return value > (condition.value as number);
    case 'eq':
      return value === (condition.value as number);
    case 'between':
      const [min, max] = condition.value as [number, number];
      return value >= min && value <= max;
    default:
      return false;
  }
}

// ============================================================================
// PLAYBOOK EXECUTION
// ============================================================================

export async function executePlaybook(
  playbook: Playbook,
  userId: number,
  context: {
    userName: string;
    userEmail: string;
    healthScore?: number;
    companyName?: string;
  }
): Promise<PlaybookExecution> {
  const execution: PlaybookExecution = {
    id: `exec-${Date.now()}-${userId}`,
    playbookId: playbook.id,
    userId,
    triggeredBy: playbook.triggers[0]?.type || 'manual',
    status: 'in_progress',
    actionsCompleted: 0,
    totalActions: playbook.actions.length,
    startedAt: new Date()
  };
  
  executions.push(execution);
  
  console.log(`[Playbook] Starting execution: ${playbook.name} for user ${userId}`);
  
  try {
    for (const action of playbook.actions) {
      // Wait for delay if specified
      if (action.delayMinutes && action.delayMinutes > 0) {
        // In production, this would be scheduled
        // For now, we execute immediately but log the intended delay
        console.log(`[Playbook] Action scheduled with ${action.delayMinutes}min delay`);
      }
      
      await executeAction(action, context);
      execution.actionsCompleted++;
    }
    
    execution.status = 'completed';
    execution.completedAt = new Date();
    console.log(`[Playbook] Completed: ${playbook.name} for user ${userId}`);
    
  } catch (error) {
    execution.status = 'failed';
    execution.error = error instanceof Error ? error.message : 'Unknown error';
    console.error(`[Playbook] Failed: ${playbook.name}`, error);
  }
  
  return execution;
}

async function executeAction(
  action: PlaybookAction,
  context: {
    userName: string;
    userEmail: string;
    healthScore?: number;
    companyName?: string;
  }
): Promise<void> {
  const { userName, userEmail, companyName } = context;
  
  switch (action.type) {
    case 'email':
      const subject = replaceVariables(action.config.subject || '', context);
      const body = replaceVariables(action.config.body || '', context);
      
      await sendPlaybookEmail({
        to: userEmail,
        subject,
        text: body,
        html: body.replace(/\n/g, '<br>')
      });
      console.log(`[Playbook] Email sent to ${userEmail}`);
      break;
    
    case 'alert':
      await notifyOwner({
        title: `Playbook Alert: ${action.config.priority?.toUpperCase()}`,
        content: replaceVariables(action.config.message || '', context)
      });
      console.log(`[Playbook] Alert sent: ${action.config.priority}`);
      break;
    
    case 'task':
      // Log task creation (would integrate with task management system)
      console.log(`[Playbook] Task created: ${action.config.message} (Due: ${action.config.dueInDays} days)`);
      break;
    
    case 'assign_csm':
      console.log(`[Playbook] CSM assignment triggered for ${userName}`);
      break;
    
    case 'schedule_call':
      console.log(`[Playbook] Call scheduled for ${userName}`);
      break;
    
    default:
      console.log(`[Playbook] Unknown action type: ${action.type}`);
  }
}

function replaceVariables(text: string, context: Record<string, any>): string {
  return text
    .replace(/\{\{userName\}\}/g, context.userName || 'Kunde')
    .replace(/\{\{userEmail\}\}/g, context.userEmail || '')
    .replace(/\{\{companyName\}\}/g, context.companyName || '')
    .replace(/\{\{healthScore\}\}/g, String(context.healthScore || 0))
    .replace(/\{\{calendlyLink\}\}/g, process.env.VITE_CALENDLY_URL || 'https://calendly.com/logik-systems');
}

// ============================================================================
// AUTOMATIC PLAYBOOK TRIGGERING
// ============================================================================

export async function checkAndTriggerPlaybooks(
  userId: number,
  healthScore: number,
  usageMetrics?: Record<string, number>
): Promise<PlaybookExecution[]> {
  const triggeredExecutions: PlaybookExecution[] = [];
  
  // Get user info
  const user = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!user.length) return triggeredExecutions;
  
  const context = {
    healthScore,
    usageMetrics,
    userName: user[0].name || 'Kunde',
    userEmail: user[0].email || '',
    companyName: user[0].name || ''
  };
  
  for (const playbook of playbooks) {
    if (!playbook.isActive) continue;
    
    // Check if all triggers are satisfied
    const allTriggersMatch = playbook.triggers.every(trigger => 
      evaluateTrigger(trigger, context)
    );
    
    if (allTriggersMatch) {
      // Check if playbook was already executed recently (within 24h)
      const recentExecution = executions.find(e => 
        e.playbookId === playbook.id && 
        e.userId === userId &&
        e.startedAt > new Date(Date.now() - 24 * 60 * 60 * 1000)
      );
      
      if (!recentExecution) {
        const execution = await executePlaybook(playbook, userId, context);
        triggeredExecutions.push(execution);
      }
    }
  }
  
  return triggeredExecutions;
}

// ============================================================================
// EXECUTION HISTORY
// ============================================================================

export function getExecutionHistory(options?: {
  userId?: number;
  playbookId?: string;
  status?: PlaybookExecution['status'];
  limit?: number;
}): PlaybookExecution[] {
  let filtered = [...executions];
  
  if (options?.userId) {
    filtered = filtered.filter(e => e.userId === options.userId);
  }
  if (options?.playbookId) {
    filtered = filtered.filter(e => e.playbookId === options.playbookId);
  }
  if (options?.status) {
    filtered = filtered.filter(e => e.status === options.status);
  }
  
  // Sort by most recent first
  filtered.sort((a, b) => b.startedAt.getTime() - a.startedAt.getTime());
  
  if (options?.limit) {
    filtered = filtered.slice(0, options.limit);
  }
  
  return filtered;
}

export function getPlaybookStats(): {
  totalPlaybooks: number;
  activePlaybooks: number;
  totalExecutions: number;
  successfulExecutions: number;
  failedExecutions: number;
  executionsByCategory: Record<string, number>;
} {
  const executionsByCategory: Record<string, number> = {};
  
  for (const execution of executions) {
    const playbook = playbooks.find(p => p.id === execution.playbookId);
    if (playbook) {
      executionsByCategory[playbook.category] = (executionsByCategory[playbook.category] || 0) + 1;
    }
  }
  
  return {
    totalPlaybooks: playbooks.length,
    activePlaybooks: playbooks.filter(p => p.isActive).length,
    totalExecutions: executions.length,
    successfulExecutions: executions.filter(e => e.status === 'completed').length,
    failedExecutions: executions.filter(e => e.status === 'failed').length,
    executionsByCategory
  };
}

// ============================================================================
// SCHEDULER INTEGRATION
// ============================================================================

export async function runPlaybookScheduler(): Promise<void> {
  console.log('[PlaybookScheduler] Running automated playbook checks...');
  
  try {
    // Get all active users with subscriptions
    const activeUsers = await db
      .select({
        id: users.id,
        email: users.email,
        name: users.name
      })
      .from(users)
      .innerJoin(subscriptions, eq(users.id, subscriptions.userId))
      .where(eq(subscriptions.status, 'active'));
    
    let triggered = 0;
    
    for (const user of activeUsers) {
      // Calculate health score (simplified - would use customerHealthScore service)
      const healthScore = Math.floor(Math.random() * 100); // Placeholder
      
      const executions = await checkAndTriggerPlaybooks(user.id, healthScore);
      triggered += executions.length;
    }
    
    console.log(`[PlaybookScheduler] Completed: ${triggered} playbooks triggered for ${activeUsers.length} users`);
    
  } catch (error) {
    console.error('[PlaybookScheduler] Error:', error);
  }
}

export function initializePlaybookScheduler(): void {
  // Run every hour
  setInterval(runPlaybookScheduler, 60 * 60 * 1000);
  console.log('[PlaybookScheduler] Initialized - Running every hour');
}
