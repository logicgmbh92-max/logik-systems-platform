# Calendly Integration Setup Guide

## Overview

LOGIK SYSTEMS verwendet Calendly für die automatische Demo-Buchung. Diese Anleitung erklärt die vollständige Einrichtung.

---

## 1. Calendly Account erstellen

### Schritt 1: Registrierung

1. Gehen Sie zu [Calendly](https://calendly.com/)
2. Klicken Sie auf "Sign Up Free"
3. Registrieren Sie sich mit Ihrer Firmen-E-Mail

### Schritt 2: Profil einrichten

- **Name**: LOGIK SYSTEMS GmbH
- **Welcome Message**: "Willkommen! Buchen Sie Ihre persönliche EU AI Act Compliance Demo."
- **Timezone**: Europe/Berlin (MEZ)
- **Logo**: LOGIK SYSTEMS Logo hochladen

---

## 2. Event-Typ erstellen

### Demo-Buchung Event

1. Klicken Sie auf "Create New Event Type"
2. Wählen Sie "One-on-One"
3. Konfigurieren Sie:

**Basis-Einstellungen:**
- **Event Name**: "EU AI Act Compliance Demo"
- **Duration**: 30 Minuten
- **Location**: Google Meet / Zoom / Microsoft Teams

**Beschreibung:**
```
Erfahren Sie in 30 Minuten, wie LOGIK SYSTEMS Ihre EU AI Act Compliance automatisiert:

✅ Automatische Risikoklassifizierung Ihrer KI-Systeme
✅ Echtzeit-Compliance-Monitoring
✅ Audit-ready Dokumentation
✅ AGI-gestützte Compliance-Empfehlungen

Bringen Sie gerne Fragen zu Ihren spezifischen KI-Systemen mit!
```

**Verfügbarkeit:**
- Montag - Freitag: 9:00 - 17:00 Uhr
- Pufferzeit: 15 Minuten vor/nach
- Minimum Vorlaufzeit: 24 Stunden

**Fragen für Teilnehmer:**
1. Firmenname (Pflicht)
2. Anzahl KI-Systeme (Optional)
3. Branche (Dropdown: Healthcare, Finance, Manufacturing, etc.)
4. Spezifische Fragen zur Demo (Optional)

---

## 3. Calendly URL konfigurieren

### Event-Link kopieren

1. Gehen Sie zu Ihrem Event-Typ
2. Klicken Sie auf "Copy Link"
3. Die URL sieht so aus: `https://calendly.com/ihr-name/eu-ai-act-demo`

### In LOGIK SYSTEMS eintragen

1. Öffnen Sie Management UI → Settings → Secrets
2. Bearbeiten Sie `VITE_CALENDLY_URL`
3. Tragen Sie Ihre Calendly-URL ein

**Beispiel:**
```
VITE_CALENDLY_URL=https://calendly.com/logik-systems/eu-ai-act-demo
```

---

## 4. Webhook-Integration (Optional)

### Calendly Webhooks einrichten

1. Gehen Sie zu Calendly → Integrations → Webhooks
2. Klicken Sie auf "Create Webhook"
3. Konfigurieren Sie:

**Webhook URL:**
```
https://logik-systems.com/api/webhooks/calendly
```

**Events:**
- `invitee.created` - Neue Buchung
- `invitee.canceled` - Stornierung

### Webhook-Verarbeitung

Die Plattform verarbeitet Calendly-Webhooks automatisch:

1. **Neue Buchung**: Erstellt Kontaktanfrage mit Status "demo_scheduled"
2. **Stornierung**: Aktualisiert Status auf "demo_canceled"
3. **Benachrichtigung**: Sendet E-Mail an Vertriebsteam

---

## 5. Kalender-Integration

### Google Calendar

1. Calendly → Integrations → Google Calendar
2. Autorisieren Sie den Zugriff
3. Wählen Sie Ihren Kalender

### Microsoft Outlook

1. Calendly → Integrations → Outlook
2. Autorisieren Sie den Zugriff
3. Wählen Sie Ihren Kalender

### Zoom/Google Meet/Teams

1. Calendly → Integrations → Video Conferencing
2. Verbinden Sie Ihren bevorzugten Dienst
3. Meetings werden automatisch erstellt

---

## 6. E-Mail-Benachrichtigungen

### Automatische E-Mails

Calendly sendet automatisch:

1. **Bestätigung** - Sofort nach Buchung
2. **Erinnerung** - 24h und 1h vor dem Termin
3. **Follow-up** - Nach dem Meeting (optional)

### E-Mail-Anpassung

1. Calendly → Account Settings → Email Notifications
2. Passen Sie Templates an:

**Bestätigungs-E-Mail:**
```
Hallo {{invitee_name}},

vielen Dank für Ihre Buchung!

📅 Termin: {{event_date_time}}
⏱️ Dauer: 30 Minuten
📍 Ort: {{location}}

Wir freuen uns auf das Gespräch!

Mit freundlichen Grüßen,
Ihr LOGIK SYSTEMS Team
```

---

## 7. Team-Kalender (Premium)

### Round-Robin Scheduling

Für Teams mit mehreren Vertriebsmitarbeitern:

1. Calendly → Team → Create Team Event
2. Wählen Sie "Round Robin"
3. Fügen Sie Teammitglieder hinzu
4. Konfigurieren Sie Verteilungsregeln

### Vorteile:
- Automatische Lastverteilung
- Berücksichtigung individueller Verfügbarkeit
- Keine Doppelbuchungen

---

## 8. Embedding-Optionen

### Inline-Widget (aktuell verwendet)

```html
<div 
  class="calendly-inline-widget" 
  data-url="https://calendly.com/logik-systems/eu-ai-act-demo"
  style="min-width:320px;height:700px;">
</div>
<script src="https://assets.calendly.com/assets/external/widget.js"></script>
```

### Popup-Widget

```javascript
Calendly.initPopupWidget({
  url: 'https://calendly.com/logik-systems/eu-ai-act-demo'
});
```

### Badge-Widget

```html
<link href="https://assets.calendly.com/assets/external/widget.css" rel="stylesheet">
<script src="https://assets.calendly.com/assets/external/widget.js"></script>
<a href="" onclick="Calendly.initPopupWidget({url: 'https://calendly.com/logik-systems/eu-ai-act-demo'});return false;">
  Demo buchen
</a>
```

---

## 9. Analytics

### Calendly Analytics

- Buchungsrate
- Beliebteste Zeiten
- Stornierungsrate
- Durchschnittliche Vorlaufzeit

### Integration mit GA4

Calendly-Events werden automatisch an GA4 gesendet:
- `calendly_event_scheduled`
- `calendly_event_canceled`

---

## 10. Preise

### Calendly Pläne

| Plan | Preis | Features |
|------|-------|----------|
| Basic | Kostenlos | 1 Event-Typ, Basis-Features |
| Essentials | $8/Monat | Unbegrenzte Events, Integrationen |
| Professional | $12/Monat | Team-Features, Workflows |
| Teams | $16/Monat | Admin-Features, SSO |

**Empfehlung**: Professional für vollständige Integration

---

## 11. Troubleshooting

### Widget lädt nicht

1. Prüfen Sie die Calendly-URL
2. Prüfen Sie CSP-Headers (calendly.com muss erlaubt sein)
3. Prüfen Sie Browser-Konsole auf Fehler

### Falsche Zeitzone

1. Calendly → Account Settings → Time Zone
2. Stellen Sie "Europe/Berlin" ein
3. Aktivieren Sie "Detect invitee's time zone"

### Keine Benachrichtigungen

1. Prüfen Sie Spam-Ordner
2. Calendly → Email Notifications → Aktivieren
3. Prüfen Sie E-Mail-Adresse

---

## 12. Best Practices

### Für höhere Buchungsrate:

1. **Kurze Vorlaufzeit** - 24h statt 48h
2. **Flexible Zeiten** - Auch früh/spät anbieten
3. **Klare Beschreibung** - Was erwartet den Teilnehmer?
4. **Wenige Fragen** - Nur das Nötigste abfragen
5. **Schnelle Bestätigung** - Sofortige E-Mail

### Für bessere Conversion:

1. **Follow-up E-Mail** - Nach der Demo
2. **Kalender-Blocker** - Pufferzeit einplanen
3. **Reminder** - 24h und 1h vorher
4. **No-Show Handling** - Automatische Nachfass-E-Mail

---

## 13. Support

Bei Fragen zur Calendly-Integration:

- **Calendly Support**: https://help.calendly.com
- **LOGIK SYSTEMS**: support@logik-systems.com

---

**Letzte Aktualisierung**: Dezember 2024
