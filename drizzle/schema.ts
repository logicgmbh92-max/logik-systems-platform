import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, boolean, decimal, json } from "drizzle-orm/mysql-core";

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

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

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

export type Subscription = typeof subscriptions.$inferSelect;
export type InsertSubscription = typeof subscriptions.$inferInsert;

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

export type AiSystem = typeof aiSystems.$inferSelect;
export type InsertAiSystem = typeof aiSystems.$inferInsert;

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

export type ComplianceCheck = typeof complianceChecks.$inferSelect;
export type InsertComplianceCheck = typeof complianceChecks.$inferInsert;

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

export type Alert = typeof alerts.$inferSelect;
export type InsertAlert = typeof alerts.$inferInsert;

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

export type AuditReport = typeof auditReports.$inferSelect;
export type InsertAuditReport = typeof auditReports.$inferInsert;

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

export type ApiKey = typeof apiKeys.$inferSelect;
export type InsertApiKey = typeof apiKeys.$inferInsert;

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

export type Payment = typeof payments.$inferSelect;
export type InsertPayment = typeof payments.$inferInsert;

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

export type BlogPost = typeof blogPosts.$inferSelect;
export type InsertBlogPost = typeof blogPosts.$inferInsert;

/**
 * AGI Brain: Regulatory Updates Monitoring
 */
export const regulatoryUpdates = mysqlTable("regulatoryUpdates", {
  id: int("id").autoincrement().primaryKey(),
  
  source: varchar("source", { length: 100 }).notNull(),
  title: varchar("title", { length: 500 }).notNull(),
  description: text("description"),
  
  changeType: mysqlEnum("changeType", [
    "new_article",
    "amended_article",
    "deleted_article",
    "new_definition",
    "amended_definition",
    "new_requirement",
    "deadline_change",
    "guidance_update"
  ]).notNull(),
  
  impactSeverity: mysqlEnum("impactSeverity", ["critical", "high", "medium", "low"]).notNull(),
  
  affectedArticles: text("affectedArticles"), // JSON array
  effectiveDate: timestamp("effectiveDate").notNull(),
  detectedAt: timestamp("detectedAt").defaultNow().notNull(),
  
  url: varchar("url", { length: 1000 }),
  rawContent: text("rawContent"),
  processedContent: text("processedContent"),
  
  affectedCustomers: int("affectedCustomers").default(0).notNull(),
  actionRequired: boolean("actionRequired").default(false).notNull(),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type RegulatoryUpdate = typeof regulatoryUpdates.$inferSelect;
export type InsertRegulatoryUpdate = typeof regulatoryUpdates.$inferInsert;

/**
 * AGI Brain: Knowledge Graph
 */
export const knowledgeGraph = mysqlTable("knowledgeGraph", {
  id: int("id").autoincrement().primaryKey(),
  
  entityType: varchar("entityType", { length: 100 }).notNull(), // article, definition, requirement, etc.
  entityId: varchar("entityId", { length: 255 }).notNull(),
  entityName: varchar("entityName", { length: 500 }).notNull(),
  
  properties: text("properties"), // JSON object
  relationships: text("relationships"), // JSON array of related entities
  
  version: int("version").default(1).notNull(),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type KnowledgeGraphEntity = typeof knowledgeGraph.$inferSelect;
export type InsertKnowledgeGraphEntity = typeof knowledgeGraph.$inferInsert;

/**
 * AGI Brain: Compliance Rules
 */
export const complianceRules = mysqlTable("complianceRules", {
  id: int("id").autoincrement().primaryKey(),
  
  ruleName: varchar("ruleName", { length: 255 }).notNull(),
  ruleDescription: text("ruleDescription"),
  ruleType: varchar("ruleType", { length: 100 }).notNull(),
  
  applicableRiskClasses: text("applicableRiskClasses"), // JSON array
  requiredActions: text("requiredActions"), // JSON array
  validationCriteria: text("validationCriteria"), // JSON object
  
  effectiveDate: timestamp("effectiveDate").notNull(),
  source: varchar("source", { length: 255 }),
  
  isActive: boolean("isActive").default(true).notNull(),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ComplianceRule = typeof complianceRules.$inferSelect;
export type InsertComplianceRule = typeof complianceRules.$inferInsert;

/**
 * AGI Brain: Self-Reflection & Learning Journal
 */
export const learningJournal = mysqlTable("learningJournal", {
  id: int("id").autoincrement().primaryKey(),
  
  category: mysqlEnum("category", [
    "performance",
    "accuracy",
    "regulatory",
    "customer",
    "system",
    "experiment"
  ]).notNull(),
  
  event: varchar("event", { length: 255 }).notNull(),
  description: text("description"),
  
  metrics: text("metrics"), // JSON object of measurements
  insights: text("insights"),
  actionsToken: text("actionsTaken"),
  
  success: boolean("success"),
  impact: mysqlEnum("impact", ["positive", "negative", "neutral"]),
  
  timestamp: timestamp("timestamp").defaultNow().notNull(),
});

export type LearningJournalEntry = typeof learningJournal.$inferSelect;
export type InsertLearningJournalEntry = typeof learningJournal.$inferInsert;


/**
 * Customer Webhooks for real-time notifications
 */
export const webhooks = mysqlTable("webhooks", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  
  name: varchar("name", { length: 255 }).notNull(),
  url: varchar("url", { length: 1000 }).notNull(),
  secret: varchar("secret", { length: 255 }).notNull(),
  
  events: text("events").notNull(), // JSON array of event types
  
  status: mysqlEnum("status", ["active", "paused", "failed"]).default("active").notNull(),
  
  lastTriggeredAt: timestamp("lastTriggeredAt"),
  lastResponseCode: int("lastResponseCode"),
  failureCount: int("failureCount").default(0).notNull(),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Webhook = typeof webhooks.$inferSelect;
export type InsertWebhook = typeof webhooks.$inferInsert;

/**
 * Webhook delivery logs
 */
export const webhookDeliveries = mysqlTable("webhookDeliveries", {
  id: int("id").autoincrement().primaryKey(),
  webhookId: int("webhookId").notNull(),
  
  eventType: varchar("eventType", { length: 100 }).notNull(),
  payload: text("payload").notNull(), // JSON
  
  responseCode: int("responseCode"),
  responseBody: text("responseBody"),
  
  status: mysqlEnum("status", ["pending", "delivered", "failed"]).default("pending").notNull(),
  attempts: int("attempts").default(0).notNull(),
  
  deliveredAt: timestamp("deliveredAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type WebhookDelivery = typeof webhookDeliveries.$inferSelect;
export type InsertWebhookDelivery = typeof webhookDeliveries.$inferInsert;

/**
 * White-Label Settings for customer branding
 */
export const whiteLabelSettings = mysqlTable("whiteLabelSettings", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  
  // Branding
  companyName: varchar("companyName", { length: 255 }),
  logoUrl: varchar("logoUrl", { length: 1000 }),
  faviconUrl: varchar("faviconUrl", { length: 1000 }),
  
  // Colors
  primaryColor: varchar("primaryColor", { length: 7 }).default("#2563eb"),
  secondaryColor: varchar("secondaryColor", { length: 7 }),
  accentColor: varchar("accentColor", { length: 7 }),
  
  // Custom domain
  customDomain: varchar("customDomain", { length: 255 }),
  domainVerified: boolean("domainVerified").default(false).notNull(),
  
  // Email branding
  emailFromName: varchar("emailFromName", { length: 255 }),
  emailFooterText: text("emailFooterText"),
  
  // Feature flags
  hidePoweredBy: boolean("hidePoweredBy").default(false).notNull(),
  customCss: text("customCss"),
  
  isActive: boolean("isActive").default(true).notNull(),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type WhiteLabelSetting = typeof whiteLabelSettings.$inferSelect;
export type InsertWhiteLabelSetting = typeof whiteLabelSettings.$inferInsert;

/**
 * User language preferences
 */
export const userPreferences = mysqlTable("userPreferences", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  
  language: mysqlEnum("language", ["de", "en"]).default("de").notNull(),
  timezone: varchar("timezone", { length: 100 }).default("Europe/Berlin"),
  dateFormat: varchar("dateFormat", { length: 50 }).default("DD.MM.YYYY"),
  
  emailNotifications: boolean("emailNotifications").default(true).notNull(),
  webhookNotifications: boolean("webhookNotifications").default(true).notNull(),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type UserPreference = typeof userPreferences.$inferSelect;
export type InsertUserPreference = typeof userPreferences.$inferInsert;

/**
 * Push notification subscriptions for Web Push API
 */
export const pushSubscriptions = mysqlTable("pushSubscriptions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  
  // Web Push subscription data
  endpoint: varchar("endpoint", { length: 255 }).notNull().unique(), // Reduced from 500 to 255 for MySQL index limit
  p256dh: varchar("p256dh", { length: 255 }).notNull(),
  auth: varchar("auth", { length: 255 }).notNull(),
  
  // Metadata
  userAgent: varchar("userAgent", { length: 500 }),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PushSubscription = typeof pushSubscriptions.$inferSelect;
export type InsertPushSubscription = typeof pushSubscriptions.$inferInsert;

/**
 * Document Analysis - KI-gestützte Dokumentenanalyse
 */
export const documentAnalysis = mysqlTable("documentAnalysis", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  aiSystemId: int("aiSystemId"),
  
  // Document info
  fileName: varchar("fileName", { length: 255 }).notNull(),
  fileUrl: varchar("fileUrl", { length: 1000 }).notNull(),
  fileType: mysqlEnum("fileType", ["contract", "policy", "technical_doc", "risk_assessment", "audit_report", "other"]).notNull(),
  fileSize: int("fileSize"), // in bytes
  
  // Analysis status
  status: mysqlEnum("status", ["pending", "processing", "completed", "failed"]).default("pending").notNull(),
  
  // Analysis results
  complianceScore: int("complianceScore"), // 0-100
  riskLevel: mysqlEnum("riskLevel", ["low", "medium", "high", "critical"]),
  
  // Findings
  findings: text("findings"), // JSON array of compliance issues
  recommendations: text("recommendations"), // JSON array of recommendations
  extractedClauses: text("extractedClauses"), // JSON array of relevant clauses
  
  // AI Analysis metadata
  analysisModel: varchar("analysisModel", { length: 100 }),
  processingTime: int("processingTime"), // in milliseconds
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type DocumentAnalysis = typeof documentAnalysis.$inferSelect;
export type InsertDocumentAnalysis = typeof documentAnalysis.$inferInsert;

/**
 * Industry Templates - Branchen-spezifische Compliance-Pakete
 */
export const industryTemplates = mysqlTable("industryTemplates", {
  id: int("id").autoincrement().primaryKey(),
  
  // Template info
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  description: text("description"),
  
  // Industry
  industry: mysqlEnum("industry", ["healthcare", "finance", "automotive", "manufacturing", "retail", "technology", "government", "education"]).notNull(),
  
  // Template content
  riskCategories: text("riskCategories"), // JSON array of pre-defined risk categories
  complianceChecklist: text("complianceChecklist"), // JSON array of checklist items
  requiredDocuments: text("requiredDocuments"), // JSON array of required documents
  regulatoryReferences: text("regulatoryReferences"), // JSON array of relevant regulations
  bestPractices: text("bestPractices"), // JSON array of industry best practices
  
  // Metadata
  version: varchar("version", { length: 20 }).default("1.0").notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  usageCount: int("usageCount").default(0).notNull(),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type IndustryTemplate = typeof industryTemplates.$inferSelect;
export type InsertIndustryTemplate = typeof industryTemplates.$inferInsert;

/**
 * Certification Workflows - EU AI Act Zertifizierung
 */
export const certificationWorkflows = mysqlTable("certificationWorkflows", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  aiSystemId: int("aiSystemId").notNull(),
  
  // Workflow info
  workflowType: mysqlEnum("workflowType", ["self_assessment", "third_party", "notified_body"]).notNull(),
  status: mysqlEnum("status", ["not_started", "in_progress", "review", "completed", "certified", "rejected"]).default("not_started").notNull(),
  
  // Progress tracking
  currentStep: int("currentStep").default(1).notNull(),
  totalSteps: int("totalSteps").default(10).notNull(),
  completedSteps: text("completedSteps"), // JSON array of completed step IDs
  
  // Certification details
  targetCertification: mysqlEnum("targetCertification", ["ce_marking", "conformity_assessment", "quality_management", "full_certification"]).notNull(),
  riskClass: mysqlEnum("riskClass", ["minimal", "limited", "high", "unacceptable"]),
  
  // Documents and evidence
  submittedDocuments: text("submittedDocuments"), // JSON array of document IDs
  evidencePackage: text("evidencePackage"), // JSON object with evidence details
  
  // Review
  reviewNotes: text("reviewNotes"),
  reviewerId: int("reviewerId"),
  reviewDate: timestamp("reviewDate"),
  
  // Certification result
  certificateNumber: varchar("certificateNumber", { length: 100 }),
  certificateUrl: varchar("certificateUrl", { length: 1000 }),
  validFrom: timestamp("validFrom"),
  validUntil: timestamp("validUntil"),
  
  // Dates
  startedAt: timestamp("startedAt"),
  completedAt: timestamp("completedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type CertificationWorkflow = typeof certificationWorkflows.$inferSelect;
export type InsertCertificationWorkflow = typeof certificationWorkflows.$inferInsert;

/**
 * Certification Steps - Individual steps in certification workflow
 */
export const certificationSteps = mysqlTable("certificationSteps", {
  id: int("id").autoincrement().primaryKey(),
  workflowId: int("workflowId").notNull(),
  
  // Step info
  stepNumber: int("stepNumber").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  
  // Requirements
  requirements: text("requirements"), // JSON array of requirements
  requiredDocuments: text("requiredDocuments"), // JSON array of required document types
  
  // Status
  status: mysqlEnum("status", ["locked", "available", "in_progress", "completed", "skipped"]).default("locked").notNull(),
  
  // Completion
  completedAt: timestamp("completedAt"),
  completionNotes: text("completionNotes"),
  uploadedDocuments: text("uploadedDocuments"), // JSON array of uploaded document IDs
  
  // Validation
  isValidated: boolean("isValidated").default(false).notNull(),
  validatedBy: int("validatedBy"),
  validatedAt: timestamp("validatedAt"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type CertificationStep = typeof certificationSteps.$inferSelect;
export type InsertCertificationStep = typeof certificationSteps.$inferInsert;


/**
 * Compliance Calendar - Deadlines and Reminders
 */
export const complianceDeadlines = mysqlTable("complianceDeadlines", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  aiSystemId: int("aiSystemId"),
  
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  
  deadlineType: mysqlEnum("deadlineType", [
    "certification_renewal",
    "audit_due",
    "documentation_update",
    "risk_assessment_review",
    "incident_report",
    "regulatory_deadline",
    "custom"
  ]).notNull(),
  
  dueDate: timestamp("dueDate").notNull(),
  reminderDays: int("reminderDays").default(7).notNull(), // Days before to remind
  
  status: mysqlEnum("status", ["pending", "completed", "overdue", "cancelled"]).default("pending").notNull(),
  completedAt: timestamp("completedAt"),
  
  isRecurring: boolean("isRecurring").default(false).notNull(),
  recurringInterval: mysqlEnum("recurringInterval", ["monthly", "quarterly", "semi_annual", "annual"]),
  
  priority: mysqlEnum("priority", ["low", "medium", "high", "critical"]).default("medium").notNull(),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ComplianceDeadline = typeof complianceDeadlines.$inferSelect;
export type InsertComplianceDeadline = typeof complianceDeadlines.$inferInsert;

/**
 * Multi-Tenant / White-Label Tenants
 */
export const tenants = mysqlTable("tenants", {
  id: int("id").autoincrement().primaryKey(),
  ownerId: int("ownerId").notNull(), // Reseller user ID
  
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 100 }).notNull().unique(), // subdomain prefix
  
  // Branding
  logoUrl: varchar("logoUrl", { length: 500 }),
  primaryColor: varchar("primaryColor", { length: 20 }),
  secondaryColor: varchar("secondaryColor", { length: 20 }),
  faviconUrl: varchar("faviconUrl", { length: 500 }),
  
  // Custom domain
  customDomain: varchar("customDomain", { length: 255 }),
  domainVerified: boolean("domainVerified").default(false).notNull(),
  
  // Settings
  companyName: varchar("companyName", { length: 255 }),
  supportEmail: varchar("supportEmail", { length: 320 }),
  privacyPolicyUrl: varchar("privacyPolicyUrl", { length: 500 }),
  termsUrl: varchar("termsUrl", { length: 500 }),
  
  // Limits
  maxUsers: int("maxUsers").default(10).notNull(),
  maxAiSystems: int("maxAiSystems").default(50).notNull(),
  
  status: mysqlEnum("status", ["active", "suspended", "trial"]).default("trial").notNull(),
  trialEndsAt: timestamp("trialEndsAt"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Tenant = typeof tenants.$inferSelect;
export type InsertTenant = typeof tenants.$inferInsert;

/**
 * Tenant Users - Users belonging to a tenant
 */
export const tenantUsers = mysqlTable("tenantUsers", {
  id: int("id").autoincrement().primaryKey(),
  tenantId: int("tenantId").notNull(),
  userId: int("userId").notNull(),
  
  role: mysqlEnum("role", ["owner", "admin", "member", "viewer"]).default("member").notNull(),
  
  invitedBy: int("invitedBy"),
  invitedAt: timestamp("invitedAt"),
  acceptedAt: timestamp("acceptedAt"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type TenantUser = typeof tenantUsers.$inferSelect;
export type InsertTenantUser = typeof tenantUsers.$inferInsert;

/**
 * Audit Trail - Complete change history
 */
export const auditTrail = mysqlTable("auditTrail", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  tenantId: int("tenantId"),
  
  // What changed
  entityType: varchar("entityType", { length: 50 }).notNull(), // aiSystem, complianceCheck, etc.
  entityId: int("entityId").notNull(),
  
  action: mysqlEnum("action", [
    "create",
    "update",
    "delete",
    "view",
    "export",
    "approve",
    "reject",
    "submit",
    "archive"
  ]).notNull(),
  
  // Change details
  previousValue: text("previousValue"), // JSON of old values
  newValue: text("newValue"), // JSON of new values
  changedFields: text("changedFields"), // JSON array of field names
  
  // Context
  ipAddress: varchar("ipAddress", { length: 45 }),
  userAgent: varchar("userAgent", { length: 500 }),
  sessionId: varchar("sessionId", { length: 100 }),
  
  // Metadata
  description: text("description"),
  category: mysqlEnum("category", [
    "system_management",
    "compliance",
    "certification",
    "user_management",
    "settings",
    "billing",
    "api_access",
    "document",
    "security"
  ]).notNull(),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AuditTrailEntry = typeof auditTrail.$inferSelect;
export type InsertAuditTrailEntry = typeof auditTrail.$inferInsert;

/**
 * Dashboard Widget Layouts - Personalisierbare Widget-Anordnung
 */
export const dashboardLayouts = mysqlTable("dashboardLayouts", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  
  // Layout configuration
  layout: text("layout").notNull(), // JSON array of widget configurations
  
  // Metadata
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type DashboardLayout = typeof dashboardLayouts.$inferSelect;
export type InsertDashboardLayout = typeof dashboardLayouts.$inferInsert;

/**
 * Compliance Report Schedules - Automatische E-Mail-Reports
 */
export const complianceReportSchedules = mysqlTable("complianceReportSchedules", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  
  // Schedule configuration
  name: varchar("name", { length: 255 }).notNull(),
  frequency: mysqlEnum("frequency", ["daily", "weekly", "monthly"]).notNull(),
  dayOfWeek: int("dayOfWeek"), // 0-6 for weekly
  dayOfMonth: int("dayOfMonth"), // 1-31 for monthly
  time: varchar("time", { length: 5 }).default("09:00").notNull(), // HH:MM
  timezone: varchar("timezone", { length: 50 }).default("Europe/Berlin").notNull(),
  
  // Report configuration
  reportType: mysqlEnum("reportType", ["summary", "detailed", "executive"]).default("summary").notNull(),
  includeCharts: boolean("includeCharts").default(true).notNull(),
  includeTrends: boolean("includeTrends").default(true).notNull(),
  includeRecommendations: boolean("includeRecommendations").default(true).notNull(),
  
  // Recipients
  recipients: text("recipients").notNull(), // JSON array of email addresses
  
  // Status
  isActive: boolean("isActive").default(true).notNull(),
  lastSentAt: timestamp("lastSentAt"),
  nextSendAt: timestamp("nextSendAt"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ComplianceReportSchedule = typeof complianceReportSchedules.$inferSelect;
export type InsertComplianceReportSchedule = typeof complianceReportSchedules.$inferInsert;

/**
 * External Integrations - Jira, Confluence, SharePoint
 */
export const externalIntegrations = mysqlTable("externalIntegrations", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  
  // Integration type
  integrationType: mysqlEnum("integrationType", ["jira", "confluence", "sharepoint", "slack", "teams"]).notNull(),
  
  // Connection details (encrypted)
  baseUrl: varchar("baseUrl", { length: 500 }),
  apiKey: varchar("apiKey", { length: 500 }),
  accessToken: varchar("accessToken", { length: 1000 }),
  refreshToken: varchar("refreshToken", { length: 1000 }),
  tokenExpiresAt: timestamp("tokenExpiresAt"),
  
  // Configuration
  projectKey: varchar("projectKey", { length: 100 }), // Jira project
  spaceKey: varchar("spaceKey", { length: 100 }), // Confluence space
  siteId: varchar("siteId", { length: 100 }), // SharePoint site
  
  // Settings
  syncEnabled: boolean("syncEnabled").default(true).notNull(),
  autoCreateIssues: boolean("autoCreateIssues").default(false).notNull(),
  autoSyncDocuments: boolean("autoSyncDocuments").default(false).notNull(),
  
  // Status
  status: mysqlEnum("status", ["connected", "disconnected", "error", "pending"]).default("pending").notNull(),
  lastSyncAt: timestamp("lastSyncAt"),
  lastError: text("lastError"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ExternalIntegration = typeof externalIntegrations.$inferSelect;
export type InsertExternalIntegration = typeof externalIntegrations.$inferInsert;

// Report History - Tracks sent compliance reports
export const reportHistory = mysqlTable("report_history", {
  id: int("id").primaryKey().autoincrement(),
  userId: int("userId").notNull(),
  
  // Report details
  reportType: mysqlEnum("reportType", ["compliance_summary", "risk_assessment", "audit_report", "custom"]).notNull(),
  reportTitle: varchar("reportTitle", { length: 255 }).notNull(),
  
  // Recipients
  recipients: json("recipients").$type<string[]>().notNull(),
  recipientCount: int("recipientCount").notNull(),
  
  // Status tracking
  status: mysqlEnum("status", ["pending", "sending", "sent", "failed", "partial"]).default("pending").notNull(),
  sentAt: timestamp("sentAt"),
  
  // Delivery tracking
  deliveredCount: int("deliveredCount").default(0).notNull(),
  failedCount: int("failedCount").default(0).notNull(),
  openedCount: int("openedCount").default(0).notNull(),
  
  // Report content metadata
  systemsIncluded: int("systemsIncluded").default(0).notNull(),
  complianceScore: int("complianceScore"),
  reportPeriodStart: timestamp("reportPeriodStart"),
  reportPeriodEnd: timestamp("reportPeriodEnd"),
  
  // File reference
  pdfUrl: varchar("pdfUrl", { length: 500 }),
  fileSize: int("fileSize"),
  
  // Error tracking
  lastError: text("lastError"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type ReportHistory = typeof reportHistory.$inferSelect;
export type InsertReportHistory = typeof reportHistory.$inferInsert;

// Custom Dashboard Templates - User-created templates
export const customDashboardTemplates = mysqlTable("custom_dashboard_templates", {
  id: int("id").primaryKey().autoincrement(),
  userId: int("userId").notNull(),
  
  // Template info
  name: varchar("name", { length: 100 }).notNull(),
  description: text("description"),
  icon: varchar("icon", { length: 10 }).default("📊").notNull(),
  
  // Layout configuration
  layout: json("layout").$type<Array<{i: string; type: string; x: number; y: number; w: number; h: number}>>().notNull(),
  
  // Sharing
  isPublic: boolean("isPublic").default(false).notNull(),
  isTeamTemplate: boolean("isTeamTemplate").default(false).notNull(),
  
  // Stats
  usageCount: int("usageCount").default(0).notNull(),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type CustomDashboardTemplate = typeof customDashboardTemplates.$inferSelect;
export type InsertCustomDashboardTemplate = typeof customDashboardTemplates.$inferInsert;


/**
 * Contact form inquiries from website visitors
 */
export const contactInquiries = mysqlTable("contactInquiries", {
  id: int("id").autoincrement().primaryKey(),
  
  // Personal info
  firstName: varchar("firstName", { length: 100 }).notNull(),
  lastName: varchar("lastName", { length: 100 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  phone: varchar("phone", { length: 50 }),
  
  // Company info
  company: varchar("company", { length: 255 }).notNull(),
  jobTitle: varchar("jobTitle", { length: 255 }),
  companySize: mysqlEnum("companySize", ["1-10", "11-50", "51-200", "201-500", "501-1000", "1000+"]),
  industry: mysqlEnum("industry", [
    "finance", "healthcare", "automotive", "manufacturing", 
    "technology", "retail", "government", "education", "other"
  ]),
  
  // Inquiry details
  reason: mysqlEnum("reason", [
    "demo", "enterprise", "partnership", "support", "press", "other"
  ]).notNull(),
  aiSystemsCount: int("aiSystemsCount"),
  preferredDemoSlot: mysqlEnum("preferredDemoSlot", ["morning", "afternoon", "evening"]),
  message: text("message").notNull(),
  
  // Status tracking
  status: mysqlEnum("status", ["new", "contacted", "qualified", "converted", "closed"]).default("new").notNull(),
  assignedTo: int("assignedTo"),
  notes: text("notes"),
  
  // Timestamps
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  contactedAt: timestamp("contactedAt"),
});

export type ContactInquiry = typeof contactInquiries.$inferSelect;
export type InsertContactInquiry = typeof contactInquiries.$inferInsert;


/**
 * Activity log for contact inquiries - tracks all changes and communications
 */
export const contactActivityLog = mysqlTable("contactActivityLog", {
  id: int("id").autoincrement().primaryKey(),
  inquiryId: int("inquiryId").notNull(),
  userId: int("userId"), // User who performed the action (null for system actions)
  
  // Activity type
  activityType: mysqlEnum("activityType", [
    "created", "status_changed", "assigned", "note_added", 
    "email_sent", "call_logged", "meeting_scheduled", "follow_up"
  ]).notNull(),
  
  // Activity details
  previousValue: text("previousValue"),
  newValue: text("newValue"),
  description: text("description"),
  
  // Timestamps
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ContactActivityLog = typeof contactActivityLog.$inferSelect;
export type InsertContactActivityLog = typeof contactActivityLog.$inferInsert;


/**
 * Referral Program - Viral growth through user referrals
 */
export const referrals = mysqlTable("referrals", {
  id: int("id").autoincrement().primaryKey(),
  referrerId: int("referrerId").notNull(), // User who made the referral
  referredUserId: int("referredUserId"), // User who signed up (null until signup)
  
  // Referral code
  referralCode: varchar("referralCode", { length: 20 }).notNull().unique(),
  
  // Tracking
  referralLink: varchar("referralLink", { length: 500 }).notNull(),
  clicks: int("clicks").default(0).notNull(),
  
  // Status
  status: mysqlEnum("status", ["pending", "signed_up", "converted", "rewarded", "expired"]).default("pending").notNull(),
  
  // Reward tracking
  rewardType: mysqlEnum("rewardType", ["credit", "discount", "free_month", "commission"]).default("credit").notNull(),
  rewardAmount: int("rewardAmount").default(0).notNull(), // In cents
  rewardPaid: boolean("rewardPaid").default(false).notNull(),
  rewardPaidAt: timestamp("rewardPaidAt"),
  
  // Conversion tracking
  signedUpAt: timestamp("signedUpAt"),
  convertedAt: timestamp("convertedAt"),
  conversionValue: int("conversionValue"), // First payment amount in cents
  
  // Metadata
  source: varchar("source", { length: 100 }), // Where the referral link was shared
  campaign: varchar("campaign", { length: 100 }), // Marketing campaign if any
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  expiresAt: timestamp("expiresAt"),
});

export type Referral = typeof referrals.$inferSelect;
export type InsertReferral = typeof referrals.$inferInsert;

/**
 * Referral Rewards - Track earned rewards
 */
export const referralRewards = mysqlTable("referralRewards", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  referralId: int("referralId").notNull(),
  
  // Reward details
  rewardType: mysqlEnum("rewardType", ["credit", "discount", "free_month", "commission"]).notNull(),
  amount: int("amount").notNull(), // In cents
  description: varchar("description", { length: 255 }).notNull(),
  
  // Status
  status: mysqlEnum("status", ["pending", "approved", "paid", "rejected", "expired"]).default("pending").notNull(),
  
  // Payment details
  paidAt: timestamp("paidAt"),
  paymentMethod: varchar("paymentMethod", { length: 50 }),
  paymentReference: varchar("paymentReference", { length: 255 }),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  expiresAt: timestamp("expiresAt"),
});

export type ReferralReward = typeof referralRewards.$inferSelect;
export type InsertReferralReward = typeof referralRewards.$inferInsert;

/**
 * Marketing Campaigns - Track marketing initiatives
 */
export const marketingCampaigns = mysqlTable("marketingCampaigns", {
  id: int("id").autoincrement().primaryKey(),
  
  // Campaign info
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  type: mysqlEnum("type", ["email", "social", "content", "referral", "paid", "event"]).notNull(),
  
  // Targeting
  targetAudience: text("targetAudience"), // JSON
  channels: text("channels"), // JSON array
  
  // Content
  subject: varchar("subject", { length: 255 }),
  content: text("content"),
  ctaUrl: varchar("ctaUrl", { length: 500 }),
  ctaText: varchar("ctaText", { length: 100 }),
  
  // Schedule
  status: mysqlEnum("status", ["draft", "scheduled", "active", "paused", "completed", "cancelled"]).default("draft").notNull(),
  scheduledAt: timestamp("scheduledAt"),
  startedAt: timestamp("startedAt"),
  completedAt: timestamp("completedAt"),
  
  // Budget
  budget: int("budget"), // In cents
  spent: int("spent").default(0).notNull(),
  
  // Metrics
  impressions: int("impressions").default(0).notNull(),
  clicks: int("clicks").default(0).notNull(),
  conversions: int("conversions").default(0).notNull(),
  revenue: int("revenue").default(0).notNull(),
  
  // A/B Testing
  isAbTest: boolean("isAbTest").default(false).notNull(),
  variantA: text("variantA"), // JSON
  variantB: text("variantB"), // JSON
  winningVariant: mysqlEnum("winningVariant", ["A", "B"]),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type MarketingCampaign = typeof marketingCampaigns.$inferSelect;
export type InsertMarketingCampaign = typeof marketingCampaigns.$inferInsert;

/**
 * Social Media Posts - Scheduled and published posts
 */
export const socialMediaPosts = mysqlTable("socialMediaPosts", {
  id: int("id").autoincrement().primaryKey(),
  campaignId: int("campaignId"),
  
  // Platform
  platform: mysqlEnum("platform", ["linkedin", "twitter", "facebook", "instagram"]).notNull(),
  
  // Content
  content: text("content").notNull(),
  mediaUrls: text("mediaUrls"), // JSON array
  hashtags: text("hashtags"), // JSON array
  
  // Schedule
  status: mysqlEnum("status", ["draft", "scheduled", "published", "failed"]).default("draft").notNull(),
  scheduledAt: timestamp("scheduledAt"),
  publishedAt: timestamp("publishedAt"),
  
  // External IDs
  externalPostId: varchar("externalPostId", { length: 255 }),
  
  // Metrics
  impressions: int("impressions").default(0).notNull(),
  likes: int("likes").default(0).notNull(),
  shares: int("shares").default(0).notNull(),
  comments: int("comments").default(0).notNull(),
  clicks: int("clicks").default(0).notNull(),
  
  // Error tracking
  lastError: text("lastError"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SocialMediaPost = typeof socialMediaPosts.$inferSelect;
export type InsertSocialMediaPost = typeof socialMediaPosts.$inferInsert;

/**
 * Email Drip Campaigns - Automated email sequences
 */
export const dripCampaigns = mysqlTable("dripCampaigns", {
  id: int("id").autoincrement().primaryKey(),
  
  // Campaign info
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  trigger: mysqlEnum("trigger", ["signup", "trial_start", "purchase", "inactivity", "custom"]).notNull(),
  
  // Status
  status: mysqlEnum("status", ["draft", "active", "paused", "completed"]).default("draft").notNull(),
  
  // Sequence (JSON array of email steps)
  sequence: text("sequence").notNull(), // [{delay: 0, subject: "", content: "", templateId: null}]
  
  // Targeting
  targetSegment: text("targetSegment"), // JSON filter criteria
  
  // Metrics
  totalEnrolled: int("totalEnrolled").default(0).notNull(),
  totalCompleted: int("totalCompleted").default(0).notNull(),
  totalConverted: int("totalConverted").default(0).notNull(),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type DripCampaign = typeof dripCampaigns.$inferSelect;
export type InsertDripCampaign = typeof dripCampaigns.$inferInsert;

/**
 * Drip Campaign Enrollments - Users in drip campaigns
 */
export const dripEnrollments = mysqlTable("dripEnrollments", {
  id: int("id").autoincrement().primaryKey(),
  campaignId: int("campaignId").notNull(),
  userId: int("userId").notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  
  // Progress
  currentStep: int("currentStep").default(0).notNull(),
  status: mysqlEnum("status", ["active", "completed", "unsubscribed", "bounced"]).default("active").notNull(),
  
  // Tracking
  lastEmailSentAt: timestamp("lastEmailSentAt"),
  nextEmailAt: timestamp("nextEmailAt"),
  completedAt: timestamp("completedAt"),
  
  // Engagement
  emailsOpened: int("emailsOpened").default(0).notNull(),
  emailsClicked: int("emailsClicked").default(0).notNull(),
  converted: boolean("converted").default(false).notNull(),
  convertedAt: timestamp("convertedAt"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type DripEnrollment = typeof dripEnrollments.$inferSelect;
export type InsertDripEnrollment = typeof dripEnrollments.$inferInsert;

/**
 * Automation Metrics - Real-time metrics for autonomous growth engine
 */
export const automationMetrics = mysqlTable("automationMetrics", {
  id: int("id").autoincrement().primaryKey(),
  
  // Timestamp
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  
  // Automation Config
  intervalMinutes: int("intervalMinutes").notNull(),
  maxLeadsPerRun: int("maxLeadsPerRun").notNull(),
  aggressiveMode: boolean("aggressiveMode").default(false).notNull(),
  
  // Run Metrics
  totalRuns: int("totalRuns").default(0).notNull(),
  leadsProcessed: int("leadsProcessed").default(0).notNull(),
  emailsSent: int("emailsSent").default(0).notNull(),
  hotLeadsDetected: int("hotLeadsDetected").default(0).notNull(),
  errors: int("errors").default(0).notNull(),
  
  // Growth Metrics
  viralCoefficient: decimal("viralCoefficient", { precision: 5, scale: 2 }).default("0.00").notNull(),
  
  // Email Nurturing Stats
  totalScheduled: int("totalScheduled").default(0).notNull(),
  emailsPending: int("emailsPending").default(0).notNull(),
  emailsOpened: int("emailsOpened").default(0).notNull(),
  emailsClicked: int("emailsClicked").default(0).notNull(),
  
  // Sequence Performance (JSON)
  sequenceStats: text("sequenceStats"), // {welcome: {sent: 0, opens: 0, clicks: 0}, ...}
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type AutomationMetric = typeof automationMetrics.$inferSelect;
export type InsertAutomationMetric = typeof automationMetrics.$inferInsert;

/**
 * Lead Magnets - Downloadable resources for lead generation
 */
export const leadMagnets = mysqlTable("leadMagnets", {
  id: int("id").autoincrement().primaryKey(),
  
  // Content
  title: varchar("title", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  description: text("description"),
  type: mysqlEnum("type", ["whitepaper", "checklist", "guide", "template", "report"]).notNull(),
  
  // File
  fileUrl: varchar("fileUrl", { length: 500 }), // S3 URL for pre-generated PDF
  fileKey: varchar("fileKey", { length: 500 }), // S3 key for deletion
  fileSize: int("fileSize"), // in bytes
  
  // Metadata
  coverImage: varchar("coverImage", { length: 500 }),
  category: varchar("category", { length: 100 }),
  tags: text("tags"), // JSON array
  
  // Lead Generation
  requiresEmail: boolean("requiresEmail").default(true).notNull(),
  requiresCompanyInfo: boolean("requiresCompanyInfo").default(false).notNull(),
  
  // Analytics
  viewCount: int("viewCount").default(0).notNull(),
  downloadCount: int("downloadCount").default(0).notNull(),
  conversionRate: decimal("conversionRate", { precision: 5, scale: 2 }).default("0.00").notNull(),
  
  // Status
  status: mysqlEnum("status", ["draft", "published", "archived"]).default("draft").notNull(),
  publishedAt: timestamp("publishedAt"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type LeadMagnet = typeof leadMagnets.$inferSelect;
export type InsertLeadMagnet = typeof leadMagnets.$inferInsert;

/**
 * Lead Downloads - Track who downloaded what lead magnet
 */
export const leadDownloads = mysqlTable("leadDownloads", {
  id: int("id").autoincrement().primaryKey(),
  
  // Lead Magnet
  leadMagnetId: int("leadMagnetId").notNull(),
  
  // Lead Info
  email: varchar("email", { length: 320 }).notNull(),
  name: varchar("name", { length: 255 }),
  companyName: varchar("companyName", { length: 255 }),
  companySize: mysqlEnum("companySize", ["1-50", "51-200", "201-1000", "1000+"]),
  industry: varchar("industry", { length: 100 }),
  phoneNumber: varchar("phoneNumber", { length: 50 }),
  
  // Tracking
  ipAddress: varchar("ipAddress", { length: 45 }),
  userAgent: text("userAgent"),
  referrer: varchar("referrer", { length: 500 }),
  utmSource: varchar("utmSource", { length: 100 }),
  utmMedium: varchar("utmMedium", { length: 100 }),
  utmCampaign: varchar("utmCampaign", { length: 100 }),
  
  // CRM Integration
  contactInquiryId: int("contactInquiryId"), // Link to CRM if converted
  userId: int("userId"), // Link to user if they signed up
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type LeadDownload = typeof leadDownloads.$inferSelect;
export type InsertLeadDownload = typeof leadDownloads.$inferInsert;
