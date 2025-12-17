/**
 * Email templates for payment reminders
 */

export interface PaymentReminderData {
  userName: string;
  tier: string;
  amount: string;
  dueDate: string;
  invoiceUrl: string;
  dashboardUrl: string;
}

export interface FailedPaymentData {
  userName: string;
  tier: string;
  amount: string;
  failureReason: string;
  retryUrl: string;
  supportEmail: string;
}

/**
 * 3-day advance payment reminder template
 */
export function getAdvanceReminderTemplate(data: PaymentReminderData) {
  return {
    subject: `⏰ Zahlungserinnerung: ${data.tier} Plan - Fälligkeit in 3 Tagen`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">Zahlungserinnerung</h2>
        <p>Hallo ${data.userName},</p>
        <p>Dies ist eine freundliche Erinnerung, dass Ihre nächste Zahlung für den <strong>${data.tier} Plan</strong> in 3 Tagen fällig ist.</p>
        
        <div style="background: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p><strong>Betrag:</strong> ${data.amount}</p>
          <p><strong>Fälligkeitsdatum:</strong> ${data.dueDate}</p>
          <p><strong>Plan:</strong> ${data.tier}</p>
        </div>
        
        <p>Die Zahlung wird automatisch über Ihre hinterlegte Zahlungsmethode abgebucht. Bitte stellen Sie sicher, dass Ihr Konto ausreichend gedeckt ist.</p>
        
        <p>
          <a href="${data.invoiceUrl}" style="background: #2563eb; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; margin-right: 10px;">
            Rechnung ansehen
          </a>
          <a href="${data.dashboardUrl}" style="background: #6b7280; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
            Zum Dashboard
          </a>
        </p>
        
        <p style="color: #6b7280; font-size: 14px; margin-top: 40px;">
          Wenn Sie Fragen haben, kontaktieren Sie uns gerne.<br><br>
          Mit freundlichen Grüßen,<br>
          Ihr LOGIK SYSTEMS Team
        </p>
      </div>
    `,
    text: `
Zahlungserinnerung

Hallo ${data.userName},

Dies ist eine freundliche Erinnerung, dass Ihre nächste Zahlung für den ${data.tier} Plan in 3 Tagen fällig ist.

Betrag: ${data.amount}
Fälligkeitsdatum: ${data.dueDate}
Plan: ${data.tier}

Die Zahlung wird automatisch über Ihre hinterlegte Zahlungsmethode abgebucht. Bitte stellen Sie sicher, dass Ihr Konto ausreichend gedeckt ist.

Rechnung ansehen: ${data.invoiceUrl}
Zum Dashboard: ${data.dashboardUrl}

Wenn Sie Fragen haben, kontaktieren Sie uns gerne.

Mit freundlichen Grüßen,
Ihr LOGIK SYSTEMS Team
    `,
  };
}

/**
 * Failed payment notification template
 */
export function getFailedPaymentTemplate(data: FailedPaymentData) {
  return {
    subject: `❌ Zahlung fehlgeschlagen: ${data.tier} Plan - Aktion erforderlich`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #dc2626;">Zahlung fehlgeschlagen</h2>
        <p>Hallo ${data.userName},</p>
        <p>Leider ist die automatische Zahlung für Ihren <strong>${data.tier} Plan</strong> fehlgeschlagen.</p>
        
        <div style="background: #fef2f2; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #dc2626;">
          <p><strong>Betrag:</strong> ${data.amount}</p>
          <p><strong>Plan:</strong> ${data.tier}</p>
          <p><strong>Grund:</strong> ${data.failureReason}</p>
        </div>
        
        <p><strong>Was bedeutet das?</strong></p>
        <ul>
          <li>Ihr Zugriff auf die Plattform bleibt vorerst aktiv</li>
          <li>Wir werden die Zahlung in den nächsten Tagen automatisch erneut versuchen</li>
          <li>Bei wiederholtem Fehlschlag kann Ihr Account eingeschränkt werden</li>
        </ul>
        
        <p><strong>Was können Sie tun?</strong></p>
        <p>Bitte aktualisieren Sie Ihre Zahlungsmethode oder stellen Sie sicher, dass Ihr Konto ausreichend gedeckt ist.</p>
        
        <p>
          <a href="${data.retryUrl}" style="background: #dc2626; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
            Zahlungsmethode aktualisieren
          </a>
        </p>
        
        <p style="color: #6b7280; font-size: 14px; margin-top: 40px;">
          Bei Fragen kontaktieren Sie uns unter ${data.supportEmail}<br><br>
          Mit freundlichen Grüßen,<br>
          Ihr LOGIK SYSTEMS Team
        </p>
      </div>
    `,
    text: `
Zahlung fehlgeschlagen

Hallo ${data.userName},

Leider ist die automatische Zahlung für Ihren ${data.tier} Plan fehlgeschlagen.

Betrag: ${data.amount}
Plan: ${data.tier}
Grund: ${data.failureReason}

Was bedeutet das?
- Ihr Zugriff auf die Plattform bleibt vorerst aktiv
- Wir werden die Zahlung in den nächsten Tagen automatisch erneut versuchen
- Bei wiederholtem Fehlschlag kann Ihr Account eingeschränkt werden

Was können Sie tun?
Bitte aktualisieren Sie Ihre Zahlungsmethode oder stellen Sie sicher, dass Ihr Konto ausreichend gedeckt ist.

Zahlungsmethode aktualisieren: ${data.retryUrl}

Bei Fragen kontaktieren Sie uns unter ${data.supportEmail}

Mit freundlichen Grüßen,
Ihr LOGIK SYSTEMS Team
    `,
  };
}
