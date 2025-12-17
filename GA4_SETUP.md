# Google Analytics 4 Setup für LOGIK SYSTEMS

## 🎯 Ziel
Integration von Google Analytics 4 (GA4) für User-Behavior-Tracking und Conversion-Messung.

---

## 📊 Was wird getrackt?

### Automatisch:
- ✅ **Page Views** - Jeder Seitenaufruf
- ✅ **User Sessions** - Sitzungsdauer und Engagement
- ✅ **Traffic Sources** - Woher kommen Besucher (Google, Direct, Social)
- ✅ **Device & Browser** - Welche Geräte nutzen User
- ✅ **Geographic Data** - Aus welchen Ländern kommen Besucher

### Custom Events:
- ✅ **Registrierung** - Neue User-Anmeldungen
- ✅ **Abonnement-Abschluss** - Subscription-Käufe (E-Commerce)
- ✅ **Checkout-Start** - Beginn des Kaufprozesses
- ✅ **AI-System-Erstellung** - Neue AI-Systeme angelegt
- ✅ **Compliance-Checks** - Durchgeführte Compliance-Prüfungen
- ✅ **Dokument-Generierung** - Erstellte Audit-Dokumente

---

## 🚀 Setup-Schritte

### 1. Google Analytics 4 Property erstellen

1. **Google Analytics öffnen:** https://analytics.google.com
2. **Admin** klicken (unten links)
3. **Property erstellen** klicken
4. **Property-Name eingeben:** `LOGIK SYSTEMS`
5. **Zeitzone:** `Europe/Berlin`
6. **Währung:** `EUR`
7. **Weiter** klicken
8. **Branche:** `Technology`
9. **Unternehmensgröße:** `Small` (oder passend)
10. **Erstellen** klicken

### 2. Datenstream einrichten

1. **Web** auswählen
2. **Website-URL eingeben:** `https://logik-systems.com` (oder Ihre Domain)
3. **Stream-Name:** `LOGIK SYSTEMS Website`
4. **Stream erstellen** klicken

### 3. Measurement ID kopieren

Nach Erstellung des Datenstreams sehen Sie die **Measurement ID**:
```
G-XXXXXXXXXX
```

**Wichtig:** Diese ID benötigen Sie im nächsten Schritt!

### 4. Measurement ID in Manus eintragen

**Option A: Management UI (Empfohlen)**

1. **Management UI öffnen** (rechts oben in der Chatbox)
2. **Settings → Secrets** navigieren
3. **"Add Secret"** klicken
4. **Key:** `VITE_GA4_MEASUREMENT_ID`
5. **Value:** `G-XXXXXXXXXX` (Ihre Measurement ID)
6. **Save** klicken

**Option B: Manuell (für externe Deployments)**

```bash
# .env
VITE_GA4_MEASUREMENT_ID=G-XXXXXXXXXX
```

### 5. Verifizierung

1. **Website öffnen:** https://your-domain.com
2. **Google Analytics öffnen:** https://analytics.google.com
3. **Realtime** klicken (links im Menü)
4. **Prüfen:** Sie sollten sich selbst als aktiven User sehen

**Hinweis:** Es kann 1-2 Minuten dauern, bis Daten erscheinen.

---

## 📈 Conversion-Events konfigurieren

### 1. Registrierung als Conversion markieren

1. **Google Analytics:** https://analytics.google.com
2. **Admin** → **Events** klicken
3. **Event `sign_up` suchen**
4. **"Mark as conversion"** Toggle aktivieren

### 2. Abonnement-Käufe als Conversion markieren

1. **Event `purchase` suchen**
2. **"Mark as conversion"** Toggle aktivieren

### 3. Checkout-Start als Conversion markieren

1. **Event `begin_checkout` suchen**
2. **"Mark as conversion"** Toggle aktivieren

**Hinweis:** Events erscheinen erst, nachdem sie mindestens einmal getriggert wurden.

---

## 🛒 E-Commerce-Tracking aktivieren

### Enhanced E-Commerce einrichten:

1. **Admin** → **Data Streams** → Ihr Stream
2. **Enhanced Measurement** aktivieren (sollte standardmäßig an sein)
3. **E-commerce purchases** aktivieren

### Getrackte E-Commerce-Daten:

- **Transaction ID** - Eindeutige Transaktions-ID
- **Revenue** - Umsatz pro Transaktion
- **Currency** - Währung (EUR)
- **Items** - Gekaufte Produkte (Subscription-Pläne)
- **Item Category** - Produktkategorie (subscription)
- **Item Variant** - Plan-Intervall (month/year)

---

## 📊 Wichtige Reports

### 1. Realtime Report
**Pfad:** Realtime → Overview

**Zeigt:**
- Aktive User in Echtzeit
- Aktuelle Page Views
- Traffic Sources
- Top Pages

### 2. Acquisition Report
**Pfad:** Reports → Acquisition → Traffic acquisition

**Zeigt:**
- Woher kommen User (Google, Direct, Social, Referral)
- Conversion-Rate pro Quelle
- User-Engagement pro Quelle

### 3. Engagement Report
**Pfad:** Reports → Engagement → Events

**Zeigt:**
- Alle Custom Events (Registrierung, Käufe, etc.)
- Event-Count
- Conversion-Rate

### 4. Monetization Report
**Pfad:** Reports → Monetization → Ecommerce purchases

**Zeigt:**
- Gesamtumsatz
- Transaktionen
- Durchschnittlicher Bestellwert
- Top-Produkte (Subscription-Pläne)

### 5. User Report
**Pfad:** Reports → User → Demographics

**Zeigt:**
- Alter & Geschlecht (wenn verfügbar)
- Interessen
- Geräte & Browser
- Standorte

---

## 🎯 Custom Dimensions & Metrics

### User-Properties konfigurieren:

1. **Admin** → **Custom Definitions** → **Custom Dimensions**
2. **Create custom dimension** klicken

**Empfohlene Dimensions:**

| Dimension Name | User Property | Scope |
|----------------|---------------|-------|
| User Role | role | User |
| Subscription Plan | subscription_plan | User |
| Risk Level | risk_level | Event |

### Beispiel-Konfiguration:

```
Dimension name: User Role
User property: role
Scope: User
Description: Admin or regular user
```

---

## 📱 Tracking-Implementierung

### Automatisches Tracking (bereits implementiert):

**In `client/index.html`:**
```html
<!-- Google Analytics 4 -->
<script async src="https://www.googletagmanager.com/gtag/js?id=%VITE_GA4_MEASUREMENT_ID%"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', '%VITE_GA4_MEASUREMENT_ID%');
</script>
```

### Custom Event Tracking (bereits implementiert):

**In `client/src/lib/analytics.ts`:**

```typescript
import { trackRegistration, trackSubscriptionPurchase } from '@/lib/analytics';

// Registrierung tracken
trackRegistration(userId, 'oauth');

// Abonnement-Kauf tracken
trackSubscriptionPurchase({
  transactionId: 'sub_123',
  value: 99.00,
  currency: 'EUR',
  planName: 'Professional Plan',
  planInterval: 'month',
});
```

### Integration in Komponenten:

**Beispiel: Pricing-Page**

```typescript
import { trackCheckoutStart } from '@/lib/analytics';

function handleSelectPlan(plan: Plan) {
  // Track checkout start
  trackCheckoutStart({
    planName: plan.name,
    value: plan.price,
    currency: 'EUR',
  });
  
  // Redirect to Stripe Checkout
  window.location.href = checkoutUrl;
}
```

---

## 🔒 Datenschutz & DSGVO

### Cookie-Consent implementieren:

**Wichtig:** GA4 setzt Cookies, daher ist ein Cookie-Banner nötig (DSGVO).

**Empfohlene Lösung:** Cookie-Consent-Banner

```bash
pnpm add react-cookie-consent
```

**Beispiel-Integration:**

```tsx
import CookieConsent from "react-cookie-consent";

<CookieConsent
  location="bottom"
  buttonText="Akzeptieren"
  declineButtonText="Ablehnen"
  enableDeclineButton
  onAccept={() => {
    // Enable GA4
    window.gtag('consent', 'update', {
      analytics_storage: 'granted'
    });
  }}
  onDecline={() => {
    // Disable GA4
    window.gtag('consent', 'update', {
      analytics_storage: 'denied'
    });
  }}
>
  Diese Website verwendet Cookies für Analytics.
</CookieConsent>
```

### IP-Anonymisierung:

**Bereits konfiguriert in GA4:**
- GA4 anonymisiert IPs standardmäßig (keine zusätzliche Konfiguration nötig)

### Datenschutzerklärung aktualisieren:

**Hinzufügen:**
- Verwendung von Google Analytics 4
- Zweck: User-Behavior-Analyse
- Datenarten: IP-Adresse (anonymisiert), Browser, Gerät, Standort
- Speicherdauer: 14 Monate (GA4-Standard)
- Opt-Out-Möglichkeit: https://tools.google.com/dlpage/gaoptout

---

## 📊 Wichtige Metriken

### Acquisition Metriken:
- **Users** - Anzahl eindeutiger Besucher
- **New Users** - Erstbesucher
- **Sessions** - Anzahl Sitzungen
- **Bounce Rate** - Absprungrate
- **Average Session Duration** - Durchschnittliche Sitzungsdauer

### Engagement Metriken:
- **Event Count** - Anzahl Events
- **Conversions** - Anzahl Conversions
- **Conversion Rate** - Conversion-Rate

### E-Commerce Metriken:
- **Total Revenue** - Gesamtumsatz
- **Transactions** - Anzahl Transaktionen
- **Average Purchase Revenue** - Durchschnittlicher Bestellwert
- **Purchase-to-Detail Rate** - Kaufrate

---

## 🎯 Conversion-Funnel

### Typischer User-Journey:

1. **Landing Page** → `page_view`
2. **Pricing Page** → `page_view`
3. **Plan auswählen** → `begin_checkout`
4. **Stripe Checkout** → (extern)
5. **Abonnement abgeschlossen** → `purchase` + `sign_up`
6. **Dashboard** → `page_view`

### Funnel in GA4 erstellen:

1. **Explore** → **Funnel exploration**
2. **Schritte hinzufügen:**
   - Step 1: `page_view` (path contains `/pricing`)
   - Step 2: `begin_checkout`
   - Step 3: `purchase`
3. **Run** klicken

**Ergebnis:** Sehen Sie, wo User abspringen!

---

## 🚨 Häufige Probleme

### 1. "Keine Daten in GA4"

**Lösung:**
- Warten Sie 24-48 Stunden (erste Daten brauchen Zeit)
- Prüfen Sie Realtime-Report (zeigt sofort Daten)
- Prüfen Sie Measurement ID (korrekt eingetragen?)
- Prüfen Sie Browser-Console auf Fehler

### 2. "Events werden nicht getrackt"

**Lösung:**
- Öffnen Sie Browser-Console
- Prüfen Sie, ob `gtag` definiert ist: `typeof window.gtag`
- Prüfen Sie Network-Tab auf `google-analytics.com/g/collect` Requests
- Prüfen Sie, ob Adblocker aktiv ist

### 3. "Conversion-Events erscheinen nicht"

**Lösung:**
- Events müssen mindestens 1x getriggert werden
- Warten Sie 24 Stunden nach erstem Trigger
- Prüfen Sie Realtime → Events (zeigt sofort)

---

## 📈 Optimierungs-Tipps

### 1. Ziele setzen

**Beispiel-Ziele:**
- 1.000 neue User/Monat
- 5% Conversion-Rate (Visitor → Subscriber)
- 50% Traffic von Google Organic

### 2. A/B-Tests durchführen

**Beispiel:**
- Variante A: Monatliche Preise prominent
- Variante B: Jährliche Preise prominent
- Metrik: Conversion-Rate

### 3. Traffic-Quellen optimieren

**Analyse:**
- Welche Quelle hat höchste Conversion-Rate?
- Welche Quelle hat niedrigste Bounce-Rate?
- Wo sollten Sie mehr Marketing-Budget investieren?

---

## ✅ Checkliste: GA4-Setup

- [ ] Google Analytics 4 Property erstellt
- [ ] Datenstream für Website erstellt
- [ ] Measurement ID kopiert
- [ ] `VITE_GA4_MEASUREMENT_ID` in Management UI eingetragen
- [ ] Website geöffnet und in Realtime-Report verifiziert
- [ ] Conversion-Events markiert (`sign_up`, `purchase`, `begin_checkout`)
- [ ] E-Commerce-Tracking aktiviert
- [ ] Custom Dimensions erstellt (User Role, Subscription Plan)
- [ ] Cookie-Consent-Banner implementiert (DSGVO)
- [ ] Datenschutzerklärung aktualisiert
- [ ] Funnel-Report erstellt
- [ ] Erste Test-Conversion durchgeführt

---

## 📞 Support

### Google Analytics Support:
- **Hilfe:** https://support.google.com/analytics
- **Community:** https://www.en.advertisercommunity.com/t5/Google-Analytics/ct-p/Google_Analytics

### Manus Support:
- **Feedback:** https://help.manus.im

---

**Status:** 🟢 GA4 Integration bereit  
**Empfehlung:** Measurement ID eintragen und 24h warten für erste Reports
