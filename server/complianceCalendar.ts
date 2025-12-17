/**
 * Compliance Calendar Service
 * Manage deadlines, reminders and recurring compliance tasks
 */

import { db } from './db';
import { complianceDeadlines, aiSystems, users } from '../drizzle/schema';
import { eq, and, lte, gte, desc, asc, sql } from 'drizzle-orm';
import { sendToUser } from './pushNotifications';

export type DeadlineType = 
  | 'certification_renewal'
  | 'audit_due'
  | 'documentation_update'
  | 'risk_assessment_review'
  | 'incident_report'
  | 'regulatory_deadline'
  | 'custom';

export type RecurringInterval = 'monthly' | 'quarterly' | 'semi_annual' | 'annual';

export interface CreateDeadlineInput {
  userId: number;
  aiSystemId?: number;
  title: string;
  description?: string;
  deadlineType: DeadlineType;
  dueDate: Date;
  reminderDays?: number;
  isRecurring?: boolean;
  recurringInterval?: RecurringInterval;
  priority?: 'low' | 'medium' | 'high' | 'critical';
}

// Create a new deadline
export async function createDeadline(input: CreateDeadlineInput) {
  const [deadline] = await db.insert(complianceDeadlines).values({
    userId: input.userId,
    aiSystemId: input.aiSystemId,
    title: input.title,
    description: input.description,
    deadlineType: input.deadlineType,
    dueDate: input.dueDate,
    reminderDays: input.reminderDays || 7,
    isRecurring: input.isRecurring || false,
    recurringInterval: input.recurringInterval,
    priority: input.priority || 'medium',
    status: 'pending',
  }).$returningId();

  return deadline;
}

// Get all deadlines for a user
export async function getUserDeadlines(userId: number, options?: {
  status?: 'pending' | 'completed' | 'overdue' | 'cancelled';
  aiSystemId?: number;
  fromDate?: Date;
  toDate?: Date;
}) {
  let query = db
    .select({
      deadline: complianceDeadlines,
      aiSystem: aiSystems,
    })
    .from(complianceDeadlines)
    .leftJoin(aiSystems, eq(complianceDeadlines.aiSystemId, aiSystems.id))
    .where(eq(complianceDeadlines.userId, userId))
    .$dynamic();

  const conditions = [eq(complianceDeadlines.userId, userId)];

  if (options?.status) {
    conditions.push(eq(complianceDeadlines.status, options.status));
  }
  if (options?.aiSystemId) {
    conditions.push(eq(complianceDeadlines.aiSystemId, options.aiSystemId));
  }
  if (options?.fromDate) {
    conditions.push(gte(complianceDeadlines.dueDate, options.fromDate));
  }
  if (options?.toDate) {
    conditions.push(lte(complianceDeadlines.dueDate, options.toDate));
  }

  return db
    .select({
      deadline: complianceDeadlines,
      aiSystem: aiSystems,
    })
    .from(complianceDeadlines)
    .leftJoin(aiSystems, eq(complianceDeadlines.aiSystemId, aiSystems.id))
    .where(and(...conditions))
    .orderBy(asc(complianceDeadlines.dueDate));
}

// Get upcoming deadlines (next N days)
export async function getUpcomingDeadlines(userId: number, days: number = 30) {
  const now = new Date();
  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + days);

  return db
    .select({
      deadline: complianceDeadlines,
      aiSystem: aiSystems,
    })
    .from(complianceDeadlines)
    .leftJoin(aiSystems, eq(complianceDeadlines.aiSystemId, aiSystems.id))
    .where(and(
      eq(complianceDeadlines.userId, userId),
      eq(complianceDeadlines.status, 'pending'),
      gte(complianceDeadlines.dueDate, now),
      lte(complianceDeadlines.dueDate, futureDate)
    ))
    .orderBy(asc(complianceDeadlines.dueDate));
}

// Get overdue deadlines
export async function getOverdueDeadlines(userId: number) {
  const now = new Date();

  return db
    .select({
      deadline: complianceDeadlines,
      aiSystem: aiSystems,
    })
    .from(complianceDeadlines)
    .leftJoin(aiSystems, eq(complianceDeadlines.aiSystemId, aiSystems.id))
    .where(and(
      eq(complianceDeadlines.userId, userId),
      eq(complianceDeadlines.status, 'pending'),
      lte(complianceDeadlines.dueDate, now)
    ))
    .orderBy(asc(complianceDeadlines.dueDate));
}

// Mark deadline as completed
export async function completeDeadline(deadlineId: number, userId: number) {
  const [deadline] = await db
    .select()
    .from(complianceDeadlines)
    .where(and(
      eq(complianceDeadlines.id, deadlineId),
      eq(complianceDeadlines.userId, userId)
    ))
    .limit(1);

  if (!deadline) {
    throw new Error('Deadline not found');
  }

  await db
    .update(complianceDeadlines)
    .set({
      status: 'completed',
      completedAt: new Date(),
    })
    .where(eq(complianceDeadlines.id, deadlineId));

  // If recurring, create next occurrence
  if (deadline.isRecurring && deadline.recurringInterval) {
    const nextDueDate = calculateNextDueDate(deadline.dueDate, deadline.recurringInterval);
    
    await createDeadline({
      userId: deadline.userId,
      aiSystemId: deadline.aiSystemId || undefined,
      title: deadline.title,
      description: deadline.description || undefined,
      deadlineType: deadline.deadlineType,
      dueDate: nextDueDate,
      reminderDays: deadline.reminderDays,
      isRecurring: true,
      recurringInterval: deadline.recurringInterval,
      priority: deadline.priority,
    });
  }

  return { success: true };
}

// Calculate next due date for recurring deadlines
function calculateNextDueDate(currentDate: Date, interval: RecurringInterval): Date {
  const next = new Date(currentDate);
  
  switch (interval) {
    case 'monthly':
      next.setMonth(next.getMonth() + 1);
      break;
    case 'quarterly':
      next.setMonth(next.getMonth() + 3);
      break;
    case 'semi_annual':
      next.setMonth(next.getMonth() + 6);
      break;
    case 'annual':
      next.setFullYear(next.getFullYear() + 1);
      break;
  }
  
  return next;
}

// Update deadline
export async function updateDeadline(
  deadlineId: number,
  userId: number,
  updates: Partial<{
    title: string;
    description: string;
    dueDate: Date;
    reminderDays: number;
    priority: 'low' | 'medium' | 'high' | 'critical';
    status: 'pending' | 'completed' | 'overdue' | 'cancelled';
  }>
) {
  await db
    .update(complianceDeadlines)
    .set(updates)
    .where(and(
      eq(complianceDeadlines.id, deadlineId),
      eq(complianceDeadlines.userId, userId)
    ));

  return { success: true };
}

// Delete deadline
export async function deleteDeadline(deadlineId: number, userId: number) {
  await db
    .delete(complianceDeadlines)
    .where(and(
      eq(complianceDeadlines.id, deadlineId),
      eq(complianceDeadlines.userId, userId)
    ));

  return { success: true };
}

// Check and send reminders for upcoming deadlines
export async function sendDeadlineReminders() {
  const now = new Date();
  
  // Get all pending deadlines
  const deadlines = await db
    .select({
      deadline: complianceDeadlines,
      user: users,
    })
    .from(complianceDeadlines)
    .innerJoin(users, eq(complianceDeadlines.userId, users.id))
    .where(eq(complianceDeadlines.status, 'pending'));

  let remindersSent = 0;

  for (const { deadline, user } of deadlines) {
    const daysUntilDue = Math.ceil(
      (deadline.dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
    );

    // Check if we should send a reminder
    if (daysUntilDue === deadline.reminderDays || daysUntilDue === 1 || daysUntilDue === 0) {
      try {
        await sendToUser(user.id, {
          type: 'compliance_alert',
          title: daysUntilDue === 0 
            ? `⚠️ Frist heute: ${deadline.title}`
            : `📅 Erinnerung: ${deadline.title}`,
          body: daysUntilDue === 0
            ? 'Diese Compliance-Frist läuft heute ab!'
            : `Noch ${daysUntilDue} Tag(e) bis zur Frist.`,
          url: '/dashboard/calendar',
        });
        remindersSent++;
      } catch (e) {
        // Ignore notification errors
      }
    }

    // Mark as overdue if past due date
    if (daysUntilDue < 0 && deadline.status === 'pending') {
      await db
        .update(complianceDeadlines)
        .set({ status: 'overdue' })
        .where(eq(complianceDeadlines.id, deadline.id));
    }
  }

  return { remindersSent };
}

// Get calendar summary for dashboard
export async function getCalendarSummary(userId: number) {
  const now = new Date();
  const thirtyDaysFromNow = new Date();
  thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);

  const [upcoming] = await db
    .select({ count: sql<number>`count(*)` })
    .from(complianceDeadlines)
    .where(and(
      eq(complianceDeadlines.userId, userId),
      eq(complianceDeadlines.status, 'pending'),
      gte(complianceDeadlines.dueDate, now),
      lte(complianceDeadlines.dueDate, thirtyDaysFromNow)
    ));

  const [overdue] = await db
    .select({ count: sql<number>`count(*)` })
    .from(complianceDeadlines)
    .where(and(
      eq(complianceDeadlines.userId, userId),
      eq(complianceDeadlines.status, 'overdue')
    ));

  const [completed] = await db
    .select({ count: sql<number>`count(*)` })
    .from(complianceDeadlines)
    .where(and(
      eq(complianceDeadlines.userId, userId),
      eq(complianceDeadlines.status, 'completed')
    ));

  const nextDeadline = await db
    .select()
    .from(complianceDeadlines)
    .where(and(
      eq(complianceDeadlines.userId, userId),
      eq(complianceDeadlines.status, 'pending'),
      gte(complianceDeadlines.dueDate, now)
    ))
    .orderBy(asc(complianceDeadlines.dueDate))
    .limit(1);

  return {
    upcomingCount: upcoming?.count || 0,
    overdueCount: overdue?.count || 0,
    completedCount: completed?.count || 0,
    nextDeadline: nextDeadline[0] || null,
  };
}

// Get deadline type display name
export function getDeadlineTypeName(type: DeadlineType): string {
  const names: Record<DeadlineType, string> = {
    certification_renewal: 'Zertifizierungserneuerung',
    audit_due: 'Audit fällig',
    documentation_update: 'Dokumentationsaktualisierung',
    risk_assessment_review: 'Risikobewertungs-Review',
    incident_report: 'Vorfallbericht',
    regulatory_deadline: 'Regulatorische Frist',
    custom: 'Benutzerdefiniert',
  };
  return names[type] || type;
}
