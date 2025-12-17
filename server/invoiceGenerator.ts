import PDFDocument from "pdfkit";
import { Readable } from "stream";
import { readFileSync } from "fs";
import { join } from "path";

export interface InvoiceData {
  invoiceNumber: string;
  invoiceDate: Date;
  dueDate: Date;
  
  // Company info
  companyName: string;
  companyAddress: string;
  companyCity: string;
  companyCountry: string;
  companyVAT: string;
  companyEmail: string;
  companyPhone: string;
  
  // Customer info
  customerName: string;
  customerEmail: string;
  customerAddress?: string;
  customerCity?: string;
  customerCountry?: string;
  customerVAT?: string;
  
  // Line items
  items: Array<{
    description: string;
    quantity: number;
    unitPrice: number; // in cents
    total: number; // in cents
  }>;
  
  // Totals
  subtotal: number; // in cents
  taxRate: number; // percentage (e.g., 19 for 19%)
  taxAmount: number; // in cents
  total: number; // in cents
  
  // Payment info
  paymentMethod: string;
  paymentStatus: "paid" | "pending" | "failed";
  
  // Additional notes
  notes?: string;
}

/**
 * Generate invoice PDF as a buffer
 */
export async function generateInvoicePDF(data: InvoiceData): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: "A4", margin: 50 });
    const chunks: Buffer[] = [];
    
    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
    
    // Header with logo
    try {
      // Try to load logo from public assets
      const logoPath = join(process.cwd(), "client", "public", "logo.png");
      const logoBuffer = readFileSync(logoPath);
      
      // Add logo (scaled to fit)
      doc.image(logoBuffer, 50, 40, { width: 80, height: 80 });
      
      // Company name next to logo
      doc
        .fontSize(16)
        .fillColor("#2563eb")
        .text(data.companyName, 145, 50);
    } catch (error) {
      // Fallback if logo not found
      doc
        .fontSize(20)
        .fillColor("#2563eb")
        .text(data.companyName, 50, 50);
    }
    
    doc
      .fontSize(10)
      .fillColor("#6b7280")
      .text(data.companyAddress, 50, 80)
      .text(`${data.companyCity}, ${data.companyCountry}`, 50, 95)
      .text(`VAT: ${data.companyVAT}`, 50, 110)
      .text(`Email: ${data.companyEmail}`, 50, 125)
      .text(`Phone: ${data.companyPhone}`, 50, 140);
    
    // Invoice title and number
    doc
      .fontSize(24)
      .fillColor("#000000")
      .text("RECHNUNG", 350, 50);
    
    doc
      .fontSize(10)
      .fillColor("#6b7280")
      .text(`Rechnungsnummer: ${data.invoiceNumber}`, 350, 85)
      .text(`Rechnungsdatum: ${formatDate(data.invoiceDate)}`, 350, 100)
      .text(`Fälligkeitsdatum: ${formatDate(data.dueDate)}`, 350, 115);
    
    // Customer info
    doc
      .fontSize(12)
      .fillColor("#000000")
      .text("Rechnungsempfänger:", 50, 200);
    
    doc
      .fontSize(10)
      .fillColor("#6b7280")
      .text(data.customerName, 50, 220)
      .text(data.customerEmail, 50, 235);
    
    if (data.customerAddress) {
      doc.text(data.customerAddress, 50, 250);
    }
    if (data.customerCity && data.customerCountry) {
      doc.text(`${data.customerCity}, ${data.customerCountry}`, 50, 265);
    }
    if (data.customerVAT) {
      doc.text(`USt-IdNr.: ${data.customerVAT}`, 50, 280);
    }
    
    // Line items table
    const tableTop = 340;
    const tableHeaders = ["Beschreibung", "Menge", "Einzelpreis", "Gesamt"];
    const colWidths = [250, 80, 100, 100];
    const colPositions = [50, 300, 380, 480];
    
    // Table header
    doc
      .fontSize(10)
      .fillColor("#ffffff")
      .rect(50, tableTop, 530, 25)
      .fill("#2563eb");
    
    doc.fillColor("#ffffff");
    tableHeaders.forEach((header, i) => {
      doc.text(header, colPositions[i], tableTop + 8, {
        width: colWidths[i],
        align: i === 0 ? "left" : "right",
      });
    });
    
    // Table rows
    let currentY = tableTop + 35;
    doc.fillColor("#000000");
    
    data.items.forEach((item, index) => {
      const rowColor = index % 2 === 0 ? "#f9fafb" : "#ffffff";
      doc.rect(50, currentY - 5, 530, 25).fill(rowColor);
      
      doc.fillColor("#000000");
      doc.text(item.description, colPositions[0], currentY, {
        width: colWidths[0],
        align: "left",
      });
      
      doc.text(item.quantity.toString(), colPositions[1], currentY, {
        width: colWidths[1],
        align: "right",
      });
      
      doc.text(formatCurrency(item.unitPrice), colPositions[2], currentY, {
        width: colWidths[2],
        align: "right",
      });
      
      doc.text(formatCurrency(item.total), colPositions[3], currentY, {
        width: colWidths[3],
        align: "right",
      });
      
      currentY += 30;
    });
    
    // Totals section
    currentY += 20;
    const totalsX = 380;
    
    doc
      .fontSize(10)
      .fillColor("#6b7280")
      .text("Zwischensumme:", totalsX, currentY, { width: 100, align: "left" })
      .text(formatCurrency(data.subtotal), totalsX + 100, currentY, {
        width: 100,
        align: "right",
      });
    
    currentY += 20;
    doc
      .text(`MwSt. (${data.taxRate}%):`, totalsX, currentY, {
        width: 100,
        align: "left",
      })
      .text(formatCurrency(data.taxAmount), totalsX + 100, currentY, {
        width: 100,
        align: "right",
      });
    
    currentY += 30;
    doc
      .fontSize(12)
      .fillColor("#000000")
      .text("Gesamtbetrag:", totalsX, currentY, { width: 100, align: "left" })
      .text(formatCurrency(data.total), totalsX + 100, currentY, {
        width: 100,
        align: "right",
      });
    
    // Payment info
    currentY += 40;
    doc
      .fontSize(10)
      .fillColor("#6b7280")
      .text(`Zahlungsmethode: ${data.paymentMethod}`, 50, currentY)
      .text(
        `Status: ${data.paymentStatus === "paid" ? "Bezahlt" : data.paymentStatus === "pending" ? "Ausstehend" : "Fehlgeschlagen"}`,
        50,
        currentY + 15
      );
    
    // Notes
    if (data.notes) {
      currentY += 50;
      doc
        .fontSize(10)
        .fillColor("#000000")
        .text("Anmerkungen:", 50, currentY);
      
      doc
        .fontSize(9)
        .fillColor("#6b7280")
        .text(data.notes, 50, currentY + 15, { width: 500 });
    }
    
    // Footer
    const footerY = 720;
    doc
      .fontSize(8)
      .fillColor("#9ca3af")
      .text(
        "Zahlungsbedingungen: Zahlung innerhalb von 14 Tagen nach Rechnungsdatum ohne Abzug.",
        50,
        footerY,
        { width: 500, align: "center" }
      )
      .text(
        `${data.companyName} | ${data.companyAddress} | ${data.companyCity}, ${data.companyCountry}`,
        50,
        footerY + 15,
        { width: 500, align: "center" }
      )
      .text(
        `VAT: ${data.companyVAT} | HRA: 208 5695 32 | Email: ${data.companyEmail}`,
        50,
        footerY + 30,
        { width: 500, align: "center" }
      )
      .text(
        "Bankverbindung: LOGIK SYSTEMS GMBH | IBAN: BE09 9057 8667 5057 | BIC: TRWIBEB1XXX",
        50,
        footerY + 45,
        { width: 500, align: "center" }
      )
      .text(
        "Bank: Wise, Rue du Tr\u00f4ne 100, 1050 Brussels, Belgium",
        50,
        footerY + 60,
        { width: 500, align: "center" }
      );
    
    doc.end();
  });
}

/**
 * Format date as DD.MM.YYYY
 */
function formatDate(date: Date): string {
  const day = date.getDate().toString().padStart(2, "0");
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const year = date.getFullYear();
  return `${day}.${month}.${year}`;
}

/**
 * Format currency in cents to EUR string
 */
function formatCurrency(cents: number): string {
  const euros = cents / 100;
  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
  }).format(euros);
}

/**
 * Generate invoice number based on date and sequence
 */
export function generateInvoiceNumber(date: Date, sequence: number): string {
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, "0");
  const seq = sequence.toString().padStart(4, "0");
  return `INV-${year}${month}-${seq}`;
}
