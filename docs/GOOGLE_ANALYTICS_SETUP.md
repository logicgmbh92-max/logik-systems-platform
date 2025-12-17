# Google Analytics 4 Einrichtung für LOGIK SYSTEMS

## Übersicht

Google Analytics 4 (GA4) ist bereits in der Plattform integriert. Diese Anleitung beschreibt die Aktivierung und Konfiguration.

## Schritt 1: GA4-Property erstellen

1. Öffnen Sie [Google Analytics](https://analytics.google.com)
2. Klicken Sie auf **"Admin"** (Zahnrad unten links)
3. Klicken Sie auf **"+ Property erstellen"**
4. Geben Sie ein:
   - **Property-Name:** `LOGIK SYSTEMS Production`
   - **Zeitzone:** `(GMT+01:00) Berlin`
   - **Währung:** `Euro (€)`
5. Klicken Sie auf **"Weiter"**

## Schritt 2: Datenstream erstellen

1. Wählen Sie **"Web"** als Plattform
2. Geben Sie ein:
   - **Website-URL:** `https://logikaiact-7dvrvsuw.manus.space` (oder Ihre Custom Domain)
   - **Stream-Name:** `LOGIK SYSTEMS Web`
3. Klicken Sie auf **"Stream erstellen"**
4. **Kopieren Sie die Mess-ID** (Format: `G-XXXXXXXXXX`)

## Schritt 3: Mess-ID in Manus konfigurieren

1. Öffnen Sie das **Manus Dashboard**
2. Gehen Sie zu **Settings** → **Secrets**
3. Fügen Sie hinzu oder aktualisieren Sie:
   - **Key:** `VITE_GA4_MEASUREMENT_ID`
   - **Value:** `G-XXXXXXXXXX` (Ihre Mess-ID)
4. Klicken Sie auf **"Speichern"**

## Schritt 4: Verifizierung

1. Öffnen Sie Ihre Website
2. Gehen Sie in GA4 zu **"Berichte"** → **"Echtzeit"**
3. Sie sollten Ihren Besuch sehen

## Bereits integrierte Events

Die Plattform trackt automatisch:

| Event | Beschreibung |
|-------|--------------|
| `page_view` | Jeder Seitenaufruf |
| `sign_up` | Neue Registrierungen |
| `login` | Benutzer-Anmeldungen |
| `begin_checkout` | Start des Checkout-Prozesses |
| `purchase` | Abgeschlossene Käufe |
| `trial_started` | Gestartete Testphasen |

## Empfohlene GA4-Konfiguration

### Conversion-Events einrichten

Markieren Sie folgende Events als Conversions in GA4:

1. Gehen Sie zu **"Admin"** → **"Events"**
2. Aktivieren Sie **"Als Conversion markieren"** für:
   - `sign_up`
   - `purchase`
   - `trial_started`

### Zielgruppen erstellen

Erstellen Sie folgende Zielgruppen für Remarketing:

| Zielgruppe | Bedingung |
|------------|-----------|
| **Trial Users** | Event `trial_started` in den letzten 14 Tagen |
| **Abandoned Checkout** | Event `begin_checkout` ohne `purchase` |
| **Active Users** | Mindestens 3 Sessions in 7 Tagen |

### Google Ads Verknüpfung

1. Gehen Sie zu **"Admin"** → **"Google Ads-Verknüpfung"**
2. Klicken Sie auf **"Verknüpfen"**
3. Wählen Sie Ihr Google Ads-Konto
4. Aktivieren Sie **"Personalisierte Werbung aktivieren"**

## Datenschutz-Compliance

Die Integration respektiert die Cookie-Einstellungen der Nutzer:

- Tracking wird erst nach Cookie-Zustimmung aktiviert
- IP-Anonymisierung ist standardmäßig aktiviert
- Daten werden in der EU gespeichert (wenn konfiguriert)

### Cookie-Banner Integration

Das Cookie-Banner der Plattform steuert automatisch:
- GA4 wird nur bei Zustimmung geladen
- Bei Ablehnung werden keine Tracking-Cookies gesetzt

## Zusätzliche Tracking-Optionen

### LinkedIn Insight Tag

Für B2B-Marketing ist der LinkedIn Insight Tag bereits integriert:

1. Erstellen Sie einen [LinkedIn Campaign Manager](https://www.linkedin.com/campaignmanager/) Account
2. Gehen Sie zu **"Konto-Assets"** → **"Insight Tag"**
3. Kopieren Sie die **Partner-ID**
4. Fügen Sie in Manus Secrets hinzu:
   - **Key:** `VITE_LINKEDIN_PARTNER_ID`
   - **Value:** Ihre Partner-ID

### Intercom Live Chat

Für Kundensupport ist Intercom bereits integriert:

1. Erstellen Sie einen [Intercom](https://www.intercom.com) Account
2. Gehen Sie zu **"Settings"** → **"Installation"**
3. Kopieren Sie die **App-ID**
4. Fügen Sie in Manus Secrets hinzu:
   - **Key:** `VITE_INTERCOM_APP_ID`
   - **Value:** Ihre App-ID

## Support

Bei Fragen zur Analytics-Konfiguration:
- **E-Mail:** support@logik-systems.eu
- **Telefon:** +49 (0) 30 1234567
