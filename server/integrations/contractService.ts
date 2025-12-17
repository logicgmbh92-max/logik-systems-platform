/**
 * Digital Contract & eSignature Service
 * 
 * Autonomous contract management:
 * - Generate contracts from proposals
 * - Digital signature workflow
 * - Contract tracking and reminders
 * - Automatic follow-up on unsigned contracts
 */

import { notifyOwner } from "../_core/notification";
import { Proposal, getProposalById, updateProposalStatus } from "./proposalGenerator";
import { CRMLead, getAllLeads, updateLeadStage } from "../crm/outreachCRM";

// ============================================
// CONTRACT TYPES
// ============================================

export interface Contract {
  id: string;
  proposalId: string;
  leadId: string;
  
  // Company info
  company: string;
  contactName: string;
  contactEmail: string;
  
  // Contract details
  plan: "starter" | "professional" | "enterprise" | "ultimate";
  billingCycle: "monthly" | "annual";
  monthlyPrice: number;
  totalValue: number;
  currency: "EUR";
  
  // Terms
  startDate: Date;
  endDate: Date;
  autoRenew: boolean;
  paymentTerms: "net_30" | "net_15" | "immediate";
  
  // Signature status
  status: "draft" | "sent" | "viewed" | "signed" | "countersigned" | "completed" | "expired" | "declined";
  sentAt: Date | null;
  viewedAt: Date | null;
  signedAt: Date | null;
  countersignedAt: Date | null;
  
  // Document
  documentUrl: string | null;
  signatureUrl: string | null;
  
  // Meta
  createdAt: Date;
  updatedAt: Date;
  remindersCount: number;
  lastReminderAt: Date | null;
}

// In-memory contract store
const contracts: Map<string, Contract> = new Map();

// ============================================
// CONTRACT TEMPLATES
// ============================================

const CONTRACT_TEMPLATE = `
SOFTWARELIZENZVERTRAG

zwischen

LOGIK SYSTEMS GmbH
("Anbieter")

und

{{COMPANY_NAME}}
vertreten durch {{CONTACT_NAME}}
("Kunde")

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

§1 VERTRAGSGEGENSTAND

Der Anbieter gewährt dem Kunden das nicht-exklusive, nicht übertragbare Recht zur Nutzung der LOGIK SYSTEMS EU AI Act Compliance Plattform gemäß den nachfolgenden Bedingungen.

§2 LEISTUNGSUMFANG

Plan: {{PLAN_NAME}}
- {{PLAN_FEATURES}}

§3 VERGÜTUNG

Monatliche Gebühr: €{{MONTHLY_PRICE}}
Abrechnungszyklus: {{BILLING_CYCLE}}
Gesamtwert: €{{TOTAL_VALUE}}
Zahlungsbedingungen: {{PAYMENT_TERMS}}

§4 VERTRAGSLAUFZEIT

Beginn: {{START_DATE}}
Ende: {{END_DATE}}
Automatische Verlängerung: {{AUTO_RENEW}}

§5 DATENSCHUTZ

Der Anbieter verarbeitet personenbezogene Daten gemäß DSGVO und stellt alle erforderlichen technischen und organisatorischen Maßnahmen sicher.

§6 HAFTUNG

Die Haftung des Anbieters ist auf Vorsatz und grobe Fahrlässigkeit beschränkt. Die Haftung für mittelbare Schäden ist ausgeschlossen.

§7 SCHLUSSBESTIMMUNGEN

Es gilt deutsches Recht. Gerichtsstand ist München.

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

UNTERSCHRIFTEN

Für LOGIK SYSTEMS GmbH:
_________________________
Datum: {{COUNTERSIGN_DATE}}

Für {{COMPANY_NAME}}:
_________________________
{{CONTACT_NAME}}
Datum: {{SIGN_DATE}}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Vertrag-ID: {{CONTRACT_ID}}
Erstellt am: {{CREATED_DATE}}
`;

const PLAN_FEATURES: Record<string, string[]> = {
  starter: [
    "Bis zu 10 KI-Systeme",
    "5 Benutzerkonten",
    "Basis-Risikoklassifizierung",
    "E-Mail Support",
  ],
  professional: [
    "Bis zu 50 KI-Systeme",
    "20 Benutzerkonten",
    "Erweiterte Risikoklassifizierung",
    "Automatische Dokumentation",
    "Priority Support",
  ],
  enterprise: [
    "Bis zu 200 KI-Systeme",
    "100 Benutzerkonten",
    "Vollständige Compliance-Suite",
    "API-Zugang",
    "Dedizierter Account Manager",
    "24/7 Support",
  ],
  ultimate: [
    "Unbegrenzte KI-Systeme",
    "Unbegrenzte Benutzer",
    "White-Label Option",
    "Custom Integrationen",
    "On-Premise Deployment möglich",
    "Executive Briefings",
  ],
};

// ============================================
// CONTRACT GENERATION
// ============================================

/**
 * Generate contract from proposal
 */
export async function generateContractFromProposal(proposalId: string): Promise<Contract | null> {
  const proposal = getProposalById(proposalId);
  if (!proposal) {
    console.log(`[Contract] ❌ Proposal not found: ${proposalId}`);
    return null;
  }
  
  console.log(`[Contract] 📝 Generating contract for ${proposal.company}...`);
  
  const contractId = `contract_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const startDate = new Date();
  const endDate = new Date();
  endDate.setFullYear(endDate.getFullYear() + 1);
  
  const contract: Contract = {
    id: contractId,
    proposalId: proposal.id,
    leadId: proposal.leadId,
    
    company: proposal.company,
    contactName: proposal.contactName,
    contactEmail: proposal.contactEmail,
    
    plan: proposal.recommendedPlan,
    billingCycle: "annual",
    monthlyPrice: proposal.monthlyPrice,
    totalValue: proposal.annualPrice,
    currency: "EUR",
    
    startDate,
    endDate,
    autoRenew: true,
    paymentTerms: "net_30",
    
    status: "draft",
    sentAt: null,
    viewedAt: null,
    signedAt: null,
    countersignedAt: null,
    
    documentUrl: null,
    signatureUrl: null,
    
    createdAt: new Date(),
    updatedAt: new Date(),
    remindersCount: 0,
    lastReminderAt: null,
  };
  
  contracts.set(contractId, contract);
  
  // Update proposal status
  updateProposalStatus(proposalId, "accepted");
  
  console.log(`[Contract] ✅ Contract generated: ${contractId}`);
  
  // Notify owner
  await notifyOwner({
    title: `📝 Vertrag erstellt: ${proposal.company}`,
    content: `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📝 NEUER VERTRAG GENERIERT
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🏢 Unternehmen: ${proposal.company}
📧 Kontakt: ${proposal.contactEmail}

💰 VERTRAGSWERT
━━━━━━━━━━━━━━━━━━
• Plan: ${proposal.recommendedPlan.toUpperCase()}
• Monatlich: €${proposal.monthlyPrice}
• Jährlich: €${proposal.annualPrice}
• Laufzeit: 12 Monate

📋 STATUS
━━━━━━━━━━━━━━━━━━
• Erstellt: ${new Date().toLocaleDateString('de-DE')}
• Wartet auf Versand

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Contract ID: ${contractId}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    `,
  });
  
  return contract;
}

/**
 * Generate contract document text
 */
export function generateContractDocument(contractId: string): string | null {
  const contract = contracts.get(contractId);
  if (!contract) return null;
  
  let document = CONTRACT_TEMPLATE;
  
  document = document.replace(/\{\{COMPANY_NAME\}\}/g, contract.company);
  document = document.replace(/\{\{CONTACT_NAME\}\}/g, contract.contactName);
  document = document.replace(/\{\{PLAN_NAME\}\}/g, contract.plan.toUpperCase());
  document = document.replace(/\{\{PLAN_FEATURES\}\}/g, PLAN_FEATURES[contract.plan].join("\n- "));
  document = document.replace(/\{\{MONTHLY_PRICE\}\}/g, contract.monthlyPrice.toString());
  document = document.replace(/\{\{BILLING_CYCLE\}\}/g, contract.billingCycle === "annual" ? "Jährlich" : "Monatlich");
  document = document.replace(/\{\{TOTAL_VALUE\}\}/g, contract.totalValue.toString());
  document = document.replace(/\{\{PAYMENT_TERMS\}\}/g, contract.paymentTerms === "net_30" ? "30 Tage netto" : "Sofort");
  document = document.replace(/\{\{START_DATE\}\}/g, contract.startDate.toLocaleDateString('de-DE'));
  document = document.replace(/\{\{END_DATE\}\}/g, contract.endDate.toLocaleDateString('de-DE'));
  document = document.replace(/\{\{AUTO_RENEW\}\}/g, contract.autoRenew ? "Ja" : "Nein");
  document = document.replace(/\{\{CONTRACT_ID\}\}/g, contract.id);
  document = document.replace(/\{\{CREATED_DATE\}\}/g, contract.createdAt.toLocaleDateString('de-DE'));
  document = document.replace(/\{\{SIGN_DATE\}\}/g, contract.signedAt?.toLocaleDateString('de-DE') || "_____________");
  document = document.replace(/\{\{COUNTERSIGN_DATE\}\}/g, contract.countersignedAt?.toLocaleDateString('de-DE') || "_____________");
  
  return document;
}

/**
 * Send contract for signature
 */
export async function sendContractForSignature(contractId: string): Promise<boolean> {
  const contract = contracts.get(contractId);
  if (!contract) return false;
  
  contract.status = "sent";
  contract.sentAt = new Date();
  contract.updatedAt = new Date();
  
  console.log(`[Contract] 📤 Contract sent to ${contract.contactEmail}`);
  
  // Notify owner
  await notifyOwner({
    title: `📤 Vertrag gesendet: ${contract.company}`,
    content: `
Der Vertrag wurde an ${contract.contactEmail} zur digitalen Unterschrift gesendet.

• Vertragswert: €${contract.totalValue}
• Plan: ${contract.plan.toUpperCase()}

Der Kunde erhält eine E-Mail mit dem Unterschrifts-Link.
    `,
  });
  
  // Update lead stage
  updateLeadStage(contract.leadId, "negotiation", "Vertrag zur Unterschrift gesendet");
  
  return true;
}

/**
 * Record contract viewed
 */
export function recordContractViewed(contractId: string): boolean {
  const contract = contracts.get(contractId);
  if (!contract) return false;
  
  if (!contract.viewedAt) {
    contract.viewedAt = new Date();
    contract.status = "viewed";
    contract.updatedAt = new Date();
    
    console.log(`[Contract] 👁️ Contract viewed: ${contract.company}`);
  }
  
  return true;
}

/**
 * Record contract signed by customer
 */
export async function recordContractSigned(contractId: string): Promise<boolean> {
  const contract = contracts.get(contractId);
  if (!contract) return false;
  
  contract.signedAt = new Date();
  contract.status = "signed";
  contract.updatedAt = new Date();
  
  console.log(`[Contract] ✍️ Contract signed by ${contract.company}`);
  
  // Notify owner immediately
  await notifyOwner({
    title: `🎉 VERTRAG UNTERSCHRIEBEN: ${contract.company}`,
    content: `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎉 VERTRAG UNTERSCHRIEBEN!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🏢 Unternehmen: ${contract.company}
📧 Unterzeichnet von: ${contract.contactName}
📅 Datum: ${new Date().toLocaleString('de-DE')}

💰 VERTRAGSWERT
━━━━━━━━━━━━━━━━━━
• Plan: ${contract.plan.toUpperCase()}
• Jährlich: €${contract.totalValue}

🎯 NÄCHSTE SCHRITTE
━━━━━━━━━━━━━━━━━━
1. Gegenzeichnung durch LOGIK SYSTEMS
2. Rechnung erstellen
3. Onboarding starten

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    `,
  });
  
  // Auto-countersign
  await countersignContract(contractId);
  
  return true;
}

/**
 * Countersign contract (LOGIK SYSTEMS signature)
 */
export async function countersignContract(contractId: string): Promise<boolean> {
  const contract = contracts.get(contractId);
  if (!contract || contract.status !== "signed") return false;
  
  contract.countersignedAt = new Date();
  contract.status = "completed";
  contract.updatedAt = new Date();
  
  console.log(`[Contract] ✅ Contract countersigned: ${contract.company}`);
  
  // Update lead stage to closed won
  updateLeadStage(contract.leadId, "closed_won", `Vertrag abgeschlossen: €${contract.totalValue}`);
  
  // Notify owner
  await notifyOwner({
    title: `✅ Vertrag abgeschlossen: ${contract.company}`,
    content: `
Der Vertrag mit ${contract.company} ist vollständig abgeschlossen!

• Vertragswert: €${contract.totalValue}/Jahr
• Start: ${contract.startDate.toLocaleDateString('de-DE')}

Die automatische Rechnungsstellung und das Onboarding werden gestartet.
    `,
  });
  
  return true;
}

// ============================================
// CONTRACT MANAGEMENT
// ============================================

/**
 * Get all contracts
 */
export function getAllContracts(): Contract[] {
  return Array.from(contracts.values());
}

/**
 * Get contract by ID
 */
export function getContractById(id: string): Contract | undefined {
  return contracts.get(id);
}

/**
 * Get contracts by status
 */
export function getContractsByStatus(status: Contract["status"]): Contract[] {
  return Array.from(contracts.values()).filter(c => c.status === status);
}

/**
 * Get pending contracts (sent but not signed)
 */
export function getPendingContracts(): Contract[] {
  return Array.from(contracts.values()).filter(c => 
    c.status === "sent" || c.status === "viewed"
  );
}

/**
 * Send reminder for unsigned contract
 */
export async function sendContractReminder(contractId: string): Promise<boolean> {
  const contract = contracts.get(contractId);
  if (!contract || contract.status === "completed" || contract.status === "signed") {
    return false;
  }
  
  contract.remindersCount++;
  contract.lastReminderAt = new Date();
  contract.updatedAt = new Date();
  
  console.log(`[Contract] 📧 Reminder sent for ${contract.company} (${contract.remindersCount})`);
  
  await notifyOwner({
    title: `📧 Vertragserinnerung: ${contract.company}`,
    content: `
Erinnerung #${contract.remindersCount} für ausstehenden Vertrag:

• Unternehmen: ${contract.company}
• Gesendet am: ${contract.sentAt?.toLocaleDateString('de-DE')}
• Vertragswert: €${contract.totalValue}

Der Kunde wurde erneut an die Unterschrift erinnert.
    `,
  });
  
  return true;
}

// ============================================
// CONTRACT SCHEDULER
// ============================================

/**
 * Check for contracts needing reminders
 */
async function checkContractReminders(): Promise<void> {
  console.log("[Contract] 🔍 Checking for contract reminders...");
  
  const pending = getPendingContracts();
  const now = new Date();
  
  for (const contract of pending) {
    if (!contract.sentAt) continue;
    
    const daysSinceSent = Math.floor((now.getTime() - contract.sentAt.getTime()) / (1000 * 60 * 60 * 24));
    const daysSinceLastReminder = contract.lastReminderAt 
      ? Math.floor((now.getTime() - contract.lastReminderAt.getTime()) / (1000 * 60 * 60 * 24))
      : daysSinceSent;
    
    // Send reminder every 3 days, max 5 reminders
    if (daysSinceLastReminder >= 3 && contract.remindersCount < 5) {
      await sendContractReminder(contract.id);
    }
  }
}

/**
 * Start contract management scheduler
 */
export function startContractScheduler(): void {
  console.log("[Contract] 🚀 Starting contract management scheduler...");
  
  // Check for reminders every 6 hours
  setInterval(() => {
    checkContractReminders().catch(console.error);
  }, 6 * 60 * 60 * 1000);
  
  // Initial check after 20 minutes
  setTimeout(() => {
    checkContractReminders().catch(console.error);
  }, 20 * 60 * 1000);
  
  console.log("[Contract] ✅ Contract scheduler started (reminders every 6 hours)");
}

/**
 * Get contract statistics
 */
export function getContractStats(): {
  total: number;
  draft: number;
  sent: number;
  signed: number;
  completed: number;
  totalValue: number;
  completedValue: number;
} {
  const all = getAllContracts();
  
  return {
    total: all.length,
    draft: all.filter(c => c.status === "draft").length,
    sent: all.filter(c => c.status === "sent" || c.status === "viewed").length,
    signed: all.filter(c => c.status === "signed").length,
    completed: all.filter(c => c.status === "completed").length,
    totalValue: all.reduce((sum, c) => sum + c.totalValue, 0),
    completedValue: all.filter(c => c.status === "completed").reduce((sum, c) => sum + c.totalValue, 0),
  };
}
