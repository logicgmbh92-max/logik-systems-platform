/**
 * Owner Alert System
 * 
 * Sends notifications to the platform owner for critical business events.
 * Uses the built-in notifyOwner function from the template.
 */

import { notifyOwner } from "./_core/notification";
import { db } from "./db";
import { contactInquiries, subscriptions, users } from "../drizzle/schema";
import { eq, sql, gte, and } from "drizzle-orm";

// Alert types
type AlertType = 
  | "new_lead"
  | "high_value_lead"
  | "new_subscription"
  | "subscription_cancelled"
  | "payment_failed"
  | "trial_ending"
  | "system_error"
  | "security_alert";

// Alert configuration
const ALERT_CONFIG: Record<AlertType, { enabled: boolean; priority: "low" | "medium" | "high" | "critical" }> = {
  new_lead: { enabled: true, priority: "medium" },
  high_value_lead: { enabled: true, priority: "high" },
  new_subscription: { enabled: true, priority: "high" },
  subscription_cancelled: { enabled: true, priority: "high" },
  payment_failed: { enabled: true, priority: "critical" },
  trial_ending: { enabled: true, priority: "low" },
  system_error: { enabled: true, priority: "critical" },
  security_alert: { enabled: true, priority: "critical" },
};

// Send alert to owner
export async function sendOwnerAlert(
  type: AlertType,
  title: string,
  content: string
): Promise<boolean> {
  const config = ALERT_CONFIG[type];
  
  if (!config.enabled) {
    console.log(`[OwnerAlerts] Alert type ${type} is disabled`);
    return false;
  }
  
  const priorityEmoji = {
    low: "ℹ️",
    medium: "📢",
    high: "⚠️",
    critical: "🚨",
  };
  
  const formattedTitle = `${priorityEmoji[config.priority]} ${title}`;
  
  try {
    const success = await notifyOwner({
      title: formattedTitle,
      content,
    });
    
    console.log(`[OwnerAlerts] Alert sent: ${type} - ${title} (${success ? "success" : "failed"})`);
    return success;
  } catch (error) {
    console.error(`[OwnerAlerts] Failed to send alert:`, error);
    return false;
  }
}

// Pre-built alert functions for common events

export async function alertNewLead(inquiry: {
  name: string;
  email: string;
  company?: string;
  type: string;
}): Promise<boolean> {
  const isHighValue = inquiry.type === "enterprise" || inquiry.type === "demo";
  
  const content = `
**Neue Kontaktanfrage eingegangen!**

- **Name:** ${inquiry.name}
- **E-Mail:** ${inquiry.email}
- **Unternehmen:** ${inquiry.company || "Nicht angegeben"}
- **Typ:** ${inquiry.type}

[Zur Anfrage →](https://logik-systems.com/admin/contacts)
  `.trim();
  
  return sendOwnerAlert(
    isHighValue ? "high_value_lead" : "new_lead",
    isHighValue ? "High-Value Lead eingegangen!" : "Neue Kontaktanfrage",
    content
  );
}

export async function alertNewSubscription(subscription: {
  userEmail: string;
  plan: string;
  amount: number;
  interval: string;
}): Promise<boolean> {
  const content = `
**Neues Abonnement abgeschlossen!** 🎉

- **Kunde:** ${subscription.userEmail}
- **Plan:** ${subscription.plan}
- **Betrag:** €${(subscription.amount / 100).toFixed(2)}/${subscription.interval === "month" ? "Monat" : "Jahr"}

[Zum Dashboard →](https://logik-systems.com/admin/subscriptions)
  `.trim();
  
  return sendOwnerAlert("new_subscription", `Neues ${subscription.plan} Abonnement!`, content);
}

export async function alertSubscriptionCancelled(subscription: {
  userEmail: string;
  plan: string;
  reason?: string;
}): Promise<boolean> {
  const content = `
**Abonnement gekündigt**

- **Kunde:** ${subscription.userEmail}
- **Plan:** ${subscription.plan}
- **Grund:** ${subscription.reason || "Nicht angegeben"}

Erwägen Sie eine Rückgewinnungs-E-Mail zu senden.

[Zum Dashboard →](https://logik-systems.com/admin/subscriptions)
  `.trim();
  
  return sendOwnerAlert("subscription_cancelled", "Abonnement gekündigt", content);
}

export async function alertPaymentFailed(payment: {
  userEmail: string;
  amount: number;
  errorMessage?: string;
}): Promise<boolean> {
  const content = `
**Zahlung fehlgeschlagen!**

- **Kunde:** ${payment.userEmail}
- **Betrag:** €${(payment.amount / 100).toFixed(2)}
- **Fehler:** ${payment.errorMessage || "Unbekannt"}

Sofortige Aktion erforderlich!

[Zum Dashboard →](https://logik-systems.com/admin/payments)
  `.trim();
  
  return sendOwnerAlert("payment_failed", "Zahlung fehlgeschlagen!", content);
}

export async function alertTrialEnding(trials: Array<{
  userEmail: string;
  daysRemaining: number;
}>): Promise<boolean> {
  if (trials.length === 0) return false;
  
  const trialList = trials
    .map(t => `- ${t.userEmail} (${t.daysRemaining} Tage übrig)`)
    .join("\n");
  
  const content = `
**${trials.length} Testphasen enden bald:**

${trialList}

Erwägen Sie personalisierte Follow-up E-Mails zu senden.

[Zum Dashboard →](https://logik-systems.com/admin/users)
  `.trim();
  
  return sendOwnerAlert("trial_ending", `${trials.length} Testphasen enden bald`, content);
}

export async function alertSystemError(error: {
  component: string;
  message: string;
  severity: "warning" | "error" | "critical";
}): Promise<boolean> {
  const content = `
**Systemfehler erkannt!**

- **Komponente:** ${error.component}
- **Schweregrad:** ${error.severity.toUpperCase()}
- **Nachricht:** ${error.message}

[Zum Monitoring →](https://logik-systems.com/admin/monitoring)
  `.trim();
  
  return sendOwnerAlert("system_error", `Systemfehler: ${error.component}`, content);
}

export async function alertSecurityEvent(event: {
  type: string;
  ipAddress?: string;
  userEmail?: string;
  details: string;
}): Promise<boolean> {
  const content = `
**Sicherheitsereignis erkannt!**

- **Typ:** ${event.type}
- **IP-Adresse:** ${event.ipAddress || "Unbekannt"}
- **Benutzer:** ${event.userEmail || "Unbekannt"}
- **Details:** ${event.details}

Sofortige Überprüfung empfohlen!

[Zum Security Log →](https://logik-systems.com/admin/security)
  `.trim();
  
  return sendOwnerAlert("security_alert", `Sicherheitswarnung: ${event.type}`, content);
}

// Daily summary alert
export async function sendDailySummary(): Promise<boolean> {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  try {
    // Get today's stats
    const [newLeads] = await db.select({ count: sql<number>`count(*)` })
      .from(contactInquiries)
      .where(gte(contactInquiries.createdAt, today));
    
    const [newUsers] = await db.select({ count: sql<number>`count(*)` })
      .from(users)
      .where(gte(users.createdAt, today));
    
    const [activeSubscriptions] = await db.select({ count: sql<number>`count(*)` })
      .from(subscriptions)
      .where(eq(subscriptions.status, "active"));
    
    const content = `
**Tägliche Zusammenfassung - ${today.toLocaleDateString("de-DE")}**

📊 **Heute:**
- Neue Leads: ${newLeads?.count || 0}
- Neue Registrierungen: ${newUsers?.count || 0}

📈 **Gesamt:**
- Aktive Abonnements: ${activeSubscriptions?.count || 0}

[Zum Dashboard →](https://logik-systems.com/admin)
    `.trim();
    
    return sendOwnerAlert("new_lead", "Tägliche Zusammenfassung", content);
  } catch (error) {
    console.error("[OwnerAlerts] Failed to generate daily summary:", error);
    return false;
  }
}

// Initialize daily summary scheduler
let dailySummaryInterval: NodeJS.Timeout | null = null;

export function startDailySummaryScheduler(): void {
  if (dailySummaryInterval) return;
  
  console.log("[OwnerAlerts] Starting daily summary scheduler...");
  
  // Calculate time until 18:00 (6 PM)
  const now = new Date();
  const scheduledTime = new Date();
  scheduledTime.setHours(18, 0, 0, 0);
  
  if (now > scheduledTime) {
    scheduledTime.setDate(scheduledTime.getDate() + 1);
  }
  
  const timeUntilFirstRun = scheduledTime.getTime() - now.getTime();
  
  setTimeout(() => {
    sendDailySummary();
    
    // Then run every 24 hours
    dailySummaryInterval = setInterval(() => {
      sendDailySummary();
    }, 24 * 60 * 60 * 1000);
  }, timeUntilFirstRun);
  
  console.log(`[OwnerAlerts] Daily summary scheduled for ${scheduledTime.toLocaleString()}`);
}

export function stopDailySummaryScheduler(): void {
  if (dailySummaryInterval) {
    clearInterval(dailySummaryInterval);
    dailySummaryInterval = null;
    console.log("[OwnerAlerts] Daily summary scheduler stopped");
  }
}

// Export alert configuration for admin UI
export function getAlertConfiguration(): typeof ALERT_CONFIG {
  return { ...ALERT_CONFIG };
}
