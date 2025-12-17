/**
 * DSGVO-konformer Cookie-Consent-Banner
 * 
 * Verwaltet Einwilligungen für Google Analytics 4 und Intercom.
 */

import { useEffect, useState } from 'react';
import CookieConsentBanner from 'react-cookie-consent';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';

// Declare gtag for TypeScript
declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
    Intercom?: (...args: any[]) => void;
  }
}

export function CookieConsent() {
  const [showSettings, setShowSettings] = useState(false);
  const [preferences, setPreferences] = useState({
    necessary: true, // Always true (required)
    analytics: false,
    marketing: false,
  });

  // Update consent for GA4
  const updateGA4Consent = (analytics: boolean) => {
    if (typeof window.gtag === 'function') {
      window.gtag('consent', 'update', {
        analytics_storage: analytics ? 'granted' : 'denied',
      });
    }
  };

  // Update consent for Intercom
  const updateIntercomConsent = (marketing: boolean) => {
    if (typeof window.Intercom === 'function') {
      if (marketing) {
        window.Intercom('boot', {
          app_id: import.meta.env.VITE_INTERCOM_APP_ID,
        });
      } else {
        window.Intercom('shutdown');
      }
    }
  };

  // Handle accept all
  const handleAcceptAll = () => {
    const newPreferences = {
      necessary: true,
      analytics: true,
      marketing: true,
    };
    setPreferences(newPreferences);
    localStorage.setItem('cookie_preferences', JSON.stringify(newPreferences));
    updateGA4Consent(true);
    updateIntercomConsent(true);
  };

  // Handle reject all (except necessary)
  const handleRejectAll = () => {
    const newPreferences = {
      necessary: true,
      analytics: false,
      marketing: false,
    };
    setPreferences(newPreferences);
    localStorage.setItem('cookie_preferences', JSON.stringify(newPreferences));
    updateGA4Consent(false);
    updateIntercomConsent(false);
  };

  // Handle save preferences
  const handleSavePreferences = () => {
    localStorage.setItem('cookie_preferences', JSON.stringify(preferences));
    updateGA4Consent(preferences.analytics);
    updateIntercomConsent(preferences.marketing);
    setShowSettings(false);
  };

  // Load saved preferences on mount
  useEffect(() => {
    const saved = localStorage.getItem('cookie_preferences');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setPreferences(parsed);
        updateGA4Consent(parsed.analytics);
        updateIntercomConsent(parsed.marketing);
      } catch (e) {
        console.error('Failed to parse cookie preferences', e);
      }
    }
  }, []);

  return (
    <>
      <CookieConsentBanner
        location="bottom"
        buttonText="Alle akzeptieren"
        declineButtonText="Alle ablehnen"
        enableDeclineButton
        onAccept={handleAcceptAll}
        onDecline={handleRejectAll}
        cookieName="logik_systems_cookie_consent"
        style={{
          background: 'hsl(var(--background))',
          border: '1px solid hsl(var(--border))',
          borderRadius: '12px',
          bottom: '20px',
          left: '20px',
          right: '20px',
          maxWidth: '600px',
          margin: '0 auto',
          padding: '24px',
          boxShadow: '0 10px 40px rgba(0, 0, 0, 0.1)',
        }}
        buttonStyle={{
          background: 'hsl(var(--primary))',
          color: 'hsl(var(--primary-foreground))',
          fontSize: '14px',
          padding: '10px 20px',
          borderRadius: '6px',
          border: 'none',
          cursor: 'pointer',
          fontWeight: '500',
        }}
        declineButtonStyle={{
          background: 'transparent',
          color: 'hsl(var(--muted-foreground))',
          fontSize: '14px',
          padding: '10px 20px',
          borderRadius: '6px',
          border: '1px solid hsl(var(--border))',
          cursor: 'pointer',
          fontWeight: '500',
        }}
        expires={365}
      >
        <div className="flex items-start gap-4">
          <div className="flex-1">
            <h3 className="text-lg font-semibold mb-2 text-foreground">
              🍪 Wir verwenden Cookies
            </h3>
            <p className="text-sm text-muted-foreground mb-4">
              Wir nutzen Cookies, um Ihre Erfahrung zu verbessern, Traffic zu analysieren und personalisierte Inhalte anzuzeigen. 
              Sie können Ihre Einstellungen jederzeit anpassen.
            </p>
            <button
              onClick={() => setShowSettings(true)}
              className="text-sm text-primary hover:underline"
            >
              Cookie-Einstellungen anpassen
            </button>
            {' · '}
            <a
              href="/datenschutz"
              className="text-sm text-primary hover:underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              Datenschutzerklärung
            </a>
          </div>
        </div>
      </CookieConsentBanner>

      {/* Cookie Settings Modal */}
      {showSettings && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-background border border-border rounded-lg max-w-2xl w-full p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-foreground">Cookie-Einstellungen</h2>
              <button
                onClick={() => setShowSettings(false)}
                className="p-2 hover:bg-muted rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-6">
              {/* Necessary Cookies */}
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-border">
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground mb-1">
                    Notwendige Cookies
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Diese Cookies sind für die Grundfunktionen der Website erforderlich und können nicht deaktiviert werden.
                  </p>
                </div>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={true}
                    disabled
                    className="w-5 h-5"
                  />
                  <span className="ml-2 text-sm text-muted-foreground">Immer aktiv</span>
                </div>
              </div>

              {/* Analytics Cookies */}
              <div className="flex items-start justify-between gap-4 pb-4 border-b border-border">
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground mb-1">
                    Analyse-Cookies (Google Analytics)
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Diese Cookies helfen uns zu verstehen, wie Besucher mit der Website interagieren, 
                    indem Informationen anonym gesammelt und gemeldet werden.
                  </p>
                </div>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={preferences.analytics}
                    onChange={(e) => setPreferences({ ...preferences, analytics: e.target.checked })}
                    className="w-5 h-5"
                  />
                </div>
              </div>

              {/* Marketing Cookies */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <h3 className="font-semibold text-foreground mb-1">
                    Marketing-Cookies (Intercom)
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Diese Cookies werden verwendet, um personalisierte Werbung und Support-Nachrichten anzuzeigen, 
                    die für Sie relevant sind.
                  </p>
                </div>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={preferences.marketing}
                    onChange={(e) => setPreferences({ ...preferences, marketing: e.target.checked })}
                    className="w-5 h-5"
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-8">
              <Button
                onClick={handleSavePreferences}
                className="flex-1"
              >
                Einstellungen speichern
              </Button>
              <Button
                onClick={handleAcceptAll}
                variant="outline"
                className="flex-1"
              >
                Alle akzeptieren
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
