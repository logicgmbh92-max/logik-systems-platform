/**
 * i18n Configuration
 * 
 * Multi-language support for global market penetration:
 * - DE (German) - Primary market
 * - EN (English) - International
 * - FR (French) - France, Belgium, Luxembourg
 * - ES (Spanish) - Spain, Latin America
 * - IT (Italian) - Italy
 * - NL (Dutch) - Netherlands, Belgium
 */

import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

// Translation resources
const resources = {
  de: {
    translation: {
      // Navigation
      nav: {
        features: "Funktionen",
        pricing: "Preise",
        about: "Über uns",
        contact: "Kontakt",
        blog: "Blog",
        getStarted: "Jetzt starten",
      },
      // Hero Section
      hero: {
        title: "EU AI Act Compliance Made Simple",
        subtitle: "Die All-in-One-Plattform für die Verwaltung von KI-Systemen und die Sicherstellung der vollständigen Einhaltung der EU AI Act-Vorschriften. Automatisierte Risikoklassifizierung, Echtzeit-Überwachung und audit-sichere Dokumentation.",
        cta: {
          trial: "14 Tage kostenlos testen",
          pricing: "Preise ansehen",
        },
        features: {
          trial: "14-tägige kostenlose Testversion",
          noCard: "Keine Kreditkarte erforderlich",
          cancel: "Jederzeit kündbar",
        },
      },
      // Features
      features: {
        title: "Leistungsstarke Funktionen für vollständige Compliance",
        riskClassification: {
          title: "Automatische Risikoklassifizierung",
          description: "KI-gestützte Bewertung Ihrer KI-Systeme nach EU AI Act-Kategorien: Unzulässig, Hoch, Begrenzt, Minimal.",
        },
        monitoring: {
          title: "Echtzeit-Überwachung",
          description: "24/7 Compliance-Überwachung mit sofortigen Warnungen bei Regulierungsänderungen oder Nicht-Compliance-Problemen.",
        },
        documentation: {
          title: "Audit-sichere Dokumentation",
          description: "Automatische Generierung vollständiger Compliance-Berichte und technischer Dokumentation für Audits.",
        },
        agi: {
          title: "AGI-gestützte Intelligenz",
          description: "8-köpfige Schwarm-Intelligenz mit kontinuierlichem Lernen und selbstoptimierenden Algorithmen.",
        },
      },
      // Pricing
      pricing: {
        title: "Transparente Preise für jede Unternehmensgröße",
        subtitle: "Wählen Sie den Plan, der zu Ihren Anforderungen passt. Alle Pläne beinhalten eine 14-tägige kostenlose Testversion.",
        monthly: "Monatlich",
        yearly: "Jährlich",
        save: "Sparen Sie 20%",
        perMonth: "/Monat",
        perYear: "/Jahr",
        selectPlan: "Plan auswählen",
        starter: {
          name: "Starter",
          description: "Perfekt für kleine Teams und Startups",
          features: [
            "Bis zu 5 KI-Systeme",
            "Automatische Risikoklassifizierung",
            "Tägliches Monitoring",
            "E-Mail-Support (48h)",
            "Basis-Dokumentation",
          ],
        },
        professional: {
          name: "Professional",
          description: "Ideal für wachsende Unternehmen",
          features: [
            "Bis zu 25 KI-Systeme",
            "24/7 Echtzeit-Monitoring",
            "Priority Support (12h)",
            "API-Zugang (10.000 Calls/Monat)",
            "Erweiterte Berichte",
            "Team-Kollaboration",
          ],
        },
        enterprise: {
          name: "Enterprise",
          description: "Für große Organisationen",
          features: [
            "Bis zu 100 KI-Systeme",
            "Premium Support (4h SLA, 24/7)",
            "SSO & Advanced Security",
            "Dedicated Customer Success Manager",
            "Custom Integrations",
            "On-Premise Option",
          ],
        },
        ultimate: {
          name: "Ultimate",
          description: "Maximale Leistung und Kontrolle",
          features: [
            "Unlimited KI-Systeme",
            "White-Label Solution",
            "Dedicated Compliance Team (3-5 Personen)",
            "On-Premise Deployment",
            "Custom SLAs",
            "24/7 Dedicated Support",
          ],
        },
      },
      // Common
      common: {
        learnMore: "Mehr erfahren",
        getStarted: "Jetzt starten",
        contactUs: "Kontaktieren Sie uns",
        readMore: "Weiterlesen",
        back: "Zurück",
        next: "Weiter",
        save: "Speichern",
        cancel: "Abbrechen",
        delete: "Löschen",
        edit: "Bearbeiten",
        loading: "Lädt...",
        error: "Fehler",
        success: "Erfolg",
      },
    },
  },
  en: {
    translation: {
      // Navigation
      nav: {
        features: "Features",
        pricing: "Pricing",
        about: "About",
        contact: "Contact",
        blog: "Blog",
        getStarted: "Get Started",
      },
      // Hero Section
      hero: {
        title: "EU AI Act Compliance Made Simple",
        subtitle: "The all-in-one platform for managing AI systems and ensuring full compliance with EU AI Act regulations. Automated risk classification, real-time monitoring, and audit-ready documentation.",
        cta: {
          trial: "Start Free Trial",
          pricing: "View Pricing",
        },
        features: {
          trial: "14-day free trial",
          noCard: "No credit card required",
          cancel: "Cancel anytime",
        },
      },
      // Features
      features: {
        title: "Powerful Features for Complete Compliance",
        riskClassification: {
          title: "Automated Risk Classification",
          description: "AI-powered assessment of your AI systems according to EU AI Act categories: Unacceptable, High, Limited, Minimal.",
        },
        monitoring: {
          title: "Real-Time Monitoring",
          description: "24/7 compliance monitoring with instant alerts for regulation changes or non-compliance issues.",
        },
        documentation: {
          title: "Audit-Ready Documentation",
          description: "Automatic generation of complete compliance reports and technical documentation for audits.",
        },
        agi: {
          title: "AGI-Powered Intelligence",
          description: "8-headed swarm intelligence with continuous learning and self-optimizing algorithms.",
        },
      },
      // Pricing
      pricing: {
        title: "Transparent Pricing for Every Business Size",
        subtitle: "Choose the plan that fits your needs. All plans include a 14-day free trial.",
        monthly: "Monthly",
        yearly: "Yearly",
        save: "Save 20%",
        perMonth: "/month",
        perYear: "/year",
        selectPlan: "Select Plan",
        starter: {
          name: "Starter",
          description: "Perfect for small teams and startups",
          features: [
            "Up to 5 AI systems",
            "Automated risk classification",
            "Daily monitoring",
            "Email support (48h)",
            "Basic documentation",
          ],
        },
        professional: {
          name: "Professional",
          description: "Ideal for growing companies",
          features: [
            "Up to 25 AI systems",
            "24/7 real-time monitoring",
            "Priority support (12h)",
            "API access (10,000 calls/month)",
            "Advanced reports",
            "Team collaboration",
          ],
        },
        enterprise: {
          name: "Enterprise",
          description: "For large organizations",
          features: [
            "Up to 100 AI systems",
            "Premium support (4h SLA, 24/7)",
            "SSO & Advanced Security",
            "Dedicated Customer Success Manager",
            "Custom integrations",
            "On-premise option",
          ],
        },
        ultimate: {
          name: "Ultimate",
          description: "Maximum performance and control",
          features: [
            "Unlimited AI systems",
            "White-label solution",
            "Dedicated compliance team (3-5 people)",
            "On-premise deployment",
            "Custom SLAs",
            "24/7 dedicated support",
          ],
        },
      },
      // Common
      common: {
        learnMore: "Learn More",
        getStarted: "Get Started",
        contactUs: "Contact Us",
        readMore: "Read More",
        back: "Back",
        next: "Next",
        save: "Save",
        cancel: "Cancel",
        delete: "Delete",
        edit: "Edit",
        loading: "Loading...",
        error: "Error",
        success: "Success",
      },
    },
  },
  fr: {
    translation: {
      nav: {
        features: "Fonctionnalités",
        pricing: "Tarifs",
        about: "À propos",
        contact: "Contact",
        blog: "Blog",
        getStarted: "Commencer",
      },
      hero: {
        title: "Conformité EU AI Act Simplifiée",
        subtitle: "La plateforme tout-en-un pour gérer les systèmes d'IA et assurer la conformité totale avec les réglementations EU AI Act. Classification automatique des risques, surveillance en temps réel et documentation prête pour l'audit.",
        cta: {
          trial: "Essai gratuit 14 jours",
          pricing: "Voir les tarifs",
        },
        features: {
          trial: "Essai gratuit de 14 jours",
          noCard: "Aucune carte de crédit requise",
          cancel: "Annulation à tout moment",
        },
      },
      common: {
        learnMore: "En savoir plus",
        getStarted: "Commencer",
        contactUs: "Nous contacter",
        readMore: "Lire la suite",
        back: "Retour",
        next: "Suivant",
        save: "Enregistrer",
        cancel: "Annuler",
        delete: "Supprimer",
        edit: "Modifier",
        loading: "Chargement...",
        error: "Erreur",
        success: "Succès",
      },
    },
  },
  es: {
    translation: {
      nav: {
        features: "Características",
        pricing: "Precios",
        about: "Acerca de",
        contact: "Contacto",
        blog: "Blog",
        getStarted: "Comenzar",
      },
      hero: {
        title: "Cumplimiento EU AI Act Simplificado",
        subtitle: "La plataforma todo-en-uno para gestionar sistemas de IA y garantizar el cumplimiento total con las regulaciones EU AI Act. Clasificación automática de riesgos, monitoreo en tiempo real y documentación lista para auditoría.",
        cta: {
          trial: "Prueba gratuita 14 días",
          pricing: "Ver precios",
        },
        features: {
          trial: "Prueba gratuita de 14 días",
          noCard: "No se requiere tarjeta de crédito",
          cancel: "Cancelar en cualquier momento",
        },
      },
      common: {
        learnMore: "Saber más",
        getStarted: "Comenzar",
        contactUs: "Contáctenos",
        readMore: "Leer más",
        back: "Atrás",
        next: "Siguiente",
        save: "Guardar",
        cancel: "Cancelar",
        delete: "Eliminar",
        edit: "Editar",
        loading: "Cargando...",
        error: "Error",
        success: "Éxito",
      },
    },
  },
  it: {
    translation: {
      nav: {
        features: "Caratteristiche",
        pricing: "Prezzi",
        about: "Chi siamo",
        contact: "Contatto",
        blog: "Blog",
        getStarted: "Inizia",
      },
      hero: {
        title: "Conformità EU AI Act Semplificata",
        subtitle: "La piattaforma all-in-one per gestire i sistemi di IA e garantire la piena conformità con le normative EU AI Act. Classificazione automatica dei rischi, monitoraggio in tempo reale e documentazione pronta per l'audit.",
        cta: {
          trial: "Prova gratuita 14 giorni",
          pricing: "Vedi prezzi",
        },
        features: {
          trial: "Prova gratuita di 14 giorni",
          noCard: "Nessuna carta di credito richiesta",
          cancel: "Annulla in qualsiasi momento",
        },
      },
      common: {
        learnMore: "Scopri di più",
        getStarted: "Inizia",
        contactUs: "Contattaci",
        readMore: "Leggi di più",
        back: "Indietro",
        next: "Avanti",
        save: "Salva",
        cancel: "Annulla",
        delete: "Elimina",
        edit: "Modifica",
        loading: "Caricamento...",
        error: "Errore",
        success: "Successo",
      },
    },
  },
  nl: {
    translation: {
      nav: {
        features: "Functies",
        pricing: "Prijzen",
        about: "Over ons",
        contact: "Contact",
        blog: "Blog",
        getStarted: "Aan de slag",
      },
      hero: {
        title: "EU AI Act Compliance Vereenvoudigd",
        subtitle: "Het alles-in-één platform voor het beheren van AI-systemen en het waarborgen van volledige naleving van EU AI Act-regelgeving. Geautomatiseerde risicoclassificatie, realtime monitoring en audit-klare documentatie.",
        cta: {
          trial: "14 dagen gratis proberen",
          pricing: "Bekijk prijzen",
        },
        features: {
          trial: "14 dagen gratis proefperiode",
          noCard: "Geen creditcard vereist",
          cancel: "Altijd opzegbaar",
        },
      },
      common: {
        learnMore: "Meer informatie",
        getStarted: "Aan de slag",
        contactUs: "Neem contact op",
        readMore: "Lees meer",
        back: "Terug",
        next: "Volgende",
        save: "Opslaan",
        cancel: "Annuleren",
        delete: "Verwijderen",
        edit: "Bewerken",
        loading: "Laden...",
        error: "Fout",
        success: "Succes",
      },
    },
  },
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: "en",
    supportedLngs: ["de", "en", "fr", "es", "it", "nl"],
    interpolation: {
      escapeValue: false, // React already escapes
    },
    detection: {
      order: ["querystring", "cookie", "localStorage", "navigator", "htmlTag"],
      caches: ["localStorage", "cookie"],
    },
  });

export default i18n;
