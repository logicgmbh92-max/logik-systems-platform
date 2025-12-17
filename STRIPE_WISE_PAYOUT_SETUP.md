# Stripe Auszahlungen auf Wise-Konto konfigurieren

Diese Anleitung zeigt Ihnen, wie Sie automatische Stripe-Auszahlungen auf Ihr Wise-Geschäftskonto einrichten. Nach der Konfiguration werden alle Stripe-Einnahmen automatisch auf Ihr Wise-Konto überwiesen.

---

## Übersicht

**Was wird konfiguriert:**
- Automatische Auszahlungen von Stripe auf Ihr Wise-Konto
- Auszahlungsintervall (täglich, wöchentlich, monatlich)
- Währungsumrechnung (falls erforderlich)
- Benachrichtigungen bei Auszahlungen

**Ihre Wise-Bankdaten:**
- **Kontoinhaber:** LOGIK SYSTEMS GMBH
- **IBAN:** BE09 9057 8667 5057
- **BIC/SWIFT:** TRWIBEB1XXX
- **Bank:** Wise, Rue du Trône 100, 3rd floor, 1050 Brussels, Belgium

---

## Voraussetzungen

Bevor Sie beginnen, stellen Sie sicher, dass:

- ✅ Ihr Stripe-Account vollständig verifiziert ist
- ✅ Ihr Wise-Geschäftskonto aktiv ist
- ✅ Sie Zugriff auf das Stripe-Dashboard haben (Owner oder Admin-Rolle)
- ✅ Ihre Firmeninformationen in Stripe korrekt hinterlegt sind

---

## Schritt 1: Stripe-Dashboard öffnen

### 1.1 Anmelden
1. Gehen Sie zu https://dashboard.stripe.com
2. Melden Sie sich mit Ihren Stripe-Zugangsdaten an
3. Wählen Sie Ihr Konto aus (falls Sie mehrere haben)

### 1.2 Zum Auszahlungs-Bereich navigieren
1. Klicken Sie in der linken Sidebar auf **"Balance"** (Guthaben)
2. Klicken Sie oben rechts auf **"Payouts"** (Auszahlungen)
3. Klicken Sie auf **"Settings"** (Einstellungen)

---

## Schritt 2: Bankkonto hinzufügen

### 2.1 Neues Bankkonto hinzufügen
1. Scrollen Sie zu **"Bank accounts and debit cards"**
2. Klicken Sie auf **"Add bank account"** (Bankkonto hinzufügen)
3. Wählen Sie **"Europe"** als Region

### 2.2 Wise-Bankdaten eintragen

**Wichtig:** Tragen Sie die Daten exakt wie folgt ein:

| Feld | Wert |
|------|------|
| **Country** | Belgium |
| **Currency** | EUR |
| **Account holder name** | LOGIK SYSTEMS GMBH |
| **IBAN** | BE09905786675057 (ohne Leerzeichen!) |
| **BIC/SWIFT** | TRWIBEB1XXX |

**Screenshot-Beispiel:**
```
┌─────────────────────────────────────────┐
│ Add bank account                        │
├─────────────────────────────────────────┤
│ Country:        [Belgium          ▼]    │
│ Currency:       [EUR              ▼]    │
│ Account holder: LOGIK SYSTEMS GMBH      │
│ IBAN:           BE09905786675057        │
│ BIC/SWIFT:      TRWIBEB1XXX             │
│                                         │
│         [Cancel]  [Add bank account]    │
└─────────────────────────────────────────┘
```

### 2.3 Bankkonto verifizieren
1. Klicken Sie auf **"Add bank account"**
2. Stripe sendet eine **Micro-Deposit** (Test-Überweisung von €0,01) an Ihr Wise-Konto
3. Prüfen Sie Ihr Wise-Konto nach 1-2 Werktagen
4. Geben Sie den Betrag im Stripe-Dashboard ein (unter **"Verify bank account"**)

**Alternative Verifizierung (schneller):**
- Stripe kann auch eine **Instant Verification** durchführen
- Dafür müssen Sie sich mit Ihrem Wise-Account bei Stripe anmelden
- Klicken Sie auf **"Verify instantly"** und folgen Sie den Anweisungen

---

## Schritt 3: Auszahlungsplan konfigurieren

### 3.1 Auszahlungsintervall festlegen
1. Gehen Sie zu **"Payouts" → "Settings"**
2. Scrollen Sie zu **"Payout schedule"** (Auszahlungsplan)
3. Wählen Sie eine der folgenden Optionen:

| Option | Beschreibung | Empfehlung |
|--------|--------------|------------|
| **Daily** | Täglich um 00:00 UTC | ✅ Empfohlen für hohe Transaktionsvolumen |
| **Weekly** | Jeden Montag | Gut für mittlere Volumen |
| **Monthly** | Am 1. des Monats | Nur für geringe Volumen |
| **Manual** | Nur auf Anfrage | Nicht empfohlen |

**Unsere Empfehlung:** Wählen Sie **"Daily"** (täglich), um schnellen Zugriff auf Ihre Einnahmen zu haben.

### 3.2 Minimum-Auszahlungsbetrag festlegen
1. Unter **"Minimum payout amount"** können Sie einen Mindestbetrag festlegen
2. Standard ist €1,00 (empfohlen)
3. Wenn Ihr Guthaben unter diesem Betrag liegt, wird die Auszahlung auf den nächsten Tag verschoben

### 3.3 Auszahlungswährung bestätigen
1. Unter **"Payout currency"** sollte **EUR** ausgewählt sein
2. Falls Sie in anderen Währungen Zahlungen erhalten (z.B. USD, GBP), können Sie automatische Umrechnung aktivieren
3. **Wichtig:** Wise erhebt keine Gebühren für EUR-Einzahlungen, aber Stripe kann Umrechnungsgebühren berechnen (ca. 1%)

---

## Schritt 4: Benachrichtigungen aktivieren

### 4.1 E-Mail-Benachrichtigungen
1. Gehen Sie zu **"Settings" → "Notifications"**
2. Aktivieren Sie folgende Benachrichtigungen:
   - ✅ **"Successful payouts"** - Bei erfolgreicher Auszahlung
   - ✅ **"Failed payouts"** - Bei fehlgeschlagener Auszahlung
   - ✅ **"Negative balance"** - Bei negativem Guthaben (Rückbuchungen)
3. Tragen Sie Ihre E-Mail-Adresse ein: **info@logik-systems.com**

### 4.2 Webhook-Benachrichtigungen (optional)
Falls Sie automatische Benachrichtigungen in Ihrer Plattform erhalten möchten:

1. Gehen Sie zu **"Developers" → "Webhooks"**
2. Fügen Sie folgende Events hinzu:
   - `payout.paid` - Auszahlung erfolgreich
   - `payout.failed` - Auszahlung fehlgeschlagen
   - `payout.canceled` - Auszahlung storniert
3. Webhook-URL: `https://www.logik-systems.com/api/stripe/webhook`

---

## Schritt 5: Test-Auszahlung durchführen

### 5.1 Test-Zahlung generieren
Um die Auszahlungskonfiguration zu testen:

1. Führen Sie eine Test-Transaktion durch (z.B. €10,00)
2. Warten Sie bis zur nächsten Auszahlung (bei "Daily" bis 00:00 UTC)
3. Prüfen Sie Ihr Wise-Konto nach 1-2 Werktagen

### 5.2 Auszahlungsstatus prüfen
1. Gehen Sie zu **"Balance" → "Payouts"**
2. Prüfen Sie den Status Ihrer Auszahlung:
   - **In transit** - Auszahlung unterwegs (1-2 Werktage)
   - **Paid** - Auszahlung erfolgreich
   - **Failed** - Auszahlung fehlgeschlagen (siehe Fehlergrund)

### 5.3 Wise-Konto prüfen
1. Melden Sie sich bei Wise an (https://wise.com)
2. Gehen Sie zu **"Balances" → "EUR"**
3. Prüfen Sie, ob die Stripe-Auszahlung eingegangen ist
4. Die Beschreibung sollte lauten: **"STRIPE PAYMENTS"** oder **"STRIPE PAYOUT"**

---

## Schritt 6: Gebühren verstehen

### 6.1 Stripe-Gebühren
Stripe erhebt folgende Gebühren für Transaktionen:

| Zahlungsmethode | Gebühr |
|-----------------|--------|
| **EU-Kreditkarten** | 1,4% + €0,25 |
| **Nicht-EU-Kreditkarten** | 2,9% + €0,25 |
| **SEPA-Lastschrift** | €0,35 pro Transaktion |
| **Auszahlungen** | Kostenlos (EUR → EUR) |

**Beispiel-Rechnung (Starter Plan - €2.997):**
- Kundenpreis: €2.997,00
- Stripe-Gebühr: €42,16 (1,4% + €0,25)
- Auszahlung an Wise: €2.954,84

### 6.2 Wise-Gebühren
Wise erhebt **keine Gebühren** für:
- ✅ Eingehende SEPA-Überweisungen (von Stripe)
- ✅ Kontoführung (EUR-Konto)
- ✅ Guthaben halten (EUR)

Wise erhebt Gebühren für:
- ❌ Ausgehende Überweisungen (ca. 0,5%)
- ❌ Währungsumrechnung (ca. 0,4-0,6%)
- ❌ Kartennutzung (0,5% außerhalb EU)

### 6.3 Gesamtkosten-Beispiel
**Szenario:** 10 Kunden zahlen je €2.997 (Starter Plan) per Kreditkarte

| Position | Betrag |
|----------|--------|
| Gesamtumsatz (10 × €2.997) | €29.970,00 |
| Stripe-Gebühren (10 × €42,16) | -€421,60 |
| **Auszahlung an Wise** | **€29.548,40** |
| Wise-Gebühren (Kontoführung) | €0,00 |
| **Verfügbar auf Wise-Konto** | **€29.548,40** |

---

## Troubleshooting

### Problem: "Bank account could not be verified"
**Ursachen:**
- IBAN falsch eingegeben (Leerzeichen entfernen!)
- BIC/SWIFT falsch (muss TRWIBEB1XXX sein)
- Kontoinhaber-Name stimmt nicht überein (muss exakt "LOGIK SYSTEMS GMBH" sein)

**Lösung:**
1. Löschen Sie das Bankkonto in Stripe
2. Fügen Sie es erneut hinzu mit korrekten Daten
3. Achten Sie auf Groß-/Kleinschreibung

### Problem: "Payout failed"
**Ursachen:**
- Wise-Konto gesperrt oder eingeschränkt
- IBAN wurde geändert
- Unzureichendes Guthaben (bei Rückbuchungen)

**Lösung:**
1. Prüfen Sie Ihr Wise-Konto auf Einschränkungen
2. Kontaktieren Sie Wise-Support: support@wise.com
3. Prüfen Sie Stripe-Dashboard für Fehlerdetails

### Problem: "Auszahlung dauert länger als 2 Werktage"
**Ursachen:**
- Erste Auszahlung kann bis zu 7 Tage dauern (Sicherheitsprüfung)
- Wochenende oder Feiertage
- Bankfeiertage in Belgien

**Lösung:**
1. Warten Sie bis zu 7 Werktage (nur bei erster Auszahlung)
2. Kontaktieren Sie Stripe-Support: support@stripe.com
3. Prüfen Sie Wise-Transaktionshistorie

### Problem: "Negative balance" (Negatives Guthaben)
**Ursachen:**
- Rückbuchungen (Chargebacks)
- Rückerstattungen an Kunden
- Stripe-Gebühren

**Lösung:**
1. Prüfen Sie **"Balance" → "Transactions"** für Details
2. Zahlen Sie den negativen Betrag per Banküberweisung an Stripe
3. Aktivieren Sie **"Reserve"** (Rücklage) in Stripe-Settings

---

## Best Practices

### 1. Regelmäßige Überwachung
- **Täglich:** Prüfen Sie Stripe-Dashboard auf neue Auszahlungen
- **Wöchentlich:** Vergleichen Sie Stripe-Auszahlungen mit Wise-Eingängen
- **Monatlich:** Erstellen Sie einen Reconciliation-Report (Abgleich)

### 2. Rücklagen bilden
- Halten Sie 10-15% Ihrer monatlichen Einnahmen als Rücklage auf Wise
- Grund: Rückbuchungen, Rückerstattungen, Steuern
- Überweisen Sie Überschüsse auf Ihr Hauptgeschäftskonto

### 3. Währungsrisiko minimieren
- Wenn Sie in USD/GBP Zahlungen erhalten, aktivieren Sie automatische Umrechnung in EUR
- Stripe-Umrechnungskurs ist fair (ca. 1% über Interbank-Rate)
- Alternativ: Wise-Multi-Währungskonto nutzen (bessere Kurse)

### 4. Buchhaltung automatisieren
- Exportieren Sie monatlich Stripe-Transaktionen (CSV/Excel)
- Importieren Sie diese in Ihre Buchhaltungssoftware (DATEV, Lexoffice, etc.)
- Wise bietet auch CSV-Export für Kontoauszüge

---

## Sicherheits-Checkliste

**Vor der Aktivierung:**
- [ ] 2FA (Zwei-Faktor-Authentifizierung) in Stripe aktiviert
- [ ] 2FA in Wise aktiviert
- [ ] Nur notwendige Team-Mitglieder haben Zugriff auf Stripe
- [ ] Nur Geschäftsführer haben Zugriff auf Wise
- [ ] Passwörter sind stark und einzigartig (Passwort-Manager nutzen!)

**Nach der Aktivierung:**
- [ ] Test-Auszahlung erfolgreich durchgeführt
- [ ] E-Mail-Benachrichtigungen funktionieren
- [ ] Wise-Kontoauszüge werden monatlich heruntergeladen
- [ ] Stripe-Transaktionen werden monatlich exportiert
- [ ] Buchhaltung ist auf dem neuesten Stand

---

## Wichtige Links

**Stripe:**
- Dashboard: https://dashboard.stripe.com
- Support: https://support.stripe.com
- Dokumentation: https://stripe.com/docs/payouts

**Wise:**
- Login: https://wise.com
- Support: https://wise.com/help
- Gebührenrechner: https://wise.com/pricing

**LOGIK SYSTEMS:**
- Support: info@logik-systems.com
- Telefon: +359 92 123456

---

## Zusammenfassung

Nach Abschluss dieser Anleitung haben Sie:

✅ Ihr Wise-Konto als Auszahlungsziel in Stripe hinterlegt  
✅ Automatische tägliche Auszahlungen aktiviert  
✅ E-Mail-Benachrichtigungen konfiguriert  
✅ Eine Test-Auszahlung erfolgreich durchgeführt  
✅ Gebührenstruktur verstanden  
✅ Sicherheitsmaßnahmen implementiert  

**Ihre Stripe-Einnahmen werden ab sofort automatisch auf Ihr Wise-Konto überwiesen!**

---

**Fragen oder Probleme?**  
Kontaktieren Sie uns: info@logik-systems.com | +359 92 123456

**Status:** 🟢 Bereit für automatische Stripe → Wise Auszahlungen  
**Erstellt:** Dezember 2025 | **Version:** 1.0
