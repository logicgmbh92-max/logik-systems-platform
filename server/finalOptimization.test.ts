import { describe, it, expect } from "vitest";
import * as checklistAssignment from "./checklistAssignment";
import * as scheduledExports from "./scheduledExports";

describe("Checklist Assignment Service", () => {
  it("should export assignment functions", () => {
    expect(checklistAssignment.getAssignmentRule).toBeDefined();
    expect(checklistAssignment.getAllAssignmentRules).toBeDefined();
    expect(checklistAssignment.assignChecklistsToSystem).toBeDefined();
    expect(checklistAssignment.getRecommendedChecklists).toBeDefined();
    expect(checklistAssignment.calculateComplianceGap).toBeDefined();
  });

  it("should return all assignment rules", () => {
    const rules = checklistAssignment.getAllAssignmentRules();
    expect(rules).toBeDefined();
    expect(Array.isArray(rules)).toBe(true);
    expect(rules.length).toBe(4); // minimal, limited, high, unacceptable
  });

  it("should get assignment rule for risk level", () => {
    const rule = checklistAssignment.getAssignmentRule('high');
    expect(rule).toBeDefined();
    expect(rule?.riskLevel).toBe('high');
    expect(rule?.requiredTemplates.length).toBeGreaterThan(0);
  });

  it("should assign checklists to high-risk system", () => {
    const assignment = checklistAssignment.assignChecklistsToSystem(1, "Test System", "high");
    expect(assignment).toBeDefined();
    expect(assignment.systemId).toBe(1);
    expect(assignment.systemName).toBe("Test System");
    expect(assignment.riskLevel).toBe("high");
    expect(assignment.assignedChecklists.length).toBeGreaterThan(0);
  });

  it("should assign no checklists to unacceptable system", () => {
    const assignment = checklistAssignment.assignChecklistsToSystem(2, "Banned System", "unacceptable");
    expect(assignment.assignedChecklists.length).toBe(0);
  });

  it("should get recommended checklists for risk level", () => {
    const recommended = checklistAssignment.getRecommendedChecklists("limited");
    expect(recommended).toBeDefined();
    expect(recommended.required.length).toBeGreaterThan(0);
  });

  it("should calculate compliance gap", () => {
    const assignment = checklistAssignment.assignChecklistsToSystem(1, "Test", "high");
    const gap = checklistAssignment.calculateComplianceGap(assignment);
    expect(gap).toBeDefined();
    expect(gap.missingRequired).toBeGreaterThan(0);
    expect(Array.isArray(gap.criticalGaps)).toBe(true);
  });

  it("should get risk level description", () => {
    expect(checklistAssignment.getRiskLevelDescription("high")).toContain("Hohes Risiko");
    expect(checklistAssignment.getRiskLevelDescription("minimal")).toContain("Minimales Risiko");
  });

  it("should get risk level color", () => {
    expect(checklistAssignment.getRiskLevelColor("high")).toBe("orange");
    expect(checklistAssignment.getRiskLevelColor("minimal")).toBe("green");
  });

  it("should batch assign checklists", () => {
    const systems = [
      { id: 1, name: "System A", riskLevel: "high" as const },
      { id: 2, name: "System B", riskLevel: "minimal" as const },
    ];
    const assignments = checklistAssignment.batchAssignChecklists(systems);
    expect(assignments.length).toBe(2);
  });
});

describe("Scheduled Exports Service", () => {
  it("should export scheduled export functions", () => {
    expect(scheduledExports.createScheduledExport).toBeDefined();
    expect(scheduledExports.calculateNextRun).toBeDefined();
    expect(scheduledExports.updateScheduledExport).toBeDefined();
    expect(scheduledExports.toggleScheduledExport).toBeDefined();
    expect(scheduledExports.markExportRun).toBeDefined();
    expect(scheduledExports.validateScheduledExport).toBeDefined();
  });

  it("should create scheduled export", () => {
    const schedule = scheduledExports.createScheduledExport(1, {
      name: "Daily Report",
      exportType: "ai_systems",
      format: "pdf",
      frequency: "daily",
      timeOfDay: "08:00",
      recipients: ["test@example.com"],
      enabled: true,
    });
    expect(schedule).toBeDefined();
    expect(schedule.id).toBeDefined();
    expect(schedule.userId).toBe(1);
    expect(schedule.name).toBe("Daily Report");
    expect(schedule.nextRun).toBeDefined();
  });

  it("should calculate next run for daily export", () => {
    const nextRun = scheduledExports.calculateNextRun("daily", "10:00");
    expect(nextRun).toBeDefined();
    expect(nextRun instanceof Date).toBe(true);
  });

  it("should calculate next run for weekly export", () => {
    const nextRun = scheduledExports.calculateNextRun("weekly", "10:00", "monday");
    expect(nextRun).toBeDefined();
    expect(nextRun.getDay()).toBe(1); // Monday
  });

  it("should toggle scheduled export", () => {
    const schedule = scheduledExports.createScheduledExport(1, {
      name: "Test",
      exportType: "ai_systems",
      format: "csv",
      frequency: "daily",
      timeOfDay: "09:00",
      recipients: ["test@example.com"],
      enabled: true,
    });
    const toggled = scheduledExports.toggleScheduledExport(schedule);
    expect(toggled.enabled).toBe(false);
  });

  it("should validate scheduled export config", () => {
    const errors = scheduledExports.validateScheduledExport({});
    expect(errors.length).toBeGreaterThan(0);
    expect(errors).toContain("Name ist erforderlich");
  });

  it("should validate complete config without errors", () => {
    const errors = scheduledExports.validateScheduledExport({
      name: "Test Export",
      exportType: "ai_systems",
      format: "pdf",
      frequency: "daily",
      timeOfDay: "08:00",
      recipients: ["test@example.com"],
    });
    expect(errors.length).toBe(0);
  });

  it("should get frequency name in German", () => {
    expect(scheduledExports.getFrequencyName("daily")).toBe("Täglich");
    expect(scheduledExports.getFrequencyName("weekly")).toBe("Wöchentlich");
  });

  it("should get day name in German", () => {
    expect(scheduledExports.getDayName("monday")).toBe("Montag");
    expect(scheduledExports.getDayName("friday")).toBe("Freitag");
  });

  it("should create export run record", () => {
    const run = scheduledExports.createExportRun("sch_123");
    expect(run).toBeDefined();
    expect(run.scheduledExportId).toBe("sch_123");
    expect(run.status).toBe("pending");
  });

  it("should generate email content", () => {
    const schedule = scheduledExports.createScheduledExport(1, {
      name: "Test Export",
      exportType: "ai_systems",
      format: "pdf",
      frequency: "daily",
      timeOfDay: "08:00",
      recipients: ["test@example.com"],
      enabled: true,
    });
    const run = scheduledExports.createExportRun(schedule.id);
    const email = scheduledExports.generateExportEmailContent(schedule, run);
    expect(email.subject).toContain("LOGIK SYSTEMS");
    expect(email.html).toContain("Geplanter Export");
  });

  it("should get upcoming exports", () => {
    const schedules = [
      scheduledExports.createScheduledExport(1, {
        name: "Export 1",
        exportType: "ai_systems",
        format: "pdf",
        frequency: "daily",
        timeOfDay: "08:00",
        recipients: ["test@example.com"],
        enabled: true,
      }),
      scheduledExports.createScheduledExport(1, {
        name: "Export 2",
        exportType: "compliance_checks",
        format: "csv",
        frequency: "weekly",
        timeOfDay: "10:00",
        dayOfWeek: "monday",
        recipients: ["test@example.com"],
        enabled: false,
      }),
    ];
    const upcoming = scheduledExports.getUpcomingExports(schedules);
    expect(upcoming.length).toBe(1); // Only enabled ones
  });
});
