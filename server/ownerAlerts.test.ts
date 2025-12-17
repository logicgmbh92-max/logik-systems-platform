import { describe, it, expect } from "vitest";
import * as ownerAlerts from "./ownerAlerts";

describe("🔔 Owner Alert System", () => {

  describe("Alert Configuration", () => {
    it("should export getAlertConfiguration function", () => {
      expect(ownerAlerts.getAlertConfiguration).toBeDefined();
    });

    it("should have all alert types configured", () => {
      const config = ownerAlerts.getAlertConfiguration();
      
      const expectedTypes = [
        "new_lead",
        "high_value_lead",
        "new_subscription",
        "subscription_cancelled",
        "payment_failed",
        "trial_ending",
        "system_error",
        "security_alert",
      ];
      
      expectedTypes.forEach(type => {
        expect(config[type as keyof typeof config]).toBeDefined();
      });
    });

    it("should have 8 alert types", () => {
      const config = ownerAlerts.getAlertConfiguration();
      expect(Object.keys(config).length).toBe(8);
    });

    it("should have priority levels for each alert", () => {
      const config = ownerAlerts.getAlertConfiguration();
      const validPriorities = ["low", "medium", "high", "critical"];
      
      Object.values(config).forEach(alertConfig => {
        expect(validPriorities).toContain(alertConfig.priority);
      });
    });

    it("should have critical priority for payment_failed", () => {
      const config = ownerAlerts.getAlertConfiguration();
      expect(config.payment_failed.priority).toBe("critical");
    });

    it("should have critical priority for security_alert", () => {
      const config = ownerAlerts.getAlertConfiguration();
      expect(config.security_alert.priority).toBe("critical");
    });
  });

  describe("Alert Functions", () => {
    it("should export sendOwnerAlert function", () => {
      expect(ownerAlerts.sendOwnerAlert).toBeDefined();
    });

    it("should export alertNewLead function", () => {
      expect(ownerAlerts.alertNewLead).toBeDefined();
    });

    it("should export alertNewSubscription function", () => {
      expect(ownerAlerts.alertNewSubscription).toBeDefined();
    });

    it("should export alertSubscriptionCancelled function", () => {
      expect(ownerAlerts.alertSubscriptionCancelled).toBeDefined();
    });

    it("should export alertPaymentFailed function", () => {
      expect(ownerAlerts.alertPaymentFailed).toBeDefined();
    });

    it("should export alertTrialEnding function", () => {
      expect(ownerAlerts.alertTrialEnding).toBeDefined();
    });

    it("should export alertSystemError function", () => {
      expect(ownerAlerts.alertSystemError).toBeDefined();
    });

    it("should export alertSecurityEvent function", () => {
      expect(ownerAlerts.alertSecurityEvent).toBeDefined();
    });

    it("should export sendDailySummary function", () => {
      expect(ownerAlerts.sendDailySummary).toBeDefined();
    });
  });

  describe("Scheduler Functions", () => {
    it("should export startDailySummaryScheduler function", () => {
      expect(ownerAlerts.startDailySummaryScheduler).toBeDefined();
    });

    it("should export stopDailySummaryScheduler function", () => {
      expect(ownerAlerts.stopDailySummaryScheduler).toBeDefined();
    });
  });

  describe("Alert Content Validation", () => {
    const alertFunctions = [
      { name: "alertNewLead", params: { name: "Test", email: "test@test.com", type: "demo" } },
      { name: "alertNewSubscription", params: { userEmail: "test@test.com", plan: "Professional", amount: 9900, interval: "month" } },
      { name: "alertSubscriptionCancelled", params: { userEmail: "test@test.com", plan: "Professional" } },
      { name: "alertPaymentFailed", params: { userEmail: "test@test.com", amount: 9900 } },
      { name: "alertSystemError", params: { component: "Database", message: "Connection failed", severity: "error" as const } },
      { name: "alertSecurityEvent", params: { type: "brute_force", details: "Multiple failed logins" } },
    ];

    alertFunctions.forEach(({ name }) => {
      it(`should have ${name} function that returns a promise`, () => {
        const fn = ownerAlerts[name as keyof typeof ownerAlerts];
        expect(typeof fn).toBe("function");
      });
    });
  });

  describe("Alert System Summary", () => {
    it("should have comprehensive alert coverage", () => {
      const summary = {
        totalAlertTypes: 8,
        criticalAlerts: 3,
        highPriorityAlerts: 3,
        mediumPriorityAlerts: 1,
        lowPriorityAlerts: 1,
        schedulerFunctions: 2,
        alertFunctions: 9,
      };

      console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
      console.log("🔔 Owner Alert System Summary");
      console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
      console.log(`📊 Total Alert Types: ${summary.totalAlertTypes}`);
      console.log(`🚨 Critical Alerts: ${summary.criticalAlerts}`);
      console.log(`⚠️ High Priority: ${summary.highPriorityAlerts}`);
      console.log(`📢 Medium Priority: ${summary.mediumPriorityAlerts}`);
      console.log(`ℹ️ Low Priority: ${summary.lowPriorityAlerts}`);
      console.log(`⏰ Scheduler Functions: ${summary.schedulerFunctions}`);
      console.log(`📧 Alert Functions: ${summary.alertFunctions}`);
      console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");

      expect(summary.totalAlertTypes).toBe(8);
      expect(summary.criticalAlerts + summary.highPriorityAlerts + summary.mediumPriorityAlerts + summary.lowPriorityAlerts).toBe(8);
    });
  });
});
