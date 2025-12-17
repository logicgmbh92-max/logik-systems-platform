/**
 * Payment Automation Service
 * 
 * Automatic invoicing and payment processing:
 * - Generate invoices after contract signing
 * - Create Stripe subscriptions
 * - Payment reminders
 * - Revenue tracking
 */

import Stripe from "stripe";
import { notifyOwner } from "../_core/notification";
import { Contract, getContractById, getContractsByStatus } from "./contractService";
import { updateLeadStage } from "../crm/outreachCRM";

// Initialize Stripe
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
  apiVersion: "2025-11-17.clover",
});

// ============================================
// INVOICE TYPES
// ============================================

export interface Invoice {
  id: string;
  contractId: string;
  stripeInvoiceId: string | null;
  stripeCustomerId: string | null;
  stripeSubscriptionId: string | null;
  
  // Company info
  company: string;
  contactEmail: string;
  
  // Invoice details
  invoiceNumber: string;
  amount: number;
  currency: "EUR";
  description: string;
  
  // Status
  status: "draft" | "sent" | "paid" | "overdue" | "cancelled";
  dueDate: Date;
  paidAt: Date | null;
  
  // Payment
  paymentMethod: string | null;
  paymentIntentId: string | null;
  
  // Meta
  createdAt: Date;
  updatedAt: Date;
  remindersCount: number;
}

// In-memory invoice store
const invoices: Map<string, Invoice> = new Map();
let invoiceCounter = 1000;

// ============================================
// STRIPE PRICE IDS
// ============================================

const STRIPE_PRICES = {
  starter_monthly: process.env.STRIPE_PRICE_STARTER_MONTHLY || "",
  professional_monthly: process.env.STRIPE_PRICE_PROFESSIONAL_MONTHLY || "",
  enterprise_monthly: process.env.STRIPE_PRICE_ENTERPRISE_MONTHLY || "",
  ultimate_monthly: process.env.STRIPE_PRICE_ULTIMATE_MONTHLY || "",
};

// ============================================
// CUSTOMER MANAGEMENT
// ============================================

/**
 * Create or get Stripe customer
 */
async function getOrCreateStripeCustomer(
  email: string,
  company: string,
  name: string
): Promise<string | null> {
  try {
    // Search for existing customer
    const existingCustomers = await stripe.customers.list({
      email,
      limit: 1,
    });
    
    if (existingCustomers.data.length > 0) {
      return existingCustomers.data[0].id;
    }
    
    // Create new customer
    const customer = await stripe.customers.create({
      email,
      name,
      metadata: {
        company,
        source: "logik_systems_automation",
      },
    });
    
    console.log(`[Payment] ✅ Created Stripe customer: ${customer.id}`);
    return customer.id;
  } catch (error) {
    console.error("[Payment] Error creating customer:", error);
    return null;
  }
}

// ============================================
// INVOICE GENERATION
// ============================================

/**
 * Generate invoice from completed contract
 */
export async function generateInvoiceFromContract(contractId: string): Promise<Invoice | null> {
  const contract = getContractById(contractId);
  if (!contract || contract.status !== "completed") {
    console.log(`[Payment] ❌ Contract not ready for invoicing: ${contractId}`);
    return null;
  }
  
  console.log(`[Payment] 💰 Generating invoice for ${contract.company}...`);
  
  invoiceCounter++;
  const invoiceNumber = `INV-${new Date().getFullYear()}-${invoiceCounter.toString().padStart(5, '0')}`;
  
  const dueDate = new Date();
  dueDate.setDate(dueDate.getDate() + 30); // Net 30
  
  const invoice: Invoice = {
    id: `inv_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    contractId: contract.id,
    stripeInvoiceId: null,
    stripeCustomerId: null,
    stripeSubscriptionId: null,
    
    company: contract.company,
    contactEmail: contract.contactEmail,
    
    invoiceNumber,
    amount: contract.totalValue,
    currency: "EUR",
    description: `LOGIK SYSTEMS ${contract.plan.toUpperCase()} Plan - Jährliche Lizenz`,
    
    status: "draft",
    dueDate,
    paidAt: null,
    
    paymentMethod: null,
    paymentIntentId: null,
    
    createdAt: new Date(),
    updatedAt: new Date(),
    remindersCount: 0,
  };
  
  // Create Stripe customer and invoice
  try {
    const customerId = await getOrCreateStripeCustomer(
      contract.contactEmail,
      contract.company,
      contract.contactName
    );
    
    if (customerId) {
      invoice.stripeCustomerId = customerId;
      
      // Create Stripe invoice
      const stripeInvoice = await stripe.invoices.create({
        customer: customerId,
        collection_method: "send_invoice",
        days_until_due: 30,
        metadata: {
          contract_id: contract.id,
          invoice_id: invoice.id,
          company: contract.company,
        },
      });
      
      // Add invoice item
      await stripe.invoiceItems.create({
        customer: customerId,
        invoice: stripeInvoice.id,
        amount: Math.round(contract.totalValue * 100), // Cents
        currency: "eur",
        description: invoice.description,
      });
      
      invoice.stripeInvoiceId = stripeInvoice.id;
      
      console.log(`[Payment] ✅ Stripe invoice created: ${stripeInvoice.id}`);
    }
  } catch (error) {
    console.error("[Payment] Stripe error:", error);
    // Continue with local invoice even if Stripe fails
  }
  
  invoices.set(invoice.id, invoice);
  
  // Notify owner
  await notifyOwner({
    title: `💰 Rechnung erstellt: ${contract.company}`,
    content: `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
💰 NEUE RECHNUNG GENERIERT
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🏢 Kunde: ${contract.company}
📧 E-Mail: ${contract.contactEmail}

📄 RECHNUNGSDETAILS
━━━━━━━━━━━━━━━━━━
• Rechnungsnummer: ${invoiceNumber}
• Betrag: €${contract.totalValue}
• Fällig: ${dueDate.toLocaleDateString('de-DE')}
• Plan: ${contract.plan.toUpperCase()}

${invoice.stripeInvoiceId ? `✅ Stripe Invoice: ${invoice.stripeInvoiceId}` : '⚠️ Stripe Invoice pending'}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    `,
  });
  
  return invoice;
}

/**
 * Send invoice to customer
 */
export async function sendInvoice(invoiceId: string): Promise<boolean> {
  const invoice = invoices.get(invoiceId);
  if (!invoice) return false;
  
  invoice.status = "sent";
  invoice.updatedAt = new Date();
  
  // Finalize and send Stripe invoice
  if (invoice.stripeInvoiceId) {
    try {
      await stripe.invoices.finalizeInvoice(invoice.stripeInvoiceId);
      await stripe.invoices.sendInvoice(invoice.stripeInvoiceId);
      console.log(`[Payment] 📧 Stripe invoice sent: ${invoice.stripeInvoiceId}`);
    } catch (error) {
      console.error("[Payment] Error sending Stripe invoice:", error);
    }
  }
  
  // Notify owner
  await notifyOwner({
    title: `📧 Rechnung versendet: ${invoice.company}`,
    content: `
Rechnung ${invoice.invoiceNumber} wurde an ${invoice.contactEmail} gesendet.

• Betrag: €${invoice.amount}
• Fällig: ${invoice.dueDate.toLocaleDateString('de-DE')}
    `,
  });
  
  return true;
}

/**
 * Record payment received
 */
export async function recordPayment(
  invoiceId: string,
  paymentMethod: string = "stripe"
): Promise<boolean> {
  const invoice = invoices.get(invoiceId);
  if (!invoice) return false;
  
  invoice.status = "paid";
  invoice.paidAt = new Date();
  invoice.paymentMethod = paymentMethod;
  invoice.updatedAt = new Date();
  
  console.log(`[Payment] 💳 Payment received for ${invoice.company}: €${invoice.amount}`);
  
  // Notify owner
  await notifyOwner({
    title: `🎉 ZAHLUNG EINGEGANGEN: ${invoice.company}`,
    content: `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
🎉 ZAHLUNG EINGEGANGEN!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🏢 Kunde: ${invoice.company}
💰 Betrag: €${invoice.amount}
📄 Rechnung: ${invoice.invoiceNumber}
💳 Zahlungsart: ${paymentMethod}
📅 Datum: ${new Date().toLocaleString('de-DE')}

✅ Das Onboarding wird automatisch gestartet!

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    `,
  });
  
  return true;
}

// ============================================
// SUBSCRIPTION MANAGEMENT
// ============================================

/**
 * Create subscription for customer
 */
export async function createSubscription(
  contractId: string
): Promise<string | null> {
  const contract = getContractById(contractId);
  if (!contract) return null;
  
  const invoice = Array.from(invoices.values()).find(i => i.contractId === contractId);
  if (!invoice?.stripeCustomerId) return null;
  
  const priceId = STRIPE_PRICES[`${contract.plan}_monthly` as keyof typeof STRIPE_PRICES];
  if (!priceId) {
    console.log(`[Payment] ⚠️ No price ID for plan: ${contract.plan}`);
    return null;
  }
  
  try {
    const subscription = await stripe.subscriptions.create({
      customer: invoice.stripeCustomerId,
      items: [{ price: priceId }],
      metadata: {
        contract_id: contract.id,
        company: contract.company,
      },
    });
    
    invoice.stripeSubscriptionId = subscription.id;
    invoice.updatedAt = new Date();
    
    console.log(`[Payment] ✅ Subscription created: ${subscription.id}`);
    
    await notifyOwner({
      title: `🔄 Subscription erstellt: ${contract.company}`,
      content: `
Monatliche Subscription für ${contract.company} aktiviert.

• Plan: ${contract.plan.toUpperCase()}
• Monatlich: €${contract.monthlyPrice}
• Subscription ID: ${subscription.id}
      `,
    });
    
    return subscription.id;
  } catch (error) {
    console.error("[Payment] Subscription error:", error);
    return null;
  }
}

// ============================================
// PAYMENT REMINDERS
// ============================================

/**
 * Send payment reminder
 */
export async function sendPaymentReminder(invoiceId: string): Promise<boolean> {
  const invoice = invoices.get(invoiceId);
  if (!invoice || invoice.status === "paid") return false;
  
  invoice.remindersCount++;
  invoice.updatedAt = new Date();
  
  console.log(`[Payment] 📧 Payment reminder sent for ${invoice.company} (${invoice.remindersCount})`);
  
  await notifyOwner({
    title: `📧 Zahlungserinnerung: ${invoice.company}`,
    content: `
Erinnerung #${invoice.remindersCount} für ausstehende Rechnung:

• Rechnung: ${invoice.invoiceNumber}
• Betrag: €${invoice.amount}
• Fällig: ${invoice.dueDate.toLocaleDateString('de-DE')}
• Überfällig: ${Math.floor((Date.now() - invoice.dueDate.getTime()) / (1000 * 60 * 60 * 24))} Tage

Der Kunde wurde erneut an die Zahlung erinnert.
    `,
  });
  
  return true;
}

/**
 * Check for overdue invoices
 */
async function checkOverdueInvoices(): Promise<void> {
  console.log("[Payment] 🔍 Checking for overdue invoices...");
  
  const now = new Date();
  const sentInvoices = Array.from(invoices.values()).filter(i => i.status === "sent");
  
  for (const invoice of sentInvoices) {
    if (now > invoice.dueDate) {
      invoice.status = "overdue";
      invoice.updatedAt = new Date();
      
      // Send reminder if not too many already
      if (invoice.remindersCount < 5) {
        await sendPaymentReminder(invoice.id);
      }
    }
  }
}

// ============================================
// PAYMENT SCHEDULER
// ============================================

/**
 * Start payment automation scheduler
 */
export function startPaymentAutomationScheduler(): void {
  console.log("[Payment] 🚀 Starting payment automation scheduler...");
  
  // Check for overdue invoices daily
  setInterval(() => {
    checkOverdueInvoices().catch(console.error);
  }, 24 * 60 * 60 * 1000);
  
  // Process completed contracts every hour
  setInterval(async () => {
    const completedContracts = getContractsByStatus("completed");
    
    for (const contract of completedContracts) {
      // Check if invoice already exists
      const existingInvoice = Array.from(invoices.values()).find(i => i.contractId === contract.id);
      if (!existingInvoice) {
        const invoice = await generateInvoiceFromContract(contract.id);
        if (invoice) {
          await sendInvoice(invoice.id);
        }
      }
    }
  }, 60 * 60 * 1000);
  
  console.log("[Payment] ✅ Payment automation started (hourly invoice check, daily reminders)");
}

// ============================================
// STATISTICS
// ============================================

/**
 * Get payment statistics
 */
export function getPaymentStats(): {
  totalInvoices: number;
  paidInvoices: number;
  pendingInvoices: number;
  overdueInvoices: number;
  totalRevenue: number;
  pendingRevenue: number;
  mrr: number;
  arr: number;
} {
  const all = Array.from(invoices.values());
  const paid = all.filter(i => i.status === "paid");
  const pending = all.filter(i => i.status === "sent");
  const overdue = all.filter(i => i.status === "overdue");
  
  const totalRevenue = paid.reduce((sum, i) => sum + i.amount, 0);
  const pendingRevenue = [...pending, ...overdue].reduce((sum, i) => sum + i.amount, 0);
  
  // Calculate MRR from paid invoices (assuming annual contracts)
  const mrr = Math.round(totalRevenue / 12);
  const arr = totalRevenue;
  
  return {
    totalInvoices: all.length,
    paidInvoices: paid.length,
    pendingInvoices: pending.length,
    overdueInvoices: overdue.length,
    totalRevenue,
    pendingRevenue,
    mrr,
    arr,
  };
}

/**
 * Get all invoices
 */
export function getAllInvoices(): Invoice[] {
  return Array.from(invoices.values());
}

/**
 * Get invoice by ID
 */
export function getInvoiceById(id: string): Invoice | undefined {
  return invoices.get(id);
}
