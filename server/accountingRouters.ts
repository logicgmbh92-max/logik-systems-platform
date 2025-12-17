import { z } from "zod";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import * as accountingExport from "./accountingExport";
import * as invoiceGenerator from "./invoiceGenerator";
import { storagePut } from "./storage";

/**
 * Accounting and export routers
 */
export const accountingRouter = router({
  /**
   * Export transactions to CSV
   */
  exportTransactionsCSV: protectedProcedure
    .input(
      z.object({
        startDate: z.string(), // ISO date string
        endDate: z.string(), // ISO date string
      })
    )
    .mutation(async ({ input, ctx }) => {
      // Only admins can export
      if (ctx.user.role !== "admin") {
        throw new Error("Only admins can export transactions");
      }
      
      const startDate = new Date(input.startDate);
      const endDate = new Date(input.endDate);
      
      // Fetch transactions
      const transactions = await accountingExport.fetchTransactions(
        startDate,
        endDate
      );
      
      // Generate CSV
      const csv = accountingExport.exportToCSV(transactions);
      
      // Upload to S3
      const filename = accountingExport.generateExportFilename(
        "csv",
        startDate,
        endDate
      );
      const { url } = await storagePut(
        `exports/${filename}`,
        Buffer.from(csv, "utf-8"),
        "text/csv"
      );
      
      return {
        url,
        filename,
        count: transactions.length,
      };
    }),
  
  /**
   * Export transactions to Excel
   */
  exportTransactionsExcel: protectedProcedure
    .input(
      z.object({
        startDate: z.string(), // ISO date string
        endDate: z.string(), // ISO date string
      })
    )
    .mutation(async ({ input, ctx }) => {
      // Only admins can export
      if (ctx.user.role !== "admin") {
        throw new Error("Only admins can export transactions");
      }
      
      const startDate = new Date(input.startDate);
      const endDate = new Date(input.endDate);
      
      // Fetch transactions
      const transactions = await accountingExport.fetchTransactions(
        startDate,
        endDate
      );
      
      // Generate Excel
      const excelBuffer = accountingExport.exportToExcel(transactions);
      
      // Upload to S3
      const filename = accountingExport.generateExportFilename(
        "xlsx",
        startDate,
        endDate
      );
      const { url } = await storagePut(
        `exports/${filename}`,
        excelBuffer,
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
      );
      
      return {
        url,
        filename,
        count: transactions.length,
      };
    }),
  
  /**
   * Generate invoice PDF for a specific Stripe invoice
   */
  generateInvoicePDF: protectedProcedure
    .input(
      z.object({
        stripeInvoiceId: z.string(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const Stripe = (await import("stripe")).default;
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
        apiVersion: "2025-11-17.clover",
      });
      
      // Get invoice from Stripe
      const invoice = await stripe.invoices.retrieve(input.stripeInvoiceId);
      
      // Get customer info
      const customer = invoice.customer
        ? await stripe.customers.retrieve(invoice.customer as string)
        : null;
      
      const customerName =
        customer && "name" in customer ? customer.name || "Unknown" : "Unknown";
      const customerEmail =
        customer && "email" in customer ? customer.email || "Unknown" : "Unknown";
      
      // Prepare invoice data
      const invoiceData: invoiceGenerator.InvoiceData = {
        invoiceNumber: invoice.number || invoice.id,
        invoiceDate: new Date((invoice.created || 0) * 1000),
        dueDate: new Date(((invoice as any).due_date || invoice.created || 0) * 1000),
        
        // Company info
        companyName: "Logik Systems GmbH",
        companyAddress: "Hristo Botev 78, Eingang B",
        companyCity: "3000 Vratsa",
        companyCountry: "Bulgarien",
        companyVAT: "BG208569532",
        companyEmail: process.env.FROM_EMAIL || "info@logik-systems.com",
        companyPhone: "+359 92 123456",
        
        // Customer info
        customerName,
        customerEmail,
        
        // Line items
        items:
          invoice.lines?.data.map((line) => ({
            description: line.description || "Subscription",
            quantity: line.quantity || 1,
            unitPrice: (line.amount || 0),
            total: (line.amount || 0) * (line.quantity || 1),
          })) || [],
        
        // Totals
        subtotal: invoice.subtotal || 0,
        taxRate: 19, // 19% VAT
        taxAmount: (invoice as any).tax || 0,
        total: invoice.total || 0,
        
        // Payment info
        paymentMethod: "Kreditkarte",
        paymentStatus: invoice.status === "paid" ? "paid" : invoice.status === "open" ? "pending" : "failed",
        
        notes: "Vielen Dank für Ihr Vertrauen in LOGIK SYSTEMS.",
      };
      
      // Generate PDF
      const pdfBuffer = await invoiceGenerator.generateInvoicePDF(invoiceData);
      
      // Upload to S3
      const filename = `invoice_${invoiceData.invoiceNumber}.pdf`;
      const { url } = await storagePut(
        `invoices/${filename}`,
        pdfBuffer,
        "application/pdf"
      );
      
      return {
        url,
        filename,
      };
    }),
});
