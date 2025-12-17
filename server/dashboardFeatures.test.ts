import { describe, it, expect, vi, beforeEach } from "vitest";
import { 
  getAvailableWidgets, 
  getDefaultLayout, 
  validateWidgetConfig, 
  validateLayout,
  addWidgetToLayout,
  removeWidgetFromLayout,
} from "./dashboardWidgets";
import { 
  generateReportEmailHTML,
  calculateNextSendTime,
  getFrequencyName,
  getReportTypeName
} from "./complianceReportEmail";

describe("Dashboard Widget Service", () => {
  describe("getAvailableWidgets", () => {
    it("should return all available widget types", () => {
      const widgets = getAvailableWidgets();
      expect(widgets).toBeInstanceOf(Array);
      expect(widgets.length).toBeGreaterThan(0);
      
      widgets.forEach(widget => {
        expect(widget).toHaveProperty("type");
        expect(widget).toHaveProperty("metadata");
        expect(widget.metadata).toHaveProperty("name");
      });
    });
    
    it("should include compliance-progress widget", () => {
      const widgets = getAvailableWidgets();
      const complianceWidget = widgets.find(w => w.type === "compliance-progress");
      expect(complianceWidget).toBeDefined();
    });
  });
  
  describe("getDefaultLayout", () => {
    it("should return default widget layout", () => {
      const layout = getDefaultLayout();
      expect(layout).toBeInstanceOf(Array);
      expect(layout.length).toBeGreaterThan(0);
    });
    
    it("should have valid widget configurations", () => {
      const layout = getDefaultLayout();
      layout.forEach(widget => {
        expect(widget).toHaveProperty("i");
        expect(widget).toHaveProperty("type");
        expect(widget).toHaveProperty("x");
        expect(widget).toHaveProperty("y");
        expect(widget).toHaveProperty("w");
        expect(widget).toHaveProperty("h");
        expect(widget.w).toBeGreaterThan(0);
        expect(widget.h).toBeGreaterThan(0);
      });
    });
  });
  
  describe("validateWidgetConfig", () => {
    it("should validate correct widget config", () => {
      const validConfig = {
        i: "test-widget",
        type: "compliance-progress" as const,
        x: 0,
        y: 0,
        w: 4,
        h: 2,
      };
      expect(validateWidgetConfig(validConfig)).toBe(true);
    });
    
    it("should reject invalid widget type", () => {
      const invalidConfig = {
        i: "test-widget",
        type: "invalid-type" as any,
        x: 0,
        y: 0,
        w: 4,
        h: 2,
      };
      expect(validateWidgetConfig(invalidConfig)).toBe(false);
    });
  });
  
  describe("validateLayout", () => {
    it("should validate correct layout", () => {
      const layout = getDefaultLayout();
      const result = validateLayout(layout);
      expect(result.valid).toBe(true);
    });
    
    it("should detect duplicate widget IDs", () => {
      const layout = [
        { i: "same-id", type: "compliance-progress" as const, x: 0, y: 0, w: 4, h: 2 },
        { i: "same-id", type: "alerts-summary" as const, x: 4, y: 0, w: 4, h: 2 },
      ];
      const result = validateLayout(layout);
      expect(result.valid).toBe(false);
    });
  });
  
  describe("addWidgetToLayout", () => {
    it("should add new widget to layout", () => {
      const layout = getDefaultLayout();
      const newLayout = addWidgetToLayout(layout, "risk-distribution");
      expect(newLayout.length).toBe(layout.length + 1);
      
      const newWidget = newLayout[newLayout.length - 1];
      expect(newWidget.type).toBe("risk-distribution");
    });
  });
  
  describe("removeWidgetFromLayout", () => {
    it("should remove widget from layout", () => {
      const layout = getDefaultLayout();
      const widgetToRemove = layout[0].i;
      const newLayout = removeWidgetFromLayout(layout, widgetToRemove);
      expect(newLayout.length).toBe(layout.length - 1);
    });
  });
});

describe("Compliance Report Email Service", () => {
  describe("generateReportEmailHTML", () => {
    const mockReportData = {
      userId: 1,
      userName: "Test User",
      companyName: "Test Company",
      reportDate: new Date("2025-01-15"),
      period: "Letzte 30 Tage",
      totalAISystems: 5,
      compliantSystems: 3,
      nonCompliantSystems: 1,
      pendingSystems: 1,
      overallComplianceScore: 60,
      riskDistribution: {
        unacceptable: 0,
        high: 2,
        limited: 1,
        minimal: 2,
      },
      recentChecks: [],
      activeAlerts: [],
      complianceTrend: "improving" as const,
      trendPercentage: 5,
      recommendations: ["Test recommendation"],
    };
    
    it("should generate HTML email content", () => {
      const html = generateReportEmailHTML(mockReportData, "summary");
      expect(html).toContain("<!DOCTYPE html>");
      expect(html).toContain("Test Company");
    });
    
    it("should include company name in header", () => {
      const html = generateReportEmailHTML(mockReportData, "summary");
      expect(html).toContain("Test Company");
    });
  });
  
  describe("getFrequencyName", () => {
    it("should return German frequency names", () => {
      expect(getFrequencyName("daily")).toBe("Täglich");
      expect(getFrequencyName("weekly")).toBe("Wöchentlich");
      expect(getFrequencyName("monthly")).toBe("Monatlich");
    });
  });
  
  describe("getReportTypeName", () => {
    it("should return German report type names", () => {
      expect(getReportTypeName("summary")).toBe("Zusammenfassung");
      expect(getReportTypeName("detailed")).toBe("Detailliert");
      expect(getReportTypeName("executive")).toBe("Executive Summary");
    });
  });
});
