import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean } from "drizzle-orm/mysql-core";
/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
    id: int("id").autoincrement().primaryKey(),
    openId: varchar("openId", { length: 64 }).notNull().unique(),
    name: text("name"),
    email: varchar("email", { length: 320 }),
    loginMethod: varchar("loginMethod", { length: 64 }),
    role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
    lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
    // Additional user fields
    companyName: varchar("companyName", { length: 255 }),
    companySize: mysqlEnum("companySize", ["1-50", "51-200", "201-1000", "1000+"]),
    industry: varchar("industry", { length: 100 }),
    phoneNumber: varchar("phoneNumber", { length: 50 }),
    onboardingCompleted: boolean("onboardingCompleted").default(false).notNull(),
});
/**
 * Subscription plans and tiers
 */
export const subscriptions = mysqlTable("subscriptions", {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId").notNull(),
    tier: mysqlEnum("tier", ["starter", "professional", "enterprise", "ultimate"]).notNull(),
    status: mysqlEnum("status", ["active", "cancelled", "past_due", "trialing", "paused"]).notNull(),
    // Stripe fields
    stripeCustomerId: varchar("stripeCustomerId", { length: 255 }),
    stripeSubscriptionId: varchar("stripeSubscriptionId", { length: 255 }),
    stripePriceId: varchar("stripePriceId", { length: 255 }),
    // Billing
    amount: int("amount"), // in cents
    interval: mysqlEnum("interval", ["month", "year"]),
    currentPeriodStart: timestamp("currentPeriodStart"),
    currentPeriodEnd: timestamp("currentPeriodEnd"),
    cancelAtPeriodEnd: boolean("cancelAtPeriodEnd").default(false).notNull(),
    // Limits based on tier
    maxAiSystems: int("maxAiSystems").notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
/**
 * AI Systems registered by users
 */
export const aiSystems = mysqlTable("aiSystems", {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId").notNull(),
    // Basic info
    name: varchar("name", { length: 255 }).notNull(),
    description: text("description"),
    category: varchar("category", { length: 100 }),
    purpose: text("purpose"),
    // Technical details
    technology: varchar("technology", { length: 255 }),
    dataTypes: text("dataTypes"), // JSON array of data types processed
    deployment: mysqlEnum("deployment", ["cloud", "on-premise", "hybrid"]),
    // Risk classification (EU AI Act)
    riskLevel: mysqlEnum("riskLevel", ["unacceptable", "high", "limited", "minimal"]),
    riskClassificationDate: timestamp("riskClassificationDate"),
    riskReasoning: text("riskReasoning"),
    // Compliance status
    complianceStatus: mysqlEnum("complianceStatus", ["compliant", "non-compliant", "pending", "review-needed"]).default("pending").notNull(),
    lastComplianceCheck: timestamp("lastComplianceCheck"),
    // Metadata
    isActive: boolean("isActive").default(true).notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
/**
 * Compliance checks and monitoring history
 */
export const complianceChecks = mysqlTable("complianceChecks", {
    id: int("id").autoincrement().primaryKey(),
    aiSystemId: int("aiSystemId").notNull(),
    userId: int("userId").notNull(),
    checkType: mysqlEnum("checkType", ["automated", "manual", "scheduled"]).notNull(),
    status: mysqlEnum("status", ["passed", "failed", "warning"]).notNull(),
    // Check details
    checkDate: timestamp("checkDate").defaultNow().notNull(),
    findings: text("findings"), // JSON array of findings
    recommendations: text("recommendations"),
    // Severity
    severity: mysqlEnum("severity", ["critical", "high", "medium", "low"]),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
});
/**
 * Compliance alerts and notifications
 */
export const alerts = mysqlTable("alerts", {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId").notNull(),
    aiSystemId: int("aiSystemId"),
    type: mysqlEnum("type", ["regulation-change", "non-compliance", "system-update", "deadline"]).notNull(),
    severity: mysqlEnum("severity", ["critical", "high", "medium", "low"]).notNull(),
    title: varchar("title", { length: 255 }).notNull(),
    message: text("message").notNull(),
    isRead: boolean("isRead").default(false).notNull(),
    isDismissed: boolean("isDismissed").default(false).notNull(),
    actionRequired: boolean("actionRequired").default(false).notNull(),
    actionUrl: varchar("actionUrl", { length: 500 }),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
});
/**
 * Audit reports and documentation
 */
export const auditReports = mysqlTable("auditReports", {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId").notNull(),
    aiSystemId: int("aiSystemId"),
    reportType: mysqlEnum("reportType", ["full-audit", "risk-assessment", "compliance-summary", "evidence-package"]).notNull(),
    title: varchar("title", { length: 255 }).notNull(),
    generatedDate: timestamp("generatedDate").defaultNow().notNull(),
    // Report content
    content: text("content"), // JSON structure
    pdfUrl: varchar("pdfUrl", { length: 500 }),
    // Metadata
    periodStart: timestamp("periodStart"),
    periodEnd: timestamp("periodEnd"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
});
/**
 * API keys for customer integrations
 */
export const apiKeys = mysqlTable("apiKeys", {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId").notNull(),
    name: varchar("name", { length: 255 }).notNull(),
    keyHash: varchar("keyHash", { length: 255 }).notNull().unique(),
    keyPrefix: varchar("keyPrefix", { length: 20 }).notNull(),
    lastUsedAt: timestamp("lastUsedAt"),
    expiresAt: timestamp("expiresAt"),
    isActive: boolean("isActive").default(true).notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
});
/**
 * Payment history
 */
export const payments = mysqlTable("payments", {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId").notNull(),
    subscriptionId: int("subscriptionId"),
    stripePaymentIntentId: varchar("stripePaymentIntentId", { length: 255 }),
    stripeCustomerId: varchar("stripeCustomerId", { length: 255 }),
    amount: int("amount").notNull(), // in cents
    currency: varchar("currency", { length: 3 }).default("eur").notNull(),
    status: mysqlEnum("status", ["succeeded", "pending", "failed", "refunded"]).notNull(),
    paymentDate: timestamp("paymentDate").defaultNow().notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
});
/**
 * Blog posts for SEO content marketing
 */
export const blogPosts = mysqlTable("blogPosts", {
    id: int("id").autoincrement().primaryKey(),
    // SEO fields
    title: varchar("title", { length: 255 }).notNull(),
    slug: varchar("slug", { length: 255 }).notNull().unique(),
    metaDescription: varchar("metaDescription", { length: 320 }),
    metaKeywords: text("metaKeywords"),
    // Content
    excerpt: text("excerpt"),
    content: text("content").notNull(),
    coverImage: varchar("coverImage", { length: 500 }),
    // Categorization
    category: mysqlEnum("category", ["eu-ai-act", "compliance", "risk-management", "case-studies", "guides"]).notNull(),
    tags: text("tags"), // JSON array of tags
    // Author
    authorId: int("authorId").notNull(),
    authorName: varchar("authorName", { length: 255 }),
    // Publishing
    status: mysqlEnum("status", ["draft", "published", "archived"]).default("draft").notNull(),
    publishedAt: timestamp("publishedAt"),
    // Analytics
    viewCount: int("viewCount").default(0).notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
