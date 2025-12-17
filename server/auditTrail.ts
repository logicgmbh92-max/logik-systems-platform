/**
 * Audit Trail Service
 * Complete change history for compliance and regulatory requirements
 */

import { db } from './db';
import { auditTrail, users, aiSystems, tenants } from '../drizzle/schema';
import { eq, and, desc, gte, lte, sql, or, like } from 'drizzle-orm';

export type AuditAction = 
  | 'create'
  | 'update'
  | 'delete'
  | 'view'
  | 'export'
  | 'approve'
  | 'reject'
  | 'submit'
  | 'archive';

export type AuditCategory = 
  | 'system_management'
  | 'compliance'
  | 'certification'
  | 'user_management'
  | 'settings'
  | 'billing'
  | 'api_access'
  | 'document'
  | 'security';

export interface AuditLogInput {
  userId: number;
  tenantId?: number;
  entityType: string;
  entityId: number;
  action: AuditAction;
  previousValue?: Record<string, unknown>;
  newValue?: Record<string, unknown>;
  changedFields?: string[];
  category: AuditCategory;
  description?: string;
  ipAddress?: string;
  userAgent?: string;
  sessionId?: string;
}

// Log an audit entry
export async function logAuditEntry(input: AuditLogInput) {
  await db.insert(auditTrail).values({
    userId: input.userId,
    tenantId: input.tenantId,
    entityType: input.entityType,
    entityId: input.entityId,
    action: input.action,
    previousValue: input.previousValue ? JSON.stringify(input.previousValue) : null,
    newValue: input.newValue ? JSON.stringify(input.newValue) : null,
    changedFields: input.changedFields ? JSON.stringify(input.changedFields) : null,
    category: input.category,
    description: input.description,
    ipAddress: input.ipAddress,
    userAgent: input.userAgent,
    sessionId: input.sessionId,
  });
}

// Get audit logs for a user
export async function getUserAuditLogs(
  userId: number,
  options?: {
    entityType?: string;
    entityId?: number;
    action?: AuditAction;
    category?: AuditCategory;
    fromDate?: Date;
    toDate?: Date;
    limit?: number;
    offset?: number;
  }
) {
  const conditions = [eq(auditTrail.userId, userId)];

  if (options?.entityType) {
    conditions.push(eq(auditTrail.entityType, options.entityType));
  }
  if (options?.entityId) {
    conditions.push(eq(auditTrail.entityId, options.entityId));
  }
  if (options?.action) {
    conditions.push(eq(auditTrail.action, options.action));
  }
  if (options?.category) {
    conditions.push(eq(auditTrail.category, options.category));
  }
  if (options?.fromDate) {
    conditions.push(gte(auditTrail.createdAt, options.fromDate));
  }
  if (options?.toDate) {
    conditions.push(lte(auditTrail.createdAt, options.toDate));
  }

  const logs = await db
    .select({
      log: auditTrail,
      user: users,
    })
    .from(auditTrail)
    .innerJoin(users, eq(auditTrail.userId, users.id))
    .where(and(...conditions))
    .orderBy(desc(auditTrail.createdAt))
    .limit(options?.limit || 100)
    .offset(options?.offset || 0);

  return logs.map(({ log, user }) => ({
    ...log,
    previousValue: log.previousValue ? JSON.parse(log.previousValue) : null,
    newValue: log.newValue ? JSON.parse(log.newValue) : null,
    changedFields: log.changedFields ? JSON.parse(log.changedFields) : null,
    userName: user.name,
    userEmail: user.email,
  }));
}

// Get audit logs for an entity
export async function getEntityAuditLogs(
  entityType: string,
  entityId: number,
  options?: {
    limit?: number;
    offset?: number;
  }
) {
  const logs = await db
    .select({
      log: auditTrail,
      user: users,
    })
    .from(auditTrail)
    .innerJoin(users, eq(auditTrail.userId, users.id))
    .where(and(
      eq(auditTrail.entityType, entityType),
      eq(auditTrail.entityId, entityId)
    ))
    .orderBy(desc(auditTrail.createdAt))
    .limit(options?.limit || 100)
    .offset(options?.offset || 0);

  return logs.map(({ log, user }) => ({
    ...log,
    previousValue: log.previousValue ? JSON.parse(log.previousValue) : null,
    newValue: log.newValue ? JSON.parse(log.newValue) : null,
    changedFields: log.changedFields ? JSON.parse(log.changedFields) : null,
    userName: user.name,
    userEmail: user.email,
  }));
}

// Get audit logs for a tenant
export async function getTenantAuditLogs(
  tenantId: number,
  options?: {
    category?: AuditCategory;
    fromDate?: Date;
    toDate?: Date;
    limit?: number;
    offset?: number;
  }
) {
  const conditions = [eq(auditTrail.tenantId, tenantId)];

  if (options?.category) {
    conditions.push(eq(auditTrail.category, options.category));
  }
  if (options?.fromDate) {
    conditions.push(gte(auditTrail.createdAt, options.fromDate));
  }
  if (options?.toDate) {
    conditions.push(lte(auditTrail.createdAt, options.toDate));
  }

  const logs = await db
    .select({
      log: auditTrail,
      user: users,
    })
    .from(auditTrail)
    .innerJoin(users, eq(auditTrail.userId, users.id))
    .where(and(...conditions))
    .orderBy(desc(auditTrail.createdAt))
    .limit(options?.limit || 100)
    .offset(options?.offset || 0);

  return logs.map(({ log, user }) => ({
    ...log,
    previousValue: log.previousValue ? JSON.parse(log.previousValue) : null,
    newValue: log.newValue ? JSON.parse(log.newValue) : null,
    changedFields: log.changedFields ? JSON.parse(log.changedFields) : null,
    userName: user.name,
    userEmail: user.email,
  }));
}

// Export audit trail as structured data
export async function exportAuditTrail(
  userId: number,
  options: {
    fromDate: Date;
    toDate: Date;
    entityTypes?: string[];
    categories?: AuditCategory[];
    format: 'json' | 'csv';
  }
) {
  const conditions = [
    eq(auditTrail.userId, userId),
    gte(auditTrail.createdAt, options.fromDate),
    lte(auditTrail.createdAt, options.toDate),
  ];

  const logs = await db
    .select({
      log: auditTrail,
      user: users,
    })
    .from(auditTrail)
    .innerJoin(users, eq(auditTrail.userId, users.id))
    .where(and(...conditions))
    .orderBy(desc(auditTrail.createdAt));

  const exportData = logs.map(({ log, user }) => ({
    id: log.id,
    timestamp: log.createdAt.toISOString(),
    user: user.name || user.email,
    userId: log.userId,
    entityType: log.entityType,
    entityId: log.entityId,
    action: log.action,
    category: log.category,
    description: log.description,
    previousValue: log.previousValue,
    newValue: log.newValue,
    changedFields: log.changedFields,
    ipAddress: log.ipAddress,
    sessionId: log.sessionId,
  }));

  if (options.format === 'csv') {
    return generateCSV(exportData);
  }

  return {
    exportDate: new Date().toISOString(),
    period: {
      from: options.fromDate.toISOString(),
      to: options.toDate.toISOString(),
    },
    totalEntries: exportData.length,
    entries: exportData,
  };
}

// Generate CSV from audit data
function generateCSV(data: Record<string, unknown>[]): string {
  if (data.length === 0) return '';

  const headers = [
    'ID',
    'Zeitstempel',
    'Benutzer',
    'Benutzer-ID',
    'Entitätstyp',
    'Entitäts-ID',
    'Aktion',
    'Kategorie',
    'Beschreibung',
    'IP-Adresse',
    'Session-ID',
  ];

  const rows = data.map(entry => [
    entry.id,
    entry.timestamp,
    entry.user,
    entry.userId,
    entry.entityType,
    entry.entityId,
    entry.action,
    entry.category,
    entry.description || '',
    entry.ipAddress || '',
    entry.sessionId || '',
  ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(','));

  return [headers.join(','), ...rows].join('\n');
}

// Get audit statistics
export async function getAuditStats(userId: number, days: number = 30) {
  const fromDate = new Date();
  fromDate.setDate(fromDate.getDate() - days);

  const [totalCount] = await db
    .select({ count: sql<number>`count(*)` })
    .from(auditTrail)
    .where(and(
      eq(auditTrail.userId, userId),
      gte(auditTrail.createdAt, fromDate)
    ));

  // Count by action
  const actionCounts = await db
    .select({
      action: auditTrail.action,
      count: sql<number>`count(*)`,
    })
    .from(auditTrail)
    .where(and(
      eq(auditTrail.userId, userId),
      gte(auditTrail.createdAt, fromDate)
    ))
    .groupBy(auditTrail.action);

  // Count by category
  const categoryCounts = await db
    .select({
      category: auditTrail.category,
      count: sql<number>`count(*)`,
    })
    .from(auditTrail)
    .where(and(
      eq(auditTrail.userId, userId),
      gte(auditTrail.createdAt, fromDate)
    ))
    .groupBy(auditTrail.category);

  // Recent activity
  const recentActivity = await db
    .select()
    .from(auditTrail)
    .where(eq(auditTrail.userId, userId))
    .orderBy(desc(auditTrail.createdAt))
    .limit(10);

  return {
    totalEntries: totalCount?.count || 0,
    period: `${days} Tage`,
    byAction: Object.fromEntries(actionCounts.map(a => [a.action, a.count])),
    byCategory: Object.fromEntries(categoryCounts.map(c => [c.category, c.count])),
    recentActivity: recentActivity.map(log => ({
      id: log.id,
      action: log.action,
      entityType: log.entityType,
      category: log.category,
      createdAt: log.createdAt,
    })),
  };
}

// Get action display name
export function getActionName(action: AuditAction): string {
  const names: Record<AuditAction, string> = {
    create: 'Erstellt',
    update: 'Aktualisiert',
    delete: 'Gelöscht',
    view: 'Angesehen',
    export: 'Exportiert',
    approve: 'Genehmigt',
    reject: 'Abgelehnt',
    submit: 'Eingereicht',
    archive: 'Archiviert',
  };
  return names[action] || action;
}

// Get category display name
export function getCategoryName(category: AuditCategory): string {
  const names: Record<AuditCategory, string> = {
    system_management: 'Systemverwaltung',
    compliance: 'Compliance',
    certification: 'Zertifizierung',
    user_management: 'Benutzerverwaltung',
    settings: 'Einstellungen',
    billing: 'Abrechnung',
    api_access: 'API-Zugriff',
    document: 'Dokument',
    security: 'Sicherheit',
  };
  return names[category] || category;
}

// Search audit logs
export async function searchAuditLogs(
  userId: number,
  searchTerm: string,
  options?: {
    limit?: number;
    offset?: number;
  }
) {
  const logs = await db
    .select({
      log: auditTrail,
      user: users,
    })
    .from(auditTrail)
    .innerJoin(users, eq(auditTrail.userId, users.id))
    .where(and(
      eq(auditTrail.userId, userId),
      or(
        like(auditTrail.entityType, `%${searchTerm}%`),
        like(auditTrail.description, `%${searchTerm}%`)
      )
    ))
    .orderBy(desc(auditTrail.createdAt))
    .limit(options?.limit || 50)
    .offset(options?.offset || 0);

  return logs.map(({ log, user }) => ({
    ...log,
    previousValue: log.previousValue ? JSON.parse(log.previousValue) : null,
    newValue: log.newValue ? JSON.parse(log.newValue) : null,
    changedFields: log.changedFields ? JSON.parse(log.changedFields) : null,
    userName: user.name,
    userEmail: user.email,
  }));
}
