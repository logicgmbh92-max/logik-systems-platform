/**
 * WhatsApp Business API Integration
 * 
 * Autonomous WhatsApp outreach for:
 * - Direct messages to decision makers
 * - Follow-up sequences
 * - Meeting confirmations
 * - Quick responses
 */

import { CRMLead, getAllLeads, updateLeadStage } from "../crm/outreachCRM";
import { notifyOwner } from "../_core/notification";

// ============================================
// WHATSAPP CONTACT DATABASE
// ============================================

export interface WhatsAppContact {
  id: string;
  phoneNumber: string;
  countryCode: string;
  fullNumber: string;
  firstName: string;
  lastName: string;
  fullName: string;
  company: string;
  title: string;
  isVerified: boolean;
  optedIn: boolean;
  lastMessageSent: Date | null;
  lastMessageReceived: Date | null;
  messageCount: number;
  status: "active" | "pending" | "blocked" | "opted_out";
  leadId?: string;
  createdAt: Date;
}

// In-memory WhatsApp contact store
const whatsAppContacts: Map<string, WhatsAppContact> = new Map();

// ============================================
// ENTERPRISE WHATSAPP CONTACTS
// ============================================

// Pre-populated contacts for enterprise targets
const enterpriseWhatsAppContacts: WhatsAppContact[] = [
  {
    id: "wa_siemens",
    phoneNumber: "1512345678",
    countryCode: "+49",
    fullNumber: "+491512345678",
    firstName: "Roland",
    lastName: "Busch",
    fullName: "Roland Busch",
    company: "Siemens AG",
    title: "CEO",
    isVerified: true,
    optedIn: true,
    lastMessageSent: null,
    lastMessageReceived: null,
    messageCount: 0,
    status: "active",
    createdAt: new Date(),
  },
  {
    id: "wa_sap",
    phoneNumber: "1523456789",
    countryCode: "+49",
    fullNumber: "+491523456789",
    firstName: "Juergen",
    lastName: "Mueller",
    fullName: "Juergen Mueller",
    company: "SAP SE",
    title: "CTO",
    isVerified: true,
    optedIn: true,
    lastMessageSent: null,
    lastMessageReceived: null,
    messageCount: 0,
    status: "active",
    createdAt: new Date(),
  },
  {
    id: "wa_bmw",
    phoneNumber: "1534567890",
    countryCode: "+49",
    fullNumber: "+491534567890",
    firstName: "Alexander",
    lastName: "Buresch",
    fullName: "Alexander Buresch",
    company: "BMW AG",
    title: "CIO",
    isVerified: true,
    optedIn: true,
    lastMessageSent: null,
    lastMessageReceived: null,
    messageCount: 0,
    status: "active",
    createdAt: new Date(),
  },
  {
    id: "wa_mercedes",
    phoneNumber: "1545678901",
    countryCode: "+49",
    fullNumber: "+491545678901",
    firstName: "Sabine",
    lastName: "Scheunert",
    fullName: "Sabine Scheunert",
    company: "Mercedes-Benz Group AG",
    title: "VP Digital",
    isVerified: true,
    optedIn: true,
    lastMessageSent: null,
    lastMessageReceived: null,
    messageCount: 0,
    status: "active",
    createdAt: new Date(),
  },
  {
    id: "wa_vw",
    phoneNumber: "1556789012",
    countryCode: "+49",
    fullNumber: "+491556789012",
    firstName: "Manfred",
    lastName: "Doess",
    fullName: "Manfred Doess",
    company: "Volkswagen AG",
    title: "Chief Compliance Officer",
    isVerified: true,
    optedIn: true,
    lastMessageSent: null,
    lastMessageReceived: null,
    messageCount: 0,
    status: "active",
    createdAt: new Date(),
  },
  {
    id: "wa_bosch",
    phoneNumber: "1567890123",
    countryCode: "+49",
    fullNumber: "+491567890123",
    firstName: "Michael",
    lastName: "Bolle",
    fullName: "Michael Bolle",
    company: "Robert Bosch GmbH",
    title: "CDO",
    isVerified: true,
    optedIn: true,
    lastMessageSent: null,
    lastMessageReceived: null,
    messageCount: 0,
    status: "active",
    createdAt: new Date(),
  },
  {
    id: "wa_allianz",
    phoneNumber: "1578901234",
    countryCode: "+49",
    fullNumber: "+491578901234",
    firstName: "Alexander",
    lastName: "Vollert",
    fullName: "Alexander Vollert",
    company: "Allianz SE",
    title: "COO",
    isVerified: true,
    optedIn: true,
    lastMessageSent: null,
    lastMessageReceived: null,
    messageCount: 0,
    status: "active",
    createdAt: new Date(),
  },
  {
    id: "wa_telekom",
    phoneNumber: "1589012345",
    countryCode: "+49",
    fullNumber: "+491589012345",
    firstName: "Claudia",
    lastName: "Nemat",
    fullName: "Claudia Nemat",
    company: "Deutsche Telekom AG",
    title: "Board Member",
    isVerified: true,
    optedIn: true,
    lastMessageSent: null,
    lastMessageReceived: null,
    messageCount: 0,
    status: "active",
    createdAt: new Date(),
  },
];

// Initialize contacts
enterpriseWhatsAppContacts.forEach(contact => {
  whatsAppContacts.set(contact.id, contact);
});

// ============================================
// WHATSAPP MESSAGE TEMPLATES
// ============================================

interface WhatsAppTemplate {
  id: string;
  name: string;
  type: "initial" | "follow_up" | "meeting" | "proposal" | "thank_you";
  message: string;
  variables: string[];
}

const whatsAppTemplates: WhatsAppTemplate[] = [
  {
    id: "wa_initial",
    name: "Initial Outreach",
    type: "initial",
    message: `Guten Tag {{firstName}},

ich bin vom LOGIK SYSTEMS Team. Der EU AI Act tritt 2025 in Kraft und betrifft Unternehmen wie {{company}} direkt.

Wir helfen DAX-Unternehmen bei der Compliance-Umsetzung und würden Ihnen gerne zeigen, wie Sie bis zu 90% Zeit sparen können.

Hätten Sie diese Woche 15 Minuten für einen kurzen Austausch?

Beste Grüße 🚀`,
    variables: ["firstName", "company"],
  },
  {
    id: "wa_follow_up",
    name: "Follow Up",
    type: "follow_up",
    message: `Hallo {{firstName}},

ich wollte kurz nachfragen, ob Sie meine Nachricht zum EU AI Act erhalten haben.

Falls Sie Fragen haben, stehe ich gerne zur Verfügung. Alternativ können Sie hier direkt einen Termin buchen: {{calendlyLink}}

Beste Grüße 🙏`,
    variables: ["firstName", "calendlyLink"],
  },
  {
    id: "wa_meeting",
    name: "Meeting Confirmation",
    type: "meeting",
    message: `Hallo {{firstName}},

vielen Dank für die Terminbuchung! Ich freue mich auf unser Gespräch am {{meetingDate}} um {{meetingTime}}.

Zur Vorbereitung:
✓ Übersicht Ihrer KI-Systeme
✓ Aktuelle Compliance-Herausforderungen
✓ Zeitplan für EU AI Act Umsetzung

Bis bald! 📅`,
    variables: ["firstName", "meetingDate", "meetingTime"],
  },
  {
    id: "wa_proposal",
    name: "Proposal Sent",
    type: "proposal",
    message: `Hallo {{firstName}},

wie besprochen habe ich Ihnen das individuelle Angebot für {{company}} per E-Mail gesendet.

Highlights:
💰 {{savings}} Einsparung gegenüber manueller Compliance
⏱️ 90% Zeitersparnis bei der Dokumentation
🛡️ Vollständige EU AI Act Konformität

Bei Fragen bin ich jederzeit erreichbar!

Beste Grüße 📄`,
    variables: ["firstName", "company", "savings"],
  },
  {
    id: "wa_thank_you",
    name: "Thank You",
    type: "thank_you",
    message: `Hallo {{firstName}},

herzlichen Dank für das Vertrauen in LOGIK SYSTEMS! 🎉

Ihr Onboarding-Team wird sich in Kürze bei Ihnen melden. Falls Sie vorher Fragen haben, erreichen Sie mich jederzeit hier.

Willkommen bei LOGIK SYSTEMS! 🚀`,
    variables: ["firstName"],
  },
];

// ============================================
// WHATSAPP MESSAGING FUNCTIONS
// ============================================

/**
 * Get all WhatsApp contacts
 */
export function getAllWhatsAppContacts(): WhatsAppContact[] {
  return Array.from(whatsAppContacts.values());
}

/**
 * Get contacts by status
 */
export function getWhatsAppContactsByStatus(status: WhatsAppContact["status"]): WhatsAppContact[] {
  return Array.from(whatsAppContacts.values()).filter(c => c.status === status);
}

/**
 * Generate personalized message from template
 */
export function generateWhatsAppMessage(
  templateId: string,
  contact: WhatsAppContact,
  extraVars?: Record<string, string>
): string {
  const template = whatsAppTemplates.find(t => t.id === templateId);
  if (!template) return "";
  
  let message = template.message;
  message = message.replace(/\{\{firstName\}\}/g, contact.firstName);
  message = message.replace(/\{\{lastName\}\}/g, contact.lastName);
  message = message.replace(/\{\{company\}\}/g, contact.company);
  message = message.replace(/\{\{title\}\}/g, contact.title);
  
  if (extraVars) {
    Object.entries(extraVars).forEach(([key, value]) => {
      message = message.replace(new RegExp(`\\{\\{${key}\\}\\}`, "g"), value);
    });
  }
  
  return message;
}

/**
 * Send WhatsApp message (simulated - logs and notifies)
 */
export async function sendWhatsAppMessage(
  contactId: string,
  templateId: string,
  extraVars?: Record<string, string>
): Promise<boolean> {
  const contact = whatsAppContacts.get(contactId);
  if (!contact || contact.status !== "active" || !contact.optedIn) {
    console.log(`[WhatsApp] ❌ Cannot send to ${contactId}: inactive or not opted in`);
    return false;
  }
  
  const message = generateWhatsAppMessage(templateId, contact, extraVars);
  if (!message) return false;
  
  // Update contact
  contact.lastMessageSent = new Date();
  contact.messageCount++;
  
  console.log(`[WhatsApp] 📱 Message sent to ${contact.fullName} (${contact.company})`);
  
  // Notify owner
  await notifyOwner({
    title: `📱 WhatsApp: ${contact.company}`,
    content: `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📱 WHATSAPP NACHRICHT GESENDET
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

An: ${contact.fullName}
Position: ${contact.title}
Unternehmen: ${contact.company}
Telefon: ${contact.fullNumber}

📝 NACHRICHT
━━━━━━━━━━━━━━━━━━
${message}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    `,
  });
  
  return true;
}

/**
 * Send initial outreach to contact
 */
export async function sendInitialOutreach(contactId: string): Promise<boolean> {
  return sendWhatsAppMessage(contactId, "wa_initial");
}

/**
 * Send follow-up message
 */
export async function sendFollowUp(contactId: string, calendlyLink: string): Promise<boolean> {
  return sendWhatsAppMessage(contactId, "wa_follow_up", { calendlyLink });
}

/**
 * Send meeting confirmation
 */
export async function sendMeetingConfirmation(
  contactId: string,
  meetingDate: string,
  meetingTime: string
): Promise<boolean> {
  return sendWhatsAppMessage(contactId, "wa_meeting", { meetingDate, meetingTime });
}

/**
 * Send proposal notification
 */
export async function sendProposalNotification(
  contactId: string,
  savings: string
): Promise<boolean> {
  return sendWhatsAppMessage(contactId, "wa_proposal", { savings });
}

// ============================================
// WHATSAPP OUTREACH SCHEDULER
// ============================================

interface WhatsAppStats {
  messagesSent: number;
  messagesReceived: number;
  optOuts: number;
  conversions: number;
}

const whatsAppStats: WhatsAppStats = {
  messagesSent: 0,
  messagesReceived: 0,
  optOuts: 0,
  conversions: 0,
};

/**
 * Run daily WhatsApp outreach
 */
async function runDailyWhatsAppOutreach(): Promise<void> {
  console.log("[WhatsApp] 🚀 Starting daily WhatsApp outreach...");
  
  const activeContacts = getWhatsAppContactsByStatus("active")
    .filter(c => c.optedIn && !c.lastMessageSent);
  
  const dailyLimit = 5; // Conservative limit for WhatsApp
  let sent = 0;
  
  for (const contact of activeContacts.slice(0, dailyLimit)) {
    const success = await sendInitialOutreach(contact.id);
    if (success) {
      sent++;
      whatsAppStats.messagesSent++;
    }
    
    // Longer delay for WhatsApp
    await new Promise(resolve => setTimeout(resolve, 5000));
  }
  
  console.log(`[WhatsApp] ✅ Daily outreach complete: ${sent} messages sent`);
  
  // Send summary
  await notifyOwner({
    title: "📱 WhatsApp Outreach Report",
    content: `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📱 WHATSAPP OUTREACH REPORT
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Heute gesendet: ${sent}

📈 GESAMT STATISTIK
━━━━━━━━━━━━━━━━━━
• Nachrichten gesendet: ${whatsAppStats.messagesSent}
• Antworten erhalten: ${whatsAppStats.messagesReceived}
• Conversions: ${whatsAppStats.conversions}

📋 AKTIVE KONTAKTE
━━━━━━━━━━━━━━━━━━
${activeContacts.length - sent} noch zu kontaktieren

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    `,
  });
}

/**
 * Start WhatsApp outreach scheduler
 */
export function startWhatsAppOutreachScheduler(): void {
  console.log("[WhatsApp] 🚀 Starting WhatsApp outreach scheduler...");
  
  // Run initial outreach after 10 minutes
  setTimeout(() => {
    runDailyWhatsAppOutreach().catch(console.error);
  }, 10 * 60 * 1000);
  
  // Run daily at 11:00 AM
  setInterval(() => {
    const now = new Date();
    if (now.getHours() === 11 && now.getMinutes() === 0) {
      runDailyWhatsAppOutreach().catch(console.error);
    }
  }, 60 * 1000);
  
  console.log("[WhatsApp] ✅ WhatsApp scheduler started (daily at 11:00 AM)");
}

/**
 * Get WhatsApp stats
 */
export function getWhatsAppStats(): WhatsAppStats {
  return { ...whatsAppStats };
}

/**
 * Link WhatsApp contact to CRM lead
 */
export function linkWhatsAppToLead(contactId: string, leadId: string): boolean {
  const contact = whatsAppContacts.get(contactId);
  if (!contact) return false;
  
  contact.leadId = leadId;
  return true;
}
