# Stripe Live-Keys Aktivierung

## 🎯 Ziel
Aktivierung von Stripe Live-Keys für echte Zahlungen in der LOGIK SYSTEMS Plattform.

---

## ⚠️ Wichtig: Test vs. Live

**Aktueller Status:** Test-Modus (Sandbox)
- ✅ Keine echten Zahlungen
- ✅ Test-Kreditkarten funktionieren
- ✅ Perfekt für Entwicklung und Testing

**Nach Live-Aktivierung:**
- 💳 Echte Zahlungen werden verarbeitet
- 💰 Geld wird auf Ihr Stripe-Konto überwiesen
- 📊 Cashflow-Dashboard zeigt echte Umsätze

---

## 📋 Voraussetzungen

### 1. Stripe-Account vollständig verifiziert
- [ ] Geschäftsinformationen hinterlegt
- [ ] Bankverbindung verifiziert
- [ ] Identitätsnachweis hochgeladen
- [ ] Steuernummer angegeben

### 2. Rechtliche Dokumente
- [ ] Impressum auf Website
- [ ] Datenschutzerklärung (DSGVO-konform)
- [ ] AGB für Abonnements
- [ ] Widerrufsbelehrung (EU-Recht)

### 3. Stripe-Dashboard-Zugriff
- Gehen Sie zu: https://dashboard.stripe.com
- Wechseln Sie von "Test-Modus" zu "Live-Modus" (Toggle oben rechts)

---

## 🔑 Schritt 1: Live-Keys aus Stripe holen

### API-Keys abrufen:

1. **Stripe-Dashboard öffnen:** https://dashboard.stripe.com/apikeys
2. **Live-Modus aktivieren:** Toggle oben rechts auf "Live" stellen
3. **Keys kopieren:**

**Publishable Key (öffentlich):**
```
pk_live_51...
```
→ Wird im Frontend verwendet (sicher)

**Secret Key (geheim):**
```
sk_live_51...
```
→ Wird im Backend verwendet (NIEMALS öffentlich machen!)

---

## 🔧 Schritt 2: Keys in Manus eintragen

### Option A: Management UI (Empfohlen)

1. **Management UI öffnen** (rechts oben in der Chatbox)
2. **Settings → Payment** navigieren
3. **Live-Keys eintragen:**
   - Publishable Key: `pk_live_51...`
   - Secret Key: `sk_live_51...`
4. **"Save"** klicken

### Option B: Manuell (für Entwickler)

**Hinweis:** Diese Keys werden automatisch von Manus verwaltet. Manuelle Konfiguration nur für externe Deployments nötig.

```bash
# .env (NIEMALS in Git committen!)
STRIPE_SECRET_KEY=sk_live_51...
VITE_STRIPE_PUBLISHABLE_KEY=pk_live_51...
```

---

## 🪝 Schritt 3: Webhook für Live-Environment

### Webhook-Endpoint erstellen:

1. **Stripe-Dashboard:** https://dashboard.stripe.com/webhooks
2. **"Add endpoint"** klicken
3. **Endpoint-URL eingeben:**
   ```
   https://your-domain.com/api/stripe/webhook
   ```
   (Ersetzen Sie `your-domain.com` mit Ihrer echten Domain)

4. **Events auswählen:**
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.paid`
   - `invoice.payment_failed`
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`

5. **"Add endpoint"** klicken

### Webhook-Secret kopieren:

Nach Erstellung des Endpoints:
1. Klicken Sie auf den neu erstellten Endpoint
2. Scrollen Sie zu "Signing secret"
3. Klicken Sie auf "Reveal"
4. Kopieren Sie den Secret: `whsec_...`

### Webhook-Secret eintragen:

**Management UI → Settings → Payment:**
- Webhook Secret: `whsec_...`

---

## ✅ Schritt 4: Testen mit echten Karten

### Test-Zahlung durchführen:

1. **Öffnen Sie Ihre Live-Website**
2. **Wählen Sie ein Abonnement** (z.B. Professional Plan)
3. **Checkout-Prozess starten**
4. **Echte Kreditkarte verwenden** (oder Stripe Test-Karte für Final-Test)

**Stripe Test-Karte (funktioniert auch in Live-Modus für Tests):**
```
Kartennummer: 4242 4242 4242 4242
Ablaufdatum: 12/34 (beliebiges zukünftiges Datum)
CVC: 123
PLZ: 12345
```

**Wichtig:** Diese Test-Karte erzeugt keine echte Zahlung, aber testet den Live-Workflow.

### Echte Zahlung verifizieren:

1. **Stripe-Dashboard:** https://dashboard.stripe.com/payments
2. **Prüfen Sie:** Zahlung erscheint in der Liste
3. **Cashflow-Dashboard:** Öffnen Sie Admin Panel → Analytics → Cashflow
4. **Verifizieren:** MRR/ARR werden aktualisiert

---

## 🔐 Sicherheits-Checkliste

### Vor Live-Aktivierung:

- [ ] **Webhook-Secret sicher gespeichert** (nicht in Git)
- [ ] **HTTPS aktiviert** (SSL-Zertifikat)
- [ ] **Rate-Limiting aktiv** (bereits implementiert ✅)
- [ ] **CSP-Headers konfiguriert** (bereits implementiert ✅)
- [ ] **Stripe-Dashboard-2FA aktiviert**
- [ ] **Backup-Strategie für Datenbank**

### Nach Live-Aktivierung:

- [ ] **Test-Zahlung durchgeführt**
- [ ] **Webhook-Events empfangen**
- [ ] **Cashflow-Dashboard aktualisiert**
- [ ] **E-Mail-Benachrichtigungen funktionieren**
- [ ] **Fehler-Monitoring aktiv** (Sentry empfohlen)

---

## 💰 Stripe-Gebühren (Europa)

**Standard-Gebühren:**
- **Kreditkarten (EU):** 1,4% + 0,25€ pro Transaktion
- **Kreditkarten (International):** 2,9% + 0,25€
- **SEPA-Lastschrift:** 0,35€ pro Transaktion
- **Auszahlungen:** Kostenlos

**Beispiel-Rechnung:**
- Abonnement: 99€/Monat
- Stripe-Gebühr: 99€ × 1,4% + 0,25€ = 1,64€
- Ihr Umsatz: 97,36€

---

## 🚨 Häufige Fehler

### 1. Webhook-Events kommen nicht an

**Lösung:**
- Prüfen Sie Webhook-URL (muss öffentlich erreichbar sein)
- Testen Sie mit Stripe CLI: `stripe listen --forward-to localhost:3000/api/stripe/webhook`
- Prüfen Sie Firewall-Regeln

### 2. "Invalid API Key" Fehler

**Lösung:**
- Stellen Sie sicher, dass Sie Live-Keys verwenden (beginnen mit `pk_live_` und `sk_live_`)
- Prüfen Sie, ob Keys korrekt kopiert wurden (keine Leerzeichen)

### 3. Zahlungen erscheinen nicht im Dashboard

**Lösung:**
- Warten Sie 30 Sekunden (Webhook-Verzögerung)
- Prüfen Sie Stripe-Dashboard → Webhooks → Events
- Prüfen Sie Server-Logs auf Fehler

---

## 📊 Monitoring nach Live-Aktivierung

### Wichtige Metriken:

**Stripe-Dashboard:**
- Erfolgsrate der Zahlungen (sollte > 95% sein)
- Durchschnittliche Checkout-Zeit
- Abbruchrate im Checkout

**Cashflow-Dashboard:**
- MRR (Monthly Recurring Revenue)
- Churn-Rate (sollte < 5% sein)
- Customer-Lifetime-Value

**Sentry (Error-Tracking):**
- Stripe-API-Fehler
- Webhook-Fehler
- Payment-Intent-Fehler

---

## 🔄 Rollback zu Test-Modus

Falls Sie zurück zum Test-Modus wechseln möchten:

1. **Management UI → Settings → Payment**
2. **Test-Keys wieder eintragen:**
   - Publishable Key: `pk_test_51...`
   - Secret Key: `sk_test_51...`
3. **Webhook-Secret:** `whsec_test_...`

**Hinweis:** Alle Live-Zahlungen bleiben in Stripe gespeichert, aber neue Zahlungen werden nicht verarbeitet.

---

## 📞 Support

### Stripe-Support:
- **E-Mail:** support@stripe.com
- **Chat:** https://dashboard.stripe.com (unten rechts)
- **Docs:** https://stripe.com/docs

### Manus-Support:
- **Feedback:** https://help.manus.im

---

## ✅ Checkliste: Live-Aktivierung

- [ ] Stripe-Account vollständig verifiziert
- [ ] Live-Keys aus Stripe-Dashboard kopiert
- [ ] Keys in Management UI → Settings → Payment eingetragen
- [ ] Webhook-Endpoint in Stripe erstellt
- [ ] Webhook-Secret in Management UI eingetragen
- [ ] Test-Zahlung durchgeführt
- [ ] Cashflow-Dashboard zeigt Umsätze
- [ ] Rechtliche Dokumente auf Website (Impressum, AGB, Datenschutz)
- [ ] HTTPS/SSL aktiviert
- [ ] Monitoring aktiv (Sentry empfohlen)

---

**Status:** 📝 Bereit für Live-Aktivierung  
**Empfehlung:** Zuerst mit Test-Karte testen, dann echte Zahlung
