# A/B-Testing Setup für LOGIK SYSTEMS

## 🎯 Ziel
Implementierung von A/B-Testing für die Pricing-Page, um die optimale Conversion-Rate zu finden.

---

## 🧪 Was ist A/B-Testing?

**A/B-Testing** (auch Split-Testing genannt) ist eine Methode, um zwei Varianten einer Website zu vergleichen:

- **Variante A (Control):** Ursprüngliche Version
- **Variante B (Treatment):** Geänderte Version

**Ziel:** Herausfinden, welche Variante bessere Ergebnisse liefert (höhere Conversion-Rate).

**Beispiel:**
- Variante A: Monatliche Preise prominent
- Variante B: Jährliche Preise prominent (20% Rabatt)

**Metrik:** Welche Variante führt zu mehr Abonnement-Abschlüssen?

---

## 📊 Aktueller A/B-Test: Pricing-Page

### Hypothese:
**Jährliche Preise mit 20% Rabatt führen zu höherer Conversion-Rate.**

### Varianten:

**Variante A (Control):**
- Monatliche Preise als Standard
- Toggle: Monthly / Yearly
- Fokus auf niedrigere monatliche Kosten

**Variante B (Treatment):**
- Jährliche Preise als Standard
- Toggle: Monthly / Yearly
- Fokus auf Ersparnis (20% Rabatt)
- Badge: "Save 20%"

### Metrik:
- **Primary:** Conversion-Rate (Visitor → Subscriber)
- **Secondary:** Average Order Value (AOV)

---

## 🚀 Implementierung (bereits erledigt)

### 1. A/B-Test-Komponente erstellt

**Datei:** `client/src/components/PricingABTest.tsx`

**Features:**
- ✅ Automatische Varianten-Zuweisung (50/50)
- ✅ LocalStorage-Persistenz (User bleibt in gleicher Variante)
- ✅ GA4-Tracking für Varianten-Zuweisung
- ✅ GA4-Tracking für Conversions
- ✅ Billing-Period-Toggle (Monthly/Yearly)
- ✅ 20% Rabatt für jährliche Preise

### 2. Tracking-Events

**Event 1: Varianten-Zuweisung**
```typescript
trackEvent('ab_test_assigned', {
  test_name: 'pricing_page',
  variant: 'A' | 'B',
});
```

**Event 2: Conversion**
```typescript
trackEvent('ab_test_conversion', {
  test_name: 'pricing_page',
  variant: 'A' | 'B',
  plan_name: 'Professional',
  billing_period: 'monthly' | 'yearly',
  price: 8997,
});
```

**Event 3: Toggle-Klick**
```typescript
trackEvent('pricing_toggle', {
  period: 'monthly' | 'yearly',
  variant: 'A' | 'B',
});
```

---

## 📈 Ergebnisse analysieren (Google Analytics 4)

### 1. Custom Report erstellen

1. **Google Analytics:** https://analytics.google.com
2. **Explore** → **Free form**
3. **Dimensions hinzufügen:**
   - Event name
   - Custom parameter: `variant`
   - Custom parameter: `plan_name`
   - Custom parameter: `billing_period`
4. **Metrics hinzufügen:**
   - Event count
   - Conversions
   - Total revenue
5. **Filter:**
   - Event name = `ab_test_conversion`

### 2. Conversion-Rate berechnen

**Formel:**
```
Conversion-Rate = (Conversions / Varianten-Zuweisungen) × 100%
```

**Beispiel:**
- Variante A: 100 Zuweisungen, 5 Conversions → 5% Conversion-Rate
- Variante B: 100 Zuweisungen, 8 Conversions → 8% Conversion-Rate

**Ergebnis:** Variante B ist 60% besser!

### 3. Statistische Signifikanz prüfen

**Wichtig:** Mindestens 100 Conversions pro Variante für statistisch signifikante Ergebnisse.

**Tool:** https://www.optimizely.com/sample-size-calculator/

**Eingabe:**
- Baseline Conversion Rate: 5%
- Minimum Detectable Effect: 20%
- Statistical Significance: 95%

**Ausgabe:** Benötigte Sample-Size (z.B. 1.000 Besucher pro Variante)

---

## 🎯 Weitere A/B-Test-Ideen

### 1. CTA-Button-Text

**Variante A:** "Start Free Trial"  
**Variante B:** "Get Started Free"

**Metrik:** Click-Through-Rate

### 2. Social Proof

**Variante A:** Ohne Social Proof  
**Variante B:** Mit "Trusted by 500+ Companies"

**Metrik:** Conversion-Rate

### 3. Pricing-Darstellung

**Variante A:** €8,997/month  
**Variante B:** €89.97/month (aufgeteilt)

**Metrik:** Conversion-Rate

### 4. Feature-Reihenfolge

**Variante A:** Features alphabetisch  
**Variante B:** Features nach Wichtigkeit

**Metrik:** Time on Page, Conversion-Rate

### 5. Hero-Section

**Variante A:** "EU AI Act Compliance Made Simple"  
**Variante B:** "Avoid €35M Fines with Automated Compliance"

**Metrik:** Bounce-Rate, Conversion-Rate

---

## 🛠️ Neue A/B-Tests erstellen

### Schritt 1: Hypothese formulieren

**Template:**
```
Wenn ich [ÄNDERUNG] implementiere,
dann wird [METRIK] um [X%] steigen,
weil [BEGRÜNDUNG].
```

**Beispiel:**
```
Wenn ich jährliche Preise als Standard zeige,
dann wird die Conversion-Rate um 30% steigen,
weil User die Ersparnis sehen.
```

### Schritt 2: Varianten erstellen

**Code-Beispiel:**

```typescript
import { useState, useEffect } from 'react';
import { trackEvent } from '@/lib/analytics';

function getABTestVariant(testName: string): 'A' | 'B' {
  const key = `ab_test_${testName}`;
  const stored = localStorage.getItem(key);
  
  if (stored === 'A' || stored === 'B') {
    return stored;
  }
  
  const variant = Math.random() < 0.5 ? 'A' : 'B';
  localStorage.setItem(key, variant);
  
  trackEvent('ab_test_assigned', {
    test_name: testName,
    variant,
  });
  
  return variant;
}

export function MyABTest() {
  const [variant, setVariant] = useState<'A' | 'B'>('A');
  
  useEffect(() => {
    setVariant(getABTestVariant('my_test'));
  }, []);
  
  return (
    <div>
      {variant === 'A' ? (
        <h1>Variante A</h1>
      ) : (
        <h1>Variante B</h1>
      )}
    </div>
  );
}
```

### Schritt 3: Tracking implementieren

**Conversion-Event:**

```typescript
function handleConversion() {
  trackEvent('ab_test_conversion', {
    test_name: 'my_test',
    variant,
  });
}
```

### Schritt 4: Test laufen lassen

**Dauer:** Mindestens 2 Wochen oder bis statistische Signifikanz erreicht

**Sample-Size:** Mindestens 100 Conversions pro Variante

### Schritt 5: Ergebnisse analysieren

**Google Analytics:**
- Explore → Free form
- Filter: `test_name = 'my_test'`
- Vergleichen: Conversion-Rate Variante A vs. B

### Schritt 6: Gewinner implementieren

**Wenn Variante B gewinnt:**
1. Entferne A/B-Test-Code
2. Implementiere Variante B als Standard
3. Dokumentiere Ergebnis

---

## 📊 Best Practices

### 1. Ein Test zur Zeit

**Warum:** Mehrere Tests gleichzeitig können sich gegenseitig beeinflussen.

**Ausnahme:** Tests auf verschiedenen Seiten (z.B. Homepage + Pricing)

### 2. Genug Traffic

**Minimum:** 1.000 Besucher/Woche

**Empfohlen:** 5.000+ Besucher/Woche

### 3. Lange genug laufen lassen

**Minimum:** 2 Wochen

**Empfohlen:** 4 Wochen (um Wochenend-Effekte auszugleichen)

### 4. Statistische Signifikanz

**Minimum:** 95% Confidence Level

**Tool:** https://www.abtestguide.com/calc/

### 5. Segment-Analyse

**Beispiel:**
- Variante B gewinnt bei Desktop-Usern
- Variante A gewinnt bei Mobile-Usern

**Lösung:** Verschiedene Varianten für verschiedene Geräte

---

## 🚨 Häufige Fehler

### 1. Test zu früh beenden

**Problem:** Ergebnisse nicht statistisch signifikant

**Lösung:** Mindestens 2 Wochen laufen lassen

### 2. Zu viele Änderungen gleichzeitig

**Problem:** Nicht klar, welche Änderung den Effekt hatte

**Lösung:** Nur eine Änderung pro Test

### 3. Falsche Metrik

**Problem:** Fokus auf Klicks statt Conversions

**Lösung:** Immer Business-Metrik verwenden (Revenue, Conversions)

### 4. Keine Mobile-Optimierung

**Problem:** Test funktioniert nur auf Desktop

**Lösung:** Beide Varianten auf allen Geräten testen

---

## 📈 Erwartete Verbesserungen

### Pricing-Page A/B-Test:

**Baseline (Variante A):**
- Conversion-Rate: 5%
- Average Order Value: €89.97

**Erwartung (Variante B):**
- Conversion-Rate: 6.5% (+30%)
- Average Order Value: €719.70 (+700%)

**Berechnung:**
- Variante A: 100 Besucher → 5 Conversions × €89.97 = €449.85
- Variante B: 100 Besucher → 6.5 Conversions × €719.70 = €4,678.05

**Ergebnis:** +940% Revenue!

---

## ✅ Checkliste: A/B-Test-Setup

- [x] A/B-Test-Komponente erstellt (`PricingABTest.tsx`)
- [x] Varianten-Zuweisung implementiert (50/50)
- [x] LocalStorage-Persistenz
- [x] GA4-Tracking für Varianten-Zuweisung
- [x] GA4-Tracking für Conversions
- [ ] Pricing-Page auf A/B-Test umgestellt (optional)
- [ ] Test 2 Wochen laufen lassen
- [ ] Ergebnisse in GA4 analysieren
- [ ] Statistische Signifikanz prüfen
- [ ] Gewinner implementieren

---

## 📊 Tracking-Dashboard

### Google Analytics 4 Report:

**Pfad:** Explore → Free form

**Dimensions:**
- Event name
- Custom parameter: `variant`
- Custom parameter: `test_name`

**Metrics:**
- Event count
- Conversions
- Total revenue

**Filter:**
- Event name = `ab_test_conversion`
- Test name = `pricing_page`

**Breakdown:**
- Variante A vs. B
- Billing period (monthly vs. yearly)
- Plan name (Starter, Professional, Enterprise)

---

## 🔄 Nächste Schritte

### 1. Pricing-Page auf A/B-Test umstellen

**Optional:** Ersetzen Sie die aktuelle Pricing-Page durch die A/B-Test-Komponente:

```tsx
// In App.tsx
import { PricingABTest } from '@/components/PricingABTest';

<Route path="/pricing" component={PricingABTest} />
```

### 2. Test laufen lassen

**Dauer:** Mindestens 2 Wochen

**Monitoring:** Täglich GA4-Dashboard prüfen

### 3. Ergebnisse analysieren

**Nach 2 Wochen:**
- Conversion-Rate vergleichen
- Statistische Signifikanz prüfen
- Gewinner bestimmen

### 4. Gewinner implementieren

**Wenn Variante B gewinnt:**
- Jährliche Preise als Standard
- Monatliche Preise als Option

**Wenn Variante A gewinnt:**
- Monatliche Preise behalten
- Jährliche Preise weniger prominent

---

## 📞 Support

### A/B-Testing-Tools:
- **Optimizely:** https://www.optimizely.com
- **VWO:** https://vwo.com
- **Google Optimize:** https://optimize.google.com (deprecated, use GA4)

### Manus Support:
- **Feedback:** https://help.manus.im

---

**Status:** 🟢 A/B-Testing bereit  
**Empfehlung:** Test 2 Wochen laufen lassen und Ergebnisse analysieren
