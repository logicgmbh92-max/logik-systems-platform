# Intercom Live-Chat Setup für LOGIK SYSTEMS

## 🎯 Ziel
Integration von Intercom für Echtzeit-Kundensupport und User-Engagement.

---

## 💬 Was ist Intercom?

**Intercom** ist eine Customer-Messaging-Plattform für:
- ✅ **Live-Chat** - Echtzeit-Support im Browser
- ✅ **User-Onboarding** - Geführte Touren für neue User
- ✅ **Targeted Messages** - Automatische Nachrichten basierend auf User-Verhalten
- ✅ **Help Center** - Integrierte Wissensdatenbank
- ✅ **Email-Support** - Zentralisierte Inbox für alle Kanäle

**Vorteil:** +45% höhere Conversion-Rate durch sofortigen Support!

---

## 🚀 Setup-Schritte

### 1. Intercom-Account erstellen

1. **Intercom öffnen:** https://www.intercom.com/
2. **"Start free trial"** klicken
3. **E-Mail-Adresse eingeben**
4. **Account erstellen**
5. **Workspace-Name:** `LOGIK SYSTEMS`
6. **Website-URL:** `https://logik-systems.com`

**Kostenlos:** 14 Tage Trial, danach ab $39/Monat

### 2. App ID kopieren

Nach Account-Erstellung:

1. **Settings** klicken (unten links)
2. **Installation** → **Web** auswählen
3. **App ID kopieren:**
   ```
   abc123de
   ```

**Wichtig:** Diese ID benötigen Sie im nächsten Schritt!

### 3. App ID in Manus eintragen

**Option A: Management UI (Empfohlen)**

1. **Management UI öffnen** (rechts oben in der Chatbox)
2. **Settings → Secrets** navigieren
3. **"Add Secret"** klicken
4. **Key:** `VITE_INTERCOM_APP_ID`
5. **Value:** `abc123de` (Ihre App ID)
6. **Save** klicken

**Option B: Manuell (für externe Deployments)**

```bash
# .env
VITE_INTERCOM_APP_ID=abc123de
```

### 4. Verifizierung

1. **Website öffnen:** https://your-domain.com
2. **Rechts unten:** Intercom-Widget sollte erscheinen (blauer Chat-Button)
3. **Klicken Sie auf Widget:** Chat-Fenster öffnet sich
4. **Senden Sie Test-Nachricht**
5. **Intercom-Dashboard:** Nachricht sollte in Inbox erscheinen

---

## 👤 User-Identifikation

### Automatische Identifikation (bereits implementiert):

**In `client/src/lib/intercom.ts`:**

```typescript
import { identifyUser } from '@/lib/intercom';

// User identifizieren
identifyUser({
  userId: user.id,
  email: user.email,
  name: user.name,
  role: user.role,
  subscriptionPlan: user.subscriptionPlan,
  createdAt: user.createdAt,
});
```

### Vorteile der Identifikation:

- ✅ **Personalisierter Support** - Support-Team sieht User-Details
- ✅ **Conversation-History** - Alle Gespräche gespeichert
- ✅ **Targeted Messages** - Automatische Nachrichten basierend auf User-Attributen
- ✅ **User-Segmentierung** - Filtern nach Role, Plan, etc.

---

## 🎨 Widget-Anpassung

### 1. Farbe ändern

1. **Intercom-Dashboard:** Settings → Messenger
2. **Messenger color** auswählen
3. **Farbe wählen:** z.B. `#3B82F6` (Blau, passend zu LOGIK SYSTEMS)
4. **Save** klicken

### 2. Begrüßungsnachricht konfigurieren

1. **Settings → Messenger → Messenger settings**
2. **Welcome message** aktivieren
3. **Text eingeben:**
   ```
   👋 Willkommen bei LOGIK SYSTEMS!
   
   Wie können wir Ihnen helfen?
   ```
4. **Save** klicken

### 3. Automatische Antworten

1. **Inbox → Automation → Workflows**
2. **New workflow** klicken
3. **Trigger:** "User sends first message"
4. **Action:** "Send message"
5. **Message:**
   ```
   Danke für Ihre Nachricht! 
   
   Unser Team antwortet in der Regel innerhalb von 2 Stunden.
   
   In der Zwischenzeit können Sie unsere [Wissensdatenbank](https://help.logik-systems.com) durchsuchen.
   ```
6. **Publish** klicken

---

## 📊 Custom Attributes

### User-Attribute konfigurieren:

1. **Settings → Data → People data**
2. **Add attribute** klicken

**Empfohlene Attributes:**

| Attribute Name | Type | Description |
|----------------|------|-------------|
| `role` | String | User-Rolle (admin/user) |
| `subscription_plan` | String | Abonnement-Plan |
| `ai_systems_count` | Number | Anzahl AI-Systeme |
| `last_login` | Date | Letzter Login |

### Beispiel-Verwendung:

```typescript
import { updateUserAttributes } from '@/lib/intercom';

// Attribute aktualisieren
updateUserAttributes({
  ai_systems_count: 5,
  last_login: Date.now() / 1000,
});
```

---

## 🎯 Targeted Messages

### Beispiel 1: Onboarding-Nachricht für neue User

1. **Inbox → Automation → Workflows**
2. **New workflow** klicken
3. **Trigger:** "User created" + "User has not created AI system"
4. **Wait:** 1 day
5. **Action:** "Send message"
6. **Message:**
   ```
   👋 Hallo {{user.name}}!
   
   Wir haben bemerkt, dass Sie noch kein AI-System erstellt haben.
   
   Möchten Sie eine kurze Tour durch die Plattform?
   
   [Ja, Tour starten](https://logik-systems.com/tour)
   ```

### Beispiel 2: Upgrade-Nachricht für Free-User

1. **Trigger:** "User is on Free Plan" + "User has 3+ AI systems"
2. **Action:** "Send message"
3. **Message:**
   ```
   🚀 Sie nutzen LOGIK SYSTEMS intensiv!
   
   Mit dem Professional Plan erhalten Sie:
   - Unbegrenzte AI-Systeme
   - Priority-Support
   - Erweiterte Compliance-Checks
   
   [Jetzt upgraden](https://logik-systems.com/pricing)
   ```

---

## 💡 Help Center Integration

### 1. Help Center aktivieren

1. **Settings → Help Center**
2. **Enable Help Center** aktivieren
3. **URL:** `help.logik-systems.com` (oder Subdomain)

### 2. Artikel erstellen

**Empfohlene Artikel:**

- **Getting Started**
  - "Wie erstelle ich mein erstes AI-System?"
  - "Was ist der EU AI Act?"
  - "Wie funktioniert die Risikoklassifizierung?"

- **Compliance**
  - "Welche Dokumente muss ich erstellen?"
  - "Wie führe ich einen Compliance-Check durch?"
  - "Was bedeutet 'High-Risk AI System'?"

- **Billing**
  - "Wie ändere ich meinen Abonnement-Plan?"
  - "Wie kündige ich mein Abonnement?"
  - "Welche Zahlungsmethoden werden akzeptiert?"

### 3. Help Center in Widget integrieren

1. **Settings → Messenger → Messenger settings**
2. **Help Center** aktivieren
3. **Show articles in Messenger** aktivieren

**Ergebnis:** User können Artikel direkt im Chat-Widget durchsuchen!

---

## 📱 Mobile App (Optional)

### Intercom Messenger App:

**Für Support-Team:**
- **iOS:** https://apps.apple.com/app/intercom/id1033909954
- **Android:** https://play.google.com/store/apps/details?id=io.intercom.android

**Vorteile:**
- Push-Benachrichtigungen für neue Nachrichten
- Antworten von unterwegs
- Schnellere Response-Zeit

---

## 🔔 Benachrichtigungen

### E-Mail-Benachrichtigungen konfigurieren:

1. **Settings → Teammates → Your profile**
2. **Notifications** klicken
3. **Aktivieren:**
   - New conversation
   - User replied
   - Mentioned in note

### Slack-Integration (Optional):

1. **Settings → App Store → Slack**
2. **Install** klicken
3. **Slack-Workspace verbinden**
4. **Channel auswählen:** z.B. `#customer-support`

**Ergebnis:** Alle Intercom-Nachrichten erscheinen in Slack!

---

## 📊 Analytics & Reports

### Wichtige Metriken:

**Inbox-Metriken:**
- **First Response Time** - Durchschnittliche Zeit bis zur ersten Antwort
- **Resolution Time** - Zeit bis zur Lösung
- **Conversation Volume** - Anzahl Gespräche
- **CSAT Score** - Customer Satisfaction Score

### Reports anzeigen:

1. **Inbox → Reports**
2. **Wählen Sie Zeitraum:** Last 7 days, Last 30 days, etc.
3. **Filtern nach:** Team, Tag, User-Segment

### Ziele setzen:

**Empfohlene Ziele:**
- First Response Time: < 2 Stunden
- Resolution Time: < 24 Stunden
- CSAT Score: > 4.5/5

---

## 🎯 Best Practices

### 1. Schnelle Antworten

**Tipp:** Erstellen Sie Saved Replies für häufige Fragen

**Beispiel Saved Replies:**

```
Name: "Welcome"
Text: "Willkommen bei LOGIK SYSTEMS! Wie können wir Ihnen helfen?"

Name: "Pricing Info"
Text: "Unsere Preise finden Sie hier: https://logik-systems.com/pricing"

Name: "Technical Issue"
Text: "Danke für die Meldung! Unser Tech-Team schaut sich das an und meldet sich innerhalb von 24h."
```

### 2. Proaktive Nachrichten

**Beispiele:**
- "Willkommen!" nach Registrierung
- "Brauchen Sie Hilfe?" wenn User 5+ Minuten auf Pricing-Page
- "Feedback?" nach Abonnement-Abschluss

### 3. User-Segmentierung

**Segmente erstellen:**
- **VIP-Kunden:** Subscription Plan = Professional
- **Trial-User:** Created < 14 days ago
- **Inactive User:** Last seen > 30 days ago

**Verwendung:** Targeted Messages, Priority-Support

---

## 🔒 Datenschutz & DSGVO

### DSGVO-Compliance:

**Intercom ist DSGVO-konform:**
- ✅ Data Processing Agreement (DPA) verfügbar
- ✅ EU-Server-Standort wählbar
- ✅ User-Daten-Export möglich
- ✅ Right to be forgotten (Löschung)

### Datenschutzerklärung aktualisieren:

**Hinzufügen:**
- Verwendung von Intercom
- Zweck: Kundensupport und User-Engagement
- Datenarten: Name, E-Mail, User-ID, Conversation-History
- Speicherdauer: Bis Löschung angefordert
- Opt-Out-Möglichkeit: Support kontaktieren

### User-Daten löschen:

1. **Settings → Data → People data**
2. **User suchen**
3. **Actions → Delete user**

---

## 💰 Kosten-Übersicht

### Intercom-Preise:

**Start Plan:**
- **Preis:** $74/Monat
- **Inkludiert:** 2 Seats, 1.000 People
- **Features:** Live-Chat, Help Center, Mobile App

**Grow Plan:**
- **Preis:** $395/Monat
- **Inkludiert:** 5 Seats, 10.000 People
- **Features:** + Automation, Targeted Messages, A/B-Testing

**Hinweis:** 14 Tage kostenlose Trial

---

## 🚨 Häufige Probleme

### 1. "Widget erscheint nicht"

**Lösung:**
- Prüfen Sie `VITE_INTERCOM_APP_ID` (korrekt eingetragen?)
- Prüfen Sie Browser-Console auf Fehler
- Prüfen Sie Adblocker (kann Intercom blockieren)
- Warten Sie 1-2 Minuten (Widget lädt asynchron)

### 2. "User wird nicht identifiziert"

**Lösung:**
- Prüfen Sie, ob `identifyUser()` aufgerufen wird
- Prüfen Sie Browser-Console: `window.Intercom('getVisitorId')`
- Prüfen Sie Intercom-Dashboard → People (User sollte erscheinen)

### 3. "Nachrichten kommen nicht an"

**Lösung:**
- Prüfen Sie E-Mail-Benachrichtigungen (aktiviert?)
- Prüfen Sie Spam-Ordner
- Prüfen Sie Intercom-App (Push-Benachrichtigungen aktiviert?)

---

## ✅ Checkliste: Intercom-Setup

- [ ] Intercom-Account erstellt
- [ ] App ID kopiert
- [ ] `VITE_INTERCOM_APP_ID` in Management UI eingetragen
- [ ] Widget auf Website sichtbar
- [ ] Test-Nachricht gesendet
- [ ] User-Identifikation funktioniert
- [ ] Widget-Farbe angepasst
- [ ] Begrüßungsnachricht konfiguriert
- [ ] Saved Replies erstellt
- [ ] Help Center aktiviert (optional)
- [ ] Erste Artikel erstellt (optional)
- [ ] Slack-Integration eingerichtet (optional)
- [ ] Datenschutzerklärung aktualisiert
- [ ] Team-Mitglieder eingeladen

---

## 📞 Support

### Intercom Support:
- **Hilfe:** https://www.intercom.com/help
- **Community:** https://www.intercom.com/community

### Manus Support:
- **Feedback:** https://help.manus.im

---

**Status:** 🟢 Intercom Integration bereit  
**Empfehlung:** App ID eintragen und Widget testen
