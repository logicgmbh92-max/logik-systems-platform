import * as XLSX from "xlsx";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
  apiVersion: "2025-11-17.clover",
});

export interface TransactionRecord {
  date: string;
  invoiceNumber: string;
  customerName: string;
  customerEmail: string;
  description: string;
  amount: number; // in cents
  tax: number; // in cents
  total: number; // in cents
  status: string;
  paymentMethod: string;
  stripeInvoiceId: string;
  stripePaymentIntentId: string;
}

/**
 * Fetch all transactions from Stripe within date range
 */
export async function fetchTransactions(
  startDate: Date,
  endDate: Date
): Promise<TransactionRecord[]> {
  const transactions: TransactionRecord[] = [];
  
  try {
    // Fetch all invoices within date range
    const invoices = await stripe.invoices.list({
      created: {
        gte: Math.floor(startDate.getTime() / 1000),
        lte: Math.floor(endDate.getTime() / 1000),
      },
      limit: 100,
    });
    
    for (const invoice of invoices.data) {
      // Get customer info
      const customer = invoice.customer
        ? await stripe.customers.retrieve(invoice.customer as string)
        : null;
      
      const customerName =
        customer && "name" in customer ? customer.name || "Unknown" : "Unknown";
      const customerEmail =
        customer && "email" in customer ? customer.email || "Unknown" : "Unknown";
      
      // Calculate tax and total
      const subtotal = invoice.subtotal || 0;
      const tax = (invoice as any).tax || 0;
      const total = invoice.total || 0;
      
      // Get payment method
      const paymentIntent = (invoice as any).payment_intent
        ? await stripe.paymentIntents.retrieve((invoice as any).payment_intent as string)
        : null;
      
      const paymentMethod =
        paymentIntent && paymentIntent.payment_method
          ? await stripe.paymentMethods.retrieve(
              paymentIntent.payment_method as string
            )
          : null;
      
      const paymentMethodType = paymentMethod?.type || "unknown";
      
      // Create transaction record
      transactions.push({
        date: new Date((invoice.created || 0) * 1000).toISOString(),
        invoiceNumber: invoice.number || invoice.id,
        customerName,
        customerEmail,
        description: invoice.description || getInvoiceDescription(invoice),
        amount: subtotal,
        tax,
        total,
        status: invoice.status || "unknown",
        paymentMethod: paymentMethodType,
        stripeInvoiceId: invoice.id,
        stripePaymentIntentId:
          typeof (invoice as any).payment_intent === "string"
            ? (invoice as any).payment_intent
            : "",
      });
    }
    
    return transactions;
  } catch (error: any) {
    console.error("[AccountingExport] Error fetching transactions:", error.message);
    throw error;
  }
}

/**
 * Generate description from invoice line items
 */
function getInvoiceDescription(invoice: Stripe.Invoice): string {
  if (!invoice.lines || invoice.lines.data.length === 0) {
    return "No description";
  }
  
  const firstLine = invoice.lines.data[0];
  return firstLine.description || "Subscription payment";
}

/**
 * Export transactions to CSV format
 */
export function exportToCSV(transactions: TransactionRecord[]): string {
  const headers = [
    "Datum",
    "Rechnungsnummer",
    "Kundenname",
    "Email",
    "Beschreibung",
    "Betrag (€)",
    "MwSt (€)",
    "Gesamt (€)",
    "Status",
    "Zahlungsmethode",
    "Stripe Invoice ID",
    "Stripe Payment Intent ID",
  ];
  
  const rows = transactions.map((t) => [
    new Date(t.date).toLocaleDateString("de-DE"),
    t.invoiceNumber,
    t.customerName,
    t.customerEmail,
    t.description,
    (t.amount / 100).toFixed(2),
    (t.tax / 100).toFixed(2),
    (t.total / 100).toFixed(2),
    t.status,
    t.paymentMethod,
    t.stripeInvoiceId,
    t.stripePaymentIntentId,
  ]);
  
  const csvContent = [
    headers.join(","),
    ...rows.map((row) =>
      row.map((cell) => `"${cell.toString().replace(/"/g, '""')}"`).join(",")
    ),
  ].join("\n");
  
  return csvContent;
}

/**
 * Export transactions to Excel format
 */
export function exportToExcel(transactions: TransactionRecord[]): Buffer {
  // Create workbook
  const workbook = XLSX.utils.book_new();
  
  // Prepare data for Excel
  const data = transactions.map((t) => ({
    Datum: new Date(t.date).toLocaleDateString("de-DE"),
    Rechnungsnummer: t.invoiceNumber,
    Kundenname: t.customerName,
    Email: t.customerEmail,
    Beschreibung: t.description,
    "Betrag (€)": (t.amount / 100).toFixed(2),
    "MwSt (€)": (t.tax / 100).toFixed(2),
    "Gesamt (€)": (t.total / 100).toFixed(2),
    Status: t.status,
    Zahlungsmethode: t.paymentMethod,
    "Stripe Invoice ID": t.stripeInvoiceId,
    "Stripe Payment Intent ID": t.stripePaymentIntentId,
  }));
  
  // Create worksheet from data
  const worksheet = XLSX.utils.json_to_sheet(data);
  
  // Set column widths
  const columnWidths = [
    { wch: 12 }, // Datum
    { wch: 20 }, // Rechnungsnummer
    { wch: 25 }, // Kundenname
    { wch: 30 }, // Email
    { wch: 40 }, // Beschreibung
    { wch: 12 }, // Betrag
    { wch: 12 }, // MwSt
    { wch: 12 }, // Gesamt
    { wch: 12 }, // Status
    { wch: 18 }, // Zahlungsmethode
    { wch: 25 }, // Stripe Invoice ID
    { wch: 25 }, // Stripe Payment Intent ID
  ];
  worksheet["!cols"] = columnWidths;
  
  // Add worksheet to workbook
  XLSX.utils.book_append_sheet(workbook, worksheet, "Transaktionen");
  
  // Create summary sheet
  const totalAmount = transactions.reduce((sum, t) => sum + t.amount, 0);
  const totalTax = transactions.reduce((sum, t) => sum + t.tax, 0);
  const totalRevenue = transactions.reduce((sum, t) => sum + t.total, 0);
  
  const summaryData = [
    { Beschreibung: "Anzahl Transaktionen", Wert: transactions.length },
    { Beschreibung: "Gesamtbetrag (netto)", Wert: `€${(totalAmount / 100).toFixed(2)}` },
    { Beschreibung: "Gesamte MwSt", Wert: `€${(totalTax / 100).toFixed(2)}` },
    { Beschreibung: "Gesamtumsatz (brutto)", Wert: `€${(totalRevenue / 100).toFixed(2)}` },
    { Beschreibung: "", Wert: "" },
    { Beschreibung: "Status-Übersicht", Wert: "" },
  ];
  
  // Count by status
  const statusCounts: Record<string, number> = {};
  transactions.forEach((t) => {
    statusCounts[t.status] = (statusCounts[t.status] || 0) + 1;
  });
  
  Object.entries(statusCounts).forEach(([status, count]) => {
    summaryData.push({
      Beschreibung: `  ${status}`,
      Wert: count.toString(),
    });
  });
  
  const summaryWorksheet = XLSX.utils.json_to_sheet(summaryData);
  summaryWorksheet["!cols"] = [{ wch: 30 }, { wch: 20 }];
  XLSX.utils.book_append_sheet(workbook, summaryWorksheet, "Zusammenfassung");
  
  // Generate buffer
  const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
  return buffer;
}

/**
 * Generate filename for export
 */
export function generateExportFilename(
  format: "csv" | "xlsx",
  startDate: Date,
  endDate: Date
): string {
  const start = startDate.toISOString().split("T")[0];
  const end = endDate.toISOString().split("T")[0];
  return `transactions_${start}_${end}.${format}`;
}
