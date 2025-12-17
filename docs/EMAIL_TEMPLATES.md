# Email-Template-Übersicht

Alle Email-Benachrichtigungen der LOGIK SYSTEMS Plattform mit Vorschau und Variablen.

---

## 1. Regulation Update (Regulierungsänderung)

**Wann:** Wenn neue EU AI Act Regulierungen veröffentlicht werden

**Betreff:** `Neue EU AI Act Regulierung: {{regulationTitle}}`

**Variablen:**
- `userName`: Name des Empfängers
- `regulationTitle`: Titel der neuen Regulierung
- `regulationSummary`: Zusammenfassung der Änderungen
- `affectedSystems`: Anzahl betroffener AI-Systeme
- `dashboardUrl`: Link zum Dashboard

**Beispiel:**
```
Hallo Max Mustermann,

Es gibt eine wichtige Aktualisierung der EU AI Act Regulierungen:

**Neue Regulierung: Erweiterte Transparenzpflichten für Hochrisiko-KI-Systeme**

Diese Änderung betrifft 3 Ihrer registrierten AI-Systeme.

Zusammenfassung:
Ab dem 1. Februar 2025 müssen alle Hochrisiko-KI-Systeme eine erweiterte 
Dokumentation der Trainingsdaten und Modellarchitektur bereitstellen...

Bitte überprüfen Sie Ihre betroffenen Systeme im Dashboard:
https://app.logik-systems.com/dashboard

Mit freundlichen Grüßen,
Ihr LOGIK SYSTEMS Team
```

---

## 2. Compliance Alert (Compliance-Warnung)

**Wann:** Bei kritischen Compliance-Problemen

**Betreff:** `⚠️ Compliance-Warnung: {{alertTitle}}`

**Variablen:**
- `userName`: Name des Empfängers
- `alertTitle`: Titel der Warnung
- `severity`: Schweregrad (high, medium, low)
- `systemName`: Name des betroffenen AI-Systems
- `issue`: Beschreibung des Problems
- `recommendation`: Empfohlene Maßnahmen
- `dashboardUrl`: Link zum Dashboard

**Beispiel:**
```
Hallo Max Mustermann,

⚠️ WICHTIGE COMPLIANCE-WARNUNG

System: Customer Service Chatbot
Schweregrad: HOCH

Problem:
Das System hat die maximal zulässige Fehlerrate von 5% überschritten. 
Aktuelle Fehlerrate: 7.3%

Empfohlene Maßnahmen:
1. Überprüfen Sie die Modellqualität
2. Aktualisieren Sie die Trainingsdaten
3. Führen Sie einen Re-Training-Zyklus durch

Bitte handeln Sie innerhalb von 48 Stunden:
https://app.logik-systems.com/dashboard/systems/123

Mit freundlichen Grüßen,
Ihr LOGIK SYSTEMS Team
```

---

## 3. Risk Level Change (Risikostufen-Änderung)

**Wann:** Wenn sich die Risikoeinstufung eines AI-Systems ändert

**Betreff:** `Risikostufe geändert: {{systemName}}`

**Variablen:**
- `userName`: Name des Empfängers
- `systemName`: Name des AI-Systems
- `oldRiskLevel`: Alte Risikostufe
- `newRiskLevel`: Neue Risikostufe
- `reason`: Grund für die Änderung
- `dashboardUrl`: Link zum Dashboard

**Beispiel:**
```
Hallo Max Mustermann,

Die Risikoeinstufung Ihres AI-Systems hat sich geändert:

System: Fraud Detection AI
Alte Risikostufe: MITTEL
Neue Risikostufe: HOCH

Grund:
Das System verarbeitet jetzt auch biometrische Daten zur Identitätsprüfung, 
was gemäß EU AI Act Artikel 6 als Hochrisiko-Anwendung eingestuft wird.

Dies bedeutet:
- Erweiterte Dokumentationspflichten
- Vierteljährliche Compliance-Audits erforderlich
- Meldepflicht bei Vorfällen

Details ansehen:
https://app.logik-systems.com/dashboard/systems/456

Mit freundlichen Grüßen,
Ihr LOGIK SYSTEMS Team
```

---

## 4. Subscription Confirmation (Abo-Bestätigung)

**Wann:** Nach erfolgreicher Subscription-Zahlung

**Betreff:** `Willkommen bei LOGIK SYSTEMS {{tier}} Plan!`

**Variablen:**
- `userName`: Name des Empfängers
- `tier`: Subscription-Tier (Starter, Professional, Enterprise)
- `amount`: Betrag
- `billingPeriod`: Abrechnungszeitraum (Monatlich/Jährlich)
- `nextBillingDate`: Nächstes Abrechnungsdatum
- `dashboardUrl`: Link zum Dashboard

**Beispiel:**
```
Hallo Max Mustermann,

Willkommen bei LOGIK SYSTEMS Professional Plan!

Ihre Subscription-Details:
- Plan: Professional
- Betrag: €299.00 / Monat
- Nächste Abrechnung: 13. Januar 2025

Was Sie jetzt tun können:
1. Fügen Sie Ihre ersten AI-Systeme hinzu
2. Konfigurieren Sie Compliance-Monitoring
3. Laden Sie Ihr Team ein

Zum Dashboard:
https://app.logik-systems.com/dashboard

Bei Fragen erreichen Sie uns unter info@logik-systems.com

Mit freundlichen Grüßen,
Ihr LOGIK SYSTEMS Team
```

---

## 5. Subscription Cancelled (Abo gekündigt)

**Wann:** Nach Kündigung der Subscription

**Betreff:** `Ihre LOGIK SYSTEMS Subscription wurde gekündigt`

**Variablen:**
- `userName`: Name des Empfängers
- `tier`: Subscription-Tier
- `endDate`: Enddatum des Zugriffs
- `dashboardUrl`: Link zum Dashboard

**Beispiel:**
```
Hallo Max Mustermann,

Ihre LOGIK SYSTEMS Professional Subscription wurde gekündigt.

Zugriff bis: 13. Januar 2025

Nach diesem Datum:
- Ihre Daten bleiben 90 Tage gespeichert
- Export Ihrer Daten jederzeit möglich
- Reaktivierung mit einem Klick

Möchten Sie uns Feedback geben? Antworten Sie einfach auf diese Email.

Mit freundlichen Grüßen,
Ihr LOGIK SYSTEMS Team
```

---

## 6. Payment Reminder (Zahlungserinnerung)

**Wann:** 3 Tage vor Fälligkeit der Zahlung

**Betreff:** `Zahlungserinnerung: €{{amount}} fällig am {{dueDate}}`

**Variablen:**
- `userName`: Name des Empfängers
- `tier`: Subscription-Tier
- `amount`: Fälliger Betrag
- `dueDate`: Fälligkeitsdatum
- `paymentUrl`: Link zur Zahlungsseite

**Beispiel:**
```
Hallo Max Mustermann,

Dies ist eine freundliche Erinnerung:

Ihre nächste Zahlung für den Professional Plan ist in 3 Tagen fällig.

Betrag: €299.00
Fällig am: 16. Dezember 2024
Zahlungsmethode: Kreditkarte ****1234

Falls Ihre Zahlungsmethode aktualisiert werden muss:
https://app.logik-systems.com/billing

Bei Fragen erreichen Sie uns unter info@logik-systems.com

Mit freundlichen Grüßen,
Ihr LOGIK SYSTEMS Team
```

---

## 7. Failed Payment (Fehlgeschlagene Zahlung)

**Wann:** Wenn eine Zahlung fehlschlägt

**Betreff:** `⚠️ Zahlungsversuch fehlgeschlagen`

**Variablen:**
- `userName`: Name des Empfängers
- `tier`: Subscription-Tier
- `amount`: Betrag
- `failureReason`: Grund des Fehlschlags
- `retryUrl`: Link zum Retry

**Beispiel:**
```
Hallo Max Mustermann,

⚠️ Ihre Zahlung konnte nicht verarbeitet werden.

Betrag: €299.00
Plan: Professional
Grund: Kreditkarte abgelehnt

Was Sie jetzt tun sollten:
1. Überprüfen Sie Ihre Zahlungsmethode
2. Aktualisieren Sie Ihre Kreditkartendaten
3. Versuchen Sie die Zahlung erneut

Zahlungsmethode aktualisieren:
https://billing.stripe.com/p/session_xyz

Ihr Zugriff bleibt bis zum 20. Dezember 2024 aktiv.

Bei Fragen erreichen Sie uns unter info@logik-systems.com

Mit freundlichen Grüßen,
Ihr LOGIK SYSTEMS Team
```

---

## 8. AGI Insight (AGI-Erkenntnisse)

**Wann:** Wenn das AGI Swarm System wichtige Erkenntnisse findet

**Betreff:** `🤖 Neue AGI-Erkenntnisse für {{systemName}}`

**Variablen:**
- `userName`: Name des Empfängers
- `systemName`: Name des AI-Systems
- `insightType`: Art der Erkenntnis
- `summary`: Zusammenfassung
- `recommendation`: Empfehlung
- `confidence`: Konfidenz-Level
- `dashboardUrl`: Link zum Dashboard

**Beispiel:**
```
Hallo Max Mustermann,

🤖 Unser AGI Swarm hat eine wichtige Erkenntnis für Ihr System entdeckt:

System: Customer Service Chatbot
Erkenntnis: Potenzielle Bias-Problematik erkannt
Konfidenz: 87%

Zusammenfassung:
Das Swarm-System hat festgestellt, dass Ihr Chatbot bei Anfragen in 
bestimmten Sprachen eine signifikant höhere Fehlerrate aufweist. Dies 
könnte auf einen Bias in den Trainingsdaten hindeuten.

Empfehlung:
1. Erweitern Sie die Trainingsdaten für unterrepräsentierte Sprachen
2. Implementieren Sie Fairness-Metriken im Monitoring
3. Führen Sie einen Bias-Audit durch

Details ansehen:
https://app.logik-systems.com/dashboard/insights/789

Mit freundlichen Grüßen,
Ihr LOGIK SYSTEMS AGI Swarm Team
```

---

## 9. Welcome Email (Willkommens-Email)

**Wann:** Nach Registrierung

**Betreff:** `Willkommen bei LOGIK SYSTEMS!`

**Variablen:**
- `userName`: Name des Empfängers
- `dashboardUrl`: Link zum Dashboard

**Beispiel:**
```
Hallo Max Mustermann,

Willkommen bei LOGIK SYSTEMS - Ihrer Plattform für EU AI Act Compliance!

Was Sie jetzt tun können:
1. Fügen Sie Ihr erstes AI-System hinzu
2. Starten Sie mit der Risikobewertung
3. Aktivieren Sie Echtzeit-Monitoring

Erste Schritte:
https://app.logik-systems.com/onboarding

Hilfe benötigt? Unser Support-Team ist für Sie da:
info@logik-systems.com

Mit freundlichen Grüßen,
Ihr LOGIK SYSTEMS Team
```

---

## 10. Onboarding Complete (Onboarding abgeschlossen)

**Wann:** Nach Abschluss des Onboarding-Prozesses

**Betreff:** `🎉 Onboarding abgeschlossen - Bereit für Compliance!`

**Variablen:**
- `userName`: Name des Empfängers
- `systemsCount`: Anzahl hinzugefügter Systeme
- `dashboardUrl`: Link zum Dashboard

**Beispiel:**
```
Hallo Max Mustermann,

🎉 Glückwunsch! Sie haben das Onboarding erfolgreich abgeschlossen!

Ihre Erfolge:
✅ 3 AI-Systeme hinzugefügt
✅ Risikobewertung durchgeführt
✅ Compliance-Monitoring aktiviert

Nächste Schritte:
1. Laden Sie Ihr Team ein
2. Konfigurieren Sie Benachrichtigungen
3. Planen Sie Ihr erstes Audit

Zum Dashboard:
https://app.logik-systems.com/dashboard

Bei Fragen sind wir für Sie da:
info@logik-systems.com

Mit freundlichen Grüßen,
Ihr LOGIK SYSTEMS Team
```

---

## Absender-Konfiguration

**Aktuell:**
- **Von:** `LOGIK SYSTEMS <noreply@logik-systems.com>`
- **Antwort an:** `info@logik-systems.com`

**Nach Domain-Verifizierung:**
Alle Emails werden automatisch von `noreply@logik-systems.com` versendet.

---

## Template-Verwaltung

Alle Templates können im Admin Panel unter **Email Templates** bearbeitet werden:
- HTML-Version für moderne Email-Clients
- Text-Version für Fallback
- Live-Vorschau mit Test-Variablen
- Test-Email-Versand

**Admin Panel:** https://app.logik-systems.com/admin → Email Templates
