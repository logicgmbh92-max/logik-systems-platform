# Production Setup Guide

Vollständige Anleitung zur Aktivierung der LOGIK SYSTEMS Plattform für den Produktivbetrieb.

---

## ✅ Bereits erledigt

### 1. Firmeninformationen
- ✅ Firmenname: Logik Systems GmbH
- ✅ Adresse: Hristo Botev 78, Eingang B, 3000 Vratsa, Bulgarien
- ✅ Handelsregisternummer: HRA 208 5695 32
- ✅ VAT-Nummer: BG208569532
- ✅ Logo hochgeladen und integriert

### 2. Email-Konfiguration
- ✅ Resend API Key konfiguriert
- ✅ FROM_EMAIL gesetzt: `LOGIK SYSTEMS <noreply@logik-systems.com>`
- ✅ DNS-Records eingetragen (SPF, DMARC, DKIM)
- ⏳ Domain-Verifizierung läuft (5-30 Minuten)

### 3. Payment System
- ✅ Stripe Test-Umgebung aktiv
- ✅ Payment Reminder Scheduler läuft täglich um 9:00 Uhr
- ✅ Automatische Benachrichtigungen bei fehlgeschlagenen Zahlungen
- ✅ Invoice PDF Generator mit Firmenlogo

### 4. Features
- ✅ AI System Management
- ✅ Compliance Monitoring
- ✅ Risk Assessment
- ✅ AGI Swarm Intelligence (8 Heads)
- ✅ Email Template Management
- ✅ Accounting Export (CSV/Excel)

---

## 🔄 Nächste Schritte

### Schritt 1: Domain-Verifizierung abschließen

**Status prüfen:**
1. Gehen Sie zu https://resend.com/domains
2. Klicken Sie auf `logik-systems.com`
3. Warten Sie, bis Status von "Ausstehend" auf "Verifiziert" ✅ wechselt

**DNS-Records (bereits eingetragen):**
- ✅ SPF: `v=spf1 include:_spf.resend.com ~all`
- ✅ DMARC: `v=DMARC1; p=none`
- ✅ DKIM: `p=MIGfMA0GCSqGSIb3DQEB...`

**Nach Verifizierung:**
Alle Emails werden automatisch von `noreply@logik-systems.com` versendet!

---

### Schritt 2: Stripe Live-Keys aktivieren

**Aktuell:** Test-Modus (keine echten Zahlungen)

**Für echte Zahlungen:**

1. **Stripe-Dashboard öffnen:**
   - Gehen Sie zu https://dashboard.stripe.com
   - Melden Sie sich mit Ihrem Stripe-Account an

2. **Live-Modus aktivieren:**
   - Klicken Sie oben rechts auf "Test-Modus" Toggle
   - Wechseln Sie zu "Live-Modus"

3. **API-Keys kopieren:**
   - Gehen Sie zu "Developers" → "API keys"
   - Kopieren Sie:
     * **Publishable Key** (beginnt mit `pk_live_...`)
     * **Secret Key** (beginnt mit `sk_live_...`)

4. **Keys in Manus eintragen:**
   - Öffnen Sie https://app.logik-systems.com
   - Gehen Sie zu Management UI → Settings → Payment
   - Tragen Sie die Live-Keys ein:
     * `STRIPE_SECRET_KEY`: `sk_live_...`
     * `VITE_STRIPE_PUBLISHABLE_KEY`: `pk_live_...`

5. **Webhook konfigurieren:**
   - In Stripe Dashboard: "Developers" → "Webhooks"
   - Klicken Sie "Add endpoint"
   - URL: `https://app.logik-systems.com/api/stripe/webhook`
   - Events auswählen:
     * `checkout.session.completed`
     * `customer.subscription.created`
     * `customer.subscription.updated`
     * `customer.subscription.deleted`
     * `invoice.payment_succeeded`
     * `invoice.payment_failed`
   - Webhook-Secret kopieren (beginnt mit `whsec_...`)
   - In Manus eintragen: `STRIPE_WEBHOOK_SECRET`

**⚠️ Wichtig:**
- Test-Keys beginnen mit `pk_test_` und `sk_test_`
- Live-Keys beginnen mit `pk_live_` und `sk_live_`
- Verwechseln Sie diese niemals!

---

### Schritt 3: Test-Rechnung prüfen

**Test-Rechnung generiert:**
- Datei: `/home/ubuntu/logik-systems-platform/test-invoice.pdf`
- Enthält: Logo, Firmenadresse, VAT-Nummer, Handelsregisternummer

**Prüfen Sie:**
1. Logo wird korrekt angezeigt
2. Firmenadresse ist vollständig
3. VAT-Nummer: BG208569532
4. Handelsregisternummer: HRA 208 5695 32
5. Layout ist professionell

**Falls Anpassungen nötig:**
- Datei: `server/invoiceGenerator.ts`
- Datei: `server/accountingRouters.ts`

---

### Schritt 4: Email-Templates testen

**Admin Panel öffnen:**
1. Gehen Sie zu https://app.logik-systems.com/admin
2. Klicken Sie auf "Email Templates" Tab

**Für jedes Template:**
1. Klicken Sie auf "Preview"
2. Prüfen Sie HTML und Text-Version
3. Testen Sie Variablen-Substitution
4. Senden Sie Test-Email an sich selbst

**Verfügbare Templates:**
- Regulation Update
- Compliance Alert
- Risk Level Change
- Subscription Confirmation
- Subscription Cancelled
- Payment Reminder
- Failed Payment
- AGI Insight
- Welcome Email
- Onboarding Complete

**Dokumentation:** `docs/EMAIL_TEMPLATES.md`

---

### Schritt 5: Payment Reminder testen

**Scheduler läuft täglich um 9:00 Uhr**

**Manueller Test:**
```bash
cd /home/ubuntu/logik-systems-platform
npx tsx -e "
import { sendUpcomingPaymentReminders } from './server/paymentReminderService';
sendUpcomingPaymentReminders().then(() => console.log('Done'));
"
```

**Prüfen Sie:**
- Emails werden 3 Tage vor Fälligkeit versendet
- Korrekte Beträge und Daten
- Links zum Stripe Customer Portal funktionieren

---

### Schritt 6: Accounting Export testen

**Admin Panel:**
1. Gehen Sie zu https://app.logik-systems.com/admin
2. Klicken Sie auf "Accounting Export" Tab
3. Wählen Sie Zeitraum (z.B. letzter Monat)
4. Exportieren Sie als CSV und Excel

**Prüfen Sie:**
- Alle Transaktionen sind enthalten
- Beträge sind korrekt
- Steuern sind berechnet
- Gebühren sind aufgeführt

---

## 🚀 Go-Live Checklist

### Vor dem Launch:

- [ ] Domain bei Resend verifiziert ✅
- [ ] Stripe Live-Keys aktiviert
- [ ] Test-Rechnung geprüft
- [ ] Alle Email-Templates getestet
- [ ] Payment Reminder getestet
- [ ] Accounting Export getestet
- [ ] Test-Subscription durchgeführt
- [ ] Test-Zahlung durchgeführt
- [ ] Fehlgeschlagene Zahlung getestet
- [ ] Webhook-Events geprüft

### Nach dem Launch:

- [ ] Erste echte Subscription überwachen
- [ ] Email-Zustellung prüfen
- [ ] Rechnungen an Kunden prüfen
- [ ] Payment Reminders überwachen
- [ ] Stripe-Dashboard täglich prüfen
- [ ] Server-Logs überwachen

---

## 📊 Monitoring

### Wichtige Metriken:

**Email-Zustellung:**
- Resend Dashboard: https://resend.com/emails
- Öffnungsrate, Bounce-Rate, Spam-Rate

**Zahlungen:**
- Stripe Dashboard: https://dashboard.stripe.com
- Erfolgsrate, Fehlschläge, Rückbuchungen

**Server:**
- Server-Logs: Payment Reminder Scheduler
- Fehlerrate, Antwortzeiten

### Alerts einrichten:

**Resend:**
- Email bei hoher Bounce-Rate
- Email bei Spam-Beschwerden

**Stripe:**
- Email bei fehlgeschlagenen Zahlungen
- Email bei Rückbuchungen
- Email bei Webhook-Fehlern

---

## 🆘 Support & Hilfe

### Bei Problemen:

**Email-Zustellung:**
1. Prüfen Sie Resend Dashboard
2. Prüfen Sie DNS-Records
3. Prüfen Sie Spam-Ordner

**Zahlungen:**
1. Prüfen Sie Stripe Dashboard
2. Prüfen Sie Webhook-Logs
3. Prüfen Sie Server-Logs

**Technische Probleme:**
1. Server-Logs prüfen: `pm2 logs` oder `docker logs`
2. Datenbank-Status prüfen
3. Rollback zu letztem Checkpoint

### Kontakt:

**Manus Support:**
- Website: https://help.manus.im
- Für technische Fragen zur Plattform

**Stripe Support:**
- Dashboard: https://dashboard.stripe.com/support
- Für Zahlungsprobleme

**Resend Support:**
- Dashboard: https://resend.com/support
- Für Email-Zustellung

---

## 📝 Wichtige Links

**Plattform:**
- Dashboard: https://app.logik-systems.com
- Admin Panel: https://app.logik-systems.com/admin
- Management UI: Über Header-Icon erreichbar

**Externe Services:**
- Resend: https://resend.com/domains
- Stripe: https://dashboard.stripe.com
- DNS-Provider: https://www.united-domains.de

**Dokumentation:**
- Email Templates: `docs/EMAIL_TEMPLATES.md`
- API-Dokumentation: `docs/API.md`
- Deployment: `docs/DEPLOYMENT.md`

---

## 🎉 Fertig!

Nach Abschluss aller Schritte ist Ihre LOGIK SYSTEMS Plattform produktionsbereit!

**Viel Erfolg! 🚀**
