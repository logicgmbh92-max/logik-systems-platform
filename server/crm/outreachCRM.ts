/**
 * Advanced Outreach CRM System
 * 
 * Features:
 * 1. Email Reply Tracking - Automatic detection of responses
 * 2. CRM Pipeline - Lead stages and automatic progression
 * 3. A/B Testing - Multiple email variants with conversion tracking
 */

import { db } from "../db";
import { notifyOwner } from "../_core/notification";
import { notifySlackHotLead, notifySlackStageChange, notifySlackReply } from "../integrations/slackIntegration";
import { generateLeadMeetingLink } from "../integrations/calendlyIntegration";

// ============================================
// CRM LEAD PIPELINE
// ============================================

export type LeadStage = 
  | "new"           // Just added to system
  | "contacted"     // Initial email sent
  | "followup1"     // First follow-up sent
  | "followup2"     // Second follow-up sent
  | "replied"       // Lead replied to email
  | "interested"    // Showed interest
  | "meeting"       // Meeting scheduled
  | "proposal"      // Proposal sent
  | "negotiation"   // In negotiation
  | "closed_won"    // Deal closed - won
  | "closed_lost";  // Deal closed - lost

export type LeadSource = "outreach" | "inbound" | "referral" | "event" | "website";

export interface CRMLead {
  id: string;
  company: string;
  contactName: string | null;
  contactEmail: string;
  contactRole: string | null;
  industry: string;
  companySize: string;
  aiSystems: string;
  
  // Pipeline
  stage: LeadStage;
  source: LeadSource;
  assignedTo: string | null;
  
  // Outreach tracking
  emailsSent: number;
  emailsOpened: number;
  emailsClicked: number;
  repliesReceived: number;
  lastContactDate: Date | null;
  nextFollowUpDate: Date | null;
  
  // A/B Testing
  emailVariant: string;
  subjectLineVariant: string;
  
  // Value
  estimatedValue: number;
  probability: number;
  
  // Notes
  notes: string[];
  tags: string[];
  
  // Timestamps
  createdAt: Date;
  updatedAt: Date;
  convertedAt: Date | null;
}

// In-memory CRM database
const crmLeads: Map<string, CRMLead> = new Map();

// ============================================
// A/B TESTING VARIANTS
// ============================================

export interface EmailVariant {
  id: string;
  name: string;
  subjectLine: string;
  preheader: string;
  ctaText: string;
  tone: "formal" | "friendly" | "urgent";
  
  // Metrics
  sent: number;
  opened: number;
  clicked: number;
  replied: number;
  converted: number;
  
  // Calculated
  openRate: number;
  clickRate: number;
  replyRate: number;
  conversionRate: number;
}

// A/B Test Variants
const emailVariants: Map<string, EmailVariant> = new Map([
  ["variant_a", {
    id: "variant_a",
    name: "Formal - Compliance Focus",
    subjectLine: "EU AI Act Compliance für {company} - Kostenlose Analyse",
    preheader: "Strafen bis 35 Mio. Euro vermeiden",
    ctaText: "Kostenlose Demo vereinbaren",
    tone: "formal",
    sent: 0, opened: 0, clicked: 0, replied: 0, converted: 0,
    openRate: 0, clickRate: 0, replyRate: 0, conversionRate: 0,
  }],
  ["variant_b", {
    id: "variant_b",
    name: "Urgent - Deadline Focus",
    subjectLine: "⚠️ {company}: EU AI Act Deadline - Handeln Sie jetzt",
    preheader: "Die Zeit läuft ab",
    ctaText: "Jetzt Compliance sichern →",
    tone: "urgent",
    sent: 0, opened: 0, clicked: 0, replied: 0, converted: 0,
    openRate: 0, clickRate: 0, replyRate: 0, conversionRate: 0,
  }],
  ["variant_c", {
    id: "variant_c",
    name: "Friendly - Value Focus",
    subjectLine: "Wie {company} 90% Zeit bei AI Compliance sparen kann",
    preheader: "500+ Unternehmen vertrauen uns bereits",
    ctaText: "Mehr erfahren",
    tone: "friendly",
    sent: 0, opened: 0, clicked: 0, replied: 0, converted: 0,
    openRate: 0, clickRate: 0, replyRate: 0, conversionRate: 0,
  }],
  ["variant_d", {
    id: "variant_d",
    name: "Personal - Executive Focus",
    subjectLine: "Persönliche Einladung: AI Governance Strategie für {company}",
    preheader: "Exklusiv für Enterprise-Entscheider",
    ctaText: "Termin vereinbaren",
    tone: "formal",
    sent: 0, opened: 0, clicked: 0, replied: 0, converted: 0,
    openRate: 0, clickRate: 0, replyRate: 0, conversionRate: 0,
  }],
]);

// ============================================
// CRM FUNCTIONS
// ============================================

/**
 * Create a new lead in the CRM
 */
export function createLead(data: {
  company: string;
  contactEmail: string;
  contactName?: string;
  contactRole?: string;
  industry: string;
  companySize: string;
  aiSystems: string;
  source: LeadSource;
  estimatedValue?: number;
}): CRMLead {
  const id = `lead_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  // Select A/B variant (round-robin)
  const variants = Array.from(emailVariants.keys());
  const variantIndex = crmLeads.size % variants.length;
  const selectedVariant = variants[variantIndex];
  
  const lead: CRMLead = {
    id,
    company: data.company,
    contactName: data.contactName || null,
    contactEmail: data.contactEmail,
    contactRole: data.contactRole || null,
    industry: data.industry,
    companySize: data.companySize,
    aiSystems: data.aiSystems,
    
    stage: "new",
    source: data.source,
    assignedTo: null,
    
    emailsSent: 0,
    emailsOpened: 0,
    emailsClicked: 0,
    repliesReceived: 0,
    lastContactDate: null,
    nextFollowUpDate: new Date(),
    
    emailVariant: selectedVariant,
    subjectLineVariant: selectedVariant,
    
    estimatedValue: data.estimatedValue || calculateEstimatedValue(data.companySize),
    probability: 10, // Start at 10%
    
    notes: [],
    tags: [],
    
    createdAt: new Date(),
    updatedAt: new Date(),
    convertedAt: null,
  };
  
  crmLeads.set(id, lead);
  console.log(`[CRM] ✅ Lead created: ${data.company} (${id})`);
  
  return lead;
}

/**
 * Calculate estimated deal value based on company size
 */
function calculateEstimatedValue(companySize: string): number {
  const sizeMap: Record<string, number> = {
    "1-50": 3588,      // Starter annual
    "51-200": 9588,    // Professional annual
    "201-1000": 29988, // Enterprise annual
    "1000+": 95988,    // Ultimate annual
  };
  return sizeMap[companySize] || 9588;
}

/**
 * Update lead stage
 */
export function updateLeadStage(leadId: string, newStage: LeadStage, note?: string): boolean {
  const lead = crmLeads.get(leadId);
  if (!lead) return false;
  
  const oldStage = lead.stage;
  lead.stage = newStage;
  lead.updatedAt = new Date();
  
  // Update probability based on stage
  const stageProbability: Record<LeadStage, number> = {
    new: 10,
    contacted: 15,
    followup1: 20,
    followup2: 25,
    replied: 40,
    interested: 50,
    meeting: 60,
    proposal: 70,
    negotiation: 80,
    closed_won: 100,
    closed_lost: 0,
  };
  lead.probability = stageProbability[newStage];
  
  if (note) {
    lead.notes.push(`[${new Date().toISOString()}] Stage: ${oldStage} → ${newStage}. ${note}`);
  }
  
  // Notify on important stage changes
  if (newStage === "replied" || newStage === "meeting" || newStage === "closed_won") {
    notifyOwner({
      title: `🎯 Lead Update: ${lead.company}`,
      content: `Stage: ${oldStage} → ${newStage}\n${note || ""}`,
    });
    
    // Send Slack notification
    notifySlackStageChange(lead, oldStage, newStage, note).catch(err => {
      console.error("[CRM] Slack notification failed:", err);
    });
  }
  
  console.log(`[CRM] 📊 Lead ${lead.company}: ${oldStage} → ${newStage}`);
  return true;
}

/**
 * Record email sent
 */
export function recordEmailSent(leadId: string, variantId: string): void {
  const lead = crmLeads.get(leadId);
  if (lead) {
    lead.emailsSent++;
    lead.lastContactDate = new Date();
    lead.updatedAt = new Date();
    
    // Update stage based on emails sent
    if (lead.stage === "new") {
      lead.stage = "contacted";
    } else if (lead.stage === "contacted" && lead.emailsSent >= 2) {
      lead.stage = "followup1";
    } else if (lead.stage === "followup1" && lead.emailsSent >= 3) {
      lead.stage = "followup2";
    }
  }
  
  // Update variant metrics
  const variant = emailVariants.get(variantId);
  if (variant) {
    variant.sent++;
    updateVariantRates(variantId);
  }
}

/**
 * Record email opened (via tracking pixel)
 */
export function recordEmailOpened(leadId: string, variantId: string): void {
  const lead = crmLeads.get(leadId);
  if (lead) {
    lead.emailsOpened++;
    lead.updatedAt = new Date();
  }
  
  const variant = emailVariants.get(variantId);
  if (variant) {
    variant.opened++;
    updateVariantRates(variantId);
  }
}

/**
 * Record link clicked
 */
export function recordLinkClicked(leadId: string, variantId: string): void {
  const lead = crmLeads.get(leadId);
  if (lead) {
    lead.emailsClicked++;
    lead.updatedAt = new Date();
    
    // Clicking shows interest
    if (lead.stage === "contacted" || lead.stage === "followup1" || lead.stage === "followup2") {
      updateLeadStage(leadId, "interested", "Clicked link in email");
    }
  }
  
  const variant = emailVariants.get(variantId);
  if (variant) {
    variant.clicked++;
    updateVariantRates(variantId);
  }
}

/**
 * Record reply received
 */
export function recordReplyReceived(leadId: string, variantId: string, replyContent?: string): void {
  const lead = crmLeads.get(leadId);
  if (lead) {
    lead.repliesReceived++;
    lead.updatedAt = new Date();
    
    // Reply is a major event
    updateLeadStage(leadId, "replied", replyContent ? `Reply: ${replyContent.substring(0, 100)}...` : "Received reply");
  }
  
  const variant = emailVariants.get(variantId);
  if (variant) {
    variant.replied++;
    updateVariantRates(variantId);
  }
  
  // Notify owner immediately
  if (lead) {
    notifyOwner({
      title: `📧 ANTWORT ERHALTEN: ${lead.company}`,
      content: `${lead.contactEmail} hat auf Ihre Outreach-E-Mail geantwortet!\n\n${replyContent || "Keine Vorschau verfügbar"}\n\nBitte prüfen Sie Ihren Posteingang.`,
    });
    
    // Send Slack notification
    notifySlackReply(lead, replyContent || "Keine Vorschau verfügbar").catch(err => {
      console.error("[CRM] Slack reply notification failed:", err);
    });
  }
}

/**
 * Update variant conversion rates
 */
function updateVariantRates(variantId: string): void {
  const variant = emailVariants.get(variantId);
  if (!variant || variant.sent === 0) return;
  
  variant.openRate = (variant.opened / variant.sent) * 100;
  variant.clickRate = (variant.clicked / variant.sent) * 100;
  variant.replyRate = (variant.replied / variant.sent) * 100;
  variant.conversionRate = (variant.converted / variant.sent) * 100;
}

// ============================================
// A/B TESTING FUNCTIONS
// ============================================

/**
 * Get the best performing variant
 */
export function getBestVariant(): EmailVariant | null {
  let bestVariant: EmailVariant | null = null;
  let bestScore = -1;
  
  emailVariants.forEach(variant => {
    // Minimum 10 sends to be considered
    if (variant.sent < 10) return;
    
    // Score = weighted combination of metrics
    const score = (variant.openRate * 0.2) + 
                  (variant.clickRate * 0.3) + 
                  (variant.replyRate * 0.5);
    
    if (score > bestScore) {
      bestScore = score;
      bestVariant = variant;
    }
  });
  
  return bestVariant;
}

/**
 * Get variant for new lead (with exploration/exploitation)
 */
export function selectVariantForLead(): string {
  // 80% exploitation (use best), 20% exploration (random)
  const explore = Math.random() < 0.2;
  
  if (explore) {
    const variants = Array.from(emailVariants.keys());
    return variants[Math.floor(Math.random() * variants.length)];
  }
  
  const best = getBestVariant();
  return best?.id || "variant_a";
}

/**
 * Generate email content for variant
 */
export function generateVariantEmail(variantId: string, company: string): {
  subject: string;
  preheader: string;
  ctaText: string;
  tone: string;
} {
  const variant = emailVariants.get(variantId);
  if (!variant) {
    return {
      subject: `EU AI Act Compliance für ${company}`,
      preheader: "Kostenlose Analyse",
      ctaText: "Mehr erfahren",
      tone: "formal",
    };
  }
  
  return {
    subject: variant.subjectLine.replace("{company}", company),
    preheader: variant.preheader,
    ctaText: variant.ctaText,
    tone: variant.tone,
  };
}

// ============================================
// REPLY TRACKING
// ============================================

interface TrackedEmail {
  id: string;
  leadId: string;
  variantId: string;
  sentAt: Date;
  subject: string;
  recipient: string;
  trackingPixelId: string;
  opened: boolean;
  openedAt: Date | null;
  clicked: boolean;
  clickedAt: Date | null;
  replied: boolean;
  repliedAt: Date | null;
}

const trackedEmails: Map<string, TrackedEmail> = new Map();

/**
 * Create tracking record for sent email
 */
export function createEmailTracking(leadId: string, variantId: string, recipient: string, subject: string): string {
  const id = `track_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const trackingPixelId = `px_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  const tracking: TrackedEmail = {
    id,
    leadId,
    variantId,
    sentAt: new Date(),
    subject,
    recipient,
    trackingPixelId,
    opened: false,
    openedAt: null,
    clicked: false,
    clickedAt: null,
    replied: false,
    repliedAt: null,
  };
  
  trackedEmails.set(id, tracking);
  return id;
}

/**
 * Handle tracking pixel hit (email opened)
 */
export function handleTrackingPixelHit(trackingPixelId: string): void {
  trackedEmails.forEach(tracking => {
    if (tracking.trackingPixelId === trackingPixelId && !tracking.opened) {
      tracking.opened = true;
      tracking.openedAt = new Date();
      recordEmailOpened(tracking.leadId, tracking.variantId);
      console.log(`[Tracking] 👁️ Email opened: ${tracking.recipient}`);
    }
  });
}

/**
 * Handle link click
 */
export function handleLinkClick(trackingId: string): void {
  const tracking = trackedEmails.get(trackingId);
  if (tracking && !tracking.clicked) {
    tracking.clicked = true;
    tracking.clickedAt = new Date();
    recordLinkClicked(tracking.leadId, tracking.variantId);
    console.log(`[Tracking] 🖱️ Link clicked: ${tracking.recipient}`);
  }
}

/**
 * Check for email replies (simulated - would need email API integration)
 */
export async function checkForReplies(): Promise<number> {
  // In production, this would:
  // 1. Connect to email inbox via IMAP or API
  // 2. Search for replies to sent emails
  // 3. Match replies to tracked emails
  // 4. Update CRM accordingly
  
  console.log("[ReplyTracking] 🔍 Checking for email replies...");
  
  // Simulated reply detection for demo
  let repliesFound = 0;
  
  trackedEmails.forEach(tracking => {
    // Simulate 5% reply rate for demo
    if (!tracking.replied && Math.random() < 0.05) {
      tracking.replied = true;
      tracking.repliedAt = new Date();
      recordReplyReceived(tracking.leadId, tracking.variantId, "Simulated reply for demo");
      repliesFound++;
    }
  });
  
  if (repliesFound > 0) {
    console.log(`[ReplyTracking] ✅ Found ${repliesFound} new replies`);
  }
  
  return repliesFound;
}

// ============================================
// CRM ANALYTICS
// ============================================

export interface CRMAnalytics {
  totalLeads: number;
  leadsByStage: Record<LeadStage, number>;
  leadsBySource: Record<LeadSource, number>;
  totalPipelineValue: number;
  weightedPipelineValue: number;
  conversionRate: number;
  avgDealSize: number;
  
  // A/B Testing
  variantPerformance: Array<{
    id: string;
    name: string;
    sent: number;
    openRate: number;
    clickRate: number;
    replyRate: number;
  }>;
  bestVariant: string | null;
  
  // Outreach
  totalEmailsSent: number;
  totalOpens: number;
  totalClicks: number;
  totalReplies: number;
  overallOpenRate: number;
  overallClickRate: number;
  overallReplyRate: number;
}

/**
 * Get CRM analytics
 */
export function getCRMAnalytics(): CRMAnalytics {
  const leads = Array.from(crmLeads.values());
  
  // Initialize counters
  const leadsByStage: Record<LeadStage, number> = {
    new: 0, contacted: 0, followup1: 0, followup2: 0,
    replied: 0, interested: 0, meeting: 0, proposal: 0,
    negotiation: 0, closed_won: 0, closed_lost: 0,
  };
  
  const leadsBySource: Record<LeadSource, number> = {
    outreach: 0, inbound: 0, referral: 0, event: 0, website: 0,
  };
  
  let totalPipelineValue = 0;
  let weightedPipelineValue = 0;
  let closedWonValue = 0;
  let closedWonCount = 0;
  let totalEmailsSent = 0;
  let totalOpens = 0;
  let totalClicks = 0;
  let totalReplies = 0;
  
  leads.forEach(lead => {
    leadsByStage[lead.stage]++;
    leadsBySource[lead.source]++;
    
    if (lead.stage !== "closed_lost") {
      totalPipelineValue += lead.estimatedValue;
      weightedPipelineValue += lead.estimatedValue * (lead.probability / 100);
    }
    
    if (lead.stage === "closed_won") {
      closedWonValue += lead.estimatedValue;
      closedWonCount++;
    }
    
    totalEmailsSent += lead.emailsSent;
    totalOpens += lead.emailsOpened;
    totalClicks += lead.emailsClicked;
    totalReplies += lead.repliesReceived;
  });
  
  // Variant performance
  const variantPerformance = Array.from(emailVariants.values()).map(v => ({
    id: v.id,
    name: v.name,
    sent: v.sent,
    openRate: v.openRate,
    clickRate: v.clickRate,
    replyRate: v.replyRate,
  }));
  
  const best = getBestVariant();
  
  return {
    totalLeads: leads.length,
    leadsByStage,
    leadsBySource,
    totalPipelineValue,
    weightedPipelineValue,
    conversionRate: leads.length > 0 ? (closedWonCount / leads.length) * 100 : 0,
    avgDealSize: closedWonCount > 0 ? closedWonValue / closedWonCount : 0,
    
    variantPerformance,
    bestVariant: best?.name || null,
    
    totalEmailsSent,
    totalOpens,
    totalClicks,
    totalReplies,
    overallOpenRate: totalEmailsSent > 0 ? (totalOpens / totalEmailsSent) * 100 : 0,
    overallClickRate: totalEmailsSent > 0 ? (totalClicks / totalEmailsSent) * 100 : 0,
    overallReplyRate: totalEmailsSent > 0 ? (totalReplies / totalEmailsSent) * 100 : 0,
  };
}

/**
 * Generate CRM report
 */
export function generateCRMReport(): string {
  const analytics = getCRMAnalytics();
  const now = new Date();
  
  return `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📊 CRM & OUTREACH ANALYTICS REPORT
📅 ${now.toLocaleDateString('de-DE', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

💼 PIPELINE OVERVIEW
━━━━━━━━━━━━━━━━━━
• Total Leads: ${analytics.totalLeads}
• Pipeline Value: €${analytics.totalPipelineValue.toLocaleString('de-DE')}
• Weighted Value: €${analytics.weightedPipelineValue.toLocaleString('de-DE')}
• Conversion Rate: ${analytics.conversionRate.toFixed(1)}%
• Avg Deal Size: €${analytics.avgDealSize.toLocaleString('de-DE')}

📈 LEAD STAGES
━━━━━━━━━━━━━━━━━━
• New: ${analytics.leadsByStage.new}
• Contacted: ${analytics.leadsByStage.contacted}
• Follow-up 1: ${analytics.leadsByStage.followup1}
• Follow-up 2: ${analytics.leadsByStage.followup2}
• Replied: ${analytics.leadsByStage.replied}
• Interested: ${analytics.leadsByStage.interested}
• Meeting: ${analytics.leadsByStage.meeting}
• Proposal: ${analytics.leadsByStage.proposal}
• Closed Won: ${analytics.leadsByStage.closed_won}
• Closed Lost: ${analytics.leadsByStage.closed_lost}

📧 OUTREACH METRICS
━━━━━━━━━━━━━━━━━━
• Emails Sent: ${analytics.totalEmailsSent}
• Opens: ${analytics.totalOpens} (${analytics.overallOpenRate.toFixed(1)}%)
• Clicks: ${analytics.totalClicks} (${analytics.overallClickRate.toFixed(1)}%)
• Replies: ${analytics.totalReplies} (${analytics.overallReplyRate.toFixed(1)}%)

🧪 A/B TEST RESULTS
━━━━━━━━━━━━━━━━━━
${analytics.variantPerformance.map(v => 
  `• ${v.name}: ${v.sent} sent, ${v.openRate.toFixed(1)}% open, ${v.replyRate.toFixed(1)}% reply`
).join('\n')}

🏆 Best Variant: ${analytics.bestVariant || 'Not enough data'}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🤖 CRM System läuft autonom
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
`;
}

// ============================================
// INITIALIZATION
// ============================================

/**
 * Initialize CRM with existing enterprise targets
 */
export function initializeCRMWithTargets(targets: Array<{
  company: string;
  email: string;
  industry: string;
  aiSystems: string;
  segment: string;
}>): void {
  console.log("[CRM] 🚀 Initializing CRM with enterprise targets...");
  
  targets.forEach(target => {
    const companySize = target.segment === "dax" ? "1000+" : 
                        target.segment === "mdax" ? "201-1000" : "51-200";
    
    createLead({
      company: target.company,
      contactEmail: target.email,
      industry: target.industry,
      companySize,
      aiSystems: target.aiSystems,
      source: "outreach",
    });
  });
  
  console.log(`[CRM] ✅ Initialized ${crmLeads.size} leads in CRM`);
}

/**
 * Start CRM scheduler
 */
export function startCRMScheduler(): void {
  console.log("[CRM] 🚀 Starting CRM scheduler...");
  
  // Check for replies every 5 minutes
  setInterval(async () => {
    try {
      await checkForReplies();
    } catch (error) {
      console.error("[CRM] Error checking replies:", error);
    }
  }, 5 * 60 * 1000);
  
  // Generate daily report at 9:00 AM
  setInterval(() => {
    const now = new Date();
    if (now.getHours() === 9 && now.getMinutes() === 0) {
      const report = generateCRMReport();
      notifyOwner({
        title: "📊 Täglicher CRM Report",
        content: report,
      });
    }
  }, 60 * 1000);
  
  console.log("[CRM] ✅ CRM scheduler started");
}

// Export all leads for external access
export function getAllLeads(): CRMLead[] {
  return Array.from(crmLeads.values());
}

export function getLeadById(id: string): CRMLead | undefined {
  return crmLeads.get(id);
}

export function getLeadByEmail(email: string): CRMLead | undefined {
  return Array.from(crmLeads.values()).find(l => l.contactEmail === email);
}
