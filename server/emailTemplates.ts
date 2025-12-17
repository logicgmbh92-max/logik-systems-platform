/**
 * Email Template Management System
 * 
 * Allows administrators to customize all email notifications
 * with variable substitution, versioning, and live preview.
 */

export interface EmailTemplate {
  id: string;
  type: EmailTemplateType;
  name: string;
  subject: string;
  htmlContent: string;
  textContent: string;
  variables: string[]; // Available variables for this template
  version: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  createdBy?: string;
}

export type EmailTemplateType =
  | "regulation_update"
  | "compliance_alert"
  | "risk_level_change"
  | "subscription_confirmation"
  | "subscription_cancelled"
  | "payment_success"
  | "payment_failed"
  | "agi_insight"
  | "welcome"
  | "onboarding_complete";

// In-memory storage (in production, use database)
const templates: Map<string, EmailTemplate[]> = new Map();

// Default templates with variables
const DEFAULT_TEMPLATES: EmailTemplate[] = [
  {
    id: "regulation_update_v1",
    type: "regulation_update",
    name: "Neue EU AI Act Regulierung",
    subject: "🚨 Neue EU AI Act Regulierung: {{title}}",
    htmlContent: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Neue EU AI Act Regulierung erkannt</h2>
        <p>Hallo {{userName}},</p>
        <p>Wir haben eine neue EU AI Act Regulierung erkannt, die für Ihre AI-Systeme relevant sein könnte:</p>
        
        <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin-top: 0;">{{title}}</h3>
          <p>{{description}}</p>
          <p><strong>Veröffentlicht:</strong> {{publishedDate}}</p>
          <p><strong>Schweregrad:</strong> {{severity}}</p>
          <p><strong>Betroffene Risikostufen:</strong> {{affectedRiskLevels}}</p>
        </div>
        
        <p>
          <a href="{{url}}" style="background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
            Regulierung ansehen
          </a>
        </p>
        
        <p>Wir empfehlen, Ihre AI-Systeme zu überprüfen und ggf. anzupassen.</p>
        
        <p style="color: #6b7280; font-size: 14px; margin-top: 40px;">
          Mit freundlichen Grüßen,<br>
          Ihr LOGIK SYSTEMS Team
        </p>
      </div>
    `,
    textContent: `
Neue EU AI Act Regulierung erkannt

Hallo {{userName}},

Wir haben eine neue EU AI Act Regulierung erkannt, die für Ihre AI-Systeme relevant sein könnte:

{{title}}
{{description}}

Veröffentlicht: {{publishedDate}}
Schweregrad: {{severity}}
Betroffene Risikostufen: {{affectedRiskLevels}}

Regulierung ansehen: {{url}}

Wir empfehlen, Ihre AI-Systeme zu überprüfen und ggf. anzupassen.

Mit freundlichen Grüßen,
Ihr LOGIK SYSTEMS Team
    `,
    variables: ["userName", "title", "description", "publishedDate", "severity", "affectedRiskLevels", "url"],
    version: 1,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "compliance_alert_v1",
    type: "compliance_alert",
    name: "Compliance-Warnung",
    subject: "⚠️ Compliance-Warnung für {{systemName}}",
    htmlContent: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #dc2626;">Compliance-Warnung</h2>
        <p>Hallo {{userName}},</p>
        <p>Wir haben ein Compliance-Problem bei Ihrem AI-System erkannt:</p>
        
        <div style="background: #fee2e2; border-left: 4px solid #dc2626; padding: 20px; margin: 20px 0;">
          <h3 style="margin-top: 0; color: #991b1b;">{{systemName}}</h3>
          <p><strong>Problem:</strong> {{issue}}</p>
          <p><strong>Details:</strong> {{details}}</p>
        </div>
        
        <p>
          <a href="{{dashboardUrl}}" style="background: #dc2626; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
            Zum Dashboard
          </a>
        </p>
        
        <p>Bitte beheben Sie dieses Problem umgehend, um Compliance-Risiken zu vermeiden.</p>
        
        <p style="color: #6b7280; font-size: 14px; margin-top: 40px;">
          Mit freundlichen Grüßen,<br>
          Ihr LOGIK SYSTEMS Team
        </p>
      </div>
    `,
    textContent: `
Compliance-Warnung

Hallo {{userName}},

Wir haben ein Compliance-Problem bei Ihrem AI-System erkannt:

System: {{systemName}}
Problem: {{issue}}
Details: {{details}}

Dashboard: {{dashboardUrl}}

Bitte beheben Sie dieses Problem umgehend, um Compliance-Risiken zu vermeiden.

Mit freundlichen Grüßen,
Ihr LOGIK SYSTEMS Team
    `,
    variables: ["userName", "systemName", "issue", "details", "dashboardUrl"],
    version: 1,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "risk_level_change_v1",
    type: "risk_level_change",
    name: "Risikostufen-Änderung",
    subject: "🔄 Risikostufe geändert: {{systemName}}",
    htmlContent: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Risikostufen-Änderung</h2>
        <p>Hallo {{userName}},</p>
        <p>Die Risikostufe Ihres AI-Systems hat sich geändert:</p>
        
        <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin-top: 0;">{{systemName}}</h3>
          <p><strong>Alte Risikostufe:</strong> <span style="text-transform: uppercase;">{{oldRiskLevel}}</span></p>
          <p><strong>Neue Risikostufe:</strong> <span style="text-transform: uppercase; color: #dc2626;">{{newRiskLevel}}</span></p>
          <p><strong>Begründung:</strong> {{reasoning}}</p>
        </div>
        
        <p>
          <a href="{{systemUrl}}" style="background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
            System ansehen
          </a>
        </p>
        
        <p>Bitte überprüfen Sie Ihr System und passen Sie ggf. Ihre Compliance-Maßnahmen an.</p>
        
        <p style="color: #6b7280; font-size: 14px; margin-top: 40px;">
          Mit freundlichen Grüßen,<br>
          Ihr LOGIK SYSTEMS Team
        </p>
      </div>
    `,
    textContent: `
Risikostufen-Änderung

Hallo {{userName}},

Die Risikostufe Ihres AI-Systems hat sich geändert:

System: {{systemName}}
Alte Risikostufe: {{oldRiskLevel}}
Neue Risikostufe: {{newRiskLevel}}
Begründung: {{reasoning}}

System ansehen: {{systemUrl}}

Bitte überprüfen Sie Ihr System und passen Sie ggf. Ihre Compliance-Maßnahmen an.

Mit freundlichen Grüßen,
Ihr LOGIK SYSTEMS Team
    `,
    variables: ["userName", "systemName", "oldRiskLevel", "newRiskLevel", "reasoning", "systemUrl"],
    version: 1,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "subscription_confirmation_v1",
    type: "subscription_confirmation",
    name: "Abo-Bestätigung",
    subject: "✅ Willkommen bei LOGIK SYSTEMS - {{tier}} Plan aktiviert",
    htmlContent: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Willkommen bei LOGIK SYSTEMS!</h2>
        <p>Hallo {{userName}},</p>
        <p>Vielen Dank für Ihr Vertrauen! Ihr {{tier}} Plan wurde erfolgreich aktiviert.</p>
        
        <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin-top: 0;">Ihre Subscription-Details</h3>
          <p><strong>Plan:</strong> {{tier}}</p>
          <p><strong>Preis:</strong> {{price}}</p>
          <p><strong>Abrechnungszeitraum:</strong> {{billingPeriod}}</p>
          <p><strong>Startdatum:</strong> {{startDate}}</p>
        </div>
        
        <p>
          <a href="{{url}}" style="background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
            Zum Dashboard
          </a>
        </p>
        
        <p style="color: #6b7280; font-size: 14px; margin-top: 40px;">
          Mit freundlichen Grüßen,<br>
          Ihr LOGIK SYSTEMS Team
        </p>
      </div>
    `,
    textContent: `
Willkommen bei LOGIK SYSTEMS!

Hallo {{userName}},

Vielen Dank für Ihr Vertrauen! Ihr {{tier}} Plan wurde erfolgreich aktiviert.

Ihre Subscription-Details:
Plan: {{tier}}
Preis: {{price}}
Abrechnungszeitraum: {{billingPeriod}}
Startdatum: {{startDate}}

Zum Dashboard: {{url}}

Mit freundlichen Grüßen,
Ihr LOGIK SYSTEMS Team
    `,
    variables: ["userName", "tier", "price", "billingPeriod", "startDate", "url"],
    version: 1,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "subscription_cancelled_v1",
    type: "subscription_cancelled",
    name: "Abo-Kündigung",
    subject: "Ihre Subscription wurde gekündigt",
    htmlContent: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Subscription gekündigt</h2>
        <p>Hallo {{userName}},</p>
        <p>Ihre {{tier}} Subscription wurde gekündigt und endet am {{endDate}}.</p>
        <p>Bis dahin haben Sie weiterhin Zugriff auf alle Features Ihres Plans.</p>
        
        <p>
          <a href="{{url}}" style="background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
            Subscription reaktivieren
          </a>
        </p>
        
        <p style="color: #6b7280; font-size: 14px; margin-top: 40px;">
          Mit freundlichen Grüßen,<br>
          Ihr LOGIK SYSTEMS Team
        </p>
      </div>
    `,
    textContent: `
Subscription gekündigt

Hallo {{userName}},

Ihre {{tier}} Subscription wurde gekündigt und endet am {{endDate}}.
Bis dahin haben Sie weiterhin Zugriff auf alle Features Ihres Plans.

Subscription reaktivieren: {{url}}

Mit freundlichen Grüßen,
Ihr LOGIK SYSTEMS Team
    `,
    variables: ["userName", "tier", "endDate", "url"],
    version: 1,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "payment_success_v1",
    type: "payment_success",
    name: "Zahlung erfolgreich",
    subject: "✅ Zahlung erfolgreich - Rechnung verfügbar",
    htmlContent: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Zahlung erfolgreich</h2>
        <p>Hallo {{userName}},</p>
        <p>Ihre Zahlung über {{amount}} wurde erfolgreich verarbeitet.</p>
        
        <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p><strong>Betrag:</strong> {{amount}}</p>
          <p><strong>Datum:</strong> {{date}}</p>
        </div>
        
        <p>
          <a href="{{invoiceUrl}}" style="background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
            Rechnung herunterladen
          </a>
        </p>
        
        <p style="color: #6b7280; font-size: 14px; margin-top: 40px;">
          Mit freundlichen Grüßen,<br>
          Ihr LOGIK SYSTEMS Team
        </p>
      </div>
    `,
    textContent: `
Zahlung erfolgreich

Hallo {{userName}},

Ihre Zahlung über {{amount}} wurde erfolgreich verarbeitet.

Betrag: {{amount}}
Datum: {{date}}

Rechnung herunterladen: {{invoiceUrl}}

Mit freundlichen Grüßen,
Ihr LOGIK SYSTEMS Team
    `,
    variables: ["userName", "amount", "date", "invoiceUrl"],
    version: 1,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "payment_failed_v1",
    type: "payment_failed",
    name: "Zahlung fehlgeschlagen",
    subject: "❌ Zahlung fehlgeschlagen - Aktion erforderlich",
    htmlContent: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #dc2626;">Zahlung fehlgeschlagen</h2>
        <p>Hallo {{userName}},</p>
        <p>Leider konnten wir Ihre Zahlung über {{amount}} nicht verarbeiten.</p>
        
        <div style="background: #fef2f2; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #dc2626;">
          <p><strong>Grund:</strong> {{reason}}</p>
        </div>
        
        <p>Bitte aktualisieren Sie Ihre Zahlungsmethode, um den Zugriff auf Ihre Subscription aufrechtzuerhalten.</p>
        
        <p>
          <a href="{{retryUrl}}" style="background: #dc2626; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
            Zahlungsmethode aktualisieren
          </a>
        </p>
        
        <p style="color: #6b7280; font-size: 14px; margin-top: 40px;">
          Mit freundlichen Grüßen,<br>
          Ihr LOGIK SYSTEMS Team
        </p>
      </div>
    `,
    textContent: `
Zahlung fehlgeschlagen

Hallo {{userName}},

Leider konnten wir Ihre Zahlung über {{amount}} nicht verarbeiten.

Grund: {{reason}}

Bitte aktualisieren Sie Ihre Zahlungsmethode, um den Zugriff auf Ihre Subscription aufrechtzuerhalten.

Zahlungsmethode aktualisieren: {{retryUrl}}

Mit freundlichen Grüßen,
Ihr LOGIK SYSTEMS Team
    `,
    variables: ["userName", "amount", "reason", "retryUrl"],
    version: 1,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "agi_insight_v1",
    type: "agi_insight",
    name: "AGI-Einblick",
    subject: "🧠 Neue AGI-Einblicke: {{insightType}}",
    htmlContent: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Neue AGI-Einblicke</h2>
        <p>Hallo {{userName}},</p>
        <p>Unser AGI-Swarm hat neue Einblicke für Sie generiert:</p>
        
        <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin-top: 0;">{{insightType}}</h3>
          <p><strong>Zusammenfassung:</strong> {{summary}}</p>
          <p>{{details}}</p>
        </div>
        
        <p>
          <a href="{{url}}" style="background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
            Details ansehen
          </a>
        </p>
        
        <p style="color: #6b7280; font-size: 14px; margin-top: 40px;">
          Mit freundlichen Grüßen,<br>
          Ihr LOGIK SYSTEMS AGI-Swarm
        </p>
      </div>
    `,
    textContent: `
Neue AGI-Einblicke

Hallo {{userName}},

Unser AGI-Swarm hat neue Einblicke für Sie generiert:

{{insightType}}
Zusammenfassung: {{summary}}
{{details}}

Details ansehen: {{url}}

Mit freundlichen Grüßen,
Ihr LOGIK SYSTEMS AGI-Swarm
    `,
    variables: ["userName", "insightType", "summary", "details", "url"],
    version: 1,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "welcome_v1",
    type: "welcome",
    name: "Willkommens-Email",
    subject: "🎉 Willkommen bei LOGIK SYSTEMS!",
    htmlContent: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Willkommen bei LOGIK SYSTEMS!</h2>
        <p>Hallo {{userName}},</p>
        <p>Schön, dass Sie dabei sind! Wir freuen uns, Sie auf Ihrer EU AI Act Compliance-Reise zu begleiten.</p>
        
        <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin-top: 0;">Nächste Schritte:</h3>
          <ol>
            <li>Vervollständigen Sie Ihr Profil</li>
            <li>Registrieren Sie Ihr erstes AI-System</li>
            <li>Starten Sie Ihren ersten Compliance-Check</li>
          </ol>
        </div>
        
        <p>
          <a href="{{dashboardUrl}}" style="background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
            Zum Dashboard
          </a>
        </p>
        
        <p style="color: #6b7280; font-size: 14px; margin-top: 40px;">
          Mit freundlichen Grüßen,<br>
          Ihr LOGIK SYSTEMS Team
        </p>
      </div>
    `,
    textContent: `
Willkommen bei LOGIK SYSTEMS!

Hallo {{userName}},

Schön, dass Sie dabei sind! Wir freuen uns, Sie auf Ihrer EU AI Act Compliance-Reise zu begleiten.

Nächste Schritte:
1. Vervollständigen Sie Ihr Profil
2. Registrieren Sie Ihr erstes AI-System
3. Starten Sie Ihren ersten Compliance-Check

Zum Dashboard: {{dashboardUrl}}

Mit freundlichen Grüßen,
Ihr LOGIK SYSTEMS Team
    `,
    variables: ["userName", "email", "dashboardUrl"],
    version: 1,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "onboarding_complete_v1",
    type: "onboarding_complete",
    name: "Onboarding abgeschlossen",
    subject: "🎓 Onboarding abgeschlossen - Bereit zum Start!",
    htmlContent: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Onboarding abgeschlossen!</h2>
        <p>Hallo {{userName}},</p>
        <p>Herzlichen Glückwunsch! Sie haben das Onboarding erfolgreich abgeschlossen.</p>
        
        <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin-top: 0;">Ihre Statistiken:</h3>
          <p><strong>Registrierte AI-Systeme:</strong> {{systemsCount}}</p>
          <p>Sie sind jetzt bereit, die volle Power der LOGIK SYSTEMS Plattform zu nutzen!</p>
        </div>
        
        <p>
          <a href="{{dashboardUrl}}" style="background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
            Zum Dashboard
          </a>
        </p>
        
        <p style="color: #6b7280; font-size: 14px; margin-top: 40px;">
          Mit freundlichen Grüßen,<br>
          Ihr LOGIK SYSTEMS Team
        </p>
      </div>
    `,
    textContent: `
Onboarding abgeschlossen!

Hallo {{userName}},

Herzlichen Glückwunsch! Sie haben das Onboarding erfolgreich abgeschlossen.

Ihre Statistiken:
Registrierte AI-Systeme: {{systemsCount}}

Sie sind jetzt bereit, die volle Power der LOGIK SYSTEMS Plattform zu nutzen!

Zum Dashboard: {{dashboardUrl}}

Mit freundlichen Grüßen,
Ihr LOGIK SYSTEMS Team
    `,
    variables: ["userName", "systemsCount", "dashboardUrl"],
    version: 1,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

// Initialize default templates
DEFAULT_TEMPLATES.forEach((template) => {
  const existing = templates.get(template.type) || [];
  templates.set(template.type, [...existing, template]);
});

/**
 * Get all templates for a specific type
 */
export function getTemplatesByType(type: EmailTemplateType): EmailTemplate[] {
  return templates.get(type) || [];
}

/**
 * Get active template for a type
 */
export function getActiveTemplate(type: EmailTemplateType): EmailTemplate | null {
  const typeTemplates = templates.get(type) || [];
  return typeTemplates.find((t) => t.isActive) || null;
}

/**
 * Get all template types
 */
export function getAllTemplateTypes(): EmailTemplateType[] {
  return [
    "regulation_update",
    "compliance_alert",
    "risk_level_change",
    "subscription_confirmation",
    "subscription_cancelled",
    "payment_success",
    "payment_failed",
    "agi_insight",
    "welcome",
    "onboarding_complete",
  ];
}

/**
 * Get all templates
 */
export function getAllTemplates(): EmailTemplate[] {
  const all: EmailTemplate[] = [];
  templates.forEach((typeTemplates) => {
    all.push(...typeTemplates);
  });
  return all.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
}

/**
 * Create or update a template
 */
export function saveTemplate(template: Omit<EmailTemplate, "id" | "version" | "createdAt" | "updatedAt">): EmailTemplate {
  const typeTemplates = templates.get(template.type) || [];
  
  // Deactivate all existing templates of this type if new template is active
  if (template.isActive) {
    typeTemplates.forEach((t) => {
      t.isActive = false;
    });
  }
  
  const newVersion = typeTemplates.length + 1;
  const newTemplate: EmailTemplate = {
    ...template,
    id: `${template.type}_v${newVersion}`,
    version: newVersion,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  
  typeTemplates.push(newTemplate);
  templates.set(template.type, typeTemplates);
  
  return newTemplate;
}

/**
 * Activate a specific template version
 */
export function activateTemplate(id: string): boolean {
  let found = false;
  
  templates.forEach((typeTemplates, type) => {
    typeTemplates.forEach((t) => {
      if (t.id === id) {
        t.isActive = true;
        found = true;
      } else {
        t.isActive = false;
      }
    });
    templates.set(type, typeTemplates);
  });
  
  return found;
}

/**
 * Render template with variables
 */
export function renderTemplate(template: EmailTemplate, variables: Record<string, string>): { subject: string; html: string; text: string } {
  let subject = template.subject;
  let html = template.htmlContent;
  let text = template.textContent;
  
  // Replace all variables
  Object.entries(variables).forEach(([key, value]) => {
    const regex = new RegExp(`{{${key}}}`, "g");
    subject = subject.replace(regex, value);
    html = html.replace(regex, value);
    text = text.replace(regex, value);
  });
  
  return { subject, html, text };
}

/**
 * Get template by ID
 */
export function getTemplateById(id: string): EmailTemplate | null {
  let found: EmailTemplate | null = null;
  
  templates.forEach((typeTemplates) => {
    const template = typeTemplates.find((t) => t.id === id);
    if (template) {
      found = template;
    }
  });
  
  return found;
}

/**
 * Delete a template version
 */
export function deleteTemplate(id: string): boolean {
  let deleted = false;
  
  templates.forEach((typeTemplates, type) => {
    const index = typeTemplates.findIndex((t) => t.id === id);
    if (index !== -1) {
      typeTemplates.splice(index, 1);
      templates.set(type, typeTemplates);
      deleted = true;
    }
  });
  
  return deleted;
}

/**
 * Initialize default templates (for testing and first-time setup)
 */
export function initializeDefaultTemplates(): void {
  templates.clear();
  
  DEFAULT_TEMPLATES.forEach((template) => {
    const typeTemplates = templates.get(template.type) || [];
    typeTemplates.push(template);
    templates.set(template.type, typeTemplates);
  });
}

// Auto-initialize on module load
initializeDefaultTemplates();
