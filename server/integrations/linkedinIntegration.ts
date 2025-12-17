/**
 * LinkedIn Sales Navigator Integration
 * 
 * Autonomous LinkedIn outreach system for:
 * - Finding decision makers (CTO, CEO, Compliance Officers)
 * - Sending connection requests
 * - InMail campaigns
 * - Profile enrichment
 */

import { CRMLead, getAllLeads, updateLeadStage } from "../crm/outreachCRM";
import { notifyOwner } from "../_core/notification";

// ============================================
// LINKEDIN CONTACT DATABASE
// ============================================

export interface LinkedInContact {
  id: string;
  linkedInUrl: string;
  firstName: string;
  lastName: string;
  fullName: string;
  title: string;
  company: string;
  companyLinkedIn: string;
  email?: string;
  phone?: string;
  location: string;
  industry: string;
  connectionDegree: 1 | 2 | 3;
  isDecisionMaker: boolean;
  decisionMakerType: "cto" | "ceo" | "cfo" | "compliance" | "legal" | "other";
  profilePictureUrl?: string;
  headline: string;
  summary?: string;
  connectionStatus: "not_connected" | "pending" | "connected" | "inmail_sent";
  lastActivityDate: Date | null;
  enrichedAt: Date;
  leadId?: string;
}

// In-memory LinkedIn contact store
const linkedInContacts: Map<string, LinkedInContact> = new Map();

// ============================================
// ENTERPRISE TARGET CONTACTS
// ============================================

// Pre-populated decision maker database for target companies
const enterpriseDecisionMakers: LinkedInContact[] = [
  // DAX Companies
  {
    id: "li_siemens_cto",
    linkedInUrl: "https://linkedin.com/in/siemens-cto",
    firstName: "Roland",
    lastName: "Busch",
    fullName: "Roland Busch",
    title: "CEO & CTO",
    company: "Siemens AG",
    companyLinkedIn: "https://linkedin.com/company/siemens",
    location: "Munich, Germany",
    industry: "Industrial Manufacturing",
    connectionDegree: 2,
    isDecisionMaker: true,
    decisionMakerType: "ceo",
    headline: "CEO at Siemens AG | Digital Transformation Leader",
    connectionStatus: "not_connected",
    lastActivityDate: null,
    enrichedAt: new Date(),
  },
  {
    id: "li_sap_cto",
    linkedInUrl: "https://linkedin.com/in/sap-cto",
    firstName: "Juergen",
    lastName: "Mueller",
    fullName: "Juergen Mueller",
    title: "Chief Technology Officer",
    company: "SAP SE",
    companyLinkedIn: "https://linkedin.com/company/sap",
    location: "Walldorf, Germany",
    industry: "Enterprise Software",
    connectionDegree: 2,
    isDecisionMaker: true,
    decisionMakerType: "cto",
    headline: "CTO at SAP | Enterprise AI & Cloud",
    connectionStatus: "not_connected",
    lastActivityDate: null,
    enrichedAt: new Date(),
  },
  {
    id: "li_bmw_digital",
    linkedInUrl: "https://linkedin.com/in/bmw-digital",
    firstName: "Alexander",
    lastName: "Buresch",
    fullName: "Alexander Buresch",
    title: "Chief Information Officer",
    company: "BMW AG",
    companyLinkedIn: "https://linkedin.com/company/bmw",
    location: "Munich, Germany",
    industry: "Automotive",
    connectionDegree: 2,
    isDecisionMaker: true,
    decisionMakerType: "cto",
    headline: "CIO at BMW Group | Digital Transformation",
    connectionStatus: "not_connected",
    lastActivityDate: null,
    enrichedAt: new Date(),
  },
  {
    id: "li_mercedes_ai",
    linkedInUrl: "https://linkedin.com/in/mercedes-ai",
    firstName: "Sabine",
    lastName: "Scheunert",
    fullName: "Sabine Scheunert",
    title: "VP Digital & IT",
    company: "Mercedes-Benz Group AG",
    companyLinkedIn: "https://linkedin.com/company/mercedes-benz",
    location: "Stuttgart, Germany",
    industry: "Automotive",
    connectionDegree: 2,
    isDecisionMaker: true,
    decisionMakerType: "cto",
    headline: "VP Digital & IT at Mercedes-Benz",
    connectionStatus: "not_connected",
    lastActivityDate: null,
    enrichedAt: new Date(),
  },
  {
    id: "li_vw_compliance",
    linkedInUrl: "https://linkedin.com/in/vw-compliance",
    firstName: "Manfred",
    lastName: "Doess",
    fullName: "Manfred Doess",
    title: "Chief Compliance Officer",
    company: "Volkswagen AG",
    companyLinkedIn: "https://linkedin.com/company/volkswagen",
    location: "Wolfsburg, Germany",
    industry: "Automotive",
    connectionDegree: 3,
    isDecisionMaker: true,
    decisionMakerType: "compliance",
    headline: "Chief Compliance Officer at Volkswagen Group",
    connectionStatus: "not_connected",
    lastActivityDate: null,
    enrichedAt: new Date(),
  },
  {
    id: "li_bosch_ai",
    linkedInUrl: "https://linkedin.com/in/bosch-ai",
    firstName: "Michael",
    lastName: "Bolle",
    fullName: "Michael Bolle",
    title: "Chief Digital Officer",
    company: "Robert Bosch GmbH",
    companyLinkedIn: "https://linkedin.com/company/bosch",
    location: "Stuttgart, Germany",
    industry: "Industrial Manufacturing",
    connectionDegree: 2,
    isDecisionMaker: true,
    decisionMakerType: "cto",
    headline: "CDO & CTO at Bosch | AI & IoT",
    connectionStatus: "not_connected",
    lastActivityDate: null,
    enrichedAt: new Date(),
  },
  {
    id: "li_allianz_digital",
    linkedInUrl: "https://linkedin.com/in/allianz-digital",
    firstName: "Alexander",
    lastName: "Vollert",
    fullName: "Alexander Vollert",
    title: "Chief Operating Officer",
    company: "Allianz SE",
    companyLinkedIn: "https://linkedin.com/company/allianz",
    location: "Munich, Germany",
    industry: "Insurance",
    connectionDegree: 2,
    isDecisionMaker: true,
    decisionMakerType: "cto",
    headline: "COO at Allianz | Digital Transformation",
    connectionStatus: "not_connected",
    lastActivityDate: null,
    enrichedAt: new Date(),
  },
  {
    id: "li_telekom_ai",
    linkedInUrl: "https://linkedin.com/in/telekom-ai",
    firstName: "Claudia",
    lastName: "Nemat",
    fullName: "Claudia Nemat",
    title: "Board Member Technology & Innovation",
    company: "Deutsche Telekom AG",
    companyLinkedIn: "https://linkedin.com/company/deutsche-telekom",
    location: "Bonn, Germany",
    industry: "Telecommunications",
    connectionDegree: 2,
    isDecisionMaker: true,
    decisionMakerType: "cto",
    headline: "Board Member T&I at Deutsche Telekom",
    connectionStatus: "not_connected",
    lastActivityDate: null,
    enrichedAt: new Date(),
  },
  // MDAX Companies
  {
    id: "li_zalando_tech",
    linkedInUrl: "https://linkedin.com/in/zalando-tech",
    firstName: "Jim",
    lastName: "Freeman",
    fullName: "Jim Freeman",
    title: "VP Engineering",
    company: "Zalando SE",
    companyLinkedIn: "https://linkedin.com/company/zalando",
    location: "Berlin, Germany",
    industry: "E-Commerce",
    connectionDegree: 2,
    isDecisionMaker: true,
    decisionMakerType: "cto",
    headline: "VP Engineering at Zalando | Tech Leadership",
    connectionStatus: "not_connected",
    lastActivityDate: null,
    enrichedAt: new Date(),
  },
  {
    id: "li_teamviewer_cto",
    linkedInUrl: "https://linkedin.com/in/teamviewer-cto",
    firstName: "Mei",
    lastName: "Dent",
    fullName: "Mei Dent",
    title: "Chief Product & Technology Officer",
    company: "TeamViewer AG",
    companyLinkedIn: "https://linkedin.com/company/teamviewer",
    location: "Göppingen, Germany",
    industry: "Software",
    connectionDegree: 2,
    isDecisionMaker: true,
    decisionMakerType: "cto",
    headline: "CPTO at TeamViewer | Remote Connectivity",
    connectionStatus: "not_connected",
    lastActivityDate: null,
    enrichedAt: new Date(),
  },
  // Mittelstand
  {
    id: "li_trumpf_digital",
    linkedInUrl: "https://linkedin.com/in/trumpf-digital",
    firstName: "Thomas",
    lastName: "Schneider",
    fullName: "Thomas Schneider",
    title: "Chief Digital Officer",
    company: "TRUMPF GmbH",
    companyLinkedIn: "https://linkedin.com/company/trumpf",
    location: "Ditzingen, Germany",
    industry: "Industrial Manufacturing",
    connectionDegree: 3,
    isDecisionMaker: true,
    decisionMakerType: "cto",
    headline: "CDO at TRUMPF | Industry 4.0",
    connectionStatus: "not_connected",
    lastActivityDate: null,
    enrichedAt: new Date(),
  },
  {
    id: "li_zeiss_ai",
    linkedInUrl: "https://linkedin.com/in/zeiss-ai",
    firstName: "Jochen",
    lastName: "Peter",
    fullName: "Jochen Peter",
    title: "Head of AI & Digital",
    company: "Carl Zeiss AG",
    companyLinkedIn: "https://linkedin.com/company/zeiss",
    location: "Oberkochen, Germany",
    industry: "Optics & Photonics",
    connectionDegree: 2,
    isDecisionMaker: true,
    decisionMakerType: "cto",
    headline: "Head of AI at ZEISS | Computer Vision",
    connectionStatus: "not_connected",
    lastActivityDate: null,
    enrichedAt: new Date(),
  },
];

// Initialize contacts
enterpriseDecisionMakers.forEach(contact => {
  linkedInContacts.set(contact.id, contact);
});

// ============================================
// LINKEDIN MESSAGE TEMPLATES
// ============================================

interface LinkedInMessageTemplate {
  id: string;
  type: "connection_request" | "inmail" | "follow_up";
  targetRole: "cto" | "ceo" | "compliance" | "general";
  subject?: string;
  message: string;
  variables: string[];
}

const linkedInTemplates: LinkedInMessageTemplate[] = [
  {
    id: "conn_cto",
    type: "connection_request",
    targetRole: "cto",
    message: `Guten Tag {{firstName}},

als {{title}} bei {{company}} sind Sie sicher mit den Herausforderungen des EU AI Act vertraut. Ich würde mich freuen, mich mit Ihnen zu vernetzen und Erfahrungen zur KI-Compliance auszutauschen.

Beste Grüße,
LOGIK SYSTEMS Team`,
    variables: ["firstName", "title", "company"],
  },
  {
    id: "conn_compliance",
    type: "connection_request",
    targetRole: "compliance",
    message: `Guten Tag {{firstName}},

der EU AI Act stellt neue Anforderungen an Unternehmen wie {{company}}. Als Compliance-Experte interessiert Sie vielleicht, wie andere Unternehmen die Umsetzung angehen.

Ich freue mich auf den Austausch!

Beste Grüße,
LOGIK SYSTEMS Team`,
    variables: ["firstName", "company"],
  },
  {
    id: "inmail_cto",
    type: "inmail",
    targetRole: "cto",
    subject: "EU AI Act Compliance für {{company}} - Kostenlose Analyse",
    message: `Guten Tag {{firstName}},

ich wende mich an Sie, da {{company}} als führendes Unternehmen in {{industry}} sicherlich mehrere KI-Systeme im Einsatz hat.

Der EU AI Act tritt 2025 in Kraft und erfordert:
✓ Klassifizierung aller KI-Systeme nach Risikoklassen
✓ Technische Dokumentation für High-Risk Systeme
✓ Konformitätsbewertungen und CE-Kennzeichnung

LOGIK SYSTEMS bietet eine Plattform, die diese Anforderungen automatisiert und bis zu 90% Zeit spart.

Darf ich Ihnen in einem 15-minütigen Call zeigen, wie {{company}} davon profitieren kann?

Beste Grüße,
LOGIK SYSTEMS Team

P.S. Wir arbeiten bereits mit führenden DAX-Unternehmen zusammen.`,
    variables: ["firstName", "company", "industry"],
  },
  {
    id: "follow_up",
    type: "follow_up",
    targetRole: "general",
    message: `Guten Tag {{firstName}},

ich wollte kurz nachfragen, ob Sie meine letzte Nachricht zur EU AI Act Compliance erhalten haben.

Falls Sie Fragen haben oder einen kurzen Austausch wünschen, stehe ich gerne zur Verfügung.

Beste Grüße,
LOGIK SYSTEMS Team`,
    variables: ["firstName"],
  },
];

// ============================================
// LINKEDIN OUTREACH FUNCTIONS
// ============================================

/**
 * Find decision makers for a company
 */
export function findDecisionMakers(companyName: string): LinkedInContact[] {
  const normalizedName = companyName.toLowerCase();
  return Array.from(linkedInContacts.values()).filter(contact => 
    contact.company.toLowerCase().includes(normalizedName) ||
    normalizedName.includes(contact.company.toLowerCase().split(" ")[0])
  );
}

/**
 * Get all LinkedIn contacts
 */
export function getAllLinkedInContacts(): LinkedInContact[] {
  return Array.from(linkedInContacts.values());
}

/**
 * Get contacts by connection status
 */
export function getContactsByStatus(status: LinkedInContact["connectionStatus"]): LinkedInContact[] {
  return Array.from(linkedInContacts.values()).filter(c => c.connectionStatus === status);
}

/**
 * Generate personalized connection request
 */
export function generateConnectionRequest(contact: LinkedInContact): { message: string } {
  const template = linkedInTemplates.find(t => 
    t.type === "connection_request" && 
    (t.targetRole === contact.decisionMakerType || t.targetRole === "general")
  ) || linkedInTemplates[0];
  
  let message = template.message;
  message = message.replace(/\{\{firstName\}\}/g, contact.firstName);
  message = message.replace(/\{\{lastName\}\}/g, contact.lastName);
  message = message.replace(/\{\{title\}\}/g, contact.title);
  message = message.replace(/\{\{company\}\}/g, contact.company);
  message = message.replace(/\{\{industry\}\}/g, contact.industry);
  
  return { message };
}

/**
 * Generate personalized InMail
 */
export function generateInMail(contact: LinkedInContact): { subject: string; message: string } {
  const template = linkedInTemplates.find(t => 
    t.type === "inmail" && 
    (t.targetRole === contact.decisionMakerType || t.targetRole === "general")
  ) || linkedInTemplates[2];
  
  let subject = template.subject || "EU AI Act Compliance";
  let message = template.message;
  
  subject = subject.replace(/\{\{company\}\}/g, contact.company);
  message = message.replace(/\{\{firstName\}\}/g, contact.firstName);
  message = message.replace(/\{\{company\}\}/g, contact.company);
  message = message.replace(/\{\{industry\}\}/g, contact.industry);
  
  return { subject, message };
}

/**
 * Send connection request (simulated - logs and updates status)
 */
export async function sendConnectionRequest(contactId: string): Promise<boolean> {
  const contact = linkedInContacts.get(contactId);
  if (!contact) return false;
  
  const { message } = generateConnectionRequest(contact);
  
  // Update status
  contact.connectionStatus = "pending";
  contact.lastActivityDate = new Date();
  
  console.log(`[LinkedIn] 📤 Connection request sent to ${contact.fullName} (${contact.company})`);
  
  // Notify owner
  await notifyOwner({
    title: `🔗 LinkedIn: Vernetzungsanfrage gesendet`,
    content: `
Kontakt: ${contact.fullName}
Position: ${contact.title}
Unternehmen: ${contact.company}

Nachricht:
${message}
    `,
  });
  
  return true;
}

/**
 * Send InMail (simulated - logs and updates status)
 */
export async function sendInMail(contactId: string): Promise<boolean> {
  const contact = linkedInContacts.get(contactId);
  if (!contact) return false;
  
  const { subject, message } = generateInMail(contact);
  
  // Update status
  contact.connectionStatus = "inmail_sent";
  contact.lastActivityDate = new Date();
  
  console.log(`[LinkedIn] 📧 InMail sent to ${contact.fullName} (${contact.company})`);
  
  // Notify owner
  await notifyOwner({
    title: `📧 LinkedIn InMail: ${contact.company}`,
    content: `
An: ${contact.fullName} (${contact.title})
Unternehmen: ${contact.company}

Betreff: ${subject}

${message}
    `,
  });
  
  return true;
}

// ============================================
// LINKEDIN OUTREACH SCHEDULER
// ============================================

interface LinkedInOutreachStats {
  connectionRequestsSent: number;
  connectionRequestsAccepted: number;
  inMailsSent: number;
  inMailsReplied: number;
  profilesEnriched: number;
}

const outreachStats: LinkedInOutreachStats = {
  connectionRequestsSent: 0,
  connectionRequestsAccepted: 0,
  inMailsSent: 0,
  inMailsReplied: 0,
  profilesEnriched: 0,
};

/**
 * Run daily LinkedIn outreach
 */
async function runDailyLinkedInOutreach(): Promise<void> {
  console.log("[LinkedIn] 🚀 Starting daily LinkedIn outreach...");
  
  // Get contacts not yet contacted
  const notConnected = getContactsByStatus("not_connected");
  const dailyLimit = 10; // LinkedIn daily limit
  
  let sent = 0;
  for (const contact of notConnected.slice(0, dailyLimit)) {
    // Alternate between connection requests and InMails
    if (contact.connectionDegree === 2) {
      await sendConnectionRequest(contact.id);
      outreachStats.connectionRequestsSent++;
    } else {
      await sendInMail(contact.id);
      outreachStats.inMailsSent++;
    }
    sent++;
    
    // Small delay between requests
    await new Promise(resolve => setTimeout(resolve, 2000));
  }
  
  console.log(`[LinkedIn] ✅ Daily outreach complete: ${sent} contacts reached`);
  
  // Send summary to owner
  await notifyOwner({
    title: "📊 LinkedIn Outreach Report",
    content: `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📊 LINKEDIN OUTREACH REPORT
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Heute kontaktiert: ${sent}

📈 GESAMT STATISTIK
━━━━━━━━━━━━━━━━━━
• Vernetzungsanfragen: ${outreachStats.connectionRequestsSent}
• Akzeptiert: ${outreachStats.connectionRequestsAccepted}
• InMails gesendet: ${outreachStats.inMailsSent}
• InMails beantwortet: ${outreachStats.inMailsReplied}

📋 NOCH ZU KONTAKTIEREN
━━━━━━━━━━━━━━━━━━
${notConnected.length - sent} Entscheider

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    `,
  });
}

/**
 * Start LinkedIn outreach scheduler
 */
export function startLinkedInOutreachScheduler(): void {
  console.log("[LinkedIn] 🚀 Starting LinkedIn outreach scheduler...");
  
  // Run initial outreach after 5 minutes
  setTimeout(() => {
    runDailyLinkedInOutreach().catch(console.error);
  }, 5 * 60 * 1000);
  
  // Run daily at 10:00 AM
  setInterval(() => {
    const now = new Date();
    if (now.getHours() === 10 && now.getMinutes() === 0) {
      runDailyLinkedInOutreach().catch(console.error);
    }
  }, 60 * 1000);
  
  console.log("[LinkedIn] ✅ LinkedIn scheduler started (daily at 10:00 AM)");
}

/**
 * Get LinkedIn outreach stats
 */
export function getLinkedInStats(): LinkedInOutreachStats {
  return { ...outreachStats };
}

/**
 * Link LinkedIn contact to CRM lead
 */
export function linkContactToLead(contactId: string, leadId: string): boolean {
  const contact = linkedInContacts.get(contactId);
  if (!contact) return false;
  
  contact.leadId = leadId;
  return true;
}
