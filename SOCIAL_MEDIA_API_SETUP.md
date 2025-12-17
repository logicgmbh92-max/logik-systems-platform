# Social Media API Setup Guide

## Overview

LOGIK SYSTEMS Marketing Automation unterstützt automatische Posts auf LinkedIn und Twitter/X. Diese Anleitung erklärt die Einrichtung der API-Credentials.

---

## 1. LinkedIn API Setup

### Schritt 1: LinkedIn Developer Account

1. Gehen Sie zu [LinkedIn Developer Portal](https://developer.linkedin.com/)
2. Melden Sie sich mit Ihrem LinkedIn-Account an
3. Klicken Sie auf "Create App"

### Schritt 2: App erstellen

- **App Name**: LOGIK SYSTEMS Marketing
- **LinkedIn Page**: Wählen Sie Ihre Unternehmensseite
- **App Logo**: Laden Sie das LOGIK SYSTEMS Logo hoch
- **Legal Agreement**: Akzeptieren Sie die Nutzungsbedingungen

### Schritt 3: API-Berechtigungen

Aktivieren Sie folgende Berechtigungen:
- `r_liteprofile` - Profil lesen
- `r_emailaddress` - E-Mail lesen
- `w_member_social` - Posts erstellen
- `r_organization_social` - Unternehmensseite lesen
- `w_organization_social` - Unternehmensseite posten

### Schritt 4: Credentials kopieren

1. Gehen Sie zu "Auth" Tab
2. Kopieren Sie:
   - **Client ID**: `LINKEDIN_CLIENT_ID`
   - **Client Secret**: `LINKEDIN_CLIENT_SECRET`

### Schritt 5: In Management UI eintragen

1. Öffnen Sie Management UI → Settings → Secrets
2. Fügen Sie hinzu:
   - `LINKEDIN_CLIENT_ID` = Ihre Client ID
   - `LINKEDIN_CLIENT_SECRET` = Ihr Client Secret
   - `LINKEDIN_ACCESS_TOKEN` = (wird nach OAuth generiert)

---

## 2. Twitter/X API Setup

### Schritt 1: Twitter Developer Account

1. Gehen Sie zu [Twitter Developer Portal](https://developer.twitter.com/)
2. Beantragen Sie Developer Access (kann 1-2 Tage dauern)
3. Wählen Sie "Elevated" oder "Basic" Tier

### Schritt 2: App erstellen

1. Klicken Sie auf "Create Project"
2. Wählen Sie "Production"
3. Geben Sie einen Namen ein: "LOGIK SYSTEMS Marketing"

### Schritt 3: API Keys generieren

1. Gehen Sie zu "Keys and Tokens"
2. Generieren Sie:
   - **API Key**: `TWITTER_API_KEY`
   - **API Secret**: `TWITTER_API_SECRET`
   - **Bearer Token**: `TWITTER_BEARER_TOKEN`
   - **Access Token**: `TWITTER_ACCESS_TOKEN`
   - **Access Token Secret**: `TWITTER_ACCESS_TOKEN_SECRET`

### Schritt 4: App Permissions

1. Gehen Sie zu "User authentication settings"
2. Aktivieren Sie "OAuth 1.0a"
3. Setzen Sie Permissions auf "Read and Write"

### Schritt 5: In Management UI eintragen

1. Öffnen Sie Management UI → Settings → Secrets
2. Fügen Sie hinzu:
   - `TWITTER_API_KEY` = Ihr API Key
   - `TWITTER_API_SECRET` = Ihr API Secret
   - `TWITTER_BEARER_TOKEN` = Ihr Bearer Token
   - `TWITTER_ACCESS_TOKEN` = Ihr Access Token
   - `TWITTER_ACCESS_TOKEN_SECRET` = Ihr Access Token Secret

---

## 3. Demo-Modus (ohne API-Keys)

Wenn keine API-Keys konfiguriert sind, läuft das System im **Demo-Modus**:

### Was passiert im Demo-Modus:

1. **Posts werden generiert** - Der Content-Generator erstellt weiterhin Posts
2. **Posts werden geplant** - Der Scheduler plant Posts im Content-Kalender
3. **Posts werden NICHT veröffentlicht** - Statt echter Veröffentlichung wird ein Log-Eintrag erstellt
4. **Analytics werden simuliert** - Engagement-Metriken werden mit Beispieldaten gefüllt

### Demo-Modus aktivieren:

Der Demo-Modus ist automatisch aktiv, wenn keine API-Keys vorhanden sind.

### Demo-Modus deaktivieren:

Tragen Sie die API-Keys in Management UI → Settings → Secrets ein.

---

## 4. Posting-Zeitplan

### Optimale Posting-Zeiten (automatisch konfiguriert):

**LinkedIn:**
- Dienstag, Mittwoch, Donnerstag
- 8:00, 12:00, 17:00 Uhr (MEZ)

**Twitter/X:**
- Montag bis Freitag
- 9:00, 13:00, 18:00 Uhr (MEZ)

### Posting-Frequenz:

- **LinkedIn**: 3-5 Posts pro Woche
- **Twitter/X**: 5-10 Posts pro Woche

---

## 5. Content-Typen

### Automatisch generierte Posts:

1. **Blog-Promotion** - Teilt neue Blog-Artikel
2. **Compliance-Tipps** - EU AI Act Tipps und Best Practices
3. **Branchen-News** - Kommentare zu aktuellen Entwicklungen
4. **Case Studies** - Erfolgsgeschichten von Kunden
5. **Produkt-Updates** - Neue Features und Verbesserungen

### Post-Format:

**LinkedIn:**
```
🚀 [Headline]

[2-3 Absätze mit Mehrwert]

🔗 Mehr erfahren: [Link]

#EUAIAct #KICompliance #AIGovernance
```

**Twitter/X:**
```
[Kurze, prägnante Nachricht] 🎯

[Link]

#EUAIAct #AI #Compliance
```

---

## 6. Troubleshooting

### LinkedIn API-Fehler:

| Fehler | Lösung |
|--------|--------|
| `401 Unauthorized` | Access Token abgelaufen - neu generieren |
| `403 Forbidden` | Fehlende Berechtigungen - App-Permissions prüfen |
| `429 Too Many Requests` | Rate-Limit erreicht - 24h warten |

### Twitter API-Fehler:

| Fehler | Lösung |
|--------|--------|
| `401 Unauthorized` | API-Keys ungültig - neu generieren |
| `403 Forbidden` | App nicht für Posting berechtigt |
| `429 Too Many Requests` | Rate-Limit erreicht - 15min warten |

---

## 7. Rate Limits

### LinkedIn:
- 100 Posts pro Tag
- 1000 API-Calls pro Tag

### Twitter/X:
- 300 Tweets pro 3 Stunden (Basic)
- 1500 Tweets pro 3 Stunden (Elevated)

---

## 8. Kosten

### LinkedIn:
- **Kostenlos** für organische Posts
- Marketing Solutions API für Ads (kostenpflichtig)

### Twitter/X:
- **Basic**: $100/Monat (1500 Tweets/Monat)
- **Pro**: $5000/Monat (1M Tweets/Monat)
- **Enterprise**: Auf Anfrage

---

## 9. Sicherheit

### Best Practices:

1. **Niemals API-Keys im Code speichern**
2. **Nur über Management UI → Secrets konfigurieren**
3. **Regelmäßig Tokens rotieren** (alle 90 Tage)
4. **Zugriff auf Developer Portal beschränken**
5. **Audit-Logs aktivieren**

---

## 10. Support

Bei Fragen zur Social Media Integration:

- **E-Mail**: support@logik-systems.com
- **Dokumentation**: /admin/marketing (im Admin Panel)
- **API-Status**: https://status.logik-systems.com

---

**Letzte Aktualisierung**: Dezember 2024
