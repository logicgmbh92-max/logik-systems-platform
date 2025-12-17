import { describe, it, expect } from "vitest";
import * as complianceChecklists from "./complianceChecklists";
import * as exportCenter from "./exportCenter";
import * as onboardingWizard from "./onboardingWizard";

describe("Compliance Checklists Service", () => {
  it("should export checklist functions", () => {
    expect(complianceChecklists.getChecklistTemplates).toBeDefined();
    expect(complianceChecklists.getTemplateById).toBeDefined();
    expect(complianceChecklists.createChecklistFromTemplate).toBeDefined();
    expect(complianceChecklists.calculateProgress).toBeDefined();
  });

  it("should return checklist templates", () => {
    const templates = complianceChecklists.getChecklistTemplates();
    expect(templates).toBeDefined();
    expect(Array.isArray(templates)).toBe(true);
    expect(templates.length).toBeGreaterThan(0);
  });

  it("should get template by ID", () => {
    const template = complianceChecklists.getTemplateById("doc-basic");
    expect(template).toBeDefined();
    expect(template?.name).toBe("Grundlegende Dokumentation");
  });

  it("should create checklist from template", () => {
    const checklist = complianceChecklists.createChecklistFromTemplate("doc-basic");
    expect(checklist).toBeDefined();
    expect(checklist?.items.length).toBeGreaterThan(0);
    expect(checklist?.progress.percentage).toBe(0);
  });

  it("should calculate progress correctly", () => {
    const items: complianceChecklists.ChecklistItem[] = [
      { id: "1", title: "Test 1", description: "", category: "documentation", priority: "high", status: "completed" },
      { id: "2", title: "Test 2", description: "", category: "documentation", priority: "high", status: "pending" },
    ];
    const progress = complianceChecklists.calculateProgress(items);
    expect(progress.total).toBe(2);
    expect(progress.completed).toBe(1);
    expect(progress.percentage).toBe(50);
  });

  it("should get category names in German", () => {
    expect(complianceChecklists.getCategoryName("documentation")).toBe("Dokumentation");
    expect(complianceChecklists.getCategoryName("risk_assessment")).toBe("Risikobewertung");
  });
});

describe("Export Center Service", () => {
  it("should export export functions", () => {
    expect(exportCenter.getExportTemplates).toBeDefined();
    expect(exportCenter.getTemplateByType).toBeDefined();
    expect(exportCenter.createExportRequest).toBeDefined();
    expect(exportCenter.generateCSV).toBeDefined();
    expect(exportCenter.generateJSON).toBeDefined();
  });

  it("should return export templates", () => {
    const templates = exportCenter.getExportTemplates();
    expect(templates).toBeDefined();
    expect(Array.isArray(templates)).toBe(true);
    expect(templates.length).toBeGreaterThan(0);
  });

  it("should get template by type", () => {
    const template = exportCenter.getTemplateByType("ai_systems");
    expect(template).toBeDefined();
    expect(template?.name).toBe("KI-Systeme");
  });

  it("should create export request", () => {
    const request = exportCenter.createExportRequest("ai_systems", "csv", 1);
    expect(request).toBeDefined();
    expect(request.type).toBe("ai_systems");
    expect(request.format).toBe("csv");
    expect(request.status).toBe("pending");
  });

  it("should generate CSV content", () => {
    const data = [{ name: "Test", value: 123 }];
    const fields: exportCenter.ExportField[] = [
      { key: "name", label: "Name", included: true, required: true },
      { key: "value", label: "Value", included: true, required: false },
    ];
    const csv = exportCenter.generateCSV(data, fields);
    expect(csv).toContain("Name,Value");
    expect(csv).toContain("Test,123");
  });

  it("should format file sizes correctly", () => {
    expect(exportCenter.formatFileSize(500)).toBe("500 B");
    expect(exportCenter.formatFileSize(1500)).toBe("1.5 KB");
    expect(exportCenter.formatFileSize(1500000)).toBe("1.4 MB");
  });
});

describe("Onboarding Wizard Service", () => {
  it("should export onboarding functions", () => {
    expect(onboardingWizard.getOnboardingSteps).toBeDefined();
    expect(onboardingWizard.getStepById).toBeDefined();
    expect(onboardingWizard.getNextStep).toBeDefined();
    expect(onboardingWizard.getPreviousStep).toBeDefined();
    expect(onboardingWizard.initializeOnboardingProgress).toBeDefined();
  });

  it("should return onboarding steps", () => {
    const steps = onboardingWizard.getOnboardingSteps();
    expect(steps).toBeDefined();
    expect(Array.isArray(steps)).toBe(true);
    expect(steps.length).toBeGreaterThan(0);
  });

  it("should get step by ID", () => {
    const step = onboardingWizard.getStepById("welcome");
    expect(step).toBeDefined();
    expect(step?.title).toContain("Willkommen");
  });

  it("should get next step correctly", () => {
    const nextStep = onboardingWizard.getNextStep("welcome");
    expect(nextStep).toBe("company_profile");
  });

  it("should get previous step correctly", () => {
    const prevStep = onboardingWizard.getPreviousStep("company_profile");
    expect(prevStep).toBe("welcome");
  });

  it("should return null for first step previous", () => {
    const prevStep = onboardingWizard.getPreviousStep("welcome");
    expect(prevStep).toBeNull();
  });

  it("should initialize onboarding progress", () => {
    const progress = onboardingWizard.initializeOnboardingProgress(1);
    expect(progress).toBeDefined();
    expect(progress.userId).toBe(1);
    expect(progress.currentStep).toBe("welcome");
    expect(progress.completedSteps).toEqual([]);
  });

  it("should calculate progress percentage", () => {
    const percentage = onboardingWizard.calculateProgressPercentage(["welcome", "company_profile"]);
    expect(percentage).toBeGreaterThan(0);
  });

  it("should get onboarding summary", () => {
    const progress = onboardingWizard.initializeOnboardingProgress(1);
    const summary = onboardingWizard.getOnboardingSummary(progress);
    expect(summary.totalSteps).toBeGreaterThan(0);
    expect(summary.completedSteps).toBe(0);
    expect(summary.isComplete).toBe(false);
  });
});
