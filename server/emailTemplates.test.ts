import { describe, it, expect, beforeEach } from "vitest";
import * as emailTemplates from "./emailTemplates";

describe("Email Template Management System", () => {
  beforeEach(() => {
    // Initialize default templates before each test
    emailTemplates.initializeDefaultTemplates();
  });

  describe("Template Retrieval", () => {
    it("should get all templates", () => {
      const templates = emailTemplates.getAllTemplates();
      expect(templates.length).toBeGreaterThan(0);
      expect(templates.some((t) => t.type === "regulation_update")).toBe(true);
      expect(templates.some((t) => t.type === "compliance_alert")).toBe(true);
    });

    it("should get templates by type", () => {
      const templates = emailTemplates.getTemplatesByType("regulation_update");
      expect(templates.length).toBeGreaterThan(0);
      expect(templates.every((t) => t.type === "regulation_update")).toBe(true);
    });

    it("should get active template for a type", () => {
      const template = emailTemplates.getActiveTemplate("regulation_update");
      expect(template).toBeDefined();
      expect(template?.isActive).toBe(true);
      expect(template?.type).toBe("regulation_update");
    });

    it("should get template by ID", () => {
      const allTemplates = emailTemplates.getAllTemplates();
      const firstTemplate = allTemplates[0];
      
      const retrieved = emailTemplates.getTemplateById(firstTemplate.id);
      expect(retrieved).toBeDefined();
      expect(retrieved?.id).toBe(firstTemplate.id);
    });

    it("should return null for non-existent template ID", () => {
      const template = emailTemplates.getTemplateById("non-existent-id");
      expect(template).toBeNull();
    });
  });

  describe("Template Creation and Versioning", () => {
    it("should save a new template version", () => {
      const newTemplate = emailTemplates.saveTemplate({
        type: "compliance_alert",
        name: "Custom Compliance Alert",
        subject: "Custom Subject: {{systemName}}",
        htmlContent: "<p>Custom HTML for {{systemName}}</p>",
        textContent: "Custom text for {{systemName}}",
        variables: ["systemName", "issue", "details"],
        isActive: false,
        createdBy: "test-admin",
      });

      expect(newTemplate).toBeDefined();
      expect(newTemplate.type).toBe("compliance_alert");
      expect(newTemplate.name).toBe("Custom Compliance Alert");
      expect(newTemplate.version).toBeGreaterThan(1); // Should be version 2 or higher
      expect(newTemplate.isActive).toBe(false);
      expect(newTemplate.createdBy).toBe("test-admin");
    });

    it("should increment version number for new templates of same type", () => {
      const template1 = emailTemplates.saveTemplate({
        type: "risk_level_change",
        name: "Version 1",
        subject: "Subject 1",
        htmlContent: "<p>HTML 1</p>",
        textContent: "Text 1",
        variables: ["userName"],
        isActive: false,
      });

      const template2 = emailTemplates.saveTemplate({
        type: "risk_level_change",
        name: "Version 2",
        subject: "Subject 2",
        htmlContent: "<p>HTML 2</p>",
        textContent: "Text 2",
        variables: ["userName"],
        isActive: false,
      });

      expect(template2.version).toBe(template1.version + 1);
    });

    it("should create templates with unique IDs", () => {
      const template1 = emailTemplates.saveTemplate({
        type: "welcome",
        name: "Template 1",
        subject: "Subject",
        htmlContent: "<p>HTML</p>",
        textContent: "Text",
        variables: [],
        isActive: false,
      });

      const template2 = emailTemplates.saveTemplate({
        type: "welcome",
        name: "Template 2",
        subject: "Subject",
        htmlContent: "<p>HTML</p>",
        textContent: "Text",
        variables: [],
        isActive: false,
      });

      expect(template1.id).not.toBe(template2.id);
    });
  });

  describe("Template Activation", () => {
    it("should activate a template and deactivate others of same type", () => {
      // Create two templates
      const template1 = emailTemplates.saveTemplate({
        type: "payment_success",
        name: "Template 1",
        subject: "Subject 1",
        htmlContent: "<p>HTML 1</p>",
        textContent: "Text 1",
        variables: [],
        isActive: true,
      });

      const template2 = emailTemplates.saveTemplate({
        type: "payment_success",
        name: "Template 2",
        subject: "Subject 2",
        htmlContent: "<p>HTML 2</p>",
        textContent: "Text 2",
        variables: [],
        isActive: false,
      });

      // Activate template 2
      const success = emailTemplates.activateTemplate(template2.id);
      expect(success).toBe(true);

      // Check that template 2 is active and template 1 is not
      const activeTemplate = emailTemplates.getActiveTemplate("payment_success");
      expect(activeTemplate?.id).toBe(template2.id);
      expect(activeTemplate?.isActive).toBe(true);

      // Verify template 1 is no longer active
      const template1Updated = emailTemplates.getTemplateById(template1.id);
      expect(template1Updated?.isActive).toBe(false);
    });

    it("should return false when activating non-existent template", () => {
      const success = emailTemplates.activateTemplate("non-existent-id");
      expect(success).toBe(false);
    });
  });

  describe("Template Deletion", () => {
    it("should delete a template", () => {
      const template = emailTemplates.saveTemplate({
        type: "agi_insight",
        name: "To Be Deleted",
        subject: "Subject",
        htmlContent: "<p>HTML</p>",
        textContent: "Text",
        variables: [],
        isActive: false,
      });

      const success = emailTemplates.deleteTemplate(template.id);
      expect(success).toBe(true);

      const retrieved = emailTemplates.getTemplateById(template.id);
      expect(retrieved).toBeNull();
    });

    it("should return false when deleting non-existent template", () => {
      const success = emailTemplates.deleteTemplate("non-existent-id");
      expect(success).toBe(false);
    });
  });

  describe("Template Rendering", () => {
    it("should render template with variable substitution", () => {
      const template = emailTemplates.getActiveTemplate("regulation_update");
      expect(template).toBeDefined();

      if (!template) return;

      const rendered = emailTemplates.renderTemplate(template, {
        userName: "John Doe",
        title: "New AI Regulation 2024",
        description: "Important regulatory update",
        publishedDate: "2024-01-15",
        severity: "high",
        affectedRiskLevels: "high, unacceptable",
        url: "https://example.com/regulation",
      });

      expect(rendered.subject).toContain("John Doe");
      expect(rendered.subject).toContain("New AI Regulation 2024");
      expect(rendered.html).toContain("John Doe");
      expect(rendered.html).toContain("New AI Regulation 2024");
      expect(rendered.html).toContain("Important regulatory update");
      expect(rendered.text).toContain("John Doe");
      expect(rendered.text).toContain("New AI Regulation 2024");
    });

    it("should handle missing variables gracefully", () => {
      const template = emailTemplates.getActiveTemplate("compliance_alert");
      expect(template).toBeDefined();

      if (!template) return;

      const rendered = emailTemplates.renderTemplate(template, {
        userName: "Jane Smith",
        systemName: "AI System 1",
        // Missing: issue, details, url
      });

      expect(rendered.subject).toContain("Jane Smith");
      expect(rendered.subject).toContain("AI System 1");
      // Variables that weren't provided should remain as placeholders
      expect(rendered.html).toContain("{{issue}}");
      expect(rendered.html).toContain("{{details}}");
    });

    it("should replace all occurrences of variables", () => {
      const template: emailTemplates.EmailTemplate = {
        id: "test-template",
        type: "welcome",
        name: "Test Template",
        subject: "Welcome {{userName}}!",
        htmlContent: "<p>Hello {{userName}}, welcome {{userName}}!</p>",
        textContent: "Hello {{userName}}, welcome {{userName}}!",
        variables: ["userName"],
        version: 1,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const rendered = emailTemplates.renderTemplate(template, {
        userName: "Alice",
      });

      // Count occurrences of "Alice" in HTML (should be 2)
      const htmlMatches = rendered.html.match(/Alice/g);
      expect(htmlMatches?.length).toBe(2);

      // Count occurrences of "Alice" in text (should be 2)
      const textMatches = rendered.text.match(/Alice/g);
      expect(textMatches?.length).toBe(2);

      // Ensure no placeholders remain
      expect(rendered.html).not.toContain("{{userName}}");
      expect(rendered.text).not.toContain("{{userName}}");
    });
  });

  describe("Default Templates", () => {
    it("should initialize all 10 default template types", () => {
      const expectedTypes = [
        "regulation_update",
        "compliance_alert",
        "risk_level_change",
        "subscription_confirmation",
        "subscription_cancelled",
        "payment_success",
        "payment_failed",
        "agi_insight",
        "welcome",
        "onboarding_complete",
      ];

      const allTemplates = emailTemplates.getAllTemplates();
      const templateTypes = new Set(allTemplates.map((t) => t.type));

      expectedTypes.forEach((type) => {
        expect(templateTypes.has(type as any)).toBe(true);
      });
    });

    it("should have active template for each type by default", () => {
      const types: emailTemplates.EmailTemplateType[] = [
        "regulation_update",
        "compliance_alert",
        "risk_level_change",
        "subscription_confirmation",
        "subscription_cancelled",
        "payment_success",
        "payment_failed",
        "agi_insight",
        "welcome",
        "onboarding_complete",
      ];

      types.forEach((type) => {
        const activeTemplate = emailTemplates.getActiveTemplate(type);
        expect(activeTemplate).toBeDefined();
        if (activeTemplate) {
          expect(activeTemplate.isActive).toBe(true);
          expect(activeTemplate.type).toBe(type);
        }
      });
    });

    it("should have proper variable definitions for each template type", () => {
      const regulationTemplate = emailTemplates.getActiveTemplate("regulation_update");
      expect(regulationTemplate).toBeDefined();
      if (regulationTemplate) {
        expect(regulationTemplate.variables).toContain("userName");
        expect(regulationTemplate.variables).toContain("title");
        expect(regulationTemplate.variables).toContain("description");
      }

      const complianceTemplate = emailTemplates.getActiveTemplate("compliance_alert");
      expect(complianceTemplate).toBeDefined();
      if (complianceTemplate) {
        expect(complianceTemplate.variables).toContain("systemName");
        expect(complianceTemplate.variables).toContain("issue");
      }

      const riskTemplate = emailTemplates.getActiveTemplate("risk_level_change");
      expect(riskTemplate).toBeDefined();
      if (riskTemplate) {
        expect(riskTemplate.variables).toContain("oldRiskLevel");
        expect(riskTemplate.variables).toContain("newRiskLevel");
      }
    });
  });

  describe("Template Metadata", () => {
    it("should set creation and update timestamps", () => {
      const template = emailTemplates.saveTemplate({
        type: "onboarding_complete",
        name: "Test Template",
        subject: "Subject",
        htmlContent: "<p>HTML</p>",
        textContent: "Text",
        variables: [],
        isActive: false,
      });

      expect(template.createdAt).toBeInstanceOf(Date);
      expect(template.updatedAt).toBeInstanceOf(Date);
      expect(template.createdAt.getTime()).toBeLessThanOrEqual(template.updatedAt.getTime());
    });

    it("should preserve createdBy field", () => {
      const template = emailTemplates.saveTemplate({
        type: "payment_failed",
        name: "Test Template",
        subject: "Subject",
        htmlContent: "<p>HTML</p>",
        textContent: "Text",
        variables: [],
        isActive: false,
        createdBy: "admin@example.com",
      });

      expect(template.createdBy).toBe("admin@example.com");
    });
  });
});
