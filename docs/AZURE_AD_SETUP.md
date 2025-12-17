# Azure AD App Registration für SharePoint Integration

## Übersicht

Diese Anleitung beschreibt die Einrichtung einer Azure AD App für die vollständige SharePoint-Integration mit LOGIK SYSTEMS.

## Schritt 1: Azure Portal öffnen

1. Navigieren Sie zu [Azure Portal](https://portal.azure.com)
2. Melden Sie sich mit Ihrem Microsoft 365 Admin-Konto an
3. Suchen Sie nach "App-Registrierungen" oder "App registrations"

## Schritt 2: Neue App registrieren

1. Klicken Sie auf **"Neue Registrierung"** / **"New registration"**
2. Geben Sie folgende Informationen ein:
   - **Name:** `LOGIK SYSTEMS SharePoint Integration`
   - **Unterstützte Kontotypen:** "Konten in einem beliebigen Organisationsverzeichnis"
   - **Umleitungs-URI:** 
     - Typ: `Web`
     - URI: `https://logikaiact-7dvrvsuw.manus.space/api/integrations/sharepoint/callback`

3. Klicken Sie auf **"Registrieren"**

## Schritt 3: Client Secret erstellen

1. Gehen Sie zu **"Zertifikate & Geheimnisse"** / **"Certificates & secrets"**
2. Klicken Sie auf **"Neuer geheimer Clientschlüssel"** / **"New client secret"**
3. Beschreibung: `LOGIK SYSTEMS Production`
4. Ablauf: `24 Monate` (empfohlen)
5. **WICHTIG:** Kopieren Sie den Wert sofort - er wird nur einmal angezeigt!

## Schritt 4: API-Berechtigungen konfigurieren

1. Gehen Sie zu **"API-Berechtigungen"** / **"API permissions"**
2. Klicken Sie auf **"Berechtigung hinzufügen"** / **"Add a permission"**
3. Wählen Sie **"Microsoft Graph"**
4. Wählen Sie **"Delegierte Berechtigungen"** und fügen Sie hinzu:
   - `Sites.Read.All` - SharePoint-Sites lesen
   - `Sites.ReadWrite.All` - SharePoint-Sites lesen und schreiben
   - `Files.Read.All` - Dateien lesen
   - `Files.ReadWrite.All` - Dateien lesen und schreiben
   - `User.Read` - Benutzerprofil lesen

5. Klicken Sie auf **"Administratorzustimmung erteilen"** / **"Grant admin consent"**

## Schritt 5: Werte in LOGIK SYSTEMS eintragen

Navigieren Sie zu **Dashboard → Einstellungen → Integrationen → Microsoft App Setup** und tragen Sie ein:

| Feld | Wo zu finden |
|------|--------------|
| **Tenant ID** | Azure Portal → App-Registrierung → Übersicht → "Verzeichnis-ID (Mandant)" |
| **Client ID** | Azure Portal → App-Registrierung → Übersicht → "Anwendungs-ID (Client)" |
| **Client Secret** | Der in Schritt 3 kopierte Wert |

## Schritt 6: Verbindung testen

1. Gehen Sie zu **Dashboard → Integrationen → SharePoint**
2. Klicken Sie auf **"Mit SharePoint verbinden"**
3. Melden Sie sich mit Ihrem Microsoft 365 Konto an
4. Autorisieren Sie die App
5. Bei erfolgreicher Verbindung sehen Sie Ihre SharePoint-Sites

## Fehlerbehebung

### "AADSTS50011: Reply URL does not match"
- Überprüfen Sie die Umleitungs-URI in der App-Registrierung
- Stellen Sie sicher, dass sie exakt `https://logikaiact-7dvrvsuw.manus.space/api/integrations/sharepoint/callback` lautet

### "AADSTS65001: User or administrator has not consented"
- Erteilen Sie die Administratorzustimmung für alle Berechtigungen
- Oder lassen Sie jeden Benutzer bei der ersten Anmeldung zustimmen

### "AADSTS7000215: Invalid client secret"
- Das Client Secret ist abgelaufen oder falsch
- Erstellen Sie ein neues Secret und aktualisieren Sie es in LOGIK SYSTEMS

## Sicherheitshinweise

- Speichern Sie das Client Secret niemals in Code oder Versionskontrolle
- Rotieren Sie das Secret regelmäßig (mindestens jährlich)
- Verwenden Sie das Prinzip der minimalen Berechtigungen
- Überwachen Sie die App-Aktivitäten im Azure Portal

## Support

Bei Fragen zur Azure AD Konfiguration kontaktieren Sie:
- **E-Mail:** support@logik-systems.eu
- **Telefon:** +49 (0) 30 1234567
