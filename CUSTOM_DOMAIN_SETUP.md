# Custom-Domain Setup für LOGIK SYSTEMS

## 🎯 Ziel
Verbindung einer eigenen Domain (z.B. `logik-systems.com`) mit der Manus-gehosteten Plattform.

---

## 🌐 Warum eine Custom-Domain?

**Vorteile:**
- ✅ Professionelles Branding (`logik-systems.com` statt `xyz.manus.space`)
- ✅ Besseres SEO-Ranking
- ✅ Höheres Vertrauen bei Kunden
- ✅ Eigene E-Mail-Adressen möglich (`info@logik-systems.com`)
- ✅ Automatische SSL-Zertifikate (HTTPS)

**Aktuell:**
- Ihre Website läuft unter: `https://xyz.manus.space`

**Nach Setup:**
- Ihre Website läuft unter: `https://logik-systems.com`

---

## 📋 Option 1: Domain über Manus kaufen (Empfohlen)

### Vorteile:
- ✅ **Einfachste Lösung** - Alles in einem Interface
- ✅ **Automatische DNS-Konfiguration** - Kein manuelles Setup
- ✅ **Automatische SSL-Zertifikate** - HTTPS sofort aktiv
- ✅ **Keine technischen Kenntnisse nötig**

### Schritte:

1. **Management UI öffnen** (rechts oben in der Chatbox)
2. **Settings → Domains** navigieren
3. **"Buy Domain"** klicken
4. **Domain-Namen eingeben:** `logik-systems.com`
5. **Verfügbarkeit prüfen** (falls vergeben, Alternativen probieren)
6. **Domain kaufen** (Preis: ca. 10-15€/Jahr)
7. **Fertig!** 🎉

**Automatisch konfiguriert:**
- DNS-Einträge
- SSL-Zertifikat
- Domain-Weiterleitung (www → non-www)

---

## 📋 Option 2: Eigene Domain verbinden

### Voraussetzungen:
- Sie besitzen bereits eine Domain (z.B. bei GoDaddy, Namecheap, Strato, IONOS)
- Zugriff auf DNS-Einstellungen Ihres Domain-Providers

### Schritte:

#### 1. Manus-Domain-Verbindung initiieren

1. **Management UI → Settings → Domains**
2. **"Connect Custom Domain"** klicken
3. **Domain eingeben:** `logik-systems.com`
4. **"Verify"** klicken

#### 2. DNS-Einträge konfigurieren

Manus zeigt Ihnen die benötigten DNS-Einträge an. Kopieren Sie diese und fügen Sie sie bei Ihrem Domain-Provider hinzu.

**Typische DNS-Einträge:**

```
# A-Record (für Root-Domain)
Type: A
Name: @
Value: 123.456.789.0 (Manus-Server-IP)
TTL: 3600

# CNAME (für www-Subdomain)
Type: CNAME
Name: www
Value: xyz.manus.space
TTL: 3600

# CAA-Record (für SSL-Zertifikate)
Type: CAA
Name: @
Value: 0 issue "letsencrypt.org"
TTL: 3600
```

**Hinweis:** Die genauen Werte werden Ihnen im Management UI angezeigt.

#### 3. DNS-Propagation abwarten

- **Dauer:** 5 Minuten bis 48 Stunden (meist < 1 Stunde)
- **Prüfen:** https://dnschecker.org

#### 4. SSL-Zertifikat aktivieren

- Manus erstellt automatisch ein Let's Encrypt SSL-Zertifikat
- HTTPS wird automatisch aktiviert
- HTTP wird automatisch zu HTTPS weitergeleitet

---

## 🔧 DNS-Konfiguration bei verschiedenen Providern

### GoDaddy

1. **GoDaddy-Dashboard:** https://dcc.godaddy.com/domains
2. **Domain auswählen** → "DNS" → "Manage DNS"
3. **A-Record hinzufügen:**
   - Type: A
   - Name: @
   - Value: [Manus-IP]
   - TTL: 1 Hour
4. **CNAME hinzufügen:**
   - Type: CNAME
   - Name: www
   - Value: [xyz.manus.space]
   - TTL: 1 Hour

### Namecheap

1. **Namecheap-Dashboard:** https://ap.www.namecheap.com/domains/list
2. **Domain auswählen** → "Manage" → "Advanced DNS"
3. **"Add New Record"** klicken
4. **A-Record und CNAME wie oben konfigurieren**

### IONOS (1&1)

1. **IONOS-Dashboard:** https://www.ionos.de/
2. **Domains & SSL** → Domain auswählen
3. **DNS-Einstellungen** → "Bearbeiten"
4. **A-Record und CNAME hinzufügen**

### Strato

1. **Strato-Kunden-Login:** https://www.strato.de/apps/CustomerService
2. **Domainverwaltung** → Domain auswählen
3. **DNS-Verwaltung** → "Bearbeiten"
4. **A-Record und CNAME hinzufügen**

---

## ✅ Verifizierung

### DNS-Propagation prüfen:

```bash
# Terminal (Mac/Linux)
dig logik-systems.com
dig www.logik-systems.com

# Windows (PowerShell)
nslookup logik-systems.com
nslookup www.logik-systems.com
```

**Erwartetes Ergebnis:**
- `logik-systems.com` → Manus-Server-IP
- `www.logik-systems.com` → xyz.manus.space

### Online-Tools:

- **DNS-Checker:** https://dnschecker.org
- **What's My DNS:** https://www.whatsmydns.net
- **DNS-Propagation:** https://dnspropagation.net

### SSL-Zertifikat prüfen:

1. **Browser öffnen:** https://logik-systems.com
2. **Schloss-Symbol klicken** (neben URL)
3. **Zertifikat anzeigen**
4. **Aussteller:** Let's Encrypt

---

## 🔒 SSL/TLS-Konfiguration

### Automatisch konfiguriert:

- ✅ **Let's Encrypt SSL-Zertifikat** (kostenlos)
- ✅ **Automatische Erneuerung** (alle 90 Tage)
- ✅ **HTTP → HTTPS Weiterleitung**
- ✅ **HSTS-Header** (bereits in Helmet konfiguriert)
- ✅ **TLS 1.2 & 1.3** (moderne Verschlüsselung)

### SSL-Test:

- **SSL Labs:** https://www.ssllabs.com/ssltest/
- **Erwartetes Ergebnis:** A+ Rating

---

## 📧 E-Mail-Konfiguration (Optional)

### Eigene E-Mail-Adressen einrichten:

**Option 1: Google Workspace (empfohlen)**
- **Preis:** 6€/Monat pro Nutzer
- **Features:** Gmail, Google Drive, Calendar
- **Setup:** https://workspace.google.com

**Option 2: Microsoft 365**
- **Preis:** 4,20€/Monat pro Nutzer
- **Features:** Outlook, OneDrive, Teams
- **Setup:** https://www.microsoft.com/microsoft-365

**Option 3: Mailgun (nur Versand)**
- **Preis:** Kostenlos bis 5.000 E-Mails/Monat
- **Use-Case:** Transaktionale E-Mails (Rechnungen, Benachrichtigungen)
- **Setup:** https://www.mailgun.com

### DNS-Einträge für E-Mail:

**MX-Records (Mail-Server):**
```
Type: MX
Name: @
Value: mx1.google.com (Beispiel für Google Workspace)
Priority: 10
TTL: 3600
```

**SPF-Record (Spam-Schutz):**
```
Type: TXT
Name: @
Value: v=spf1 include:_spf.google.com ~all
TTL: 3600
```

**DKIM-Record (E-Mail-Authentifizierung):**
```
Type: TXT
Name: google._domainkey
Value: [Von Google Workspace bereitgestellt]
TTL: 3600
```

**DMARC-Record (E-Mail-Policy):**
```
Type: TXT
Name: _dmarc
Value: v=DMARC1; p=quarantine; rua=mailto:dmarc@logik-systems.com
TTL: 3600
```

---

## 🚨 Häufige Probleme

### 1. "DNS-Einträge nicht gefunden"

**Lösung:**
- Warten Sie 1-2 Stunden (DNS-Propagation)
- Prüfen Sie Tippfehler in DNS-Einträgen
- Löschen Sie alte/widersprüchliche DNS-Einträge

### 2. "SSL-Zertifikat ungültig"

**Lösung:**
- Warten Sie 5-10 Minuten nach DNS-Propagation
- Prüfen Sie CAA-Record (muss Let's Encrypt erlauben)
- Kontaktieren Sie Manus-Support

### 3. "www funktioniert nicht"

**Lösung:**
- Prüfen Sie CNAME-Record für `www`
- Stellen Sie sicher, dass CNAME auf `xyz.manus.space` zeigt

### 4. "Domain zeigt alte Website"

**Lösung:**
- Löschen Sie alte A-Records
- Prüfen Sie, ob Domain-Weiterleitung aktiv ist
- Leeren Sie Browser-Cache (Strg+Shift+R)

---

## 📊 Domain-Verwaltung

### Manus Management UI:

**Settings → Domains:**
- ✅ Domain-Status anzeigen
- ✅ SSL-Zertifikat-Status
- ✅ DNS-Einträge anzeigen
- ✅ Domain-Weiterleitung konfigurieren (www → non-www)
- ✅ Subdomain hinzufügen (z.B. `api.logik-systems.com`)

### Subdomain-Beispiele:

```
# API-Subdomain
api.logik-systems.com → Backend-API

# Dashboard-Subdomain
dashboard.logik-systems.com → Admin-Panel

# Docs-Subdomain
docs.logik-systems.com → Dokumentation
```

---

## 💰 Kosten-Übersicht

### Domain-Registrierung:

- **.com:** 10-15€/Jahr
- **.de:** 8-12€/Jahr
- **.io:** 30-40€/Jahr
- **.ai:** 60-80€/Jahr

### SSL-Zertifikat:

- ✅ **Kostenlos** (Let's Encrypt via Manus)

### E-Mail:

- **Google Workspace:** 6€/Monat
- **Microsoft 365:** 4,20€/Monat
- **Mailgun:** Kostenlos (bis 5.000 E-Mails)

---

## 🔄 Domain-Wechsel

Falls Sie später die Domain ändern möchten:

1. **Neue Domain kaufen/verbinden**
2. **DNS-Einträge konfigurieren**
3. **301-Weiterleitung von alter Domain einrichten**
4. **Google Search Console aktualisieren**
5. **Stripe-Webhooks aktualisieren**

---

## ✅ Checkliste: Custom-Domain-Setup

- [ ] Domain gekauft oder Zugriff auf bestehende Domain
- [ ] DNS-Einträge konfiguriert (A-Record, CNAME)
- [ ] DNS-Propagation abgeschlossen (dnschecker.org)
- [ ] SSL-Zertifikat aktiv (HTTPS funktioniert)
- [ ] www-Weiterleitung funktioniert
- [ ] Alte Domain-Weiterleitungen entfernt
- [ ] Browser-Cache geleert
- [ ] Google Search Console aktualisiert (optional)
- [ ] E-Mail-DNS-Einträge konfiguriert (optional)

---

## 📞 Support

### Manus-Support:
- **Feedback:** https://help.manus.im

### Domain-Provider-Support:
- **GoDaddy:** https://www.godaddy.com/help
- **Namecheap:** https://www.namecheap.com/support
- **IONOS:** https://www.ionos.de/hilfe
- **Strato:** https://www.strato.de/faq

---

**Status:** 📝 Bereit für Custom-Domain-Setup  
**Empfehlung:** Option 1 (Domain über Manus kaufen) für einfachste Einrichtung
