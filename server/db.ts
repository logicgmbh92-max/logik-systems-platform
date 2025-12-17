import { eq, and, desc, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import * as schema from "../drizzle/schema";
import {
  InsertUser,
  users,
  subscriptions,
  aiSystems,
  complianceChecks,
  alerts,
  auditReports,
  apiKeys,
  payments,
  regulatoryUpdates,
  knowledgeGraph,
  complianceRules,
  learningJournal,
  contactInquiries,
  contactActivityLog,
  blogPosts,
  type Subscription,
  type AiSystem,
  type ComplianceCheck,
  type Alert,
  type AuditReport,
  type ApiKey,
  type Payment,
  type RegulatoryUpdate,
  type KnowledgeGraphEntity,
  type ComplianceRule,
  type LearningJournalEntry,
  type ContactInquiry,
  type InsertContactInquiry,
  type ContactActivityLog,
  type InsertContactActivityLog,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// Export synchronous db instance for AGI modules
export const db = drizzle(process.env.DATABASE_URL || "", { schema, mode: "default" });

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod", "companyName", "industry", "phoneNumber"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = "admin";
      updateSet.role = "admin";
    }
    if (user.companySize !== undefined) {
      values.companySize = user.companySize;
      updateSet.companySize = user.companySize;
    }
    if (user.onboardingCompleted !== undefined) {
      values.onboardingCompleted = user.onboardingCompleted;
      updateSet.onboardingCompleted = user.onboardingCompleted;
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateUserOnboarding(userId: number, data: { companyName?: string; companySize?: "1-50" | "51-200" | "201-1000" | "1000+"; industry?: string; phoneNumber?: string }) {
  const db = await getDb();
  if (!db) return;

  await db.update(users).set({ ...data, onboardingCompleted: true }).where(eq(users.id, userId));
}

// Subscription queries
export async function getUserSubscription(userId: number): Promise<Subscription | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(subscriptions).where(eq(subscriptions.userId, userId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getSubscriptionByStripeId(stripeSubscriptionId: string): Promise<Subscription | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(subscriptions).where(eq(subscriptions.stripeSubscriptionId, stripeSubscriptionId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createSubscription(data: typeof subscriptions.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(subscriptions).values(data);
  return result;
}

export async function updateSubscription(id: number, data: Partial<Subscription>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(subscriptions).set(data).where(eq(subscriptions.id, id));
}

export async function getAllSubscriptions() {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(subscriptions).orderBy(desc(subscriptions.createdAt));
}

export async function getAllActiveSubscriptions() {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(subscriptions).where(eq(subscriptions.status, "active")).orderBy(desc(subscriptions.createdAt));
}

// AI Systems queries
export async function getUserAiSystems(userId: number): Promise<AiSystem[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(aiSystems).where(eq(aiSystems.userId, userId)).orderBy(desc(aiSystems.createdAt));
}

export async function getAiSystemById(id: number, userId: number): Promise<AiSystem | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(aiSystems).where(and(eq(aiSystems.id, id), eq(aiSystems.userId, userId))).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createAiSystem(data: typeof aiSystems.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(aiSystems).values(data);
  return result;
}

export async function updateAiSystem(id: number, userId: number, data: Partial<AiSystem>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(aiSystems).set(data).where(and(eq(aiSystems.id, id), eq(aiSystems.userId, userId)));
}

export async function deleteAiSystem(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(aiSystems).where(and(eq(aiSystems.id, id), eq(aiSystems.userId, userId)));
}

export async function getAiSystemsCount(userId: number): Promise<number> {
  const db = await getDb();
  if (!db) return 0;

  const result = await db.select({ count: sql<number>`count(*)` }).from(aiSystems).where(eq(aiSystems.userId, userId));
  return result[0]?.count ?? 0;
}

// Compliance checks queries
export async function getSystemComplianceChecks(aiSystemId: number): Promise<ComplianceCheck[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(complianceChecks).where(eq(complianceChecks.aiSystemId, aiSystemId)).orderBy(desc(complianceChecks.checkDate));
}

export async function createComplianceCheck(data: typeof complianceChecks.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(complianceChecks).values(data);
  return result;
}

export async function getUserComplianceStats(userId: number) {
  const db = await getDb();
  if (!db) return { total: 0, compliant: 0, nonCompliant: 0, pending: 0 };

  const systems = await getUserAiSystems(userId);
  const total = systems.length;
  const compliant = systems.filter((s) => s.complianceStatus === "compliant").length;
  const nonCompliant = systems.filter((s) => s.complianceStatus === "non-compliant").length;
  const pending = systems.filter((s) => s.complianceStatus === "pending").length;

  return { total, compliant, nonCompliant, pending };
}

// Alerts queries
export async function getUserAlerts(userId: number, unreadOnly = false): Promise<Alert[]> {
  const db = await getDb();
  if (!db) return [];

  const conditions = unreadOnly ? and(eq(alerts.userId, userId), eq(alerts.isRead, false)) : eq(alerts.userId, userId);

  return await db.select().from(alerts).where(conditions).orderBy(desc(alerts.createdAt));
}

export async function createAlert(data: typeof alerts.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(alerts).values(data);
  return result;
}

export async function markAlertAsRead(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(alerts).set({ isRead: true }).where(and(eq(alerts.id, id), eq(alerts.userId, userId)));
}

export async function dismissAlert(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(alerts).set({ isDismissed: true }).where(and(eq(alerts.id, id), eq(alerts.userId, userId)));
}

// Audit reports queries
export async function getUserAuditReports(userId: number): Promise<AuditReport[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(auditReports).where(eq(auditReports.userId, userId)).orderBy(desc(auditReports.generatedDate));
}

export async function createAuditReport(data: typeof auditReports.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(auditReports).values(data);
  return result;
}

// API Keys queries
export async function getUserApiKeys(userId: number): Promise<ApiKey[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(apiKeys).where(eq(apiKeys.userId, userId)).orderBy(desc(apiKeys.createdAt));
}

export async function createApiKey(data: typeof apiKeys.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(apiKeys).values(data);
  return result;
}

export async function getApiKeyByHash(keyHash: string): Promise<ApiKey | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(apiKeys).where(and(eq(apiKeys.keyHash, keyHash), eq(apiKeys.isActive, true))).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateApiKeyLastUsed(id: number) {
  const db = await getDb();
  if (!db) return;

  await db.update(apiKeys).set({ lastUsedAt: new Date() }).where(eq(apiKeys.id, id));
}

export async function deactivateApiKey(id: number, userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(apiKeys).set({ isActive: false }).where(and(eq(apiKeys.id, id), eq(apiKeys.userId, userId)));
}

// Payments queries
export async function getUserPayments(userId: number): Promise<Payment[]> {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(payments).where(eq(payments.userId, userId)).orderBy(desc(payments.paymentDate));
}

export async function createPayment(data: typeof payments.$inferInsert) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(payments).values(data);
  return result;
}

// Admin queries
export async function getAllUsers() {
  const db = await getDb();
  if (!db) return [];

  return await db.select().from(users).orderBy(desc(users.createdAt));
}

export async function getPlatformStats() {
  const db = await getDb();
  if (!db)
    return {
      totalUsers: 0,
      newUsersThisMonth: 0,
      totalAiSystems: 0,
      activeAiSystems: 0,
      totalSubscriptions: 0,
      activeSubscriptions: 0,
      monthlyRevenue: 0,
      totalComplianceChecks: 0,
      complianceRate: 0,
      highRiskSystems: 0,
      activeAlerts: 0,
    };

  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const [
    usersCount,
    newUsersCount,
    systemsCount,
    activeSystemsCount,
    subsCount,
    activeSubsCount,
    checksCount,
    passedChecksCount,
    highRiskCount,
    activeAlertsCount,
  ] = await Promise.all([
    db.select({ count: sql<number>`count(*)` }).from(users),
    db.select({ count: sql<number>`count(*)` }).from(users).where(sql`${users.createdAt} >= ${thirtyDaysAgo}`),
    db.select({ count: sql<number>`count(*)` }).from(aiSystems),
    db.select({ count: sql<number>`count(*)` }).from(aiSystems).where(eq(aiSystems.isActive, true)),
    db.select({ count: sql<number>`count(*)` }).from(subscriptions),
    db.select({ count: sql<number>`count(*)` }).from(subscriptions).where(eq(subscriptions.status, "active")),
    db.select({ count: sql<number>`count(*)` }).from(complianceChecks),
    db.select({ count: sql<number>`count(*)` }).from(complianceChecks).where(eq(complianceChecks.status, "passed")),
    db.select({ count: sql<number>`count(*)` }).from(aiSystems).where(eq(aiSystems.riskLevel, "high")),
    db.select({ count: sql<number>`count(*)` }).from(alerts).where(eq(alerts.isRead, false)),
  ]);

  const totalChecks = checksCount[0]?.count ?? 0;
  const passedChecks = passedChecksCount[0]?.count ?? 0;
  const complianceRate = totalChecks > 0 ? Math.round((passedChecks / totalChecks) * 100) : 0;

  // Calculate MRR (simplified - in production would sum actual subscription values)
  const activeSubsCountValue = activeSubsCount[0]?.count ?? 0;
  const monthlyRevenue = activeSubsCountValue * 8997; // Average Professional tier

  return {
    totalUsers: usersCount[0]?.count ?? 0,
    newUsersThisMonth: newUsersCount[0]?.count ?? 0,
    totalAiSystems: systemsCount[0]?.count ?? 0,
    activeAiSystems: activeSystemsCount[0]?.count ?? 0,
    totalSubscriptions: subsCount[0]?.count ?? 0,
    activeSubscriptions: activeSubsCountValue,
    monthlyRevenue,
    totalComplianceChecks: totalChecks,
    complianceRate,
    highRiskSystems: highRiskCount[0]?.count ?? 0,
    activeAlerts: activeAlertsCount[0]?.count ?? 0,
  };
}


// ==================== Contact Inquiries ====================

export async function createContactInquiry(data: {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  company: string;
  jobTitle?: string;
  companySize?: "1-10" | "11-50" | "51-200" | "201-500" | "501-1000" | "1000+";
  industry?: "finance" | "healthcare" | "automotive" | "manufacturing" | "technology" | "retail" | "government" | "education" | "other";
  reason: "demo" | "enterprise" | "partnership" | "support" | "press" | "other";
  aiSystemsCount?: number;
  preferredDemoSlot?: "morning" | "afternoon" | "evening";
  message: string;
}): Promise<number> {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  const result = await db.insert(contactInquiries).values({
    firstName: data.firstName,
    lastName: data.lastName,
    email: data.email,
    phone: data.phone || null,
    company: data.company,
    jobTitle: data.jobTitle || null,
    companySize: data.companySize || null,
    industry: data.industry || null,
    reason: data.reason,
    aiSystemsCount: data.aiSystemsCount || null,
    preferredDemoSlot: data.preferredDemoSlot || null,
    message: data.message,
    status: "new",
  });

  return result[0].insertId;
}

export async function getContactInquiries(options?: {
  status?: "new" | "contacted" | "qualified" | "converted" | "closed";
  limit?: number;
}): Promise<ContactInquiry[]> {
  const db = await getDb();
  if (!db) return [];

  let query = db.select().from(contactInquiries).orderBy(desc(contactInquiries.createdAt));
  
  if (options?.status) {
    query = query.where(eq(contactInquiries.status, options.status)) as typeof query;
  }
  
  if (options?.limit) {
    query = query.limit(options.limit) as typeof query;
  }

  return await query;
}

export async function getContactInquiryById(id: number): Promise<ContactInquiry | null> {
  const db = await getDb();
  if (!db) return null;

  const results = await db.select().from(contactInquiries).where(eq(contactInquiries.id, id)).limit(1);
  return results[0] || null;
}

export async function updateContactInquiryStatus(
  id: number,
  status: "new" | "contacted" | "qualified" | "converted" | "closed",
  notes?: string
): Promise<void> {
  const db = await getDb();
  if (!db) return;

  const updateData: Record<string, unknown> = { status };
  if (status === "contacted") {
    updateData.contactedAt = new Date();
  }
  if (notes) {
    updateData.notes = notes;
  }

  await db.update(contactInquiries).set(updateData).where(eq(contactInquiries.id, id));
}

export async function assignContactInquiry(id: number, assignedTo: number, notes?: string): Promise<void> {
  const db = await getDb();
  if (!db) return;

  const updateData: { assignedTo: number; notes?: string } = { assignedTo };
  if (notes) {
    updateData.notes = notes;
  }
  await db.update(contactInquiries).set(updateData).where(eq(contactInquiries.id, id));
}

export async function getContactInquiryStats(): Promise<{
  total: number;
  new: number;
  contacted: number;
  qualified: number;
  converted: number;
  closed: number;
  thisWeek: number;
  thisMonth: number;
  byStatus: Record<string, number>;
  byReason: Record<string, number>;
  conversionRate: number;
}> {
  const db = await getDb();
  if (!db) {
    return { 
      total: 0, new: 0, contacted: 0, qualified: 0, converted: 0, closed: 0, 
      thisWeek: 0, thisMonth: 0, 
      byStatus: { new: 0, contacted: 0, qualified: 0, converted: 0, closed: 0 },
      byReason: { demo: 0, enterprise: 0, partnership: 0, support: 0, press: 0, other: 0 },
      conversionRate: 0
    };
  }

  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const [
    totalResult,
    newResult,
    contactedResult,
    qualifiedResult,
    convertedResult,
    closedResult,
    weekResult,
    monthResult,
    demoResult,
    enterpriseResult,
    partnershipResult,
    supportResult,
    pressResult,
    otherResult,
  ] = await Promise.all([
    db.select({ count: sql<number>`count(*)` }).from(contactInquiries),
    db.select({ count: sql<number>`count(*)` }).from(contactInquiries).where(eq(contactInquiries.status, "new")),
    db.select({ count: sql<number>`count(*)` }).from(contactInquiries).where(eq(contactInquiries.status, "contacted")),
    db.select({ count: sql<number>`count(*)` }).from(contactInquiries).where(eq(contactInquiries.status, "qualified")),
    db.select({ count: sql<number>`count(*)` }).from(contactInquiries).where(eq(contactInquiries.status, "converted")),
    db.select({ count: sql<number>`count(*)` }).from(contactInquiries).where(eq(contactInquiries.status, "closed")),
    db.select({ count: sql<number>`count(*)` }).from(contactInquiries).where(sql`${contactInquiries.createdAt} >= ${weekAgo}`),
    db.select({ count: sql<number>`count(*)` }).from(contactInquiries).where(sql`${contactInquiries.createdAt} >= ${monthAgo}`),
    db.select({ count: sql<number>`count(*)` }).from(contactInquiries).where(eq(contactInquiries.reason, "demo")),
    db.select({ count: sql<number>`count(*)` }).from(contactInquiries).where(eq(contactInquiries.reason, "enterprise")),
    db.select({ count: sql<number>`count(*)` }).from(contactInquiries).where(eq(contactInquiries.reason, "partnership")),
    db.select({ count: sql<number>`count(*)` }).from(contactInquiries).where(eq(contactInquiries.reason, "support")),
    db.select({ count: sql<number>`count(*)` }).from(contactInquiries).where(eq(contactInquiries.reason, "press")),
    db.select({ count: sql<number>`count(*)` }).from(contactInquiries).where(eq(contactInquiries.reason, "other")),
  ]);

  const total = totalResult[0]?.count ?? 0;
  const converted = convertedResult[0]?.count ?? 0;

  return {
    total,
    new: newResult[0]?.count ?? 0,
    contacted: contactedResult[0]?.count ?? 0,
    qualified: qualifiedResult[0]?.count ?? 0,
    converted,
    closed: closedResult[0]?.count ?? 0,
    thisWeek: weekResult[0]?.count ?? 0,
    thisMonth: monthResult[0]?.count ?? 0,
    byStatus: {
      new: newResult[0]?.count ?? 0,
      contacted: contactedResult[0]?.count ?? 0,
      qualified: qualifiedResult[0]?.count ?? 0,
      converted,
      closed: closedResult[0]?.count ?? 0,
    },
    byReason: {
      demo: demoResult[0]?.count ?? 0,
      enterprise: enterpriseResult[0]?.count ?? 0,
      partnership: partnershipResult[0]?.count ?? 0,
      support: supportResult[0]?.count ?? 0,
      press: pressResult[0]?.count ?? 0,
      other: otherResult[0]?.count ?? 0,
    },
    conversionRate: total > 0 ? Math.round((converted / total) * 100) : 0,
  };
}


// ============================================================================
// Contact Activity Log Functions
// ============================================================================

export async function logContactActivity(
  inquiryId: number,
  activityType: "created" | "status_changed" | "assigned" | "note_added" | "email_sent" | "call_logged" | "meeting_scheduled" | "follow_up",
  userId?: number,
  previousValue?: string,
  newValue?: string,
  description?: string
): Promise<void> {
  const db = await getDb();
  if (!db) return;

  await db.insert(contactActivityLog).values({
    inquiryId,
    userId: userId || null,
    activityType,
    previousValue: previousValue || null,
    newValue: newValue || null,
    description: description || null,
  });
}

export async function getContactActivityLog(inquiryId: number): Promise<ContactActivityLog[]> {
  const db = await getDb();
  if (!db) return [];

  return db
    .select()
    .from(contactActivityLog)
    .where(eq(contactActivityLog.inquiryId, inquiryId))
    .orderBy(desc(contactActivityLog.createdAt));
}

export async function getRecentContactActivities(limit: number = 50): Promise<(ContactActivityLog & { inquiry?: ContactInquiry })[]> {
  const db = await getDb();
  if (!db) return [];

  const activities = await db
    .select()
    .from(contactActivityLog)
    .orderBy(desc(contactActivityLog.createdAt))
    .limit(limit);

  // Fetch related inquiries
  const inquiryIds = Array.from(new Set(activities.map((a) => a.inquiryId)));
  if (inquiryIds.length === 0) return activities.map((a) => ({ ...a, inquiry: undefined }));
  
  const inquiries = await db
    .select()
    .from(contactInquiries)
    .where(sql`${contactInquiries.id} IN (${sql.raw(inquiryIds.join(","))})`);

  const inquiryMap = new Map(inquiries.map((i) => [i.id, i]));

  return activities.map((a) => ({
    ...a,
    inquiry: inquiryMap.get(a.inquiryId),
  }));
}
