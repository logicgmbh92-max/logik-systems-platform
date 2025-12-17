# Email-Domain-Verifizierung für LOGIK SYSTEMS

## Warum Domain-Verifizierung wichtig ist

Wenn Sie Ihre eigene Domain bei Resend verifizieren, profitieren Sie von:
- **Höheren Zustellraten** (95%+ statt 70-80%)
- **Professionellem Absender** (benachrichtigungen@ihredomain.de statt noreply@logik-systems.com)
- **Besserer Reputation** - Emails landen nicht im Spam
- **Branding** - Kunden erkennen Ihre Marke sofort

## Schritt-für-Schritt-Anleitung

### 1. Domain bei Resend hinzufügen

1. Loggen Sie sich bei [Resend](https://resend.com) ein
2. Gehen Sie zu **Domains** im Menü
3. Klicken Sie auf **Add Domain**
4. Geben Sie Ihre Domain ein (z.B. `logik-systems.com`)
5. Klicken Sie auf **Add**

### 2. DNS-Einträge konfigurieren

Resend zeigt Ihnen 3 DNS-Einträge, die Sie bei Ihrem Domain-Provider (z.B. Cloudflare, GoDaddy, Namecheap) hinzufügen müssen:

#### SPF-Eintrag (TXT)
```
Name: @
Type: TXT
Value: v=spf1 include:_spf.resend.com ~all
```

#### DKIM-Eintrag (TXT)
```
Name: resend._domainkey
Type: TXT
Value: [Wird von Resend bereitgestellt]
```

#### DMARC-Eintrag (TXT) - Optional aber empfohlen
```
Name: _dmarc
Type: TXT  
Value: v=DMARC1; p=none; rua=mailto:dmarc@ihredomain.de
```

### 3. DNS-Propagation abwarten

- DNS-Änderungen können 1-48 Stunden dauern
- Überprüfen Sie den Status in Resend unter **Domains**
- Status sollte auf "Verified" ✅ wechseln

### 4. FROM_EMAIL aktualisieren

Sobald die Domain verifiziert ist, aktualisieren Sie die `FROM_EMAIL` Umgebungsvariable:

**Vorher:**
```
FROM_EMAIL=noreply@logik-systems.com
```

**Nachher:**
```
FROM_EMAIL=benachrichtigungen@ihredomain.de
```

Sie können auch verschiedene Absender für verschiedene Email-Typen verwenden:
- `compliance@ihredomain.de` - Compliance-Alerts
- `support@ihredomain.de` - Support-Anfragen  
- `billing@ihredomain.de` - Rechnungen und Zahlungen

### 5. Email-Versand testen

Nachdem die Domain verifiziert ist, testen Sie den Email-Versand:

```bash
cd /home/ubuntu/logik-systems-platform
pnpm test email.test.ts
```

Alle Tests sollten erfolgreich sein und Emails sollten von Ihrer Domain versendet werden.

## Troubleshooting

### Domain-Verifizierung schlägt fehl

**Problem:** DNS-Einträge werden nicht erkannt

**Lösung:**
1. Überprüfen Sie DNS-Einträge mit [MXToolbox](https://mxtoolbox.com/SuperTool.aspx)
2. Stellen Sie sicher, dass keine Tippfehler in den Einträgen sind
3. Warten Sie weitere 24 Stunden
4. Kontaktieren Sie Ihren Domain-Provider

### Emails landen im Spam

**Problem:** Emails werden als Spam markiert

**Lösung:**
1. Fügen Sie DMARC-Eintrag hinzu (siehe oben)
2. Vermeiden Sie Spam-Trigger-Wörter in Email-Betreffzeilen
3. Fügen Sie einen Abmelde-Link hinzu
4. Bitten Sie Empfänger, Ihre Domain zur Whitelist hinzuzufügen

### Rate Limits

**Problem:** "Too many requests" Fehler

**Lösung:**
- Resend Free Tier: 2 Requests/Sekunde, 3.000 Emails/Monat
- Upgrade auf Pro Plan für höhere Limits
- Implementieren Sie Email-Queuing für Bulk-Versand

## Best Practices

1. **Verwenden Sie aussagekräftige Absendernamen**
   ```
   LOGIK SYSTEMS Compliance <compliance@ihredomain.de>
   ```

2. **Personalisieren Sie Emails**
   - Verwenden Sie den Namen des Empfängers
   - Passen Sie Inhalte an Subscription-Tier an

3. **Tracking aktivieren**
   - Resend bietet Open-Tracking und Click-Tracking
   - Analysieren Sie Email-Performance

4. **Unsubscribe-Link hinzufügen**
   - Gesetzlich vorgeschrieben (DSGVO)
   - Verbessert Reputation

## Weitere Ressourcen

- [Resend Dokumentation](https://resend.com/docs)
- [SPF-Eintrag Validator](https://www.kitterman.com/spf/validate.html)
- [DKIM-Eintrag Validator](https://dkimvalidator.com/)
- [Email-Deliverability-Guide](https://www.validity.com/resource-center/email-deliverability-guide/)
