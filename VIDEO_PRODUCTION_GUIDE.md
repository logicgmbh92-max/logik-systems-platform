# Video-Tutorial-Produktions-Guide für LOGIK SYSTEMS

## Übersicht

Dieser Guide hilft Ihnen, professionelle Screencast-Tutorials für die LOGIK SYSTEMS Platform zu erstellen. Wir benötigen 7 Videos (je 5-10 Minuten) für optimales User-Onboarding.

## Benötigte Videos

| Nr. | Titel | Dauer | Kategorie | Inhalt |
|-----|-------|-------|-----------|--------|
| 1 | Dashboard-Übersicht | 5 Min | dashboard | Compliance-Status, AI-Systeme, Alerts, Navigation |
| 2 | AI-System registrieren | 7 Min | ai-systems | Schritt-für-Schritt AI-System hinzufügen |
| 3 | Risikoeinstufung verstehen | 6 Min | ai-systems | EU AI Act Risiko-Kategorien erklären |
| 4 | Compliance-Monitoring | 8 Min | compliance | Echtzeit-Überwachung, Checks, Reports |
| 5 | AGI-Schwarm-Intelligenz | 9 Min | agi | 8 Köpfe, System-Soul, Consciousness |
| 6 | Algorithmus-Generierung | 7 Min | agi | Live-Demo der Algorithm-Generation |
| 7 | API-Integration | 10 Min | api | API-Keys, Endpoints, Code-Beispiele |

## Option 1: Loom (Empfohlen für Anfänger)

### Vorteile
- ✅ Einfach zu bedienen
- ✅ Cloud-basiert (keine Installation)
- ✅ Automatisches Hosting
- ✅ Eingebaute Editing-Tools
- ✅ Direkte YouTube-Integration

### Setup

1. **Account erstellen**
   - Gehen Sie zu [loom.com](https://www.loom.com)
   - Registrieren Sie sich (kostenlos für bis zu 25 Videos)
   - Installieren Sie die Browser-Extension oder Desktop-App

2. **Aufnahme-Einstellungen**
   ```
   Auflösung: 1080p (Full HD)
   Frame Rate: 30 FPS
   Audio: Mikrofon + System-Audio
   Kamera: Optional (Webcam-Overlay)
   ```

3. **Recording starten**
   - Klicken Sie auf das Loom-Icon
   - Wählen Sie "Screen + Cam" oder nur "Screen"
   - Wählen Sie den LOGIK SYSTEMS Browser-Tab
   - Klicken Sie "Start Recording"
   - 3-2-1 Countdown beginnt

4. **Best Practices**
   - Schließen Sie unnötige Tabs/Programme
   - Deaktivieren Sie Benachrichtigungen
   - Verwenden Sie ein gutes Mikrofon
   - Sprechen Sie langsam und deutlich
   - Machen Sie Pausen zwischen Abschnitten

5. **Nach der Aufnahme**
   - Loom öffnet automatisch das Video
   - Schneiden Sie Anfang/Ende mit Trim-Tool
   - Fügen Sie Call-to-Actions hinzu
   - Laden Sie auf YouTube hoch oder verwenden Sie Loom-Embed-URL

### Loom → YouTube Upload

1. Video in Loom öffnen
2. Klicken Sie auf "Share" → "Download"
3. Gehen Sie zu [YouTube Studio](https://studio.youtube.com)
4. Klicken Sie "Create" → "Upload Video"
5. Wählen Sie die heruntergeladene Datei
6. Fügen Sie Titel, Beschreibung, Tags hinzu
7. Setzen Sie auf "Unlisted" (nicht öffentlich, aber per Link teilbar)
8. Kopieren Sie die YouTube-URL

## Option 2: OBS Studio (Für Fortgeschrittene)

### Vorteile
- ✅ Kostenlos und Open Source
- ✅ Professionelle Features
- ✅ Lokale Aufnahme (keine Cloud)
- ✅ Unbegrenzte Aufnahmezeit
- ✅ Erweiterte Szenen und Overlays

### Setup

1. **Installation**
   - Download: [obsproject.com](https://obsproject.com)
   - Installieren Sie OBS Studio
   - Starten Sie die Auto-Configuration

2. **Optimale Einstellungen**

**Output-Einstellungen:**
```
Output Mode: Advanced
Encoder: x264 (oder NVENC wenn GPU verfügbar)
Rate Control: CBR
Bitrate: 6000 Kbps
Keyframe Interval: 2
Preset: Quality
Profile: High
```

**Video-Einstellungen:**
```
Base Resolution: 1920x1080
Output Resolution: 1920x1080
Downscale Filter: Lanczos
FPS: 30
```

**Audio-Einstellungen:**
```
Sample Rate: 48 kHz
Channels: Stereo
Desktop Audio: Default
Mic/Auxiliary Audio: Ihr Mikrofon
```

3. **Szene einrichten**

**Szene 1: Hauptaufnahme**
- Source 1: Display Capture (Ihr Bildschirm)
- Source 2: Audio Input Capture (Mikrofon)
- Source 3: Audio Output Capture (System-Audio)
- Source 4: Image (Optional: Logo-Overlay)

**Szene 2: Intro/Outro**
- Source 1: Image (Intro-Slide)
- Source 2: Text (Titel)

4. **Recording**
   - Klicken Sie "Start Recording" (oder Hotkey: F10)
   - Führen Sie Ihr Tutorial durch
   - Klicken Sie "Stop Recording" (oder F10)
   - Video wird in `Videos/` Ordner gespeichert

5. **Post-Production**
   - Verwenden Sie [DaVinci Resolve](https://www.blackmagicdesign.com/products/davinciresolve) (kostenlos)
   - Oder [Shotcut](https://shotcut.org/) (Open Source)
   - Schneiden Sie Fehler raus
   - Fügen Sie Intro/Outro hinzu
   - Exportieren Sie als MP4 (H.264)

## Screencast Best Practices

### Vorbereitung

1. **Skript schreiben**
   ```markdown
   ## Intro (30 Sek)
   - Begrüßung
   - Was lernen Sie in diesem Video
   
   ## Hauptteil (4-8 Min)
   - Schritt 1: ...
   - Schritt 2: ...
   - Schritt 3: ...
   
   ## Outro (30 Sek)
   - Zusammenfassung
   - Call-to-Action
   ```

2. **Test-Run**
   - Gehen Sie das Skript einmal durch
   - Testen Sie alle Klicks/Aktionen
   - Stellen Sie sicher, dass alles funktioniert

3. **Umgebung vorbereiten**
   - Schließen Sie unnötige Programme
   - Deaktivieren Sie Benachrichtigungen (Do Not Disturb)
   - Leeren Sie Browser-Tabs
   - Setzen Sie Zoom auf 100%
   - Verwenden Sie Inkognito-Modus für saubere UI

### Während der Aufnahme

1. **Audio-Qualität**
   - Verwenden Sie ein externes Mikrofon (z.B. Blue Yeti, Rode NT-USB)
   - Sprechen Sie 15-20cm vom Mikrofon entfernt
   - Vermeiden Sie Hintergrundgeräusche
   - Sprechen Sie langsam und deutlich (120-150 Wörter/Min)

2. **Maus-Bewegungen**
   - Bewegen Sie die Maus langsam
   - Pausieren Sie kurz vor Klicks
   - Highlighten Sie wichtige Bereiche (Loom hat eingebautes Highlight)
   - Verwenden Sie Zoom für kleine Details

3. **Pacing**
   - Machen Sie Pausen zwischen Schritten (2-3 Sek)
   - Erklären Sie, was Sie tun, BEVOR Sie es tun
   - Wiederholen Sie wichtige Punkte
   - Verwenden Sie einfache Sprache

4. **Fehler-Handling**
   - Wenn Sie einen Fehler machen: Pausieren Sie 5 Sek, dann wiederholen Sie den Abschnitt
   - Schneiden Sie später die Pause raus
   - Oder verwenden Sie "Jump Cut" Technik

### Nach der Aufnahme

1. **Editing**
   - Schneiden Sie Anfang/Ende (Stille entfernen)
   - Entfernen Sie lange Pausen
   - Fügen Sie Intro/Outro hinzu (5-10 Sek)
   - Fügen Sie Text-Overlays für wichtige Punkte hinzu

2. **Thumbnail erstellen**
   - Größe: 1280x720 px
   - Format: JPG oder PNG
   - Tools: Canva, Figma, Photoshop
   - Elemente: Screenshot + Titel + Logo

3. **YouTube-Upload**
   - Titel: "LOGIK SYSTEMS - [Video-Titel]"
   - Beschreibung: 
     ```
     Lernen Sie [Was] in diesem Tutorial.
     
     Timestamps:
     0:00 Intro
     0:30 Schritt 1
     2:15 Schritt 2
     ...
     
     🔗 LOGIK SYSTEMS: https://logik-systems.com
     📧 Support: support@logik-systems.com
     ```
   - Tags: "EU AI Act", "Compliance", "AI Systems", "LOGIK SYSTEMS"
   - Visibility: "Unlisted"

4. **URL in Platform eintragen**
   - Kopieren Sie YouTube-URL (z.B. `https://www.youtube.com/watch?v=ABC123`)
   - Öffnen Sie `/home/ubuntu/logik-systems-platform/server/videoTutorials.ts`
   - Ersetzen Sie Placeholder-URL mit Ihrer YouTube-URL
   - System konvertiert automatisch zu Embed-URL

## Video-Qualitäts-Checkliste

Vor dem Upload, überprüfen Sie:

- [ ] Audio ist klar und ohne Hintergrundgeräusche
- [ ] Video ist 1080p (Full HD)
- [ ] Keine persönlichen Daten sichtbar (Emails, Namen)
- [ ] Alle Klicks sind sichtbar und nachvollziehbar
- [ ] Sprache ist langsam und verständlich
- [ ] Intro erklärt, was gelernt wird
- [ ] Outro fasst zusammen und gibt nächste Schritte
- [ ] Thumbnail ist professionell
- [ ] Titel ist beschreibend
- [ ] Beschreibung enthält Timestamps

## Equipment-Empfehlungen

### Budget (< €100)
- **Mikrofon:** Samson Q2U (€60)
- **Software:** Loom (kostenlos) + DaVinci Resolve (kostenlos)

### Mittelklasse (€100-300)
- **Mikrofon:** Blue Yeti (€130)
- **Software:** OBS Studio (kostenlos) + DaVinci Resolve (kostenlos)
- **Beleuchtung:** Neewer Ring Light (€40)

### Professional (> €300)
- **Mikrofon:** Rode NT-USB+ (€180)
- **Audio Interface:** Focusrite Scarlett Solo (€110)
- **Software:** OBS Studio + Adobe Premiere Pro
- **Beleuchtung:** Elgato Key Light (€200)

## Troubleshooting

### Problem: Audio-Echo
**Lösung:** Deaktivieren Sie Desktop-Audio in OBS oder verwenden Sie Kopfhörer

### Problem: Video ist ruckelig
**Lösung:** Reduzieren Sie FPS auf 30 oder Bitrate auf 4000 Kbps

### Problem: Datei ist zu groß
**Lösung:** Verwenden Sie Handbrake zum Komprimieren (H.264, CRF 23)

### Problem: Maus-Cursor nicht sichtbar
**Lösung:** In OBS: Rechtsklick auf Display Capture → "Capture Cursor"

## Weitere Ressourcen

- [Loom Academy](https://www.loom.com/academy)
- [OBS Studio Tutorials](https://obsproject.com/wiki/)
- [YouTube Creator Academy](https://creatoracademy.youtube.com/)
- [Screencast Best Practices](https://www.techsmith.com/blog/screencasting/)

## Support

Bei Fragen zur Video-Produktion:
- Email: support@logik-systems.com
- Dokumentation: https://logik-systems.com/docs
