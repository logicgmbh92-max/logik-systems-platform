# 🚀 MANUS DEPLOYMENT GUIDE

## LOGIK SYSTEMS - EU AI Act Compliance Platform

Diese Dokumentation beschreibt das vollständige Deployment der **LOGIK SYSTEMS Platform** ausschließlich über **Manus Hosting**.

---

## ✅ WARUM MANUS HOSTING?

Manus bietet integriertes Hosting mit folgenden Vorteilen:

- ✅ **Automatisches Deployment** - Kein manueller Server-Setup erforderlich
- ✅ **Integrierte Domain-Verwaltung** - Domains direkt in Manus kaufen und verwalten
- ✅ **Automatisches SSL** - HTTPS-Zertifikate werden automatisch generiert
- ✅ **Skalierung** - Automatische Skalierung bei Traffic-Spitzen
- ✅ **Backups** - Automatische Checkpoints und Rollback-Funktionalität
- ✅ **Monitoring** - Integriertes Dashboard für Logs und Metriken
- ✅ **Keine Server-Wartung** - Manus kümmert sich um Updates und Sicherheit

---

## 📋 DEPLOYMENT-PROZESS

### Schritt 1: Checkpoint erstellen

Bevor Sie deployen, erstellen Sie einen Checkpoint:

1. Öffnen Sie das Manus Management UI
2. Stellen Sie sicher, dass alle Änderungen committed sind
3. Klicken Sie auf "Save Checkpoint" im Chatbox
4. Geben Sie eine aussagekräftige Beschreibung ein

### Schritt 2: Publish Button klicken

1. Öffnen Sie das Manus Management UI (rechtes Panel)
2. Klicken Sie auf den **"Publish"** Button im Header (oben rechts)
3. Die Plattform wird automatisch deployed
4. Sie erhalten eine automatisch generierte Domain: `*.manus.space`

### Schritt 3: Custom Domain konfigurieren (Optional)

#### Option A: Domain in Manus kaufen

1. Öffnen Sie Management UI → **Settings** → **Domains**
2. Klicken Sie auf "Purchase Domain"
3. Suchen Sie nach Ihrer Wunsch-Domain (z.B. `sk-compliance.de`)
4. Schließen Sie den Kaufprozess ab
5. Die Domain wird automatisch mit Ihrer App verbunden
6. SSL-Zertifikat wird automatisch generiert

#### Option B: Externe Domain verbinden

1. Öffnen Sie Management UI → **Settings** → **Domains**
2. Klicken Sie auf "Add Custom Domain"
3. Geben Sie Ihre Domain ein (z.B. `sk-compliance.de`)
4. Fügen Sie die DNS-Records bei Ihrem Domain-Provider hinzu:

**DNS-Konfiguration:**

```
Type: A
Name: @
Value: [Manus IP-Adresse - wird im UI angezeigt]
TTL: 3600

Type: A
Name: www
Value: [Manus IP-Adresse - wird im UI angezeigt]
TTL: 3600

Type: CAA (optional, für SSL)
Name: @
Value: 0 issue "letsencrypt.org"
TTL: 3600
```

5. Warten Sie auf DNS-Propagation (10-60 Minuten)
6. SSL-Zertifikat wird automatisch generiert

---

## 🔧 ENVIRONMENT VARIABLES

Alle Environment Variables werden über das Manus Management UI verwaltet:

### System-Variablen (automatisch konfiguriert)

Diese Variablen sind bereits vorkonfiguriert und müssen nicht geändert werden:

- `DATABASE_URL` - MySQL/TiDB Verbindung
- `JWT_SECRET` - Session Cookie Signing
- `VITE_APP_ID` - Manus OAuth Application ID
- `OAUTH_SERVER_URL` - Manus OAuth Backend
- `VITE_OAUTH_PORTAL_URL` - Manus Login Portal
- `OWNER_OPEN_ID`, `OWNER_NAME` - Owner Info
- `BUILT_IN_FORGE_API_URL` - Manus APIs
- `BUILT_IN_FORGE_API_KEY` - API Token (Server)
- `VITE_FRONTEND_FORGE_API_KEY` - API Token (Frontend)

### Stripe-Konfiguration

Stripe ist bereits konfiguriert mit Live-Keys:

- `STRIPE_SECRET_KEY` - Live Secret Key
- `VITE_STRIPE_PUBLISHABLE_KEY` - Live Publishable Key
- `STRIPE_WEBHOOK_SECRET` - Webhook Secret
- `STRIPE_PRICE_*` - Alle Price IDs für 4 Pläne

**Webhook URL:** `https://[ihre-domain]/api/stripe/webhook`

Die Webhook-URL ist bereits in Stripe konfiguriert und funktioniert automatisch.

### Weitere Variablen

- `RESEND_API_KEY` - Email-Versand (bereits konfiguriert)
- `WISE_API_TOKEN` - Auszahlungen (bereits konfiguriert)
- `VITE_APP_TITLE` - Website-Titel
- `VITE_APP_LOGO` - Logo-URL

**Variablen ändern:**
1. Management UI → **Settings** → **Secrets**
2. Bestehende Variablen anzeigen/bearbeiten/löschen
3. Neue Variablen über Chat hinzufügen (mit `webdev_request_secrets`)

---

## 📊 MONITORING & MANAGEMENT

### Management UI Panels

#### 1. Preview Panel
- Live-Vorschau der Website
- Visual Editor für Design-Änderungen
- Persistente Login-States

#### 2. Code Panel
- Vollständiger Dateibaum
- Download aller Dateien
- Code-Bearbeitung

#### 3. Dashboard Panel
- Status-Monitor
- Sichtbarkeits-Kontrolle
- Analytics (UV/PV)
- Traffic-Statistiken

#### 4. Database Panel
- CRUD-Interface für alle Tabellen
- SQL-Query-Ausführung
- Datenbank-Verbindungsinfo (mit SSL)

#### 5. Settings Panel

**General:**
- Website-Name ändern
- Sichtbarkeit (Public/Private)
- Favicon-Verwaltung

**Domains:**
- Auto-generierte Domain bearbeiten
- Custom Domains hinzufügen
- Domains kaufen
- DNS-Konfiguration

**Notifications:**
- Push-Benachrichtigungen konfigurieren
- Notification-API-Einstellungen

**Secrets:**
- Environment Variables anzeigen
- Variablen bearbeiten/löschen
- Neue Secrets hinzufügen

---

## 🔄 UPDATES & ROLLBACKS

### Updates deployen

1. Änderungen im Code vornehmen
2. Checkpoint erstellen (mit Beschreibung)
3. Publish Button klicken
4. Automatisches Deployment startet

### Rollback durchführen

Falls ein Update Probleme verursacht:

1. Management UI → Checkpoint-Liste
2. Älteren Checkpoint auswählen
3. "Rollback" Button klicken
4. System wird auf vorherigen Stand zurückgesetzt

---

## 🎯 STRIPE LIVE-MODE

Die Plattform ist bereits für Stripe Live-Mode konfiguriert:

### Produktions-Zahlungen testen

1. Management UI → **Settings** → **Payment**
2. Promo-Code für Tests generieren
3. Checkout-Flow mit echter Kreditkarte testen
4. **WICHTIG:** Verwenden Sie die deployed Domain (nicht localhost)

### Webhook-Konfiguration

Der Webhook ist bereits konfiguriert:
- URL: `https://logikaiact-7dvrvsuw.manus.space/api/stripe/webhook`
- Events: Alle Payment-Events aktiviert
- Status: ✅ Aktiv

---

## 🚀 AGI-SYSTEME

Die 8-köpfige AGI Schwarm-Intelligenz ist automatisch aktiv:

1. **Strategic Brain** - Globale Entscheidungsfindung
2. **Revenue Optimizer** - Cashflow-Maximierung  
3. **Market Expander** - Marktdurchdringung
4. **Lead Hunter** - Kundenakquise
5. **Content Multiplier** - Content-Erzeugung
6. **Self-Healer** - Systemstabilität
7. **Investor Attractor** - Funding-Automatisierung
8. **Growth Accelerator** - Skalierung

**AGI Dashboards:**
- `/admin/autonomous-control` - AGI Control Center
- `/admin/revenue-milestone` - Revenue Tracking
- `/admin/automation-control` - Automation Status
- `/admin/lead-intelligence` - Lead Scoring

---

## 📞 SUPPORT

Bei Problemen:

1. **Logs prüfen:** Management UI → Dashboard → Logs
2. **Status prüfen:** Management UI → Dashboard → Status
3. **Rollback:** Vorherigen Checkpoint wiederherstellen
4. **Chat:** Fragen im Manus Chat stellen

---

## ✅ GO-LIVE CHECKLISTE

### Vor dem Go-Live

- [ ] Alle Features getestet
- [ ] Checkpoint erstellt
- [ ] Stripe Live-Keys konfiguriert
- [ ] Stripe Webhook getestet
- [ ] Custom Domain konfiguriert (optional)
- [ ] DNS-Records gesetzt (bei externer Domain)
- [ ] SSL-Zertifikat aktiv

### Nach dem Go-Live

- [ ] Homepage erreichbar
- [ ] Pricing-Page funktioniert
- [ ] Stripe-Checkout funktioniert
- [ ] Test-Zahlung durchgeführt
- [ ] AGI-Dashboards erreichbar
- [ ] Email-Versand funktioniert
- [ ] Analytics aktiv

---

## 🎉 FERTIG!

Ihre LOGIK SYSTEMS Platform ist jetzt live auf Manus Hosting mit:

- ✅ Automatischem Deployment
- ✅ Integriertem Hosting
- ✅ SSL-Zertifikaten
- ✅ Domain-Verwaltung
- ✅ Stripe Live-Mode
- ✅ 8-köpfiger AGI
- ✅ Automatischen Backups
- ✅ Monitoring & Analytics

**Keine Server-Wartung erforderlich - Manus kümmert sich um alles!** 🚀
