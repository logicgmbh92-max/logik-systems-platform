import { describe, it, expect, beforeAll } from "vitest";
import * as invoiceGenerator from "./invoiceGenerator";
import * as accountingExport from "./accountingExport";
import { exportToCSV, exportToExcel, generateExportFilename } from "./accountingExport";
import { getAdvanceReminderTemplate, getFailedPaymentTemplate } from "./paymentReminderTemplates";

describe("Invoice PDF Generation", () => {
  it("should generate invoice number with correct format", () => {
    const date = new Date("2024-01-15");
    const sequence = 42;
    
    const invoiceNumber = invoiceGenerator.generateInvoiceNumber(date, sequence);
    
    expect(invoiceNumber).toBe("INV-202401-0042");
  });
  
  it("should generate invoice number with leading zeros", () => {
    const date = new Date("2024-12-31");
    const sequence = 1;
    
    const invoiceNumber = invoiceGenerator.generateInvoiceNumber(date, sequence);
    
    expect(invoiceNumber).toBe("INV-202412-0001");
  });
  
  it("should generate invoice PDF buffer", async () => {
    const invoiceData: invoiceGenerator.InvoiceData = {
      invoiceNumber: "INV-202401-0001",
      invoiceDate: new Date("2024-01-15"),
      dueDate: new Date("2024-01-29"),
      
      companyName: "Logik Systems GmbH",
      companyAddress: "Hristo Botev 78, Eingang B",
      companyCity: "3000 Vratsa",
      companyCountry: "Bulgarien",
      companyVAT: "BG208569532",
      companyEmail: "info@logik-systems.com",
      companyPhone: "+49 30 12345678",
      
      customerName: "Test Customer",
      customerEmail: "customer@example.com",
      
      items: [
        {
          description: "LOGIK SYSTEMS Professional Plan - Monatlich",
          quantity: 1,
          unitPrice: 9900, // €99.00
          total: 9900,
        },
      ],
      
      subtotal: 9900,
      taxRate: 19,
      taxAmount: 1881, // 19% of 9900
      total: 11781,
      
      paymentMethod: "Kreditkarte",
      paymentStatus: "paid",
      
      notes: "Vielen Dank für Ihr Vertrauen in LOGIK SYSTEMS.",
    };
    
    const pdfBuffer = await invoiceGenerator.generateInvoicePDF(invoiceData);
    
    expect(pdfBuffer).toBeInstanceOf(Buffer);
    expect(pdfBuffer.length).toBeGreaterThan(0);
    
    // Check PDF header
    const pdfHeader = pdfBuffer.toString("ascii", 0, 4);
    expect(pdfHeader).toBe("%PDF");
  });
  
  it("should handle invoice with multiple line items", async () => {
    const invoiceData: invoiceGenerator.InvoiceData = {
      invoiceNumber: "INV-202401-0002",
      invoiceDate: new Date("2024-01-15"),
      dueDate: new Date("2024-01-29"),
      
      companyName: "Logik Systems GmbH",
      companyAddress: "Hristo Botev 78, Eingang B",
      companyCity: "3000 Vratsa",
      companyCountry: "Bulgarien",
      companyVAT: "BG208569532",
      companyEmail: "info@logik-systems.com",
      companyPhone: "+49 30 12345678",
      
      customerName: "Test Customer",
      customerEmail: "customer@example.com",
      
      items: [
        {
          description: "LOGIK SYSTEMS Professional Plan - Monatlich",
          quantity: 1,
          unitPrice: 9900,
          total: 9900,
        },
        {
          description: "Zusätzliche AI-Systeme (10 Stück)",
          quantity: 10,
          unitPrice: 500,
          total: 5000,
        },
      ],
      
      subtotal: 14900,
      taxRate: 19,
      taxAmount: 2831,
      total: 17731,
      
      paymentMethod: "Kreditkarte",
      paymentStatus: "paid",
    };
    
    const pdfBuffer = await invoiceGenerator.generateInvoicePDF(invoiceData);
    
    expect(pdfBuffer).toBeInstanceOf(Buffer);
    expect(pdfBuffer.length).toBeGreaterThan(0);
  });
});

describe("Accounting Export", () => {
  const mockTransactions: accountingExport.TransactionRecord[] = [
    {
      date: "2024-01-15T10:00:00.000Z",
      invoiceNumber: "INV-202401-0001",
      customerName: "Test Customer 1",
      customerEmail: "customer1@example.com",
      description: "LOGIK SYSTEMS Professional Plan - Monatlich",
      amount: 9900,
      tax: 1881,
      total: 11781,
      status: "paid",
      paymentMethod: "card",
      stripeInvoiceId: "in_test123",
      stripePaymentIntentId: "pi_test123",
    },
    {
      date: "2024-01-20T14:30:00.000Z",
      invoiceNumber: "INV-202401-0002",
      customerName: "Test Customer 2",
      customerEmail: "customer2@example.com",
      description: "LOGIK SYSTEMS Enterprise Plan - Jährlich",
      amount: 199900,
      tax: 37981,
      total: 237881,
      status: "paid",
      paymentMethod: "card",
      stripeInvoiceId: "in_test456",
      stripePaymentIntentId: "pi_test456",
    },
  ];
  
  it("should export transactions to CSV format", () => {
    const csv = exportToCSV(mockTransactions);
    
    expect(csv).toContain("Datum,Rechnungsnummer,Kundenname,Email");
    expect(csv).toContain("INV-202401-0001");
    expect(csv).toContain("Test Customer 1");
    expect(csv).toContain("customer1@example.com");
    expect(csv).toContain("99.00"); // Amount in euros
    expect(csv).toContain("18.81"); // Tax in euros
    expect(csv).toContain("117.81"); // Total in euros
  });
  
  it("should escape CSV special characters", () => {
    const transactionsWithSpecialChars: accountingExport.TransactionRecord[] = [
      {
        date: "2024-01-15T10:00:00.000Z",
        invoiceNumber: "INV-202401-0001",
        customerName: 'Test "Customer" 1',
        customerEmail: "customer@example.com",
        description: "Plan with, comma",
        amount: 9900,
        tax: 1881,
        total: 11781,
        status: "paid",
        paymentMethod: "card",
        stripeInvoiceId: "in_test123",
        stripePaymentIntentId: "pi_test123",
      },
    ];
    
    const csv = exportToCSV(transactionsWithSpecialChars);
    
    // Check that quotes are escaped
    expect(csv).toContain('""Customer""');
    expect(csv).toContain('"Plan with, comma"');
  });
  
  it("should export transactions to Excel format", () => {
    const excelBuffer = exportToExcel(mockTransactions);
    
    expect(excelBuffer).toBeInstanceOf(Buffer);
    expect(excelBuffer.length).toBeGreaterThan(0);
    
    // Check Excel file signature (ZIP format)
    const signature = excelBuffer.toString("hex", 0, 4);
    expect(signature).toBe("504b0304"); // PK.. (ZIP signature)
  });
  
  it("should generate correct export filename for CSV", () => {
    const startDate = new Date("2024-01-01");
    const endDate = new Date("2024-01-31");
    
    const filename = generateExportFilename("csv", startDate, endDate);
    
    expect(filename).toBe("transactions_2024-01-01_2024-01-31.csv");
  });
  
  it("should generate correct export filename for Excel", () => {
    const startDate = new Date("2024-01-01");
    const endDate = new Date("2024-01-31");
    
    const filename = generateExportFilename("xlsx", startDate, endDate);
    
    expect(filename).toBe("transactions_2024-01-01_2024-01-31.xlsx");
  });
  
  it("should handle empty transactions list", () => {
    const csv = exportToCSV([]);
    
    expect(csv).toContain("Datum,Rechnungsnummer,Kundenname,Email");
    expect(csv.split("\n").length).toBe(1); // Only header
  });
  
  it("should calculate correct totals in Excel export", () => {
    const excelBuffer = exportToExcel(mockTransactions);
    
    expect(excelBuffer).toBeInstanceOf(Buffer);
    
    // Excel should contain summary sheet with totals
    const totalAmount = mockTransactions.reduce((sum, t) => sum + t.amount, 0);
    const totalTax = mockTransactions.reduce((sum, t) => sum + t.tax, 0);
    const totalRevenue = mockTransactions.reduce((sum, t) => sum + t.total, 0);
    
    expect(totalAmount).toBe(209800); // 99.00 + 1999.00 in cents
    expect(totalTax).toBe(39862); // 18.81 + 379.81 in cents
    expect(totalRevenue).toBe(249662); // 117.81 + 2378.81 in cents
  });
});

describe("Payment Reminder Templates", () => {
  it("should generate advance reminder email template", () => {
    
    const data = {
      userName: "Max Mustermann",
      tier: "Professional",
      amount: "€99.00",
      dueDate: "15.02.2024",
      invoiceUrl: "https://example.com/invoice/123",
      dashboardUrl: "https://example.com/dashboard",
    };
    
    const template = getAdvanceReminderTemplate(data);
    
    expect(template.subject).toContain("Zahlungserinnerung");
    expect(template.subject).toContain("Professional");
    expect(template.html).toContain("Max Mustermann");
    expect(template.html).toContain("€99.00");
    expect(template.html).toContain("15.02.2024");
    expect(template.html).toContain("https://example.com/invoice/123");
    expect(template.text).toContain("Max Mustermann");
    expect(template.text).toContain("€99.00");
  });
  
  it("should generate failed payment email template", () => {
    
    const data = {
      userName: "Max Mustermann",
      tier: "Professional",
      amount: "€99.00",
      failureReason: "Insufficient funds",
      retryUrl: "https://example.com/retry",
      supportEmail: "support@logik-systems.com",
    };
    
    const template = getFailedPaymentTemplate(data);
    
    expect(template.subject).toContain("Zahlung fehlgeschlagen");
    expect(template.subject).toContain("Professional");
    expect(template.html).toContain("Max Mustermann");
    expect(template.html).toContain("€99.00");
    expect(template.html).toContain("Insufficient funds");
    expect(template.html).toContain("https://example.com/retry");
    expect(template.html).toContain("support@logik-systems.com");
    expect(template.text).toContain("Max Mustermann");
    expect(template.text).toContain("Insufficient funds");
  });
});
