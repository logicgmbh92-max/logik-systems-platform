import { Resend } from "resend";

// Initialize Resend with API key from environment
// Users need to add RESEND_API_KEY to their environment variables
const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

const FROM_EMAIL = process.env.FROM_EMAIL || "LOGIK SYSTEMS <noreply@logik-systems.com>";

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

export async function sendEmail(options: EmailOptions): Promise<boolean> {
  if (!resend) {
    console.warn("[Email] Resend not configured. Set RESEND_API_KEY environment variable.");
    return false;
  }

  try {
    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: options.to,
      subject: options.subject,
      html: options.html,
    });

    if (error) {
      console.error("[Email] Failed to send:", error);
      return false;
    }

    console.log("[Email] Sent successfully:", data?.id);
    return true;
  } catch (error) {
    console.error("[Email] Exception:", error);
    return false;
  }
}

// Email Templates

export async function sendSubscriptionConfirmation(
  email: string,
  tier: string,
  amount: number
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
          .button { display: inline-block; background: #667eea; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #666; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎉 Welcome to LOGIK SYSTEMS!</h1>
          </div>
          <div class="content">
            <p>Thank you for subscribing to our <strong>${tier.toUpperCase()}</strong> plan!</p>
            
            <p>Your subscription details:</p>
            <ul>
              <li><strong>Plan:</strong> ${tier.toUpperCase()}</li>
              <li><strong>Amount:</strong> €${(amount / 100).toFixed(2)}/month</li>
            </ul>
            
            <p>You now have access to:</p>
            <ul>
              <li>✅ Automated EU AI Act compliance monitoring</li>
              <li>✅ Real-time risk classification</li>
              <li>✅ Audit-ready documentation</li>
              <li>✅ 8-head AGI swarm assistance</li>
            </ul>
            
            <a href="https://logik-systems.com/dashboard" class="button">Go to Dashboard</a>
            
            <p>If you have any questions, feel free to reach out to our support team.</p>
          </div>
          <div class="footer">
            <p>LOGIK SYSTEMS - EU AI Act Compliance Platform</p>
            <p>© 2024 All rights reserved</p>
          </div>
        </div>
      </body>
    </html>
  `;

  return sendEmail({
    to: email,
    subject: `Welcome to LOGIK SYSTEMS - ${tier.toUpperCase()} Plan Activated`,
    html,
  });
}

export async function sendComplianceAlert(
  email: string,
  systemName: string,
  alertType: string,
  details: string
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #dc2626; color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
          .alert-box { background: #fee2e2; border-left: 4px solid #dc2626; padding: 15px; margin: 20px 0; border-radius: 4px; }
          .button { display: inline-block; background: #dc2626; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #666; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>⚠️ Compliance Alert</h1>
          </div>
          <div class="content">
            <p>A compliance issue has been detected in your AI system:</p>
            
            <div class="alert-box">
              <p><strong>System:</strong> ${systemName}</p>
              <p><strong>Alert Type:</strong> ${alertType}</p>
              <p><strong>Details:</strong> ${details}</p>
            </div>
            
            <p><strong>Recommended Actions:</strong></p>
            <ul>
              <li>Review the system's compliance status immediately</li>
              <li>Check the detailed compliance report in your dashboard</li>
              <li>Contact our AGI support for guidance if needed</li>
            </ul>
            
            <a href="https://logik-systems.com/dashboard" class="button">View Dashboard</a>
            
            <p><em>This is an automated alert from your LOGIK SYSTEMS compliance monitoring system.</em></p>
          </div>
          <div class="footer">
            <p>LOGIK SYSTEMS - EU AI Act Compliance Platform</p>
            <p>© 2024 All rights reserved</p>
          </div>
        </div>
      </body>
    </html>
  `;

  return sendEmail({
    to: email,
    subject: `⚠️ Compliance Alert: ${systemName}`,
    html,
  });
}

export async function sendRiskLevelChange(
  email: string,
  systemName: string,
  oldLevel: string,
  newLevel: string,
  reason: string
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
          .risk-change { background: white; border: 2px solid #667eea; padding: 20px; margin: 20px 0; border-radius: 8px; text-align: center; }
          .risk-badge { display: inline-block; padding: 8px 16px; border-radius: 20px; font-weight: bold; margin: 0 10px; }
          .button { display: inline-block; background: #667eea; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #666; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🔄 Risk Level Updated</h1>
          </div>
          <div class="content">
            <p>The risk classification for your AI system has been updated:</p>
            
            <div class="risk-change">
              <p><strong>${systemName}</strong></p>
              <p style="margin: 20px 0;">
                <span class="risk-badge" style="background: #e5e7eb; color: #374151;">${oldLevel.toUpperCase()}</span>
                <span style="font-size: 24px;">→</span>
                <span class="risk-badge" style="background: #667eea; color: white;">${newLevel.toUpperCase()}</span>
              </p>
            </div>
            
            <p><strong>Reason for Change:</strong></p>
            <p>${reason}</p>
            
            <p><strong>What This Means:</strong></p>
            <ul>
              ${newLevel === "high" ? "<li>⚠️ Your system now requires stricter compliance measures</li>" : ""}
              ${newLevel === "high" ? "<li>📋 Additional documentation may be required</li>" : ""}
              ${newLevel === "minimal" || newLevel === "limited" ? "<li>✅ Reduced compliance requirements</li>" : ""}
              <li>📊 Review updated compliance checklist in your dashboard</li>
            </ul>
            
            <a href="https://logik-systems.com/dashboard/systems" class="button">View System Details</a>
          </div>
          <div class="footer">
            <p>LOGIK SYSTEMS - EU AI Act Compliance Platform</p>
            <p>© 2024 All rights reserved</p>
          </div>
        </div>
      </body>
    </html>
  `;

  return sendEmail({
    to: email,
    subject: `Risk Level Updated: ${systemName} (${oldLevel} → ${newLevel})`,
    html,
  });
}

export async function sendAGIInsight(
  email: string,
  insightTitle: string,
  insightContent: string,
  actionItems: string[]
): Promise<boolean> {
  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
          .insight-box { background: white; border-left: 4px solid #667eea; padding: 20px; margin: 20px 0; border-radius: 4px; }
          .button { display: inline-block; background: #667eea; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #666; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🧠 AGI Insight</h1>
          </div>
          <div class="content">
            <p>Our 8-head AGI swarm has generated a new insight for you:</p>
            
            <div class="insight-box">
              <h2 style="margin-top: 0; color: #667eea;">${insightTitle}</h2>
              <p>${insightContent}</p>
            </div>
            
            ${actionItems.length > 0 ? `
              <p><strong>Recommended Actions:</strong></p>
              <ul>
                ${actionItems.map(item => `<li>${item}</li>`).join("")}
              </ul>
            ` : ""}
            
            <a href="https://logik-systems.com/dashboard/agi" class="button">View AGI Dashboard</a>
            
            <p><em>This insight was generated by our superintelligence system analyzing your compliance data.</em></p>
          </div>
          <div class="footer">
            <p>LOGIK SYSTEMS - EU AI Act Compliance Platform</p>
            <p>© 2024 All rights reserved</p>
          </div>
        </div>
      </body>
    </html>
  `;

  return sendEmail({
    to: email,
    subject: `🧠 New AGI Insight: ${insightTitle}`,
    html,
  });
}


export async function sendContactFormNotification(
  inquiry: {
    firstName: string;
    lastName: string;
    email: string;
    phone?: string | null;
    company: string;
    jobTitle?: string | null;
    companySize?: string | null;
    industry?: string | null;
    reason: string;
    aiSystemsCount?: number | null;
    preferredDemoSlot?: string | null;
    message: string;
  }
): Promise<boolean> {
  // Send notification to team
  const teamEmail = process.env.TEAM_EMAIL || "team@logik-systems.com";
  
  const reasonLabels: Record<string, string> = {
    demo: "Demo-Termin vereinbaren",
    enterprise: "Enterprise-Anfrage",
    partnership: "Partnerschaft",
    support: "Technischer Support",
    press: "Presse & Medien",
    other: "Sonstiges",
  };

  const demoSlotLabels: Record<string, string> = {
    morning: "Vormittag (9:00 - 12:00)",
    afternoon: "Nachmittag (13:00 - 17:00)",
    evening: "Abend (17:00 - 19:00)",
  };

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
          .info-box { background: white; border: 1px solid #e5e7eb; padding: 20px; margin: 20px 0; border-radius: 8px; }
          .info-row { display: flex; padding: 8px 0; border-bottom: 1px solid #f3f4f6; }
          .info-label { font-weight: bold; width: 150px; color: #6b7280; }
          .info-value { flex: 1; }
          .message-box { background: #f0f9ff; border-left: 4px solid #667eea; padding: 15px; margin: 20px 0; border-radius: 4px; }
          .priority-high { background: #fef2f2; border-color: #dc2626; }
          .button { display: inline-block; background: #667eea; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #666; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>📬 Neue Kontaktanfrage</h1>
            <p style="margin: 0; opacity: 0.9;">${reasonLabels[inquiry.reason] || inquiry.reason}</p>
          </div>
          <div class="content">
            <div class="info-box">
              <h3 style="margin-top: 0; color: #667eea;">Kontaktdaten</h3>
              <div class="info-row">
                <span class="info-label">Name:</span>
                <span class="info-value">${inquiry.firstName} ${inquiry.lastName}</span>
              </div>
              <div class="info-row">
                <span class="info-label">E-Mail:</span>
                <span class="info-value"><a href="mailto:${inquiry.email}">${inquiry.email}</a></span>
              </div>
              ${inquiry.phone ? `
              <div class="info-row">
                <span class="info-label">Telefon:</span>
                <span class="info-value"><a href="tel:${inquiry.phone}">${inquiry.phone}</a></span>
              </div>
              ` : ""}
            </div>
            
            <div class="info-box">
              <h3 style="margin-top: 0; color: #667eea;">Unternehmen</h3>
              <div class="info-row">
                <span class="info-label">Firma:</span>
                <span class="info-value">${inquiry.company}</span>
              </div>
              ${inquiry.jobTitle ? `
              <div class="info-row">
                <span class="info-label">Position:</span>
                <span class="info-value">${inquiry.jobTitle}</span>
              </div>
              ` : ""}
              ${inquiry.companySize ? `
              <div class="info-row">
                <span class="info-label">Größe:</span>
                <span class="info-value">${inquiry.companySize} Mitarbeiter</span>
              </div>
              ` : ""}
              ${inquiry.industry ? `
              <div class="info-row">
                <span class="info-label">Branche:</span>
                <span class="info-value">${inquiry.industry}</span>
              </div>
              ` : ""}
              ${inquiry.aiSystemsCount ? `
              <div class="info-row">
                <span class="info-label">KI-Systeme:</span>
                <span class="info-value">${inquiry.aiSystemsCount}</span>
              </div>
              ` : ""}
            </div>
            
            ${inquiry.reason === "demo" && inquiry.preferredDemoSlot ? `
            <div class="info-box" style="background: #f0fdf4; border-color: #22c55e;">
              <h3 style="margin-top: 0; color: #22c55e;">🗓️ Demo-Termin</h3>
              <p><strong>Bevorzugte Zeit:</strong> ${demoSlotLabels[inquiry.preferredDemoSlot] || inquiry.preferredDemoSlot}</p>
            </div>
            ` : ""}
            
            <div class="message-box ${inquiry.reason === "enterprise" ? "priority-high" : ""}">
              <h3 style="margin-top: 0;">Nachricht</h3>
              <p style="white-space: pre-wrap;">${inquiry.message}</p>
            </div>
            
            <a href="https://logik-systems.com/admin" class="button">Im Admin-Panel öffnen</a>
            
            <p style="color: #6b7280; font-size: 14px;">
              <em>Diese Anfrage wurde über das Kontaktformular auf logik-systems.com gesendet.</em>
            </p>
          </div>
          <div class="footer">
            <p>LOGIK SYSTEMS - EU AI Act Compliance Platform</p>
            <p>© ${new Date().getFullYear()} All rights reserved</p>
          </div>
        </div>
      </body>
    </html>
  `;

  return sendEmail({
    to: teamEmail,
    subject: `📬 Neue Kontaktanfrage: ${inquiry.firstName} ${inquiry.lastName} (${inquiry.company})`,
    html,
  });
}

export async function sendContactFormConfirmation(
  email: string,
  firstName: string,
  reason: string
): Promise<boolean> {
  const reasonLabels: Record<string, string> = {
    demo: "Demo-Anfrage",
    enterprise: "Enterprise-Anfrage",
    partnership: "Partnerschaftsanfrage",
    support: "Support-Anfrage",
    press: "Presseanfrage",
    other: "Anfrage",
  };

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
          .highlight-box { background: #f0f9ff; border-left: 4px solid #667eea; padding: 15px; margin: 20px 0; border-radius: 4px; }
          .button { display: inline-block; background: #667eea; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #666; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>✅ Vielen Dank für Ihre Anfrage!</h1>
          </div>
          <div class="content">
            <p>Hallo ${firstName},</p>
            
            <p>vielen Dank für Ihre ${reasonLabels[reason] || "Anfrage"} bei LOGIK SYSTEMS!</p>
            
            <div class="highlight-box">
              <p><strong>Was passiert als nächstes?</strong></p>
              <p>Unser Team wird Ihre Anfrage innerhalb von 24 Stunden bearbeiten und sich bei Ihnen melden.</p>
            </div>
            
            <p>In der Zwischenzeit können Sie:</p>
            <ul>
              <li>Unsere <a href="https://logik-systems.com/case-studies">Case Studies</a> ansehen</li>
              <li>Mehr über den <a href="https://logik-systems.com/blog">EU AI Act</a> erfahren</li>
              <li>Unsere <a href="https://logik-systems.com/pricing">Preise</a> vergleichen</li>
            </ul>
            
            <a href="https://logik-systems.com" class="button">Zur Website</a>
            
            <p>Bei dringenden Fragen erreichen Sie uns unter:</p>
            <ul>
              <li>📧 <a href="mailto:info@logik-systems.com">info@logik-systems.com</a></li>
              <li>📞 +359 92 123456</li>
            </ul>
            
            <p>Mit freundlichen Grüßen,<br>
            Ihr LOGIK SYSTEMS Team</p>
          </div>
          <div class="footer">
            <p>LOGIK SYSTEMS GmbH</p>
            <p>Hristo Botev 78, St. 5, Wohnung 11 | 3000 Vratsa | Bulgarien</p>
            <p>© ${new Date().getFullYear()} All rights reserved</p>
          </div>
        </div>
      </body>
    </html>
  `;

  return sendEmail({
    to: email,
    subject: `✅ Ihre Anfrage bei LOGIK SYSTEMS wurde erhalten`,
    html,
  });
}


export async function sendInquiryAssignmentNotification(
  teamMemberEmail: string,
  teamMemberName: string,
  inquiry: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    company: string;
    reason: string;
    message: string;
    companySize?: string | null;
    industry?: string | null;
    preferredDemoSlot?: string | null;
  },
  assignedBy: string,
  assignmentNotes?: string
): Promise<boolean> {
  const reasonLabels: Record<string, string> = {
    demo: "Demo-Anfrage",
    enterprise: "Enterprise-Anfrage",
    partnership: "Partnerschaftsanfrage",
    support: "Support-Anfrage",
    press: "Presseanfrage",
    other: "Sonstige Anfrage",
  };

  const companySizeLabels: Record<string, string> = {
    "1-10": "1-10 Mitarbeiter",
    "11-50": "11-50 Mitarbeiter",
    "51-200": "51-200 Mitarbeiter",
    "201-500": "201-500 Mitarbeiter",
    "501-1000": "501-1.000 Mitarbeiter",
    "1000+": "1.000+ Mitarbeiter",
  };

  const industryLabels: Record<string, string> = {
    finance: "Finanzdienstleistungen",
    healthcare: "Gesundheitswesen",
    automotive: "Automobilindustrie",
    manufacturing: "Fertigung & Industrie",
    technology: "Technologie & Software",
    retail: "Handel & E-Commerce",
    government: "Öffentlicher Sektor",
    education: "Bildung & Forschung",
    other: "Andere Branche",
  };

  const demoSlotLabels: Record<string, string> = {
    morning: "Vormittag (9:00 - 12:00)",
    afternoon: "Nachmittag (13:00 - 17:00)",
    evening: "Abend (17:00 - 19:00)",
  };

  const priorityClass = inquiry.reason === "enterprise" ? "priority-high" : "";

  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #10b981 0%, #059669 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
          .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
          .assignment-badge { background: #fef3c7; border: 2px solid #f59e0b; padding: 15px; border-radius: 8px; margin-bottom: 20px; text-align: center; }
          .info-box { background: white; border: 1px solid #e5e7eb; padding: 20px; border-radius: 8px; margin: 20px 0; }
          .info-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #f3f4f6; }
          .info-label { color: #6b7280; font-weight: 500; }
          .info-value { color: #111827; font-weight: 600; }
          .message-box { background: #f0f9ff; border-left: 4px solid #3b82f6; padding: 15px; margin: 20px 0; border-radius: 4px; }
          .priority-high { border-left-color: #ef4444; background: #fef2f2; }
          .button { display: inline-block; background: #10b981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; font-size: 12px; color: #666; }
          .demo-box { background: #f0fdf4; border: 1px solid #22c55e; padding: 15px; border-radius: 8px; margin: 20px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>📋 Neue Zuweisung</h1>
            <p style="margin: 0; opacity: 0.9;">Eine Kontaktanfrage wurde Ihnen zugewiesen</p>
          </div>
          <div class="content">
            <div class="assignment-badge">
              <p style="margin: 0; font-size: 14px; color: #92400e;">
                <strong>${assignedBy}</strong> hat Ihnen diese Anfrage zugewiesen
              </p>
            </div>
            
            <p>Hallo ${teamMemberName},</p>
            
            <p>Ihnen wurde eine neue Kontaktanfrage zugewiesen. Bitte bearbeiten Sie diese zeitnah.</p>
            
            ${assignmentNotes ? `
            <div style="background: #eff6ff; border: 1px solid #3b82f6; padding: 15px; border-radius: 8px; margin: 20px 0;">
              <h4 style="margin: 0 0 8px 0; color: #1d4ed8;">💬 Notiz von ${assignedBy}:</h4>
              <p style="margin: 0; white-space: pre-wrap;">${assignmentNotes}</p>
            </div>
            ` : ""}
            
            <div class="info-box">
              <h3 style="margin-top: 0; color: #374151;">Kontaktdaten</h3>
              <div class="info-row">
                <span class="info-label">Name:</span>
                <span class="info-value">${inquiry.firstName} ${inquiry.lastName}</span>
              </div>
              <div class="info-row">
                <span class="info-label">E-Mail:</span>
                <span class="info-value"><a href="mailto:${inquiry.email}">${inquiry.email}</a></span>
              </div>
              <div class="info-row">
                <span class="info-label">Unternehmen:</span>
                <span class="info-value">${inquiry.company}</span>
              </div>
              <div class="info-row">
                <span class="info-label">Anliegen:</span>
                <span class="info-value">${reasonLabels[inquiry.reason] || inquiry.reason}</span>
              </div>
              ${inquiry.companySize ? `
              <div class="info-row">
                <span class="info-label">Unternehmensgröße:</span>
                <span class="info-value">${companySizeLabels[inquiry.companySize] || inquiry.companySize}</span>
              </div>
              ` : ""}
              ${inquiry.industry ? `
              <div class="info-row">
                <span class="info-label">Branche:</span>
                <span class="info-value">${industryLabels[inquiry.industry] || inquiry.industry}</span>
              </div>
              ` : ""}
            </div>
            
            ${inquiry.reason === "demo" && inquiry.preferredDemoSlot ? `
            <div class="demo-box">
              <h3 style="margin-top: 0; color: #22c55e;">🗓️ Demo-Termin gewünscht</h3>
              <p style="margin: 0;"><strong>Bevorzugte Zeit:</strong> ${demoSlotLabels[inquiry.preferredDemoSlot] || inquiry.preferredDemoSlot}</p>
            </div>
            ` : ""}
            
            <div class="message-box ${priorityClass}">
              <h3 style="margin-top: 0;">Nachricht des Interessenten</h3>
              <p style="white-space: pre-wrap; margin: 0;">${inquiry.message}</p>
            </div>
            
            <p><strong>Empfohlene nächste Schritte:</strong></p>
            <ol>
              <li>Anfrage im Admin-Panel als "Kontaktiert" markieren</li>
              <li>Innerhalb von 24 Stunden per E-Mail oder Telefon antworten</li>
              <li>Bei Demo-Anfragen: Calendly-Link senden oder Termin vereinbaren</li>
              <li>Status nach Gespräch auf "Qualifiziert" oder "Konvertiert" aktualisieren</li>
            </ol>
            
            <a href="https://logik-systems.com/admin/contact-inquiries" class="button">Im Admin-Panel öffnen</a>
            
          </div>
          <div class="footer">
            <p>LOGIK SYSTEMS - Interne Benachrichtigung</p>
            <p>© ${new Date().getFullYear()} All rights reserved</p>
          </div>
        </div>
      </body>
    </html>
  `;

  return sendEmail({
    to: teamMemberEmail,
    subject: `📋 Neue Zuweisung: ${inquiry.firstName} ${inquiry.lastName} (${inquiry.company}) - ${reasonLabels[inquiry.reason] || inquiry.reason}`,
    html,
  });
}
