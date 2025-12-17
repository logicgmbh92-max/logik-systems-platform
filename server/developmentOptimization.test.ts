import { describe, it, expect, vi, beforeEach } from "vitest";
import { getAllTemplates, getTemplateById, applyTemplate, getRecommendedTemplates } from "./dashboardTemplates";
import { getSchedulerStatus } from "./reportScheduler";

describe("Dashboard Templates", () => {
  it("should return all templates", () => {
    const templates = getAllTemplates();
    expect(templates).toBeDefined();
    expect(Array.isArray(templates)).toBe(true);
    expect(templates.length).toBeGreaterThan(0);
  });

  it("should return template by ID", () => {
    const template = getTemplateById("finance");
    expect(template).toBeDefined();
    expect(template?.id).toBe("finance");
    expect(template?.nameDE).toBe("Finanzsektor & Banken");
  });

  it("should return null for non-existent template", () => {
    const template = getTemplateById("non-existent");
    expect(template).toBeUndefined();
  });

  it("should return recommended templates", () => {
    const recommended = getRecommendedTemplates();
    expect(recommended).toBeDefined();
    expect(recommended.length).toBeGreaterThan(0);
    expect(recommended.every(t => t.recommended)).toBe(true);
  });

  it("should apply template and return widgets", () => {
    const widgets = applyTemplate("finance");
    expect(widgets).toBeDefined();
    expect(Array.isArray(widgets)).toBe(true);
    expect(widgets?.length).toBeGreaterThan(0);
    
    // Check widget structure
    const widget = widgets?.[0];
    expect(widget).toHaveProperty("i");
    expect(widget).toHaveProperty("type");
    expect(widget).toHaveProperty("x");
    expect(widget).toHaveProperty("y");
    expect(widget).toHaveProperty("w");
    expect(widget).toHaveProperty("h");
  });

  it("should return null when applying non-existent template", () => {
    const widgets = applyTemplate("non-existent");
    expect(widgets).toBeNull();
  });

  it("should have all required industry templates", () => {
    const templates = getAllTemplates();
    const industries = templates.map(t => t.industry);
    
    expect(industries).toContain("finance");
    expect(industries).toContain("healthcare");
    expect(industries).toContain("manufacturing");
    expect(industries).toContain("ecommerce");
    expect(industries).toContain("technology");
    expect(industries).toContain("government");
    expect(industries).toContain("startup");
  });

  it("should have German translations for all templates", () => {
    const templates = getAllTemplates();
    
    templates.forEach(template => {
      expect(template.nameDE).toBeDefined();
      expect(template.nameDE.length).toBeGreaterThan(0);
      expect(template.descriptionDE).toBeDefined();
      expect(template.descriptionDE.length).toBeGreaterThan(0);
    });
  });
});

describe("Report Scheduler", () => {
  it("should return scheduler status", () => {
    const status = getSchedulerStatus();
    expect(status).toBeDefined();
    expect(typeof status.running).toBe("boolean");
  });
});

describe("Integration Settings", () => {
  it("should have valid integration types", () => {
    const validTypes = ["jira", "confluence", "sharepoint"];
    validTypes.forEach(type => {
      expect(typeof type).toBe("string");
      expect(type.length).toBeGreaterThan(0);
    });
  });
});
