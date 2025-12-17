/**
 * IMAP Email Integration Service
 * 
 * Connects to email inbox via IMAP to detect replies to outreach emails.
 * Supports Gmail, Outlook, and custom IMAP servers.
 */

import { notifyOwner } from "../_core/notification";
import { 
  recordReplyReceived, 
  getLeadByEmail,
  updateLeadStage,
  getAllLeads
} from "../crm/outreachCRM";

// ============================================
// IMAP CONFIGURATION
// ============================================

export interface IMAPConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  password: string;
  mailbox: string;
}

// Default configurations for popular providers
export const IMAP_PRESETS: Record<string, Partial<IMAPConfig>> = {
  gmail: {
    host: "imap.gmail.com",
    port: 993,
    secure: true,
    mailbox: "INBOX",
  },
  outlook: {
    host: "outlook.office365.com",
    port: 993,
    secure: true,
    mailbox: "INBOX",
  },
  custom: {
    port: 993,
    secure: true,
    mailbox: "INBOX",
  },
};

// ============================================
// EMAIL PARSING
// ============================================

export interface ParsedEmail {
  id: string;
  from: string;
  fromName: string;
  to: string;
  subject: string;
  body: string;
  date: Date;
  inReplyTo: string | null;
  references: string[];
  isReply: boolean;
  originalSubject: string | null;
}

/**
 * Parse email address from "Name <email@domain.com>" format
 */
function parseEmailAddress(raw: string): { name: string; email: string } {
  const match = raw.match(/^(.+?)\s*<(.+?)>$/);
  if (match) {
    return { name: match[1].trim(), email: match[2].toLowerCase() };
  }
  return { name: "", email: raw.toLowerCase().trim() };
}

/**
 * Check if email subject indicates a reply
 */
function isReplySubject(subject: string): boolean {
  const replyPrefixes = ["re:", "aw:", "antw:", "sv:", "odp:", "r:"];
  const lowerSubject = subject.toLowerCase().trim();
  return replyPrefixes.some(prefix => lowerSubject.startsWith(prefix));
}

/**
 * Extract original subject from reply
 */
function extractOriginalSubject(subject: string): string {
  return subject.replace(/^(re:|aw:|antw:|sv:|odp:|r:)\s*/gi, "").trim();
}

/**
 * Check if email is likely a reply to our outreach
 */
function isOutreachReply(email: ParsedEmail): boolean {
  // Check subject patterns
  const outreachKeywords = [
    "eu ai act",
    "compliance",
    "logik systems",
    "kostenlose analyse",
    "ki-systeme",
    "demo",
  ];
  
  const lowerSubject = email.subject.toLowerCase();
  const lowerBody = email.body.toLowerCase();
  
  return outreachKeywords.some(keyword => 
    lowerSubject.includes(keyword) || lowerBody.includes(keyword)
  );
}

// ============================================
// SIMULATED IMAP CLIENT
// ============================================

// In production, this would use node-imap or imapflow
// For now, we simulate the IMAP connection

interface SimulatedEmail {
  id: string;
  from: string;
  subject: string;
  body: string;
  date: Date;
  processed: boolean;
}

// Simulated inbox for demo
let simulatedInbox: SimulatedEmail[] = [];
let lastCheckTime = new Date();

/**
 * Simulate receiving a reply (for demo purposes)
 */
export function simulateIncomingReply(
  fromEmail: string,
  fromName: string,
  subject: string,
  body: string
): void {
  const email: SimulatedEmail = {
    id: `email_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    from: `${fromName} <${fromEmail}>`,
    subject,
    body,
    date: new Date(),
    processed: false,
  };
  
  simulatedInbox.push(email);
  console.log(`[IMAP] 📨 Simulated reply received from ${fromEmail}`);
}

/**
 * Check for new emails in inbox
 */
export async function checkInbox(): Promise<ParsedEmail[]> {
  const newEmails: ParsedEmail[] = [];
  
  // Process unprocessed emails
  for (const email of simulatedInbox) {
    if (email.processed) continue;
    
    const { name, email: fromEmail } = parseEmailAddress(email.from);
    
    const parsed: ParsedEmail = {
      id: email.id,
      from: fromEmail,
      fromName: name,
      to: "outreach@logik-systems.com",
      subject: email.subject,
      body: email.body,
      date: email.date,
      inReplyTo: null,
      references: [],
      isReply: isReplySubject(email.subject),
      originalSubject: isReplySubject(email.subject) 
        ? extractOriginalSubject(email.subject) 
        : null,
    };
    
    email.processed = true;
    newEmails.push(parsed);
  }
  
  return newEmails;
}

// ============================================
// REPLY MATCHING ENGINE
// ============================================

interface MatchedReply {
  email: ParsedEmail;
  leadId: string;
  company: string;
  confidence: number;
  matchReason: string;
}

/**
 * Match incoming email to a lead in CRM
 */
export function matchEmailToLead(email: ParsedEmail): MatchedReply | null {
  // Try to find lead by email address
  const lead = getLeadByEmail(email.from);
  
  if (lead) {
    return {
      email,
      leadId: lead.id,
      company: lead.company,
      confidence: 100,
      matchReason: "Email address match",
    };
  }
  
  // Try to match by domain
  const domain = email.from.split("@")[1];
  const allLeads = getAllLeads();
  
  for (const l of allLeads) {
    const leadDomain = l.contactEmail.split("@")[1];
    if (leadDomain === domain) {
      return {
        email,
        leadId: l.id,
        company: l.company,
        confidence: 80,
        matchReason: "Domain match",
      };
    }
  }
  
  // Try to match by company name in email
  for (const l of allLeads) {
    const companyLower = l.company.toLowerCase();
    if (email.from.includes(companyLower) || 
        email.body.toLowerCase().includes(companyLower)) {
      return {
        email,
        leadId: l.id,
        company: l.company,
        confidence: 60,
        matchReason: "Company name match",
      };
    }
  }
  
  return null;
}

/**
 * Process matched reply and update CRM
 */
export async function processMatchedReply(match: MatchedReply): Promise<void> {
  console.log(`[IMAP] ✅ Processing reply from ${match.company} (${match.confidence}% confidence)`);
  
  // Record reply in CRM
  recordReplyReceived(match.leadId, "variant_a", match.email.body);
  
  // Analyze reply sentiment/intent
  const intent = analyzeReplyIntent(match.email.body);
  
  // Update lead stage based on intent
  if (intent === "interested") {
    updateLeadStage(match.leadId, "interested", `Reply: "${match.email.subject}"`);
  } else if (intent === "meeting_request") {
    updateLeadStage(match.leadId, "meeting", `Meeting requested: "${match.email.subject}"`);
  }
  
  // Notify owner
  await notifyOwner({
    title: `📧 ANTWORT: ${match.company}`,
    content: `
🎯 Lead: ${match.company}
📧 Von: ${match.email.from}
📋 Betreff: ${match.email.subject}
🎯 Intent: ${intent}
📊 Confidence: ${match.confidence}%

--- Nachricht ---
${match.email.body.substring(0, 500)}${match.email.body.length > 500 ? "..." : ""}
    `,
  });
}

/**
 * Analyze reply intent using keyword matching
 */
function analyzeReplyIntent(body: string): "interested" | "meeting_request" | "not_interested" | "auto_reply" | "unknown" {
  const lowerBody = body.toLowerCase();
  
  // Auto-reply detection
  const autoReplyKeywords = [
    "out of office",
    "abwesenheit",
    "automatische antwort",
    "auto-reply",
    "ich bin derzeit nicht erreichbar",
    "urlaub",
  ];
  if (autoReplyKeywords.some(k => lowerBody.includes(k))) {
    return "auto_reply";
  }
  
  // Not interested
  const notInterestedKeywords = [
    "kein interesse",
    "nicht interessiert",
    "no interest",
    "unsubscribe",
    "abmelden",
    "bitte keine weiteren",
    "remove me",
  ];
  if (notInterestedKeywords.some(k => lowerBody.includes(k))) {
    return "not_interested";
  }
  
  // Meeting request
  const meetingKeywords = [
    "termin",
    "meeting",
    "call",
    "gespräch",
    "telefonat",
    "demo",
    "präsentation",
    "wann hätten sie zeit",
    "verfügbar",
  ];
  if (meetingKeywords.some(k => lowerBody.includes(k))) {
    return "meeting_request";
  }
  
  // Interested
  const interestedKeywords = [
    "interesse",
    "mehr informationen",
    "weitere details",
    "klingt interessant",
    "erzählen sie mir mehr",
    "wie funktioniert",
    "preise",
    "kosten",
  ];
  if (interestedKeywords.some(k => lowerBody.includes(k))) {
    return "interested";
  }
  
  return "unknown";
}

// ============================================
// IMAP SERVICE SCHEDULER
// ============================================

let isRunning = false;

/**
 * Check inbox for new replies
 */
export async function checkForNewReplies(): Promise<number> {
  if (isRunning) return 0;
  isRunning = true;
  
  try {
    console.log("[IMAP] 🔍 Checking inbox for new replies...");
    
    const newEmails = await checkInbox();
    let repliesProcessed = 0;
    
    for (const email of newEmails) {
      // Check if it's likely an outreach reply
      if (!email.isReply && !isOutreachReply(email)) {
        console.log(`[IMAP] ⏭️ Skipping non-reply email: ${email.subject}`);
        continue;
      }
      
      // Try to match to a lead
      const match = matchEmailToLead(email);
      
      if (match) {
        await processMatchedReply(match);
        repliesProcessed++;
      } else {
        console.log(`[IMAP] ❓ Could not match email to lead: ${email.from}`);
        
        // Still notify owner about unmatched reply
        await notifyOwner({
          title: "📧 Unzugeordnete E-Mail",
          content: `Von: ${email.from}\nBetreff: ${email.subject}\n\n${email.body.substring(0, 300)}...`,
        });
      }
    }
    
    if (repliesProcessed > 0) {
      console.log(`[IMAP] ✅ Processed ${repliesProcessed} replies`);
    }
    
    return repliesProcessed;
  } finally {
    isRunning = false;
  }
}

/**
 * Start IMAP monitoring service
 */
export function startIMAPService(): void {
  console.log("[IMAP] 🚀 Starting IMAP monitoring service...");
  
  // Check inbox every 2 minutes
  setInterval(async () => {
    try {
      await checkForNewReplies();
    } catch (error) {
      console.error("[IMAP] Error checking inbox:", error);
    }
  }, 2 * 60 * 1000);
  
  // Initial check after 30 seconds
  setTimeout(async () => {
    try {
      await checkForNewReplies();
    } catch (error) {
      console.error("[IMAP] Error in initial check:", error);
    }
  }, 30000);
  
  console.log("[IMAP] ✅ IMAP service started (checking every 2 minutes)");
}

// ============================================
// DEMO FUNCTIONS
// ============================================

/**
 * Generate demo replies for testing
 */
export function generateDemoReplies(): void {
  const demoReplies = [
    {
      from: "info@bmw.com",
      name: "BMW AG",
      subject: "Re: EU AI Act Compliance für BMW AG - Kostenlose Analyse",
      body: "Vielen Dank für Ihre Nachricht. Das Thema EU AI Act ist für uns sehr relevant. Könnten Sie uns weitere Informationen zusenden? Wann hätten Sie Zeit für ein kurzes Gespräch?",
    },
    {
      from: "compliance@sap.com",
      name: "SAP SE",
      subject: "AW: EU AI Act Compliance für SAP SE",
      body: "Guten Tag, wir haben bereits eine interne Compliance-Lösung, aber Ihre Plattform klingt interessant. Können Sie mir mehr über die Preise und Features erzählen?",
    },
    {
      from: "digital@siemens.com",
      name: "Siemens AG",
      subject: "Re: EU AI Act Compliance",
      body: "Danke für die Information. Wir würden gerne eine Demo vereinbaren. Bitte schlagen Sie einige Termine vor.",
    },
  ];
  
  // Add one random demo reply
  const randomReply = demoReplies[Math.floor(Math.random() * demoReplies.length)];
  simulateIncomingReply(randomReply.from, randomReply.name, randomReply.subject, randomReply.body);
}

// Export for testing
export { simulatedInbox, lastCheckTime };
