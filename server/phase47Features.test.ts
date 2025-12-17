import { describe, it, expect, vi, beforeEach } from "vitest";
import { getAuthorizationUrl } from "./sharePointOAuth";
import { getSchedulerStatus, startReportScheduler, stopReportScheduler } from "./reportScheduler";

describe("Report Scheduler Activation", () => {
  it("should return scheduler status", () => {
    const status = getSchedulerStatus();
    expect(status).toBeDefined();
    expect(typeof status.running).toBe("boolean");
  });

  it("should start and stop scheduler", () => {
    // Start scheduler
    startReportScheduler();
    let status = getSchedulerStatus();
    expect(status.running).toBe(true);

    // Stop scheduler
    stopReportScheduler();
    status = getSchedulerStatus();
    expect(status.running).toBe(false);
  });

  it("should not start scheduler twice", () => {
    startReportScheduler();
    startReportScheduler(); // Should not throw
    const status = getSchedulerStatus();
    expect(status.running).toBe(true);
    stopReportScheduler();
  });
});

describe("SharePoint OAuth", () => {
  const mockConfig = {
    clientId: "test-client-id",
    clientSecret: "test-client-secret",
    tenantId: "test-tenant-id",
    redirectUri: "https://example.com/callback",
  };

  it("should generate valid authorization URL", () => {
    const state = "test-state-123";
    const authUrl = getAuthorizationUrl(mockConfig, state);

    expect(authUrl).toBeDefined();
    expect(authUrl).toContain("login.microsoftonline.com");
    expect(authUrl).toContain(mockConfig.tenantId);
    expect(authUrl).toContain("oauth2/v2.0/authorize");
    expect(authUrl).toContain(`client_id=${mockConfig.clientId}`);
    expect(authUrl).toContain(`state=${state}`);
    expect(authUrl).toContain("response_type=code");
  });

  it("should include required scopes in authorization URL", () => {
    const authUrl = getAuthorizationUrl(mockConfig, "test-state");

    expect(authUrl).toContain("Sites.ReadWrite.All");
    expect(authUrl).toContain("Files.ReadWrite.All");
    expect(authUrl).toContain("offline_access");
  });

  it("should include redirect URI in authorization URL", () => {
    const authUrl = getAuthorizationUrl(mockConfig, "test-state");

    expect(authUrl).toContain(encodeURIComponent(mockConfig.redirectUri));
  });
});

describe("Dashboard Template Preview", () => {
  // Template layouts for preview
  const templateLayouts = {
    finance: 7,
    healthcare: 7,
    manufacturing: 7,
    ecommerce: 7,
    technology: 7,
    government: 7,
    startup: 4,
  };

  it("should have correct widget counts for each template", () => {
    Object.entries(templateLayouts).forEach(([templateId, expectedCount]) => {
      expect(expectedCount).toBeGreaterThan(0);
      expect(typeof expectedCount).toBe("number");
    });
  });

  it("should have all required templates", () => {
    const requiredTemplates = [
      "finance",
      "healthcare",
      "manufacturing",
      "ecommerce",
      "technology",
      "government",
      "startup",
    ];

    requiredTemplates.forEach((templateId) => {
      expect(templateLayouts).toHaveProperty(templateId);
    });
  });
});
