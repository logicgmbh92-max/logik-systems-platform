# Custom Domain Einrichtung für LOGIK SYSTEMS

## Übersicht

Diese Anleitung beschreibt die Einrichtung einer eigenen Domain für Ihre LOGIK SYSTEMS Plattform.

## Option 1: Domain über Manus kaufen (Empfohlen)

Der einfachste Weg ist der Kauf einer Domain direkt über Manus:

1. Öffnen Sie das **Dashboard** → **Settings** → **Domains**
2. Klicken Sie auf **"Domain kaufen"**
3. Suchen Sie nach Ihrer gewünschten Domain (z.B. `app.logik-systems.eu`)
4. Folgen Sie dem Kaufprozess
5. Die Domain wird automatisch konfiguriert

**Vorteile:**
- Automatische SSL-Zertifikate
- Keine DNS-Konfiguration erforderlich
- Sofortige Aktivierung

## Option 2: Eigene Domain verbinden

Falls Sie bereits eine Domain besitzen:

### Schritt 1: Domain in Manus hinzufügen

1. Öffnen Sie **Dashboard** → **Settings** → **Domains**
2. Klicken Sie auf **"Eigene Domain verbinden"**
3. Geben Sie Ihre Domain ein (z.B. `app.logik-systems.eu`)

### Schritt 2: DNS-Einträge konfigurieren

Fügen Sie bei Ihrem Domain-Anbieter folgende DNS-Einträge hinzu:

**Für Subdomain (z.B. app.logik-systems.eu):**

| Typ | Name | Wert | TTL |
|-----|------|------|-----|
| CNAME | app | logikaiact-7dvrvsuw.manus.space | 3600 |

**Für Root-Domain (z.B. logik-systems.eu):**

| Typ | Name | Wert | TTL |
|-----|------|------|-----|
| A | @ | [IP wird in Manus angezeigt] | 3600 |
| CNAME | www | logikaiact-7dvrvsuw.manus.space | 3600 |

### Schritt 3: Verifizierung

1. Warten Sie 5-30 Minuten auf DNS-Propagation
2. Klicken Sie in Manus auf **"Domain verifizieren"**
3. Bei erfolgreicher Verifizierung wird SSL automatisch aktiviert

## Option 3: Domain-Präfix ändern

Sie können auch den automatisch generierten Domain-Präfix anpassen:

1. Öffnen Sie **Dashboard** → **Settings** → **Domains**
2. Unter "Manus Domain" können Sie den Präfix ändern
3. Beispiel: `logik-systems.manus.space` statt `logikaiact-7dvrvsuw.manus.space`

## Empfohlene Domain-Struktur

| Zweck | Domain | Beschreibung |
|-------|--------|--------------|
| **Hauptanwendung** | app.logik-systems.eu | Dashboard und Plattform |
| **Marketing-Website** | www.logik-systems.eu | Landing Page, Pricing |
| **API** | api.logik-systems.eu | Öffentliche API (optional) |
| **Dokumentation** | docs.logik-systems.eu | Benutzerhandbuch (optional) |

## SSL-Zertifikate

- SSL-Zertifikate werden automatisch von Manus bereitgestellt
- Verwendung von Let's Encrypt für kostenlose Zertifikate
- Automatische Erneuerung alle 90 Tage
- Keine manuelle Konfiguration erforderlich

## Fehlerbehebung

### "Domain konnte nicht verifiziert werden"
- Überprüfen Sie die DNS-Einträge
- Warten Sie bis zu 48 Stunden auf vollständige DNS-Propagation
- Verwenden Sie Tools wie [dnschecker.org](https://dnschecker.org) zur Überprüfung

### "SSL-Zertifikat konnte nicht erstellt werden"
- Stellen Sie sicher, dass die Domain korrekt auf Manus zeigt
- Überprüfen Sie, dass keine CAA-Records die Zertifikatsausstellung blockieren

### "Domain bereits in Verwendung"
- Die Domain ist bereits mit einem anderen Manus-Projekt verbunden
- Entfernen Sie die Domain zuerst aus dem anderen Projekt

## Support

Bei Fragen zur Domain-Konfiguration:
- **E-Mail:** support@logik-systems.eu
- **Telefon:** +49 (0) 30 1234567
