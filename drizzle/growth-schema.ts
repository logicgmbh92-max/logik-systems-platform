import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";

/**
 * Autonomous Growth Engine - Database Schema
 * Tracks all autonomous marketing and sales activities
 */

// Google Ads Campaigns
export const googleAdsCampaigns = sqliteTable("google_ads_campaigns", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  budget: real("budget").notNull(), // Daily budget in EUR
  status: text("status").notNull(), // active, paused, completed
  targetKeywords: text("target_keywords").notNull(), // JSON array
  adCopy: text("ad_copy").notNull(), // JSON object with headlines/descriptions
  conversions: integer("conversions").default(0),
  spend: real("spend").default(0),
  clicks: integer("clicks").default(0),
  impressions: integer("impressions").default(0),
  ctr: real("ctr").default(0), // Click-through rate
  cpc: real("cpc").default(0), // Cost per click
  conversionRate: real("conversion_rate").default(0),
  roi: real("roi").default(0),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  lastOptimizedAt: integer("last_optimized_at", { mode: "timestamp" }),
});

// LinkedIn Outreach Campaigns
export const linkedinCampaigns = sqliteTable("linkedin_campaigns", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  targetAudience: text("target_audience").notNull(), // JSON: titles, industries, company sizes
  messageTemplate: text("message_template").notNull(),
  status: text("status").notNull(), // active, paused, completed
  connectionsSent: integer("connections_sent").default(0),
  connectionsAccepted: integer("connections_accepted").default(0),
  messagesSent: integer("messages_sent").default(0),
  replies: integer("replies").default(0),
  meetings: integer("meetings").default(0),
  conversions: integer("conversions").default(0),
  acceptanceRate: real("acceptance_rate").default(0),
  replyRate: real("reply_rate").default(0),
  conversionRate: real("conversion_rate").default(0),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  lastRunAt: integer("last_run_at", { mode: "timestamp" }),
});

// SEO Content Generation
export const seoContent = sqliteTable("seo_content", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  content: text("content").notNull(),
  metaDescription: text("meta_description").notNull(),
  targetKeywords: text("target_keywords").notNull(), // JSON array
  status: text("status").notNull(), // draft, published, optimizing
  wordCount: integer("word_count").notNull(),
  readabilityScore: real("readability_score"),
  seoScore: real("seo_score"),
  organicViews: integer("organic_views").default(0),
  organicConversions: integer("organic_conversions").default(0),
  backlinks: integer("backlinks").default(0),
  domainAuthority: integer("domain_authority"),
  publishedAt: integer("published_at", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  lastOptimizedAt: integer("last_optimized_at", { mode: "timestamp" }),
});

// Backlink Building
export const backlinkCampaigns = sqliteTable("backlink_campaigns", {
  id: text("id").primaryKey(),
  targetUrl: text("target_url").notNull(),
  anchorText: text("anchor_text").notNull(),
  targetDomains: text("target_domains").notNull(), // JSON array of target websites
  status: text("status").notNull(), // active, paused, completed
  outreachSent: integer("outreach_sent").default(0),
  responses: integer("responses").default(0),
  backlinksAcquired: integer("backlinks_acquired").default(0),
  averageDomainAuthority: real("average_domain_authority"),
  responseRate: real("response_rate").default(0),
  successRate: real("success_rate").default(0),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  lastRunAt: integer("last_run_at", { mode: "timestamp" }),
});

// Partnership Outreach
export const partnershipCampaigns = sqliteTable("partnership_campaigns", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  targetPartnerType: text("target_partner_type").notNull(), // compliance-consultants, law-firms, tech-vendors
  targetCriteria: text("target_criteria").notNull(), // JSON: size, location, specialization
  pitchTemplate: text("pitch_template").notNull(),
  status: text("status").notNull(), // active, paused, completed
  outreachSent: integer("outreach_sent").default(0),
  responses: integer("responses").default(0),
  meetings: integer("meetings").default(0),
  partnershipsEstablished: integer("partnerships_established").default(0),
  responseRate: real("response_rate").default(0),
  conversionRate: real("conversion_rate").default(0),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  lastRunAt: integer("last_run_at", { mode: "timestamp" }),
});

// Enterprise Sales Automation
export const enterpriseSalesCampaigns = sqliteTable("enterprise_sales_campaigns", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  targetCompanySize: text("target_company_size").notNull(), // 100-500, 500-1000, 1000+
  targetIndustries: text("target_industries").notNull(), // JSON array
  targetTitles: text("target_titles").notNull(), // JSON array: CTO, CIO, Compliance Officer
  emailSequence: text("email_sequence").notNull(), // JSON array of email templates
  status: text("status").notNull(), // active, paused, completed
  prospectsFetched: integer("prospects_fetched").default(0),
  emailsSent: integer("emails_sent").default(0),
  opens: integer("opens").default(0),
  clicks: integer("clicks").default(0),
  replies: integer("replies").default(0),
  meetings: integer("meetings").default(0),
  deals: integer("deals").default(0),
  revenue: real("revenue").default(0),
  openRate: real("open_rate").default(0),
  clickRate: real("click_rate").default(0),
  replyRate: real("reply_rate").default(0),
  conversionRate: real("conversion_rate").default(0),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  lastRunAt: integer("last_run_at", { mode: "timestamp" }),
});

// Growth Metrics (Daily Aggregation)
export const growthMetrics = sqliteTable("growth_metrics", {
  id: text("id").primaryKey(),
  date: text("date").notNull(), // YYYY-MM-DD
  channel: text("channel").notNull(), // google-ads, linkedin, seo, backlinks, partnerships, enterprise-sales
  visitors: integer("visitors").default(0),
  leads: integer("leads").default(0),
  trials: integer("trials").default(0),
  conversions: integer("conversions").default(0),
  revenue: real("revenue").default(0),
  spend: real("spend").default(0),
  roi: real("roi").default(0),
  cac: real("cac").default(0), // Customer Acquisition Cost
  ltv: real("ltv").default(0), // Lifetime Value
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});

// Autonomous Decisions Log
export const autonomousDecisions = sqliteTable("autonomous_decisions", {
  id: text("id").primaryKey(),
  decisionType: text("decision_type").notNull(), // budget-allocation, campaign-pause, content-optimization, etc.
  channel: text("channel").notNull(),
  campaignId: text("campaign_id"),
  decision: text("decision").notNull(), // JSON object with decision details
  reasoning: text("reasoning").notNull(),
  expectedImpact: text("expected_impact").notNull(),
  actualImpact: text("actual_impact"),
  confidence: real("confidence").notNull(), // 0-1
  status: text("status").notNull(), // pending, executed, validated, rolled-back
  executedAt: integer("executed_at", { mode: "timestamp" }),
  validatedAt: integer("validated_at", { mode: "timestamp" }),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
});
