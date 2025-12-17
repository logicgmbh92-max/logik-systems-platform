# Sentry Error-Tracking Setup

## 🎯 Ziel
Automatisches Error-Tracking und Performance-Monitoring für LOGIK SYSTEMS Plattform.

---

## 📦 Installation

```bash
pnpm add @sentry/node @sentry/react @sentry/tracing
```

---

## 🔧 Server-Side-Konfiguration

### 1. Erstelle `server/_core/sentry.ts`

```typescript
import * as Sentry from '@sentry/node';
import { ProfilingIntegration } from '@sentry/profiling-node';

export function initSentry() {
  if (!process.env.SENTRY_DSN) {
    console.log('[Sentry] DSN not configured, skipping initialization');
    return;
  }

  Sentry.init({
    dsn: process.env.SENTRY_DSN,
    environment: process.env.NODE_ENV || 'development',
    
    // Performance Monitoring
    tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.1 : 1.0,
    
    // Profiling
    profilesSampleRate: 0.1,
    integrations: [
      new ProfilingIntegration(),
    ],
    
    // Release tracking
    release: process.env.SENTRY_RELEASE || 'unknown',
    
    // Filter sensitive data
    beforeSend(event) {
      // Remove sensitive headers
      if (event.request?.headers) {
        delete event.request.headers['authorization'];
        delete event.request.headers['cookie'];
      }
      return event;
    },
  });

  console.log('[Sentry] Initialized for environment:', process.env.NODE_ENV);
}
```

### 2. Integriere in `server/_core/index.ts`

```typescript
import { initSentry } from './sentry';

// Ganz am Anfang der Datei, vor allen anderen Imports
initSentry();
```

### 3. Error-Handler-Middleware

```typescript
// In server/_core/index.ts, nach allen Routes
app.use(Sentry.Handlers.errorHandler());

// Custom error handler
app.use((err: any, req: any, res: any, next: any) => {
  console.error('[Error]', err);
  res.status(500).json({ error: 'Internal Server Error' });
});
```

---

## 🌐 Client-Side-Konfiguration

### 1. Erstelle `client/src/sentry.ts`

```typescript
import * as Sentry from '@sentry/react';
import { BrowserTracing } from '@sentry/tracing';

export function initSentry() {
  if (!import.meta.env.VITE_SENTRY_DSN) {
    console.log('[Sentry] DSN not configured, skipping initialization');
    return;
  }

  Sentry.init({
    dsn: import.meta.env.VITE_SENTRY_DSN,
    environment: import.meta.env.MODE,
    
    // Performance Monitoring
    integrations: [
      new BrowserTracing({
        tracePropagationTargets: ['localhost', 'logik-systems.com'],
      }),
    ],
    
    tracesSampleRate: import.meta.env.MODE === 'production' ? 0.1 : 1.0,
    
    // Release tracking
    release: import.meta.env.VITE_SENTRY_RELEASE || 'unknown',
    
    // User feedback
    beforeSend(event, hint) {
      // Filter out errors from browser extensions
      if (event.exception?.values?.[0]?.stacktrace?.frames?.some(
        frame => frame.filename?.includes('chrome-extension://')
      )) {
        return null;
      }
      return event;
    },
  });

  console.log('[Sentry] Initialized for environment:', import.meta.env.MODE);
}
```

### 2. Integriere in `client/src/main.tsx`

```typescript
import { initSentry } from './sentry';

// Ganz am Anfang
initSentry();
```

### 3. Error-Boundary-Komponente

```typescript
import * as Sentry from '@sentry/react';

// Wrap App mit Sentry ErrorBoundary
createRoot(document.getElementById("root")!).render(
  <Sentry.ErrorBoundary fallback={<ErrorFallback />}>
    <HelmetProvider>
      <trpc.Provider client={trpcClient} queryClient={queryClient}>
        <QueryClientProvider client={queryClient}>
          <App />
        </QueryClientProvider>
      </trpc.Provider>
    </HelmetProvider>
  </Sentry.ErrorBoundary>
);

// Fallback-Komponente
function ErrorFallback() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold mb-4">Something went wrong</h1>
        <p className="text-muted-foreground mb-4">
          We've been notified and are working on a fix.
        </p>
        <button 
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-primary text-white rounded"
        >
          Reload Page
        </button>
      </div>
    </div>
  );
}
```

---

## 🔐 Umgebungsvariablen

### Server (.env)
```bash
SENTRY_DSN=https://your-sentry-dsn@sentry.io/project-id
SENTRY_RELEASE=v1.0.0
SENTRY_ORG=logik-systems
SENTRY_PROJECT=logik-systems-backend
SENTRY_AUTH_TOKEN=your-auth-token
```

### Client (.env)
```bash
VITE_SENTRY_DSN=https://your-sentry-dsn@sentry.io/project-id
VITE_SENTRY_RELEASE=v1.0.0
```

---

## 📊 Custom Error-Tracking

### Manuelles Error-Tracking
```typescript
import * as Sentry from '@sentry/node'; // oder @sentry/react

try {
  // Risky operation
  await processAGISwarm(system);
} catch (error) {
  Sentry.captureException(error, {
    tags: {
      component: 'AGI-Swarm',
      systemId: system.id,
    },
    extra: {
      systemData: system,
    },
  });
  throw error;
}
```

### Performance-Tracking
```typescript
const transaction = Sentry.startTransaction({
  op: 'agi.swarm.process',
  name: 'AGI Swarm Processing',
});

try {
  const result = await processAGISwarm(system);
  transaction.setStatus('ok');
  return result;
} catch (error) {
  transaction.setStatus('internal_error');
  throw error;
} finally {
  transaction.finish();
}
```

### Breadcrumbs
```typescript
Sentry.addBreadcrumb({
  category: 'agi',
  message: 'Starting risk analysis',
  level: 'info',
  data: {
    systemId: system.id,
    headName: 'RiskAnalysis',
  },
});
```

---

## 🎯 Sentry-Dashboard-Konfiguration

### 1. Alerts einrichten
- **Error-Rate > 10/min** → Slack-Benachrichtigung
- **Performance-Degradation** → E-Mail an Team
- **Critical-Errors** → PagerDuty

### 2. Release-Tracking
```bash
# Bei Deployment
sentry-cli releases new v1.0.0
sentry-cli releases set-commits v1.0.0 --auto
sentry-cli releases finalize v1.0.0
sentry-cli releases deploys v1.0.0 new -e production
```

### 3. Source-Maps hochladen
```bash
# In package.json
"scripts": {
  "build": "vite build && sentry-cli sourcemaps upload --release=$SENTRY_RELEASE ./dist"
}
```

---

## 📈 Metriken & Monitoring

### Wichtige Metriken
- **Error-Rate:** < 0.1% (1 Error pro 1000 Requests)
- **Response-Time:** < 200ms (P95)
- **Apdex-Score:** > 0.95
- **Crash-Free-Rate:** > 99.9%

### Custom-Metriken
```typescript
Sentry.metrics.increment('agi.cache.hit', 1, {
  tags: { headName: 'RiskAnalysis' }
});

Sentry.metrics.distribution('agi.execution.time', executionTime, {
  tags: { headName: 'RiskAnalysis' },
  unit: 'millisecond',
});
```

---

## 🚨 Best Practices

1. **Nie sensible Daten loggen** (Passwörter, API-Keys, PII)
2. **beforeSend-Hook nutzen** für Daten-Filterung
3. **Context hinzufügen** für besseres Debugging
4. **Performance-Sampling** in Production (10-20%)
5. **Release-Tracking** für Regression-Analyse
6. **Source-Maps** für Stack-Traces
7. **User-Feedback** für bessere UX

---

## 🔗 Nützliche Links

- [Sentry Docs](https://docs.sentry.io/)
- [Node.js Integration](https://docs.sentry.io/platforms/node/)
- [React Integration](https://docs.sentry.io/platforms/javascript/guides/react/)
- [Performance Monitoring](https://docs.sentry.io/product/performance/)

---

**Status:** 📝 Dokumentation bereit - Installation optional  
**Hinweis:** Sentry ist optional und kann später hinzugefügt werden
