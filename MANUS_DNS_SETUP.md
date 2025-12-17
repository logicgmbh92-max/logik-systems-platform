# 🚀 Manus Go-Live: DNS-Konfiguration für www.logik-systems.com

## ✅ **Ein-Klick-Deployment über Manus**

Diese Anleitung zeigt Ihnen, wie Sie Ihre LOGIK SYSTEMS Plattform in **5 Minuten** über Manus live schalten.

---

## 📋 **Schritt 1: Publish auf Manus**

### **In der Manus Management UI:**

1. **Öffnen Sie die Management UI** (rechtes Panel)
2. **Klicken Sie auf "Publish"** (oben rechts im Header)
3. **Warten Sie ~30 Sekunden** bis Deployment abgeschlossen ist
4. **Notieren Sie sich die Manus-URL**: `https://xyz.manus.space`

✅ **Ihre Plattform ist jetzt LIVE auf Manus!**

---

## 📋 **Schritt 2: Custom Domain verbinden**

### **2.1 Manus Domain-Einstellungen öffnen:**

1. **Management UI → Settings → Domains**
2. **Klicken Sie auf "Add Domain"**
3. **Geben Sie ein:** `www.logik-systems.com`
4. **Klicken Sie auf "Save"**

### **2.2 DNS-Einträge von Manus kopieren:**

Manus zeigt Ihnen jetzt die DNS-Einträge, die Sie setzen müssen:

```
A-Record:
Name: @
Type: A
Value: [Manus-IP-Adresse]
TTL: 3600

CNAME-Record:
Name: www
Type: CNAME
Value: xyz.manus.space
TTL: 3600
```

---

## 📋 **Schritt 3: DNS-Einträge bei Ihrem Domain-Provider setzen**

### **Wo ist Ihre Domain registriert?**

Loggen Sie sich bei Ihrem Domain-Provider ein (z.B. IONOS, Strato, GoDaddy, Namecheap).

### **3.1 A-Record setzen:**

1. **Gehen Sie zu DNS-Einstellungen**
2. **Fügen Sie neuen A-Record hinzu:**
   - **Name/Host:** `@` (oder leer lassen)
   - **Type:** `A`
   - **Value/Points to:** `[Manus-IP von Schritt 2.2]`
   - **TTL:** `3600` (1 Stunde)

### **3.2 CNAME-Record setzen:**

1. **Fügen Sie neuen CNAME-Record hinzu:**
   - **Name/Host:** `www`
   - **Type:** `CNAME`
   - **Value/Points to:** `[xyz.manus.space von Schritt 2.2]`
   - **TTL:** `3600` (1 Stunde)

### **3.3 Alte Hetzner-Einträge löschen (WICHTIG!):**

⚠️ **Löschen Sie alle alten DNS-Einträge für:**
- `@` (Root-Domain)
- `www`
- Alte A-Records zu `46.224.32.137` (Hetzner)

---

## 📋 **Schritt 4: DNS-Propagation abwarten**

### **Wie lange dauert es?**

- **Minimum:** 5-10 Minuten
- **Maximum:** 24-48 Stunden (selten)
- **Durchschnitt:** 30-60 Minuten

### **DNS-Propagation prüfen:**

**Online-Tools:**
- https://dnschecker.org
- https://www.whatsmydns.net

**Eingabe:**
- Domain: `www.logik-systems.com`
- Record Type: `A` und `CNAME`

✅ **Wenn weltweit grüne Häkchen erscheinen → DNS ist propagiert!**

---

## 📋 **Schritt 5: SSL-Zertifikat verifizieren**

### **Automatische SSL-Aktivierung:**

Manus aktiviert **automatisch** ein Let's Encrypt SSL-Zertifikat, sobald:
1. DNS-Einträge korrekt gesetzt sind
2. DNS-Propagation abgeschlossen ist
3. Domain auf Manus zeigt

### **SSL-Status prüfen:**

1. **Öffnen Sie:** https://www.logik-systems.com
2. **Prüfen Sie das Schloss-Symbol** in der Browserleiste
3. **Klicken Sie auf das Schloss** → "Verbindung ist sicher"

✅ **SSL-Zertifikat ist aktiv!**

---

## 🎯 **Checkliste: Go-Live abgeschlossen**

- [ ] Manus "Publish" geklickt
- [ ] Domain in Manus Settings hinzugefügt
- [ ] DNS A-Record gesetzt
- [ ] DNS CNAME-Record gesetzt
- [ ] Alte Hetzner-DNS-Einträge gelöscht
- [ ] DNS-Propagation abgewartet (30-60 Min)
- [ ] https://www.logik-systems.com öffnet sich
- [ ] SSL-Zertifikat ist aktiv (grünes Schloss)
- [ ] Alle Seiten funktionieren
- [ ] Dashboard erreichbar
- [ ] AGI-Systeme laufen

---

## 🚀 **Nach dem Go-Live: Nächste Schritte**

### **1. Stripe Live-Keys aktivieren:**
- Management UI → Settings → Secrets
- `STRIPE_SECRET_KEY` (Live-Key)
- `STRIPE_PUBLISHABLE_KEY` (Live-Key)
- `STRIPE_WEBHOOK_SECRET` (Live-Webhook)

### **2. Google Analytics aktivieren:**
- `VITE_GA4_MEASUREMENT_ID` setzen

### **3. Intercom Live-Chat aktivieren:**
- `VITE_INTERCOM_APP_ID` setzen

### **4. Mailchimp Newsletter aktivieren:**
- `MAILCHIMP_API_KEY` setzen
- `MAILCHIMP_AUDIENCE_ID` setzen

### **5. Erste Marketing-Kampagne starten:**
- LinkedIn Ads
- Google Ads
- Content Marketing

---

## ❓ **Häufige Probleme & Lösungen**

### **Problem 1: "DNS_PROBE_FINISHED_NXDOMAIN"**

**Lösung:**
- DNS-Einträge noch nicht propagiert
- Warten Sie weitere 30 Minuten
- Prüfen Sie DNS mit dnschecker.org

### **Problem 2: "Verbindung nicht sicher" (SSL-Fehler)**

**Lösung:**
- SSL-Zertifikat wird noch generiert
- Warten Sie 5-10 Minuten nach DNS-Propagation
- Manus aktiviert SSL automatisch

### **Problem 3: Seite zeigt noch Hetzner-Server**

**Lösung:**
- Alte DNS-Einträge noch im Cache
- Löschen Sie Browser-Cache
- Versuchen Sie Inkognito-Modus
- Warten Sie weitere 30 Minuten

### **Problem 4: www.logik-systems.com funktioniert nicht**

**Lösung:**
- Prüfen Sie CNAME-Record für `www`
- Muss auf `xyz.manus.space` zeigen
- Nicht auf Hetzner-IP

---

## 📞 **Support**

### **Bei technischen Problemen:**

1. **Manus Support:** https://help.manus.im
2. **DNS-Provider Support:** Kontaktieren Sie Ihren Domain-Registrar
3. **LOGIK SYSTEMS Dokumentation:** Siehe andere MD-Dateien im Projekt

---

## 🎉 **Glückwunsch!**

Ihre LOGIK SYSTEMS EU AI Act Compliance Plattform ist jetzt LIVE auf **www.logik-systems.com**!

**Nächster Schritt:** Kunden gewinnen und Cashflow aufbauen! 💰

---

**Erstellt am:** 15. Dezember 2024  
**Version:** 1.0.0  
**Status:** Production-Ready ✅
