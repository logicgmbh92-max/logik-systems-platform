// Industry-specific dashboard widget templates
// Provides pre-configured widget layouts for different industries

export type WidgetType =
  | "compliance-progress"
  | "calendar-deadlines"
  | "audit-status"
  | "certification-progress"
  | "ai-systems-overview"
  | "alerts-summary"
  | "trend-chart"
  | "risk-distribution"
  | "recent-activity"
  | "quick-actions";

export interface WidgetConfig {
  i: string;
  type: WidgetType;
  x: number;
  y: number;
  w: number;
  h: number;
  minW?: number;
  minH?: number;
}

export interface DashboardTemplate {
  id: string;
  name: string;
  nameDE: string;
  description: string;
  descriptionDE: string;
  industry: string;
  icon: string;
  widgets: WidgetConfig[];
  recommended: boolean;
}

// Finance/Banking Industry Template
const financeTemplate: DashboardTemplate = {
  id: "finance",
  name: "Finance & Banking",
  nameDE: "Finanzsektor & Banken",
  description: "Optimized for financial institutions with focus on risk management and regulatory compliance",
  descriptionDE: "Optimiert für Finanzinstitute mit Fokus auf Risikomanagement und regulatorische Compliance",
  industry: "finance",
  icon: "💰",
  recommended: true,
  widgets: [
    { i: "risk-distribution-1", type: "risk-distribution", x: 0, y: 0, w: 6, h: 3, minW: 4, minH: 2 },
    { i: "compliance-progress-1", type: "compliance-progress", x: 6, y: 0, w: 6, h: 3, minW: 4, minH: 2 },
    { i: "alerts-summary-1", type: "alerts-summary", x: 0, y: 3, w: 4, h: 3, minW: 3, minH: 2 },
    { i: "audit-status-1", type: "audit-status", x: 4, y: 3, w: 4, h: 3, minW: 3, minH: 2 },
    { i: "trend-chart-1", type: "trend-chart", x: 8, y: 3, w: 4, h: 3, minW: 3, minH: 2 },
    { i: "calendar-deadlines-1", type: "calendar-deadlines", x: 0, y: 6, w: 6, h: 3, minW: 4, minH: 2 },
    { i: "recent-activity-1", type: "recent-activity", x: 6, y: 6, w: 6, h: 3, minW: 4, minH: 2 },
  ],
};

// Healthcare Industry Template
const healthcareTemplate: DashboardTemplate = {
  id: "healthcare",
  name: "Healthcare",
  nameDE: "Gesundheitswesen",
  description: "Designed for healthcare providers with emphasis on patient data protection and medical AI compliance",
  descriptionDE: "Entwickelt für Gesundheitsdienstleister mit Schwerpunkt auf Patientendatenschutz und medizinische KI-Compliance",
  industry: "healthcare",
  icon: "🏥",
  recommended: true,
  widgets: [
    { i: "compliance-progress-1", type: "compliance-progress", x: 0, y: 0, w: 8, h: 3, minW: 6, minH: 2 },
    { i: "alerts-summary-1", type: "alerts-summary", x: 8, y: 0, w: 4, h: 3, minW: 3, minH: 2 },
    { i: "ai-systems-overview-1", type: "ai-systems-overview", x: 0, y: 3, w: 6, h: 4, minW: 4, minH: 3 },
    { i: "certification-progress-1", type: "certification-progress", x: 6, y: 3, w: 6, h: 4, minW: 4, minH: 3 },
    { i: "audit-status-1", type: "audit-status", x: 0, y: 7, w: 4, h: 3, minW: 3, minH: 2 },
    { i: "calendar-deadlines-1", type: "calendar-deadlines", x: 4, y: 7, w: 4, h: 3, minW: 3, minH: 2 },
    { i: "quick-actions-1", type: "quick-actions", x: 8, y: 7, w: 4, h: 3, minW: 3, minH: 2 },
  ],
};

// Manufacturing/Industry Template
const manufacturingTemplate: DashboardTemplate = {
  id: "manufacturing",
  name: "Manufacturing & Industry",
  nameDE: "Produktion & Industrie",
  description: "Tailored for manufacturing companies with focus on industrial AI systems and safety compliance",
  descriptionDE: "Maßgeschneidert für Fertigungsunternehmen mit Fokus auf industrielle KI-Systeme und Sicherheits-Compliance",
  industry: "manufacturing",
  icon: "🏭",
  recommended: true,
  widgets: [
    { i: "ai-systems-overview-1", type: "ai-systems-overview", x: 0, y: 0, w: 8, h: 4, minW: 6, minH: 3 },
    { i: "risk-distribution-1", type: "risk-distribution", x: 8, y: 0, w: 4, h: 4, minW: 3, minH: 3 },
    { i: "compliance-progress-1", type: "compliance-progress", x: 0, y: 4, w: 4, h: 3, minW: 3, minH: 2 },
    { i: "trend-chart-1", type: "trend-chart", x: 4, y: 4, w: 4, h: 3, minW: 3, minH: 2 },
    { i: "alerts-summary-1", type: "alerts-summary", x: 8, y: 4, w: 4, h: 3, minW: 3, minH: 2 },
    { i: "calendar-deadlines-1", type: "calendar-deadlines", x: 0, y: 7, w: 6, h: 3, minW: 4, minH: 2 },
    { i: "recent-activity-1", type: "recent-activity", x: 6, y: 7, w: 6, h: 3, minW: 4, minH: 2 },
  ],
};

// E-Commerce Template
const ecommerceTemplate: DashboardTemplate = {
  id: "ecommerce",
  name: "E-Commerce & Retail",
  nameDE: "E-Commerce & Einzelhandel",
  description: "Optimized for online retailers with focus on recommendation systems and customer data AI",
  descriptionDE: "Optimiert für Online-Händler mit Fokus auf Empfehlungssysteme und Kundendaten-KI",
  industry: "ecommerce",
  icon: "🛒",
  recommended: true,
  widgets: [
    { i: "compliance-progress-1", type: "compliance-progress", x: 0, y: 0, w: 6, h: 3, minW: 4, minH: 2 },
    { i: "ai-systems-overview-1", type: "ai-systems-overview", x: 6, y: 0, w: 6, h: 3, minW: 4, minH: 2 },
    { i: "trend-chart-1", type: "trend-chart", x: 0, y: 3, w: 8, h: 3, minW: 6, minH: 2 },
    { i: "alerts-summary-1", type: "alerts-summary", x: 8, y: 3, w: 4, h: 3, minW: 3, minH: 2 },
    { i: "quick-actions-1", type: "quick-actions", x: 0, y: 6, w: 4, h: 3, minW: 3, minH: 2 },
    { i: "recent-activity-1", type: "recent-activity", x: 4, y: 6, w: 4, h: 3, minW: 3, minH: 2 },
    { i: "calendar-deadlines-1", type: "calendar-deadlines", x: 8, y: 6, w: 4, h: 3, minW: 3, minH: 2 },
  ],
};

// Technology/SaaS Template
const technologyTemplate: DashboardTemplate = {
  id: "technology",
  name: "Technology & SaaS",
  nameDE: "Technologie & SaaS",
  description: "Built for tech companies with multiple AI products and rapid development cycles",
  descriptionDE: "Entwickelt für Tech-Unternehmen mit mehreren KI-Produkten und schnellen Entwicklungszyklen",
  industry: "technology",
  icon: "💻",
  recommended: false,
  widgets: [
    { i: "ai-systems-overview-1", type: "ai-systems-overview", x: 0, y: 0, w: 12, h: 4, minW: 8, minH: 3 },
    { i: "compliance-progress-1", type: "compliance-progress", x: 0, y: 4, w: 4, h: 3, minW: 3, minH: 2 },
    { i: "risk-distribution-1", type: "risk-distribution", x: 4, y: 4, w: 4, h: 3, minW: 3, minH: 2 },
    { i: "certification-progress-1", type: "certification-progress", x: 8, y: 4, w: 4, h: 3, minW: 3, minH: 2 },
    { i: "trend-chart-1", type: "trend-chart", x: 0, y: 7, w: 6, h: 3, minW: 4, minH: 2 },
    { i: "alerts-summary-1", type: "alerts-summary", x: 6, y: 7, w: 3, h: 3, minW: 3, minH: 2 },
    { i: "quick-actions-1", type: "quick-actions", x: 9, y: 7, w: 3, h: 3, minW: 3, minH: 2 },
  ],
};

// Government/Public Sector Template
const governmentTemplate: DashboardTemplate = {
  id: "government",
  name: "Government & Public Sector",
  nameDE: "Regierung & Öffentlicher Sektor",
  description: "Designed for government agencies with strict compliance requirements and transparency needs",
  descriptionDE: "Entwickelt für Regierungsbehörden mit strengen Compliance-Anforderungen und Transparenzbedürfnissen",
  industry: "government",
  icon: "🏛️",
  recommended: false,
  widgets: [
    { i: "compliance-progress-1", type: "compliance-progress", x: 0, y: 0, w: 6, h: 4, minW: 4, minH: 3 },
    { i: "audit-status-1", type: "audit-status", x: 6, y: 0, w: 6, h: 4, minW: 4, minH: 3 },
    { i: "risk-distribution-1", type: "risk-distribution", x: 0, y: 4, w: 4, h: 3, minW: 3, minH: 2 },
    { i: "certification-progress-1", type: "certification-progress", x: 4, y: 4, w: 4, h: 3, minW: 3, minH: 2 },
    { i: "alerts-summary-1", type: "alerts-summary", x: 8, y: 4, w: 4, h: 3, minW: 3, minH: 2 },
    { i: "calendar-deadlines-1", type: "calendar-deadlines", x: 0, y: 7, w: 6, h: 3, minW: 4, minH: 2 },
    { i: "recent-activity-1", type: "recent-activity", x: 6, y: 7, w: 6, h: 3, minW: 4, minH: 2 },
  ],
};

// Minimal/Startup Template
const startupTemplate: DashboardTemplate = {
  id: "startup",
  name: "Startup / Minimal",
  nameDE: "Startup / Minimal",
  description: "Streamlined dashboard for startups with few AI systems and limited compliance resources",
  descriptionDE: "Vereinfachtes Dashboard für Startups mit wenigen KI-Systemen und begrenzten Compliance-Ressourcen",
  industry: "startup",
  icon: "🚀",
  recommended: false,
  widgets: [
    { i: "compliance-progress-1", type: "compliance-progress", x: 0, y: 0, w: 6, h: 3, minW: 4, minH: 2 },
    { i: "quick-actions-1", type: "quick-actions", x: 6, y: 0, w: 6, h: 3, minW: 4, minH: 2 },
    { i: "ai-systems-overview-1", type: "ai-systems-overview", x: 0, y: 3, w: 8, h: 4, minW: 6, minH: 3 },
    { i: "alerts-summary-1", type: "alerts-summary", x: 8, y: 3, w: 4, h: 4, minW: 3, minH: 3 },
  ],
};

// All templates
export const dashboardTemplates: DashboardTemplate[] = [
  financeTemplate,
  healthcareTemplate,
  manufacturingTemplate,
  ecommerceTemplate,
  technologyTemplate,
  governmentTemplate,
  startupTemplate,
];

// Get all templates
export function getAllTemplates(): DashboardTemplate[] {
  return dashboardTemplates;
}

// Get template by ID
export function getTemplateById(id: string): DashboardTemplate | undefined {
  return dashboardTemplates.find(t => t.id === id);
}

// Get recommended templates
export function getRecommendedTemplates(): DashboardTemplate[] {
  return dashboardTemplates.filter(t => t.recommended);
}

// Get templates by industry
export function getTemplatesByIndustry(industry: string): DashboardTemplate[] {
  return dashboardTemplates.filter(t => t.industry === industry);
}

// Apply template - returns widget configuration
export function applyTemplate(templateId: string): WidgetConfig[] | null {
  const template = getTemplateById(templateId);
  if (!template) return null;
  
  // Deep clone widgets to avoid mutation
  return JSON.parse(JSON.stringify(template.widgets));
}
