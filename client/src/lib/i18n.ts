import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Language = "de" | "en" | "fr" | "es" | "it" | "nl";

interface I18nState {
  language: Language;
  setLanguage: (lang: Language) => void;
}

export const useI18n = create<I18nState>()(
  persist(
    (set) => ({
      language: "de" as Language,
      setLanguage: (lang: Language) => set({ language: lang }),
    }),
    {
      name: "logik-language",
    }
  )
);

export const translations = {
  de: {
    // Navigation
    "nav.features": "Features",
    "nav.pricing": "Preise",
    "nav.about": "Über uns",
    "nav.getStarted": "Jetzt starten",
    "nav.dashboard": "Dashboard",
    "nav.aiSystems": "AI-Systeme",
    "nav.riskAssessment": "Risikobewertung",
    "nav.reports": "Berichte",
    "nav.team": "Team",
    "nav.regulations": "Regulierungen",
    "nav.api": "API",
    "nav.webhooks": "Webhooks",
    "nav.settings": "Einstellungen",
    "nav.logout": "Abmelden",

    // Home
    "home.hero.badge": "Vertraut von 500+ Unternehmen",
    "home.hero.title": "EU AI Act Compliance",
    "home.hero.titleHighlight": "Einfach gemacht",
    "home.hero.description": "Die All-in-One-Plattform für die Verwaltung von KI-Systemen und die Sicherstellung der vollständigen Compliance mit den EU AI Act Vorschriften. Automatisierte Risikoklassifizierung, Echtzeit-Monitoring und audit-ready Dokumentation.",
    "home.hero.startTrial": "Kostenlos testen",
    "home.hero.viewPricing": "Preise ansehen",
    "home.hero.trialInfo": "14 Tage kostenlos",
    "home.hero.noCard": "Keine Kreditkarte erforderlich",
    "home.hero.cancelAnytime": "Jederzeit kündbar",

    // Features
    "features.title": "Alles was Sie brauchen",
    "features.subtitle": "Umfassende Tools für EU AI Act Compliance",
    "features.riskClassification.title": "Automatische Risikoklassifizierung",
    "features.riskClassification.description": "KI-gestützte Analyse klassifiziert Ihre Systeme automatisch nach EU AI Act Kategorien",
    "features.compliance.title": "Compliance-Monitoring",
    "features.compliance.description": "Echtzeit-Überwachung Ihres Compliance-Status mit automatischen Alerts",
    "features.documentation.title": "Audit-Ready Dokumentation",
    "features.documentation.description": "Automatisch generierte Berichte und Dokumentation für Audits",
    "features.updates.title": "Regulierungs-Updates",
    "features.updates.description": "Bleiben Sie informiert über Änderungen im EU AI Act",

    // Pricing
    "pricing.title": "Transparente Preise",
    "pricing.subtitle": "Wählen Sie den Plan, der zu Ihrem Unternehmen passt",
    "pricing.monthly": "Monatlich",
    "pricing.yearly": "Jährlich",
    "pricing.perMonth": "/Monat",
    "pricing.startTrial": "Kostenlos testen",
    "pricing.currentPlan": "Aktueller Plan",
    "pricing.popular": "Beliebt",

    // Dashboard
    "dashboard.welcome": "Willkommen zurück",
    "dashboard.overview": "Übersicht",
    "dashboard.totalSystems": "Gesamt AI-Systeme",
    "dashboard.compliant": "Compliant",
    "dashboard.pending": "Ausstehend",
    "dashboard.highRisk": "Hochrisiko",
    "dashboard.recentActivity": "Letzte Aktivitäten",
    "dashboard.noSystems": "Keine AI-Systeme registriert",
    "dashboard.addFirst": "Fügen Sie Ihr erstes AI-System hinzu",

    // AI Systems
    "systems.title": "AI-Systeme",
    "systems.add": "System hinzufügen",
    "systems.name": "Name",
    "systems.category": "Kategorie",
    "systems.riskLevel": "Risikostufe",
    "systems.status": "Status",
    "systems.actions": "Aktionen",
    "systems.edit": "Bearbeiten",
    "systems.delete": "Löschen",
    "systems.view": "Ansehen",

    // Risk Levels
    "risk.unacceptable": "Unzulässig",
    "risk.high": "Hoch",
    "risk.limited": "Begrenzt",
    "risk.minimal": "Minimal",

    // Status
    "status.compliant": "Compliant",
    "status.pending": "Ausstehend",
    "status.nonCompliant": "Nicht compliant",
    "status.active": "Aktiv",
    "status.paused": "Pausiert",

    // Common
    "common.save": "Speichern",
    "common.cancel": "Abbrechen",
    "common.delete": "Löschen",
    "common.edit": "Bearbeiten",
    "common.create": "Erstellen",
    "common.search": "Suchen",
    "common.filter": "Filtern",
    "common.export": "Exportieren",
    "common.import": "Importieren",
    "common.loading": "Laden...",
    "common.error": "Fehler",
    "common.success": "Erfolg",
    "common.confirm": "Bestätigen",
    "common.back": "Zurück",
    "common.next": "Weiter",
    "common.finish": "Fertig",

    // Settings
    "settings.title": "Einstellungen",
    "settings.language": "Sprache",
    "settings.theme": "Design",
    "settings.notifications": "Benachrichtigungen",
    "settings.profile": "Profil",
    "settings.billing": "Abrechnung",
    "settings.whiteLabel": "White-Label",

    // White Label
    "whiteLabel.title": "White-Label Einstellungen",
    "whiteLabel.description": "Passen Sie die Plattform mit Ihrem Branding an",
    "whiteLabel.companyName": "Firmenname",
    "whiteLabel.logo": "Logo",
    "whiteLabel.primaryColor": "Primärfarbe",
    "whiteLabel.customDomain": "Eigene Domain",

    // Webhooks
    "webhooks.title": "Webhooks",
    "webhooks.description": "Erhalten Sie Echtzeit-Benachrichtigungen bei Ereignissen",
    "webhooks.add": "Webhook hinzufügen",
    "webhooks.name": "Name",
    "webhooks.url": "Endpoint URL",
    "webhooks.events": "Ereignisse",
    "webhooks.test": "Testen",

    // Notifications
    "notifications.title": "Push-Benachrichtigungen",
    "notifications.description": "Erhalten Sie wichtige Updates direkt auf Ihr Gerät",
    "notifications.enabled": "Benachrichtigungen aktiviert",
    "notifications.denied": "Benachrichtigungen wurden abgelehnt",
    "notifications.error": "Fehler beim Aktivieren der Benachrichtigungen",
    "notifications.notSupported": "Nicht unterstützt",
    "notifications.browserNotSupported": "Ihr Browser unterstützt keine Push-Benachrichtigungen",
    "notifications.statusEnabled": "Aktiviert",
    "notifications.statusDenied": "Abgelehnt",
    "notifications.statusPending": "Nicht aktiviert",
    "notifications.statusEnabledDesc": "Sie erhalten Push-Benachrichtigungen",
    "notifications.statusDeniedDesc": "Bitte aktivieren Sie Benachrichtigungen in Ihren Browser-Einstellungen",
    "notifications.statusPendingDesc": "Aktivieren Sie Benachrichtigungen für wichtige Updates",
    "notifications.enable": "Aktivieren",
    "notifications.preferences": "Benachrichtigungseinstellungen",
    "notifications.preferenceSaved": "Einstellung gespeichert",
    "notifications.enableFirst": "Bitte aktivieren Sie zuerst die Benachrichtigungen",
    "notifications.testSent": "Test-Benachrichtigung gesendet",
    "notifications.complianceAlerts": "Compliance-Warnungen",
    "notifications.complianceAlertsDesc": "Bei Compliance-Problemen benachrichtigt werden",
    "notifications.riskChanges": "Risikostufen-Änderungen",
    "notifications.riskChangesDesc": "Bei Änderungen der Risikostufe benachrichtigt werden",
    "notifications.regulationUpdates": "Regulierungs-Updates",
    "notifications.regulationUpdatesDesc": "Bei neuen EU AI Act Änderungen benachrichtigt werden",
    "notifications.systemStatus": "System-Status",
    "notifications.systemStatusDesc": "Bei Änderungen des System-Status benachrichtigt werden",
    "notifications.subscriptionUpdates": "Abonnement-Updates",
    "notifications.subscriptionUpdatesDesc": "Bei Änderungen am Abonnement benachrichtigt werden",
    "notifications.sendTest": "Test-Benachrichtigung senden",

    // Footer
    "footer.rights": "Alle Rechte vorbehalten",
    "footer.privacy": "Datenschutz",
    "footer.terms": "AGB",
    "footer.imprint": "Impressum",
  },

  en: {
    // Navigation
    "nav.features": "Features",
    "nav.pricing": "Pricing",
    "nav.about": "About",
    "nav.getStarted": "Get Started",
    "nav.dashboard": "Dashboard",
    "nav.aiSystems": "AI Systems",
    "nav.riskAssessment": "Risk Assessment",
    "nav.reports": "Reports",
    "nav.team": "Team",
    "nav.regulations": "Regulations",
    "nav.api": "API",
    "nav.webhooks": "Webhooks",
    "nav.settings": "Settings",
    "nav.logout": "Logout",

    // Home
    "home.hero.badge": "Trusted by 500+ Companies",
    "home.hero.title": "EU AI Act Compliance",
    "home.hero.titleHighlight": "Made Simple",
    "home.hero.description": "The all-in-one platform for managing AI systems and ensuring full compliance with EU AI Act regulations. Automated risk classification, real-time monitoring, and audit-ready documentation.",
    "home.hero.startTrial": "Start Free Trial",
    "home.hero.viewPricing": "View Pricing",
    "home.hero.trialInfo": "14-day free trial",
    "home.hero.noCard": "No credit card required",
    "home.hero.cancelAnytime": "Cancel anytime",

    // Features
    "features.title": "Everything You Need",
    "features.subtitle": "Comprehensive tools for EU AI Act compliance",
    "features.riskClassification.title": "Automatic Risk Classification",
    "features.riskClassification.description": "AI-powered analysis automatically classifies your systems according to EU AI Act categories",
    "features.compliance.title": "Compliance Monitoring",
    "features.compliance.description": "Real-time monitoring of your compliance status with automatic alerts",
    "features.documentation.title": "Audit-Ready Documentation",
    "features.documentation.description": "Automatically generated reports and documentation for audits",
    "features.updates.title": "Regulation Updates",
    "features.updates.description": "Stay informed about changes in the EU AI Act",

    // Pricing
    "pricing.title": "Transparent Pricing",
    "pricing.subtitle": "Choose the plan that fits your business",
    "pricing.monthly": "Monthly",
    "pricing.yearly": "Yearly",
    "pricing.perMonth": "/month",
    "pricing.startTrial": "Start Free Trial",
    "pricing.currentPlan": "Current Plan",
    "pricing.popular": "Popular",

    // Dashboard
    "dashboard.welcome": "Welcome back",
    "dashboard.overview": "Overview",
    "dashboard.totalSystems": "Total AI Systems",
    "dashboard.compliant": "Compliant",
    "dashboard.pending": "Pending",
    "dashboard.highRisk": "High Risk",
    "dashboard.recentActivity": "Recent Activity",
    "dashboard.noSystems": "No AI systems registered",
    "dashboard.addFirst": "Add your first AI system",

    // AI Systems
    "systems.title": "AI Systems",
    "systems.add": "Add System",
    "systems.name": "Name",
    "systems.category": "Category",
    "systems.riskLevel": "Risk Level",
    "systems.status": "Status",
    "systems.actions": "Actions",
    "systems.edit": "Edit",
    "systems.delete": "Delete",
    "systems.view": "View",

    // Risk Levels
    "risk.unacceptable": "Unacceptable",
    "risk.high": "High",
    "risk.limited": "Limited",
    "risk.minimal": "Minimal",

    // Status
    "status.compliant": "Compliant",
    "status.pending": "Pending",
    "status.nonCompliant": "Non-compliant",
    "status.active": "Active",
    "status.paused": "Paused",

    // Common
    "common.save": "Save",
    "common.cancel": "Cancel",
    "common.delete": "Delete",
    "common.edit": "Edit",
    "common.create": "Create",
    "common.search": "Search",
    "common.filter": "Filter",
    "common.export": "Export",
    "common.import": "Import",
    "common.loading": "Loading...",
    "common.error": "Error",
    "common.success": "Success",
    "common.confirm": "Confirm",
    "common.back": "Back",
    "common.next": "Next",
    "common.finish": "Finish",

    // Settings
    "settings.title": "Settings",
    "settings.language": "Language",
    "settings.theme": "Theme",
    "settings.notifications": "Notifications",
    "settings.profile": "Profile",
    "settings.billing": "Billing",
    "settings.whiteLabel": "White-Label",

    // White Label
    "whiteLabel.title": "White-Label Settings",
    "whiteLabel.description": "Customize the platform with your branding",
    "whiteLabel.companyName": "Company Name",
    "whiteLabel.logo": "Logo",
    "whiteLabel.primaryColor": "Primary Color",
    "whiteLabel.customDomain": "Custom Domain",

    // Webhooks
    "webhooks.title": "Webhooks",
    "webhooks.description": "Receive real-time notifications when events occur",
    "webhooks.add": "Add Webhook",
    "webhooks.name": "Name",
    "webhooks.url": "Endpoint URL",
    "webhooks.events": "Events",
    "webhooks.test": "Test",

    // Notifications
    "notifications.title": "Push Notifications",
    "notifications.description": "Receive important updates directly on your device",
    "notifications.enabled": "Notifications enabled",
    "notifications.denied": "Notifications were denied",
    "notifications.error": "Error enabling notifications",
    "notifications.notSupported": "Not supported",
    "notifications.browserNotSupported": "Your browser does not support push notifications",
    "notifications.statusEnabled": "Enabled",
    "notifications.statusDenied": "Denied",
    "notifications.statusPending": "Not enabled",
    "notifications.statusEnabledDesc": "You will receive push notifications",
    "notifications.statusDeniedDesc": "Please enable notifications in your browser settings",
    "notifications.statusPendingDesc": "Enable notifications for important updates",
    "notifications.enable": "Enable",
    "notifications.preferences": "Notification Preferences",
    "notifications.preferenceSaved": "Preference saved",
    "notifications.enableFirst": "Please enable notifications first",
    "notifications.testSent": "Test notification sent",
    "notifications.complianceAlerts": "Compliance Alerts",
    "notifications.complianceAlertsDesc": "Get notified about compliance issues",
    "notifications.riskChanges": "Risk Level Changes",
    "notifications.riskChangesDesc": "Get notified when risk levels change",
    "notifications.regulationUpdates": "Regulation Updates",
    "notifications.regulationUpdatesDesc": "Get notified about EU AI Act changes",
    "notifications.systemStatus": "System Status",
    "notifications.systemStatusDesc": "Get notified about system status changes",
    "notifications.subscriptionUpdates": "Subscription Updates",
    "notifications.subscriptionUpdatesDesc": "Get notified about subscription changes",
    "notifications.sendTest": "Send Test Notification",

    // Footer
    "footer.rights": "All rights reserved",
    "footer.privacy": "Privacy Policy",
    "footer.terms": "Terms of Service",
    "footer.imprint": "Imprint",
  },
};

// Add placeholder translations for new languages
const extendedTranslations = {
  ...translations,
  fr: translations.en, // Use English as fallback for now
  es: translations.en,
  it: translations.en,
  nl: translations.en,
};

export type TranslationKey = keyof typeof translations.de;

export function useTranslation() {
  const { language } = useI18n();
  
  const t = (key: TranslationKey): string => {
    const langTranslations = extendedTranslations[language] || extendedTranslations.en;
    return langTranslations[key] || key;
  };

  return { t, language };
}
