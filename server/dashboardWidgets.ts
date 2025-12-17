// Dashboard Widget Configuration Service
// Stores user's personalized widget layouts

import { db } from "./db";
import { eq, and } from "drizzle-orm";

// Widget types available in the dashboard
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
  i: string; // unique widget id
  type: WidgetType;
  x: number;
  y: number;
  w: number;
  h: number;
  minW?: number;
  minH?: number;
  maxW?: number;
  maxH?: number;
  static?: boolean;
}

export interface DashboardLayout {
  userId: number;
  widgets: WidgetConfig[];
  updatedAt: Date;
}

// Default widget layout for new users
export const defaultWidgets: WidgetConfig[] = [
  { i: "compliance-progress", type: "compliance-progress", x: 0, y: 0, w: 4, h: 2, minW: 2, minH: 2 },
  { i: "calendar-deadlines", type: "calendar-deadlines", x: 4, y: 0, w: 4, h: 2, minW: 2, minH: 2 },
  { i: "audit-status", type: "audit-status", x: 8, y: 0, w: 4, h: 2, minW: 2, minH: 2 },
  { i: "ai-systems-overview", type: "ai-systems-overview", x: 0, y: 2, w: 6, h: 3, minW: 3, minH: 2 },
  { i: "alerts-summary", type: "alerts-summary", x: 6, y: 2, w: 6, h: 3, minW: 3, minH: 2 },
  { i: "trend-chart", type: "trend-chart", x: 0, y: 5, w: 8, h: 3, minW: 4, minH: 2 },
  { i: "quick-actions", type: "quick-actions", x: 8, y: 5, w: 4, h: 3, minW: 2, minH: 2 },
];

// Widget metadata for UI
export const widgetMetadata: Record<WidgetType, { name: string; nameDE: string; description: string; icon: string }> = {
  "compliance-progress": {
    name: "Compliance Progress",
    nameDE: "Compliance-Fortschritt",
    description: "Overall compliance score and progress",
    icon: "CheckCircle",
  },
  "calendar-deadlines": {
    name: "Calendar Deadlines",
    nameDE: "Kalender-Fristen",
    description: "Upcoming compliance deadlines",
    icon: "Calendar",
  },
  "audit-status": {
    name: "Audit Status",
    nameDE: "Audit-Status",
    description: "Current audit status overview",
    icon: "ClipboardCheck",
  },
  "certification-progress": {
    name: "Certification Progress",
    nameDE: "Zertifizierungs-Fortschritt",
    description: "EU AI Act certification progress",
    icon: "Award",
  },
  "ai-systems-overview": {
    name: "AI Systems Overview",
    nameDE: "KI-Systeme Übersicht",
    description: "Summary of all AI systems",
    icon: "Cpu",
  },
  "alerts-summary": {
    name: "Alerts Summary",
    nameDE: "Warnungen",
    description: "Recent alerts and notifications",
    icon: "Bell",
  },
  "trend-chart": {
    name: "Compliance Trend",
    nameDE: "Compliance-Trend",
    description: "Historical compliance score chart",
    icon: "TrendingUp",
  },
  "risk-distribution": {
    name: "Risk Distribution",
    nameDE: "Risiko-Verteilung",
    description: "Distribution of AI systems by risk level",
    icon: "PieChart",
  },
  "recent-activity": {
    name: "Recent Activity",
    nameDE: "Letzte Aktivitäten",
    description: "Recent compliance activities",
    icon: "Activity",
  },
  "quick-actions": {
    name: "Quick Actions",
    nameDE: "Schnellaktionen",
    description: "Common quick actions",
    icon: "Zap",
  },
};

// Get all available widget types
export function getAvailableWidgets(): { type: WidgetType; metadata: typeof widgetMetadata[WidgetType] }[] {
  return Object.entries(widgetMetadata).map(([type, metadata]) => ({
    type: type as WidgetType,
    metadata,
  }));
}

// Get default layout
export function getDefaultLayout(): WidgetConfig[] {
  return [...defaultWidgets];
}

// Validate widget configuration
export function validateWidgetConfig(config: WidgetConfig): boolean {
  if (!config.i || !config.type) return false;
  if (typeof config.x !== "number" || typeof config.y !== "number") return false;
  if (typeof config.w !== "number" || typeof config.h !== "number") return false;
  if (config.w < 1 || config.h < 1) return false;
  if (!widgetMetadata[config.type]) return false;
  return true;
}

// Validate entire layout
export function validateLayout(widgets: WidgetConfig[]): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const ids = new Set<string>();

  for (const widget of widgets) {
    if (!validateWidgetConfig(widget)) {
      errors.push(`Invalid widget configuration: ${widget.i}`);
    }
    if (ids.has(widget.i)) {
      errors.push(`Duplicate widget ID: ${widget.i}`);
    }
    ids.add(widget.i);
  }

  return { valid: errors.length === 0, errors };
}

// Add a new widget to layout
export function addWidgetToLayout(
  layout: WidgetConfig[],
  type: WidgetType
): WidgetConfig[] {
  const id = `${type}-${Date.now()}`;
  const metadata = widgetMetadata[type];
  
  // Find the next available position
  let maxY = 0;
  for (const widget of layout) {
    const bottomY = widget.y + widget.h;
    if (bottomY > maxY) maxY = bottomY;
  }

  const newWidget: WidgetConfig = {
    i: id,
    type,
    x: 0,
    y: maxY,
    w: 4,
    h: 2,
    minW: 2,
    minH: 2,
  };

  return [...layout, newWidget];
}

// Remove a widget from layout
export function removeWidgetFromLayout(
  layout: WidgetConfig[],
  widgetId: string
): WidgetConfig[] {
  return layout.filter((w) => w.i !== widgetId);
}

// Export functions for testing
export const dashboardWidgetService = {
  getAvailableWidgets,
  getDefaultLayout,
  validateWidgetConfig,
  validateLayout,
  addWidgetToLayout,
  removeWidgetFromLayout,
  widgetMetadata,
  defaultWidgets,
};
