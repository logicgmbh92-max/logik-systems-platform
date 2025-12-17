/**
 * Branchen-spezifische Compliance Templates
 * Vorkonfigurierte Pakete für Healthcare, Finance, Automotive, etc.
 */

import { db } from './db';
import { industryTemplates } from '../drizzle/schema';
import { eq, and } from 'drizzle-orm';

export type Industry = 'healthcare' | 'finance' | 'automotive' | 'manufacturing' | 'retail' | 'technology' | 'government' | 'education';

export interface RiskCategory {
  id: string;
  name: string;
  description: string;
  euAiActArticles: string[];
  typicalRiskLevel: 'minimal' | 'limited' | 'high' | 'unacceptable';
}

export interface ChecklistItem {
  id: string;
  category: string;
  requirement: string;
  description: string;
  mandatory: boolean;
  articleReference: string;
  evidenceRequired: string[];
}

export interface RequiredDocument {
  id: string;
  name: string;
  description: string;
  template?: string;
  mandatory: boolean;
}

export interface RegulatoryReference {
  id: string;
  name: string;
  description: string;
  url?: string;
  relevantArticles: string[];
}

export interface BestPractice {
  id: string;
  title: string;
  description: string;
  implementation: string[];
  benefits: string[];
}

// Pre-defined industry templates
export const INDUSTRY_TEMPLATES: Record<Industry, {
  name: string;
  description: string;
  riskCategories: RiskCategory[];
  complianceChecklist: ChecklistItem[];
  requiredDocuments: RequiredDocument[];
  regulatoryReferences: RegulatoryReference[];
  bestPractices: BestPractice[];
}> = {
  healthcare: {
    name: 'Healthcare & Medizintechnik',
    description: 'Compliance-Paket für KI-Systeme im Gesundheitswesen, medizinische Diagnostik und Patientenversorgung.',
    riskCategories: [
      {
        id: 'hc-1',
        name: 'Medizinische Diagnostik',
        description: 'KI-Systeme zur Unterstützung medizinischer Diagnosen',
        euAiActArticles: ['Art. 6', 'Anhang III'],
        typicalRiskLevel: 'high',
      },
      {
        id: 'hc-2',
        name: 'Patientendatenverarbeitung',
        description: 'Verarbeitung sensibler Gesundheitsdaten',
        euAiActArticles: ['Art. 10', 'Art. 14'],
        typicalRiskLevel: 'high',
      },
      {
        id: 'hc-3',
        name: 'Behandlungsempfehlungen',
        description: 'KI-gestützte Therapievorschläge',
        euAiActArticles: ['Art. 14', 'Art. 29'],
        typicalRiskLevel: 'high',
      },
    ],
    complianceChecklist: [
      {
        id: 'hc-cl-1',
        category: 'Risikomanagement',
        requirement: 'Klinische Validierung',
        description: 'Nachweis der klinischen Wirksamkeit und Sicherheit',
        mandatory: true,
        articleReference: 'Art. 9',
        evidenceRequired: ['Klinische Studien', 'Validierungsberichte'],
      },
      {
        id: 'hc-cl-2',
        category: 'Datenqualität',
        requirement: 'Medizinische Datenstandards',
        description: 'Einhaltung von HL7, FHIR und anderen medizinischen Datenstandards',
        mandatory: true,
        articleReference: 'Art. 10',
        evidenceRequired: ['Datenqualitätsbericht', 'Interoperabilitätsnachweis'],
      },
      {
        id: 'hc-cl-3',
        category: 'Menschliche Aufsicht',
        requirement: 'Ärztliche Überwachung',
        description: 'Sicherstellung der ärztlichen Kontrolle bei KI-Entscheidungen',
        mandatory: true,
        articleReference: 'Art. 14',
        evidenceRequired: ['Aufsichtsprotokoll', 'Eskalationsprozess'],
      },
    ],
    requiredDocuments: [
      { id: 'hc-doc-1', name: 'Klinischer Validierungsbericht', description: 'Nachweis der klinischen Wirksamkeit', mandatory: true },
      { id: 'hc-doc-2', name: 'Datenschutz-Folgenabschätzung', description: 'DSFA für Gesundheitsdaten', mandatory: true },
      { id: 'hc-doc-3', name: 'MDR-Konformitätserklärung', description: 'Medizinprodukteverordnung Konformität', mandatory: true },
    ],
    regulatoryReferences: [
      { id: 'hc-reg-1', name: 'EU AI Act', description: 'Verordnung über künstliche Intelligenz', relevantArticles: ['Art. 6', 'Art. 9', 'Art. 10', 'Art. 14'] },
      { id: 'hc-reg-2', name: 'MDR 2017/745', description: 'Medizinprodukteverordnung', relevantArticles: ['Art. 10', 'Art. 61'] },
      { id: 'hc-reg-3', name: 'DSGVO', description: 'Datenschutz-Grundverordnung', relevantArticles: ['Art. 9', 'Art. 35'] },
    ],
    bestPractices: [
      {
        id: 'hc-bp-1',
        title: 'Explainable AI in der Diagnostik',
        description: 'Transparente KI-Entscheidungen für medizinisches Personal',
        implementation: ['XAI-Methoden implementieren', 'Entscheidungsgründe dokumentieren', 'Schulungen durchführen'],
        benefits: ['Höhere Akzeptanz', 'Bessere Fehlerkorrektur', 'Rechtssicherheit'],
      },
    ],
  },

  finance: {
    name: 'Finanzdienstleistungen',
    description: 'Compliance-Paket für KI-Systeme in Banking, Versicherungen und Kreditwesen.',
    riskCategories: [
      {
        id: 'fin-1',
        name: 'Kreditwürdigkeitsprüfung',
        description: 'Automatisierte Bonitätsbewertung',
        euAiActArticles: ['Art. 6', 'Anhang III'],
        typicalRiskLevel: 'high',
      },
      {
        id: 'fin-2',
        name: 'Betrugserkennung',
        description: 'KI-basierte Fraud Detection',
        euAiActArticles: ['Art. 6', 'Art. 14'],
        typicalRiskLevel: 'limited',
      },
      {
        id: 'fin-3',
        name: 'Algorithmischer Handel',
        description: 'Automatisierte Trading-Systeme',
        euAiActArticles: ['Art. 9', 'Art. 15'],
        typicalRiskLevel: 'high',
      },
    ],
    complianceChecklist: [
      {
        id: 'fin-cl-1',
        category: 'Fairness',
        requirement: 'Bias-Prüfung',
        description: 'Regelmäßige Überprüfung auf diskriminierende Muster',
        mandatory: true,
        articleReference: 'Art. 10',
        evidenceRequired: ['Bias-Audit', 'Fairness-Metriken'],
      },
      {
        id: 'fin-cl-2',
        category: 'Transparenz',
        requirement: 'Erklärbarkeit von Kreditentscheidungen',
        description: 'Nachvollziehbare Begründung für Ablehnungen',
        mandatory: true,
        articleReference: 'Art. 13',
        evidenceRequired: ['Erklärungslogik', 'Kundeninformation'],
      },
    ],
    requiredDocuments: [
      { id: 'fin-doc-1', name: 'Algorithmus-Dokumentation', description: 'Technische Beschreibung der Entscheidungslogik', mandatory: true },
      { id: 'fin-doc-2', name: 'Fairness-Audit', description: 'Unabhängige Prüfung auf Diskriminierung', mandatory: true },
      { id: 'fin-doc-3', name: 'MaRisk-Konformität', description: 'Mindestanforderungen an das Risikomanagement', mandatory: true },
    ],
    regulatoryReferences: [
      { id: 'fin-reg-1', name: 'EU AI Act', description: 'Verordnung über künstliche Intelligenz', relevantArticles: ['Art. 6', 'Anhang III'] },
      { id: 'fin-reg-2', name: 'MaRisk', description: 'Mindestanforderungen an das Risikomanagement', relevantArticles: ['AT 7.2', 'BT 3.2'] },
      { id: 'fin-reg-3', name: 'DORA', description: 'Digital Operational Resilience Act', relevantArticles: ['Art. 3', 'Art. 6'] },
    ],
    bestPractices: [
      {
        id: 'fin-bp-1',
        title: 'Kontinuierliches Monitoring',
        description: 'Echtzeit-Überwachung von KI-Entscheidungen',
        implementation: ['Drift-Detection', 'Performance-Monitoring', 'Alert-System'],
        benefits: ['Früherkennung von Problemen', 'Compliance-Nachweis', 'Qualitätssicherung'],
      },
    ],
  },

  automotive: {
    name: 'Automotive & Mobilität',
    description: 'Compliance-Paket für KI-Systeme in Fahrzeugen, autonomes Fahren und Verkehrsmanagement.',
    riskCategories: [
      {
        id: 'auto-1',
        name: 'Autonomes Fahren',
        description: 'Selbstfahrende Fahrzeuge und Fahrassistenzsysteme',
        euAiActArticles: ['Art. 6', 'Anhang III'],
        typicalRiskLevel: 'high',
      },
      {
        id: 'auto-2',
        name: 'Verkehrsmanagement',
        description: 'KI-gesteuerte Verkehrsleitsysteme',
        euAiActArticles: ['Art. 6', 'Art. 9'],
        typicalRiskLevel: 'high',
      },
      {
        id: 'auto-3',
        name: 'Predictive Maintenance',
        description: 'Vorausschauende Wartung von Fahrzeugen',
        euAiActArticles: ['Art. 9', 'Art. 15'],
        typicalRiskLevel: 'limited',
      },
    ],
    complianceChecklist: [
      {
        id: 'auto-cl-1',
        category: 'Sicherheit',
        requirement: 'Funktionale Sicherheit',
        description: 'ISO 26262 Konformität für sicherheitskritische Systeme',
        mandatory: true,
        articleReference: 'Art. 9',
        evidenceRequired: ['ASIL-Bewertung', 'Sicherheitsanalyse'],
      },
      {
        id: 'auto-cl-2',
        category: 'Robustheit',
        requirement: 'Adversarial Testing',
        description: 'Prüfung gegen gezielte Angriffe und Edge Cases',
        mandatory: true,
        articleReference: 'Art. 15',
        evidenceRequired: ['Testberichte', 'Robustheitsanalyse'],
      },
    ],
    requiredDocuments: [
      { id: 'auto-doc-1', name: 'Sicherheitskonzept', description: 'Funktionale Sicherheit nach ISO 26262', mandatory: true },
      { id: 'auto-doc-2', name: 'Typgenehmigung', description: 'UN-Regelungen für automatisierte Fahrzeuge', mandatory: true },
      { id: 'auto-doc-3', name: 'Cybersecurity-Assessment', description: 'ISO/SAE 21434 Konformität', mandatory: true },
    ],
    regulatoryReferences: [
      { id: 'auto-reg-1', name: 'EU AI Act', description: 'Verordnung über künstliche Intelligenz', relevantArticles: ['Art. 6', 'Anhang III'] },
      { id: 'auto-reg-2', name: 'UN R157', description: 'Automatisierte Spurhaltesysteme', relevantArticles: ['5.', '6.'] },
      { id: 'auto-reg-3', name: 'ISO 26262', description: 'Funktionale Sicherheit', relevantArticles: ['Part 3', 'Part 4'] },
    ],
    bestPractices: [
      {
        id: 'auto-bp-1',
        title: 'Simulation-based Testing',
        description: 'Umfangreiche Tests in virtuellen Umgebungen',
        implementation: ['Szenario-Bibliothek aufbauen', 'Edge Cases testen', 'Continuous Integration'],
        benefits: ['Kosteneinsparung', 'Höhere Testabdeckung', 'Schnellere Iteration'],
      },
    ],
  },

  manufacturing: {
    name: 'Fertigung & Industrie 4.0',
    description: 'Compliance-Paket für KI-Systeme in der industriellen Fertigung und Automatisierung.',
    riskCategories: [
      {
        id: 'mfg-1',
        name: 'Robotik & Automation',
        description: 'Kollaborative Roboter und automatisierte Fertigungslinien',
        euAiActArticles: ['Art. 6', 'Anhang I'],
        typicalRiskLevel: 'high',
      },
      {
        id: 'mfg-2',
        name: 'Qualitätskontrolle',
        description: 'KI-basierte Qualitätsprüfung',
        euAiActArticles: ['Art. 9', 'Art. 15'],
        typicalRiskLevel: 'limited',
      },
    ],
    complianceChecklist: [
      {
        id: 'mfg-cl-1',
        category: 'Sicherheit',
        requirement: 'Maschinensicherheit',
        description: 'CE-Kennzeichnung und Maschinenrichtlinie',
        mandatory: true,
        articleReference: 'Art. 9',
        evidenceRequired: ['CE-Konformität', 'Risikobeurteilung'],
      },
    ],
    requiredDocuments: [
      { id: 'mfg-doc-1', name: 'CE-Konformitätserklärung', description: 'Maschinenrichtlinie 2006/42/EG', mandatory: true },
      { id: 'mfg-doc-2', name: 'Betriebsanleitung', description: 'Dokumentation für Bediener', mandatory: true },
    ],
    regulatoryReferences: [
      { id: 'mfg-reg-1', name: 'EU AI Act', description: 'Verordnung über künstliche Intelligenz', relevantArticles: ['Art. 6', 'Anhang I'] },
      { id: 'mfg-reg-2', name: 'Maschinenrichtlinie', description: '2006/42/EG', relevantArticles: ['Art. 5', 'Anhang I'] },
    ],
    bestPractices: [
      {
        id: 'mfg-bp-1',
        title: 'Digital Twin',
        description: 'Digitaler Zwilling für Simulation und Monitoring',
        implementation: ['Echtzeit-Datenerfassung', 'Simulationsmodelle', 'Predictive Analytics'],
        benefits: ['Optimierung', 'Fehlerprävention', 'Compliance-Dokumentation'],
      },
    ],
  },

  retail: {
    name: 'Handel & E-Commerce',
    description: 'Compliance-Paket für KI-Systeme im Einzelhandel und Online-Handel.',
    riskCategories: [
      {
        id: 'ret-1',
        name: 'Personalisierung',
        description: 'KI-basierte Produktempfehlungen',
        euAiActArticles: ['Art. 52'],
        typicalRiskLevel: 'minimal',
      },
      {
        id: 'ret-2',
        name: 'Dynamische Preisgestaltung',
        description: 'Algorithmische Preisanpassung',
        euAiActArticles: ['Art. 52', 'Art. 13'],
        typicalRiskLevel: 'limited',
      },
    ],
    complianceChecklist: [
      {
        id: 'ret-cl-1',
        category: 'Transparenz',
        requirement: 'KI-Kennzeichnung',
        description: 'Information über KI-generierte Empfehlungen',
        mandatory: true,
        articleReference: 'Art. 52',
        evidenceRequired: ['Kennzeichnungskonzept', 'UI-Screenshots'],
      },
    ],
    requiredDocuments: [
      { id: 'ret-doc-1', name: 'Transparenzhinweise', description: 'Kundeninformation über KI-Einsatz', mandatory: true },
    ],
    regulatoryReferences: [
      { id: 'ret-reg-1', name: 'EU AI Act', description: 'Verordnung über künstliche Intelligenz', relevantArticles: ['Art. 52'] },
      { id: 'ret-reg-2', name: 'DSGVO', description: 'Datenschutz-Grundverordnung', relevantArticles: ['Art. 22'] },
    ],
    bestPractices: [
      {
        id: 'ret-bp-1',
        title: 'Opt-out Möglichkeiten',
        description: 'Kunden können KI-Personalisierung deaktivieren',
        implementation: ['Präferenz-Center', 'Cookie-Management', 'Datenschutzeinstellungen'],
        benefits: ['Kundenvertrauen', 'DSGVO-Konformität', 'Transparenz'],
      },
    ],
  },

  technology: {
    name: 'Technologie & Software',
    description: 'Compliance-Paket für KI-Entwickler und Tech-Unternehmen.',
    riskCategories: [
      {
        id: 'tech-1',
        name: 'General Purpose AI',
        description: 'Allgemeine KI-Modelle und Foundation Models',
        euAiActArticles: ['Art. 52a', 'Art. 52b'],
        typicalRiskLevel: 'high',
      },
      {
        id: 'tech-2',
        name: 'KI-as-a-Service',
        description: 'Cloud-basierte KI-Dienste',
        euAiActArticles: ['Art. 28', 'Art. 29'],
        typicalRiskLevel: 'limited',
      },
    ],
    complianceChecklist: [
      {
        id: 'tech-cl-1',
        category: 'Dokumentation',
        requirement: 'Technische Dokumentation',
        description: 'Vollständige Systemdokumentation nach Anhang IV',
        mandatory: true,
        articleReference: 'Art. 11',
        evidenceRequired: ['Technische Dokumentation', 'Architekturdiagramme'],
      },
    ],
    requiredDocuments: [
      { id: 'tech-doc-1', name: 'Model Card', description: 'Dokumentation des KI-Modells', mandatory: true },
      { id: 'tech-doc-2', name: 'API-Dokumentation', description: 'Schnittstellenbeschreibung', mandatory: true },
    ],
    regulatoryReferences: [
      { id: 'tech-reg-1', name: 'EU AI Act', description: 'Verordnung über künstliche Intelligenz', relevantArticles: ['Art. 52a', 'Art. 52b', 'Anhang IV'] },
    ],
    bestPractices: [
      {
        id: 'tech-bp-1',
        title: 'Responsible AI Development',
        description: 'Ethische KI-Entwicklung von Anfang an',
        implementation: ['Ethics by Design', 'Impact Assessment', 'Stakeholder Engagement'],
        benefits: ['Marktvertrauen', 'Regulatorische Vorteile', 'Nachhaltige Innovation'],
      },
    ],
  },

  government: {
    name: 'Öffentlicher Sektor',
    description: 'Compliance-Paket für KI-Systeme in Behörden und öffentlicher Verwaltung.',
    riskCategories: [
      {
        id: 'gov-1',
        name: 'Verwaltungsentscheidungen',
        description: 'Automatisierte Bescheide und Anträge',
        euAiActArticles: ['Art. 6', 'Anhang III'],
        typicalRiskLevel: 'high',
      },
      {
        id: 'gov-2',
        name: 'Biometrische Identifikation',
        description: 'Gesichtserkennung und biometrische Systeme',
        euAiActArticles: ['Art. 5', 'Art. 6'],
        typicalRiskLevel: 'unacceptable',
      },
    ],
    complianceChecklist: [
      {
        id: 'gov-cl-1',
        category: 'Grundrechte',
        requirement: 'Grundrechte-Folgenabschätzung',
        description: 'Bewertung der Auswirkungen auf Grundrechte',
        mandatory: true,
        articleReference: 'Art. 29a',
        evidenceRequired: ['FRIA-Bericht', 'Stakeholder-Konsultation'],
      },
    ],
    requiredDocuments: [
      { id: 'gov-doc-1', name: 'Grundrechte-Folgenabschätzung', description: 'FRIA nach Art. 29a', mandatory: true },
      { id: 'gov-doc-2', name: 'Transparenzbericht', description: 'Öffentliche Dokumentation', mandatory: true },
    ],
    regulatoryReferences: [
      { id: 'gov-reg-1', name: 'EU AI Act', description: 'Verordnung über künstliche Intelligenz', relevantArticles: ['Art. 5', 'Art. 6', 'Art. 29a'] },
      { id: 'gov-reg-2', name: 'EU-Grundrechtecharta', description: 'Charta der Grundrechte', relevantArticles: ['Art. 8', 'Art. 21', 'Art. 41'] },
    ],
    bestPractices: [
      {
        id: 'gov-bp-1',
        title: 'Bürgerbeteiligung',
        description: 'Einbeziehung der Öffentlichkeit bei KI-Einsatz',
        implementation: ['Öffentliche Konsultationen', 'Transparenzportal', 'Beschwerdestelle'],
        benefits: ['Demokratische Legitimität', 'Vertrauensbildung', 'Qualitätsverbesserung'],
      },
    ],
  },

  education: {
    name: 'Bildung & Forschung',
    description: 'Compliance-Paket für KI-Systeme in Schulen, Universitäten und Forschungseinrichtungen.',
    riskCategories: [
      {
        id: 'edu-1',
        name: 'Bildungszugang',
        description: 'KI-Systeme für Zulassungsentscheidungen',
        euAiActArticles: ['Art. 6', 'Anhang III'],
        typicalRiskLevel: 'high',
      },
      {
        id: 'edu-2',
        name: 'Lernanalyse',
        description: 'Learning Analytics und adaptive Lernsysteme',
        euAiActArticles: ['Art. 6', 'Art. 14'],
        typicalRiskLevel: 'limited',
      },
    ],
    complianceChecklist: [
      {
        id: 'edu-cl-1',
        category: 'Fairness',
        requirement: 'Chancengleichheit',
        description: 'Keine Benachteiligung bestimmter Gruppen',
        mandatory: true,
        articleReference: 'Art. 10',
        evidenceRequired: ['Fairness-Analyse', 'Diversitätsprüfung'],
      },
    ],
    requiredDocuments: [
      { id: 'edu-doc-1', name: 'Pädagogisches Konzept', description: 'Didaktische Einbettung der KI', mandatory: true },
      { id: 'edu-doc-2', name: 'Datenschutzkonzept', description: 'Schutz von Schülerdaten', mandatory: true },
    ],
    regulatoryReferences: [
      { id: 'edu-reg-1', name: 'EU AI Act', description: 'Verordnung über künstliche Intelligenz', relevantArticles: ['Art. 6', 'Anhang III'] },
      { id: 'edu-reg-2', name: 'DSGVO', description: 'Besonderer Schutz für Minderjährige', relevantArticles: ['Art. 8', 'Erwägungsgrund 38'] },
    ],
    bestPractices: [
      {
        id: 'edu-bp-1',
        title: 'Pädagogische Begleitung',
        description: 'KI als Werkzeug, nicht als Ersatz für Lehrkräfte',
        implementation: ['Lehrerfortbildung', 'Begleitkonzept', 'Feedback-Schleifen'],
        benefits: ['Bessere Lernergebnisse', 'Akzeptanz', 'Qualitätssicherung'],
      },
    ],
  },
};

// Get all templates
export async function getAllTemplates() {
  return db.select().from(industryTemplates);
}

// Get template by industry
export async function getTemplateByIndustry(industry: Industry) {
  const [template] = await db
    .select()
    .from(industryTemplates)
    .where(eq(industryTemplates.industry, industry))
    .limit(1);

  if (template) {
    return template;
  }

  // Return pre-defined template if not in database
  const predefined = INDUSTRY_TEMPLATES[industry];
  if (predefined) {
    return {
      id: 0,
      name: predefined.name,
      slug: industry,
      description: predefined.description,
      industry,
      riskCategories: JSON.stringify(predefined.riskCategories),
      complianceChecklist: JSON.stringify(predefined.complianceChecklist),
      requiredDocuments: JSON.stringify(predefined.requiredDocuments),
      regulatoryReferences: JSON.stringify(predefined.regulatoryReferences),
      bestPractices: JSON.stringify(predefined.bestPractices),
      version: '1.0',
      isActive: true,
      usageCount: 0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  return null;
}

// Get template by slug
export async function getTemplateBySlug(slug: string) {
  const [template] = await db
    .select()
    .from(industryTemplates)
    .where(eq(industryTemplates.slug, slug))
    .limit(1);

  return template;
}

// Increment usage count
export async function incrementTemplateUsage(templateId: number) {
  const [template] = await db
    .select()
    .from(industryTemplates)
    .where(eq(industryTemplates.id, templateId))
    .limit(1);

  if (template) {
    await db
      .update(industryTemplates)
      .set({ usageCount: template.usageCount + 1 })
      .where(eq(industryTemplates.id, templateId));
  }
}

// Seed templates to database
export async function seedIndustryTemplates() {
  for (const [industry, template] of Object.entries(INDUSTRY_TEMPLATES)) {
    const existing = await getTemplateBySlug(industry);
    if (!existing) {
      await db.insert(industryTemplates).values({
        name: template.name,
        slug: industry,
        description: template.description,
        industry: industry as Industry,
        riskCategories: JSON.stringify(template.riskCategories),
        complianceChecklist: JSON.stringify(template.complianceChecklist),
        requiredDocuments: JSON.stringify(template.requiredDocuments),
        regulatoryReferences: JSON.stringify(template.regulatoryReferences),
        bestPractices: JSON.stringify(template.bestPractices),
      });
    }
  }
}
