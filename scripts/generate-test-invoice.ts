/**
 * Test Invoice Generator
 * Generates a sample invoice PDF with real company data
 */

import * as invoiceGenerator from "../server/invoiceGenerator";
import { writeFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function generateTestInvoice() {
  console.log("[Test Invoice] Generating sample invoice...");
  
  const testInvoiceData: invoiceGenerator.InvoiceData = {
    // Invoice details
    invoiceNumber: "INV-2024-TEST-001",
    invoiceDate: new Date("2024-12-13"),
    dueDate: new Date("2024-12-27"),
    
    // Company info (Logik Systems GmbH - Bulgaria)
    companyName: "Logik Systems GmbH",
    companyAddress: "Hristo Botev 78, Eingang B",
    companyCity: "3000 Vratsa",
    companyCountry: "Bulgarien",
    companyVAT: "BG208569532",
    companyEmail: "info@logik-systems.com",
    companyPhone: "+359 92 123456",
    
    // Customer info (Test customer)
    customerName: "Max Mustermann GmbH",
    customerEmail: "max.mustermann@example.com",
    customerAddress: "Beispielstraße 123, 10115 Berlin, Deutschland",
    
    // Line items
    items: [
      {
        description: "LOGIK SYSTEMS Professional Plan - Monatlich",
        quantity: 1,
        unitPrice: 29900, // €299.00 in cents
        total: 29900,
      },
      {
        description: "AI System Compliance Monitoring (3 Systeme)",
        quantity: 3,
        unitPrice: 9900, // €99.00 in cents
        total: 29700,
      },
    ],
    
    // Totals
    subtotal: 59600, // €596.00
    taxRate: 19, // 19% VAT
    taxAmount: 11324, // €113.24
    total: 70924, // €709.24
    
    // Payment info
    paymentMethod: "Kreditkarte (Stripe)",
    paymentStatus: "paid",
    
    notes: "Vielen Dank für Ihr Vertrauen in LOGIK SYSTEMS. Bei Fragen erreichen Sie uns unter info@logik-systems.com oder +359 92 123456.",
  };
  
  try {
    // Generate PDF
    const pdfBuffer = await invoiceGenerator.generateInvoicePDF(testInvoiceData);
    
    // Save to file
    const outputPath = join(__dirname, "../test-invoice.pdf");
    writeFileSync(outputPath, pdfBuffer);
    
    console.log(`[Test Invoice] ✅ Invoice generated successfully!`);
    console.log(`[Test Invoice] 📄 Saved to: ${outputPath}`);
    console.log(`[Test Invoice] 📊 Total: €${(testInvoiceData.total / 100).toFixed(2)}`);
    console.log(`[Test Invoice] 🏢 Company: ${testInvoiceData.companyName}`);
    console.log(`[Test Invoice] 📍 Address: ${testInvoiceData.companyAddress}, ${testInvoiceData.companyCity}, ${testInvoiceData.companyCountry}`);
    console.log(`[Test Invoice] 🆔 VAT: ${testInvoiceData.companyVAT}`);
    console.log(`[Test Invoice] 📧 Email: ${testInvoiceData.companyEmail}`);
    
    return outputPath;
  } catch (error: any) {
    console.error("[Test Invoice] ❌ Error generating invoice:", error.message);
    throw error;
  }
}

// Run if executed directly
generateTestInvoice()
  .then((path) => {
    console.log(`\n✅ Test invoice ready at: ${path}`);
    process.exit(0);
  })
  .catch((error) => {
    console.error(`\n❌ Failed to generate test invoice:`, error);
    process.exit(1);
  });
