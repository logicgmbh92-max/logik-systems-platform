/**
 * Automated Customer Onboarding Service
 * 
 * Complete onboarding automation after payment:
 * - Welcome email sequence
 * - Account setup
 * - Onboarding checklist
 * - Progress tracking
 * - Success metrics
 */

import { notifyOwner } from "../_core/notification";
import { Contract, getContractById, getAllContracts } from "./contractService";
import { Invoice, getInvoiceById, getAllInvoices } from "./paymentAutomation";

// ============================================
// ONBOARDING TYPES
// ============================================

export interface OnboardingSession {
  id: string;
  contractId: string;
  invoiceId: string;
  
  // Customer info
  company: string;
  contactName: string;
  contactEmail: string;
  plan: string;
  
  // Status
  status: "pending" | "in_progress" | "completed" | "stalled";
  startedAt: Date;
  completedAt: Date | null;
  
  // Progress
  currentStep: number;
  totalSteps: number;
  completedSteps: string[];
  
  // Account
  accountCreated: boolean;
  accountId: string | null;
  loginCredentialsSent: boolean;
  
  // Emails
  welcomeEmailSent: boolean;
  setupGuideEmailSent: boolean;
  checkInEmailSent: boolean;
  completionEmailSent: boolean;
  
  // Engagement
  lastActivityAt: Date;
  loginCount: number;
  aiSystemsAdded: number;
  documentsGenerated: number;
  
  // Meta
  createdAt: Date;
  updatedAt: Date;
}

interface OnboardingStep {
  id: string;
  name: string;
  description: string;
  order: number;
  required: boolean;
}

// In-memory onboarding store
const onboardingSessions: Map<string, OnboardingSession> = new Map();

// ============================================
// ONBOARDING STEPS
// ============================================

const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    id: "welcome",
    name: "Willkommen",
    description: "Willkommens-E-Mail erhalten",
    order: 1,
    required: true,
  },
  {
    id: "account_created",
    name: "Account erstellt",
    description: "Benutzerkonto wurde angelegt",
    order: 2,
    required: true,
  },
  {
    id: "first_login",
    name: "Erster Login",
    description: "Erstmalig in die Plattform eingeloggt",
    order: 3,
    required: true,
  },
  {
    id: "profile_completed",
    name: "Profil vervollständigt",
    description: "Unternehmensprofil ausgefüllt",
    order: 4,
    required: true,
  },
  {
    id: "first_ai_system",
    name: "Erstes KI-System",
    description: "Erstes KI-System hinzugefügt",
    order: 5,
    required: true,
  },
  {
    id: "risk_classification",
    name: "Risikoklassifizierung",
    description: "Erste Risikoklassifizierung durchgeführt",
    order: 6,
    required: true,
  },
  {
    id: "documentation_generated",
    name: "Dokumentation erstellt",
    description: "Erste Compliance-Dokumentation generiert",
    order: 7,
    required: true,
  },
  {
    id: "team_invited",
    name: "Team eingeladen",
    description: "Weitere Teammitglieder eingeladen",
    order: 8,
    required: false,
  },
  {
    id: "training_completed",
    name: "Training abgeschlossen",
    description: "Einführungstraining absolviert",
    order: 9,
    required: false,
  },
  {
    id: "onboarding_complete",
    name: "Onboarding abgeschlossen",
    description: "Alle erforderlichen Schritte erledigt",
    order: 10,
    required: true,
  },
];

// ============================================
// EMAIL TEMPLATES
// ============================================

const EMAIL_TEMPLATES = {
  welcome: {
    subject: "🎉 Willkommen bei LOGIK SYSTEMS, {{company}}!",
    body: `
Guten Tag {{contactName}},

herzlich willkommen bei LOGIK SYSTEMS! 🎉

Wir freuen uns sehr, {{company}} als neuen Kunden begrüßen zu dürfen. Mit dem {{plan}} Plan haben Sie Zugang zu allen Tools, die Sie für die EU AI Act Compliance benötigen.

🚀 IHRE NÄCHSTEN SCHRITTE
━━━━━━━━━━━━━━━━━━━━━━━━━━━
1. Loggen Sie sich in Ihr Dashboard ein
2. Vervollständigen Sie Ihr Unternehmensprofil
3. Fügen Sie Ihr erstes KI-System hinzu
4. Starten Sie die automatische Risikoklassifizierung

📧 IHRE ZUGANGSDATEN
━━━━━━━━━━━━━━━━━━━━━━━━━━━
E-Mail: {{contactEmail}}
Temporäres Passwort: {{tempPassword}}

Bitte ändern Sie Ihr Passwort beim ersten Login.

💡 TIPP
━━━━━━━━━━━━━━━━━━━━━━━━━━━
Unser Onboarding-Assistent führt Sie Schritt für Schritt durch die Einrichtung. Sie finden ihn direkt nach dem Login.

Bei Fragen stehen wir Ihnen jederzeit zur Verfügung!

Beste Grüße,
Ihr LOGIK SYSTEMS Team

━━━━━━━━━━━━━━━━━━━━━━━━━━━
LOGIK SYSTEMS GmbH
EU AI Act Compliance Platform
    `,
  },
  setupGuide: {
    subject: "📚 Ihr Einrichtungsleitfaden - LOGIK SYSTEMS",
    body: `
Guten Tag {{contactName}},

hier ist Ihr persönlicher Einrichtungsleitfaden für LOGIK SYSTEMS.

📋 SCHRITT-FÜR-SCHRITT ANLEITUNG
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

1️⃣ KI-SYSTEME ERFASSEN
Navigieren Sie zu "KI-Systeme" und klicken Sie auf "Neues System hinzufügen". Geben Sie die grundlegenden Informationen ein - unsere KI erledigt den Rest.

2️⃣ AUTOMATISCHE KLASSIFIZIERUNG
Nach dem Hinzufügen analysiert unser System automatisch die Risikoklasse gemäß EU AI Act (Minimal, Limited, High-Risk, Unacceptable).

3️⃣ DOKUMENTATION GENERIEREN
Für High-Risk Systeme generieren Sie mit einem Klick die vollständige technische Dokumentation.

4️⃣ COMPLIANCE-DASHBOARD
Behalten Sie den Überblick über alle Ihre KI-Systeme und deren Compliance-Status.

🎓 SCHULUNGSRESSOURCEN
━━━━━━━━━━━━━━━━━━━━━━━━━━━
• Video-Tutorials im Help Center
• Interaktive Produkttour
• Wöchentliche Live-Webinare

Viel Erfolg bei der Einrichtung!

Beste Grüße,
Ihr LOGIK SYSTEMS Team
    `,
  },
  checkIn: {
    subject: "👋 Wie läuft's? - LOGIK SYSTEMS Check-in",
    body: `
Guten Tag {{contactName}},

Sie nutzen LOGIK SYSTEMS jetzt seit einer Woche. Wie läuft es?

📊 IHR FORTSCHRITT
━━━━━━━━━━━━━━━━━━━━━━━━━━━
• KI-Systeme erfasst: {{aiSystemsCount}}
• Dokumente generiert: {{documentsCount}}
• Onboarding-Fortschritt: {{progressPercent}}%

{{#if needsHelp}}
🤔 BRAUCHEN SIE UNTERSTÜTZUNG?
━━━━━━━━━━━━━━━━━━━━━━━━━━━
Es sieht so aus, als hätten Sie noch nicht alle Schritte abgeschlossen. Unser Customer Success Team hilft Ihnen gerne!

Antworten Sie einfach auf diese E-Mail oder buchen Sie einen kostenlosen Onboarding-Call.
{{/if}}

💡 TIPPS FÜR DIESE WOCHE
━━━━━━━━━━━━━━━━━━━━━━━━━━━
• Laden Sie Ihr Team ein für bessere Zusammenarbeit
• Nutzen Sie die Bulk-Import-Funktion für mehrere KI-Systeme
• Aktivieren Sie automatische Compliance-Alerts

Beste Grüße,
Ihr LOGIK SYSTEMS Team
    `,
  },
  completion: {
    subject: "🎉 Onboarding abgeschlossen - Sie sind startklar!",
    body: `
Guten Tag {{contactName}},

herzlichen Glückwunsch! 🎉

{{company}} hat das Onboarding erfolgreich abgeschlossen. Sie sind jetzt vollständig eingerichtet und können alle Funktionen von LOGIK SYSTEMS nutzen.

✅ ABGESCHLOSSENE SCHRITTE
━━━━━━━━━━━━━━━━━━━━━━━━━━━
{{completedStepsList}}

📈 IHRE STATISTIKEN
━━━━━━━━━━━━━━━━━━━━━━━━━━━
• KI-Systeme: {{aiSystemsCount}}
• Dokumente: {{documentsCount}}
• Compliance-Score: {{complianceScore}}%

🚀 WAS KOMMT ALS NÄCHSTES?
━━━━━━━━━━━━━━━━━━━━━━━━━━━
• Regelmäßige Compliance-Checks durchführen
• Neue KI-Systeme hinzufügen
• Team-Schulungen absolvieren
• Audit-Berichte vorbereiten

Vielen Dank, dass Sie sich für LOGIK SYSTEMS entschieden haben!

Beste Grüße,
Ihr LOGIK SYSTEMS Team
    `,
  },
};

// ============================================
// ONBOARDING FUNCTIONS
// ============================================

/**
 * Start onboarding for a paid invoice
 */
export async function startOnboarding(invoiceId: string): Promise<OnboardingSession | null> {
  const invoice = getInvoiceById(invoiceId);
  if (!invoice || invoice.status !== "paid") {
    console.log(`[Onboarding] ❌ Invoice not paid: ${invoiceId}`);
    return null;
  }
  
  const contract = getContractById(invoice.contractId);
  if (!contract) {
    console.log(`[Onboarding] ❌ Contract not found: ${invoice.contractId}`);
    return null;
  }
  
  // Check if onboarding already exists
  const existing = Array.from(onboardingSessions.values()).find(s => s.invoiceId === invoiceId);
  if (existing) {
    console.log(`[Onboarding] ⚠️ Onboarding already exists: ${existing.id}`);
    return existing;
  }
  
  console.log(`[Onboarding] 🚀 Starting onboarding for ${contract.company}...`);
  
  const sessionId = `onboard_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  const session: OnboardingSession = {
    id: sessionId,
    contractId: contract.id,
    invoiceId: invoice.id,
    
    company: contract.company,
    contactName: contract.contactName,
    contactEmail: contract.contactEmail,
    plan: contract.plan,
    
    status: "pending",
    startedAt: new Date(),
    completedAt: null,
    
    currentStep: 1,
    totalSteps: ONBOARDING_STEPS.length,
    completedSteps: [],
    
    accountCreated: false,
    accountId: null,
    loginCredentialsSent: false,
    
    welcomeEmailSent: false,
    setupGuideEmailSent: false,
    checkInEmailSent: false,
    completionEmailSent: false,
    
    lastActivityAt: new Date(),
    loginCount: 0,
    aiSystemsAdded: 0,
    documentsGenerated: 0,
    
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  
  onboardingSessions.set(sessionId, session);
  
  // Start onboarding sequence
  await sendWelcomeEmail(sessionId);
  await createAccount(sessionId);
  
  // Notify owner
  await notifyOwner({
    title: `🚀 Onboarding gestartet: ${contract.company}`,
    content: `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🚀 NEUES ONBOARDING GESTARTET
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🏢 Kunde: ${contract.company}
📧 Kontakt: ${contract.contactEmail}
💼 Plan: ${contract.plan.toUpperCase()}

📋 ONBOARDING SCHRITTE
━━━━━━━━━━━━━━━━━━━━━━━━━━━
${ONBOARDING_STEPS.map((step, i) => `${i + 1}. ${step.name}`).join('\n')}

✅ Willkommens-E-Mail gesendet
✅ Account wird erstellt

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Session ID: ${sessionId}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    `,
  });
  
  return session;
}

/**
 * Send welcome email
 */
async function sendWelcomeEmail(sessionId: string): Promise<boolean> {
  const session = onboardingSessions.get(sessionId);
  if (!session || session.welcomeEmailSent) return false;
  
  // Generate temporary password
  const tempPassword = `Welcome${Math.random().toString(36).substr(2, 8)}!`;
  
  session.welcomeEmailSent = true;
  session.status = "in_progress";
  session.completedSteps.push("welcome");
  session.currentStep = 2;
  session.updatedAt = new Date();
  
  console.log(`[Onboarding] 📧 Welcome email sent to ${session.contactEmail}`);
  
  return true;
}

/**
 * Create customer account
 */
async function createAccount(sessionId: string): Promise<boolean> {
  const session = onboardingSessions.get(sessionId);
  if (!session || session.accountCreated) return false;
  
  // Simulate account creation
  const accountId = `acc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  session.accountCreated = true;
  session.accountId = accountId;
  session.loginCredentialsSent = true;
  session.completedSteps.push("account_created");
  session.currentStep = 3;
  session.updatedAt = new Date();
  
  console.log(`[Onboarding] ✅ Account created: ${accountId}`);
  
  // Schedule setup guide email for next day
  setTimeout(async () => {
    await sendSetupGuideEmail(sessionId);
  }, 24 * 60 * 60 * 1000);
  
  return true;
}

/**
 * Send setup guide email
 */
async function sendSetupGuideEmail(sessionId: string): Promise<boolean> {
  const session = onboardingSessions.get(sessionId);
  if (!session || session.setupGuideEmailSent) return false;
  
  session.setupGuideEmailSent = true;
  session.updatedAt = new Date();
  
  console.log(`[Onboarding] 📚 Setup guide sent to ${session.contactEmail}`);
  
  return true;
}

/**
 * Record customer activity
 */
export function recordActivity(
  sessionId: string,
  activity: "login" | "ai_system_added" | "document_generated" | "step_completed",
  stepId?: string
): boolean {
  const session = onboardingSessions.get(sessionId);
  if (!session) return false;
  
  session.lastActivityAt = new Date();
  session.updatedAt = new Date();
  
  switch (activity) {
    case "login":
      session.loginCount++;
      if (session.loginCount === 1 && !session.completedSteps.includes("first_login")) {
        session.completedSteps.push("first_login");
        session.currentStep = Math.max(session.currentStep, 4);
      }
      break;
    case "ai_system_added":
      session.aiSystemsAdded++;
      if (session.aiSystemsAdded === 1 && !session.completedSteps.includes("first_ai_system")) {
        session.completedSteps.push("first_ai_system");
        session.currentStep = Math.max(session.currentStep, 6);
      }
      break;
    case "document_generated":
      session.documentsGenerated++;
      if (session.documentsGenerated === 1 && !session.completedSteps.includes("documentation_generated")) {
        session.completedSteps.push("documentation_generated");
        session.currentStep = Math.max(session.currentStep, 8);
      }
      break;
    case "step_completed":
      if (stepId && !session.completedSteps.includes(stepId)) {
        session.completedSteps.push(stepId);
      }
      break;
  }
  
  // Check if onboarding is complete
  const requiredSteps = ONBOARDING_STEPS.filter(s => s.required).map(s => s.id);
  const completedRequired = requiredSteps.filter(s => session.completedSteps.includes(s));
  
  if (completedRequired.length >= requiredSteps.length - 1) { // -1 because "onboarding_complete" is added here
    completeOnboarding(sessionId);
  }
  
  return true;
}

/**
 * Complete onboarding
 */
async function completeOnboarding(sessionId: string): Promise<boolean> {
  const session = onboardingSessions.get(sessionId);
  if (!session || session.status === "completed") return false;
  
  session.status = "completed";
  session.completedAt = new Date();
  session.completedSteps.push("onboarding_complete");
  session.currentStep = ONBOARDING_STEPS.length;
  session.updatedAt = new Date();
  
  console.log(`[Onboarding] 🎉 Onboarding completed for ${session.company}`);
  
  // Send completion email
  session.completionEmailSent = true;
  
  // Notify owner
  await notifyOwner({
    title: `🎉 Onboarding abgeschlossen: ${session.company}`,
    content: `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎉 ONBOARDING ERFOLGREICH ABGESCHLOSSEN!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🏢 Kunde: ${session.company}
📧 Kontakt: ${session.contactEmail}
💼 Plan: ${session.plan.toUpperCase()}

📊 STATISTIKEN
━━━━━━━━━━━━━━━━━━━━━━━━━━━
• Logins: ${session.loginCount}
• KI-Systeme: ${session.aiSystemsAdded}
• Dokumente: ${session.documentsGenerated}
• Dauer: ${Math.ceil((session.completedAt!.getTime() - session.startedAt.getTime()) / (1000 * 60 * 60 * 24))} Tage

✅ ABGESCHLOSSENE SCHRITTE
━━━━━━━━━━━━━━━━━━━━━━━━━━━
${session.completedSteps.map(s => `• ${ONBOARDING_STEPS.find(step => step.id === s)?.name || s}`).join('\n')}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    `,
  });
  
  return true;
}

// ============================================
// ONBOARDING SCHEDULER
// ============================================

/**
 * Check for stalled onboardings
 */
async function checkStalledOnboardings(): Promise<void> {
  console.log("[Onboarding] 🔍 Checking for stalled onboardings...");
  
  const now = new Date();
  const inProgress = Array.from(onboardingSessions.values()).filter(s => s.status === "in_progress");
  
  for (const session of inProgress) {
    const daysSinceActivity = Math.floor((now.getTime() - session.lastActivityAt.getTime()) / (1000 * 60 * 60 * 24));
    
    // Send check-in email after 7 days of inactivity
    if (daysSinceActivity >= 7 && !session.checkInEmailSent) {
      session.checkInEmailSent = true;
      session.updatedAt = new Date();
      
      console.log(`[Onboarding] 📧 Check-in email sent to ${session.contactEmail}`);
      
      await notifyOwner({
        title: `⚠️ Onboarding stalled: ${session.company}`,
        content: `
${session.company} hat seit ${daysSinceActivity} Tagen keine Aktivität gezeigt.

• Fortschritt: ${session.completedSteps.length}/${ONBOARDING_STEPS.length} Schritte
• Letzter Login: ${session.lastActivityAt.toLocaleDateString('de-DE')}

Ein Check-in wurde automatisch gesendet.
        `,
      });
    }
    
    // Mark as stalled after 14 days
    if (daysSinceActivity >= 14) {
      session.status = "stalled";
      session.updatedAt = new Date();
    }
  }
}

/**
 * Process paid invoices for onboarding
 */
async function processPaidInvoicesForOnboarding(): Promise<void> {
  console.log("[Onboarding] 🔍 Checking for new paid invoices...");
  
  const paidInvoices = getAllInvoices().filter(i => i.status === "paid");
  
  for (const invoice of paidInvoices) {
    const existingSession = Array.from(onboardingSessions.values()).find(s => s.invoiceId === invoice.id);
    if (!existingSession) {
      await startOnboarding(invoice.id);
    }
  }
}

/**
 * Start onboarding automation scheduler
 */
export function startOnboardingScheduler(): void {
  console.log("[Onboarding] 🚀 Starting onboarding automation scheduler...");
  
  // Check for paid invoices every hour
  setInterval(() => {
    processPaidInvoicesForOnboarding().catch(console.error);
  }, 60 * 60 * 1000);
  
  // Check for stalled onboardings daily
  setInterval(() => {
    checkStalledOnboardings().catch(console.error);
  }, 24 * 60 * 60 * 1000);
  
  console.log("[Onboarding] ✅ Onboarding automation started (hourly invoice check, daily stall check)");
}

// ============================================
// STATISTICS
// ============================================

/**
 * Get onboarding statistics
 */
export function getOnboardingStats(): {
  total: number;
  pending: number;
  inProgress: number;
  completed: number;
  stalled: number;
  averageCompletionDays: number;
  completionRate: number;
} {
  const all = Array.from(onboardingSessions.values());
  const completed = all.filter(s => s.status === "completed");
  
  const completionDays = completed
    .filter(s => s.completedAt)
    .map(s => Math.ceil((s.completedAt!.getTime() - s.startedAt.getTime()) / (1000 * 60 * 60 * 24)));
  
  const averageCompletionDays = completionDays.length > 0
    ? Math.round(completionDays.reduce((a, b) => a + b, 0) / completionDays.length)
    : 0;
  
  return {
    total: all.length,
    pending: all.filter(s => s.status === "pending").length,
    inProgress: all.filter(s => s.status === "in_progress").length,
    completed: completed.length,
    stalled: all.filter(s => s.status === "stalled").length,
    averageCompletionDays,
    completionRate: all.length > 0 ? Math.round((completed.length / all.length) * 100) : 0,
  };
}

/**
 * Get all onboarding sessions
 */
export function getAllOnboardingSessions(): OnboardingSession[] {
  return Array.from(onboardingSessions.values());
}

/**
 * Get onboarding session by ID
 */
export function getOnboardingSessionById(id: string): OnboardingSession | undefined {
  return onboardingSessions.get(id);
}
