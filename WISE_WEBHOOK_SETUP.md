# 💳 Wise Webhook Setup - Automatische Zahlungsverarbeitung

Diese Anleitung erklärt, wie Sie Wise Webhooks einrichten, um eingehende Banküberweisungen automatisch zu erkennen und Abonnements sofort zu aktivieren.

---

## 🎯 Was wird automatisiert?

1. **Kunde überweist Geld** → Wise empfängt Zahlung
2. **Wise sendet Webhook** → Ihre Plattform wird benachrichtigt
3. **Referenznummer wird geparst** → User ID & Tier werden extrahiert
4. **Abonnement wird aktiviert** → Kunde erhält sofort Zugang

**Zero-Touch Payment Flow** - Keine manuelle Intervention erforderlich!

---

## 📋 Voraussetzungen

- ✅ Wise Business Account (bereits vorhanden)
- ✅ Wise API Token (für Transfer-Details)
- ✅ Webhook Secret (für Signatur-Verifizierung)

---

## 🔧 Setup-Schritte

### Schritt 1: Wise API Token generieren

1. Gehen Sie zu https://wise.com/settings/api-tokens
2. Klicken Sie auf **"Create new token"**
3. Wählen Sie **"Full access"** (oder mindestens "Read" für Transfers)
4. Kopieren Sie den generierten Token
5. Fügen Sie ihn als Umgebungsvariable hinzu:

```bash
WISE_API_TOKEN=your_api_token_here
```

### Schritt 2: Webhook erstellen

1. Gehen Sie zu https://wise.com/settings/webhooks
2. Klicken Sie auf **"Create webhook"**
3. Konfigurieren Sie:
   - **Name**: "LOGIK SYSTEMS Payment Automation"
   - **Webhook URL**: `https://www.logik-systems.com/api/wise/webhook`
   - **Events**: Wählen Sie **"transfers#state-change"**
   - **Trigger on**: "outgoing_payment_sent" (Transfer abgeschlossen)
4. Klicken Sie auf **"Create"**
5. Kopieren Sie das **Webhook Secret**
6. Fügen Sie es als Umgebungsvariable hinzu:

```bash
WISE_WEBHOOK_SECRET=your_webhook_secret_here
```

### Schritt 3: Umgebungsvariablen konfigurieren

Fügen Sie beide Variablen in der **Management UI → Settings → Secrets** hinzu:

| Key | Value | Beschreibung |
|-----|-------|--------------|
| `WISE_API_TOKEN` | `your_api_token_here` | Für Transfer-Details abrufen |
| `WISE_WEBHOOK_SECRET` | `your_webhook_secret_here` | Für Signatur-Verifizierung |

### Schritt 4: Webhook testen

1. Führen Sie eine Test-Überweisung durch:
   - **Betrag**: 1 EUR (Minimum)
   - **Referenz**: `LOGIK-1-starter` (User ID 1, Starter Tier)
   - **IBAN**: `BE09 9057 8667 5057`
2. Überprüfen Sie die Logs in der Management UI
3. Verifizieren Sie, dass das Abonnement aktiviert wurde

---

## 📝 Referenznummer-Format

Kunden müssen bei der Überweisung folgende Referenznummer angeben:

```
LOGIK-{userId}-{tier}
```

**Beispiele:**
- `LOGIK-123-starter` → User ID 123, Starter Tier
- `LOGIK-456-professional` → User ID 456, Professional Tier
- `LOGIK-789-enterprise` → User ID 789, Enterprise Tier
- `LOGIK-999-ultimate` → User ID 999, Ultimate Tier

**Wichtig:** Die Referenznummer ist case-insensitive (Groß-/Kleinschreibung egal).

---

## 🔄 Automatischer Ablauf

1. **Kunde registriert sich** → Erhält User ID (z.B. 123)
2. **Kunde wählt Tier** → z.B. "Professional"
3. **Plattform zeigt Bankdaten** → Mit generierter Referenz `LOGIK-123-professional`
4. **Kunde überweist Betrag** → Mit Referenznummer
5. **Wise empfängt Zahlung** → Sendet Webhook an Plattform
6. **Plattform aktiviert Abonnement** → Automatisch, ohne manuelle Prüfung
7. **Kunde erhält Bestätigung** → Per E-Mail

---

## 🛡️ Sicherheit

### Signatur-Verifizierung

Alle eingehenden Webhooks werden mit HMAC-SHA256 signiert:

```typescript
const signature = req.headers["x-signature"];
const computedSignature = crypto
  .createHmac('sha256', WISE_WEBHOOK_SECRET)
  .update(JSON.stringify(req.body))
  .digest('base64');

if (signature !== computedSignature) {
  return res.status(401).json({ error: "Invalid signature" });
}
```

### Validierungen

- ✅ User ID muss existieren
- ✅ Tier muss gültig sein (starter, professional, enterprise, ultimate)
- ✅ Transfer muss abgeschlossen sein (`outgoing_payment_sent`)
- ✅ Referenznummer muss korrekt formatiert sein

---

## 📊 Monitoring

### Webhook-Logs

Alle Webhook-Events werden geloggt:

```
📥 Received Wise webhook
ℹ️ Transfer ID: 123456789
✅ Parsed reference: LOGIK-123-professional
✅ Subscription activated successfully
```

### Fehlerbehandlung

Bei Fehlern wird ein Eintrag im Error-Log erstellt:

```
❌ Invalid Wise webhook signature
❌ User not found: 999
❌ Invalid tier: invalid-tier
❌ Could not fetch transfer details
```

---

## 🧪 Test-Modus

Für Entwicklung und Tests können Sie Webhooks manuell senden:

```bash
curl -X POST https://www.logik-systems.com/api/wise/webhook \
  -H "Content-Type: application/json" \
  -H "x-signature: test-signature" \
  -d '{
    "event_type": "transfers#state-change",
    "data": {
      "resource": {
        "id": 123456789,
        "type": "transfer"
      },
      "current_state": "outgoing_payment_sent"
    }
  }'
```

---

## 🔗 Weitere Ressourcen

- [Wise Webhooks Dokumentation](https://docs.wise.com/api-docs/features/webhooks)
- [Wise API Dokumentation](https://docs.wise.com/api-docs/api-reference/transfer)
- [HMAC Signatur-Verifizierung](https://docs.wise.com/api-docs/features/webhooks#signature-verification)

---

## ✅ Checkliste

- [ ] Wise API Token generiert
- [ ] Webhook in Wise erstellt
- [ ] Umgebungsvariablen konfiguriert
- [ ] Test-Überweisung durchgeführt
- [ ] Abonnement automatisch aktiviert
- [ ] E-Mail-Benachrichtigung erhalten

**Nach Abschluss aller Schritte ist Ihre Zero-Touch Payment-Automatisierung einsatzbereit!** 🚀
