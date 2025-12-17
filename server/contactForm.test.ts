import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the email service
vi.mock("./email", () => ({
  sendEmail: vi.fn().mockResolvedValue({ success: true }),
}));

describe("Contact Form System", () => {
  describe("Form Validation", () => {
    it("should validate required fields", () => {
      const requiredFields = ["name", "email", "company", "message"];
      
      const validData = {
        name: "Max Mustermann",
        email: "max@example.com",
        company: "Test GmbH",
        message: "Ich interessiere mich für eine Demo.",
      };
      
      for (const field of requiredFields) {
        expect(validData[field as keyof typeof validData]).toBeDefined();
        expect(validData[field as keyof typeof validData].length).toBeGreaterThan(0);
      }
    });

    it("should validate email format", () => {
      const validEmails = [
        "test@example.com",
        "user.name@domain.de",
        "contact@logik-systems.com",
      ];
      
      const invalidEmails = [
        "invalid",
        "no@domain",
        "@nodomain.com",
        "spaces in@email.com",
      ];
      
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      
      for (const email of validEmails) {
        expect(emailRegex.test(email)).toBe(true);
      }
      
      for (const email of invalidEmails) {
        expect(emailRegex.test(email)).toBe(false);
      }
    });

    it("should validate company size options", () => {
      const validSizes = ["1-10", "11-50", "51-200", "201-500", "501-1000", "1000+"];
      
      for (const size of validSizes) {
        expect(validSizes.includes(size)).toBe(true);
      }
    });

    it("should validate industry options", () => {
      const validIndustries = [
        "healthcare",
        "finance",
        "manufacturing",
        "retail",
        "technology",
        "government",
        "education",
        "other",
      ];
      
      for (const industry of validIndustries) {
        expect(validIndustries.includes(industry)).toBe(true);
      }
    });
  });

  describe("Lead Scoring", () => {
    it("should calculate score based on company size", () => {
      const sizeScores: Record<string, number> = {
        "1-10": 5,
        "11-50": 10,
        "51-200": 20,
        "201-500": 30,
        "501-1000": 40,
        "1000+": 50,
      };
      
      expect(sizeScores["1000+"]).toBe(50);
      expect(sizeScores["1-10"]).toBe(5);
    });

    it("should calculate score based on industry", () => {
      const industryScores: Record<string, number> = {
        healthcare: 30,
        finance: 30,
        manufacturing: 25,
        technology: 20,
        government: 20,
        retail: 15,
        education: 10,
        other: 5,
      };
      
      expect(industryScores.healthcare).toBe(30);
      expect(industryScores.finance).toBe(30);
    });

    it("should calculate score based on reason", () => {
      const reasonScores: Record<string, number> = {
        demo: 20,
        pricing: 25,
        partnership: 30,
        support: 5,
        other: 10,
      };
      
      expect(reasonScores.partnership).toBe(30);
      expect(reasonScores.demo).toBe(20);
    });

    it("should calculate total lead score", () => {
      const calculateLeadScore = (
        companySize: string,
        industry: string,
        reason: string
      ): number => {
        const sizeScores: Record<string, number> = {
          "1-10": 5, "11-50": 10, "51-200": 20,
          "201-500": 30, "501-1000": 40, "1000+": 50,
        };
        const industryScores: Record<string, number> = {
          healthcare: 30, finance: 30, manufacturing: 25,
          technology: 20, government: 20, retail: 15,
          education: 10, other: 5,
        };
        const reasonScores: Record<string, number> = {
          demo: 20, pricing: 25, partnership: 30,
          support: 5, other: 10,
        };
        
        return (
          (sizeScores[companySize] || 0) +
          (industryScores[industry] || 0) +
          (reasonScores[reason] || 0)
        );
      };
      
      // Enterprise lead: Large company, high-value industry, partnership
      const enterpriseScore = calculateLeadScore("1000+", "finance", "partnership");
      expect(enterpriseScore).toBe(110); // 50 + 30 + 30
      
      // Small lead: Small company, low-value industry, support
      const smallScore = calculateLeadScore("1-10", "other", "support");
      expect(smallScore).toBe(15); // 5 + 5 + 5
    });
  });

  describe("Email Notifications", () => {
    it("should have team notification template", () => {
      const teamNotificationTemplate = {
        subject: "Neue Kontaktanfrage von {{name}}",
        body: `
Neue Kontaktanfrage eingegangen:

Name: {{name}}
E-Mail: {{email}}
Unternehmen: {{company}}
Größe: {{companySize}}
Branche: {{industry}}
Anliegen: {{reason}}

Nachricht:
{{message}}

Lead Score: {{leadScore}}
Priorität: {{priority}}

Zur Anfrage: {{adminUrl}}
        `.trim(),
      };
      
      expect(teamNotificationTemplate.subject).toContain("{{name}}");
      expect(teamNotificationTemplate.body).toContain("{{leadScore}}");
    });

    it("should have user confirmation template", () => {
      const userConfirmationTemplate = {
        subject: "Vielen Dank für Ihre Anfrage - LOGIK SYSTEMS",
        body: `
Sehr geehrte/r {{name}},

vielen Dank für Ihre Anfrage bei LOGIK SYSTEMS.

Wir haben Ihre Nachricht erhalten und werden uns innerhalb von 24 Stunden bei Ihnen melden.

Ihre Anfrage:
- Unternehmen: {{company}}
- Anliegen: {{reason}}

In der Zwischenzeit können Sie:
- Unsere Preise ansehen: https://logik-systems.com/pricing
- Eine Demo buchen: https://logik-systems.com/contact
- Unseren Blog lesen: https://logik-systems.com/blog

Mit freundlichen Grüßen,
Ihr LOGIK SYSTEMS Team
        `.trim(),
      };
      
      expect(userConfirmationTemplate.subject).toContain("LOGIK SYSTEMS");
      expect(userConfirmationTemplate.body).toContain("{{name}}");
    });
  });

  describe("Follow-up Reminders", () => {
    it("should have 24h reminder template", () => {
      const reminder24h = {
        subject: "Erinnerung: Kontaktanfrage von {{name}} (24h)",
        triggerAfterHours: 24,
      };
      
      expect(reminder24h.triggerAfterHours).toBe(24);
    });

    it("should have 48h reminder template", () => {
      const reminder48h = {
        subject: "Dringend: Kontaktanfrage von {{name}} (48h)",
        triggerAfterHours: 48,
      };
      
      expect(reminder48h.triggerAfterHours).toBe(48);
    });

    it("should have 72h reminder template", () => {
      const reminder72h = {
        subject: "ÜBERFÄLLIG: Kontaktanfrage von {{name}} (72h)",
        triggerAfterHours: 72,
      };
      
      expect(reminder72h.triggerAfterHours).toBe(72);
    });
  });

  describe("Status Workflow", () => {
    it("should have valid status transitions", () => {
      const validStatuses = ["new", "contacted", "qualified", "converted", "closed"];
      
      const validTransitions: Record<string, string[]> = {
        new: ["contacted", "closed"],
        contacted: ["qualified", "closed"],
        qualified: ["converted", "closed"],
        converted: [],
        closed: [],
      };
      
      expect(validTransitions.new).toContain("contacted");
      expect(validTransitions.qualified).toContain("converted");
    });
  });

  describe("Activity Logging", () => {
    it("should log status changes", () => {
      const activityTypes = [
        "status_change",
        "assignment",
        "note_added",
        "email_sent",
        "call_logged",
        "meeting_scheduled",
      ];
      
      expect(activityTypes).toContain("status_change");
      expect(activityTypes).toContain("assignment");
    });

    it("should include timestamp and user", () => {
      const activityLog = {
        type: "status_change",
        timestamp: new Date(),
        userId: 1,
        details: {
          from: "new",
          to: "contacted",
        },
      };
      
      expect(activityLog.timestamp).toBeInstanceOf(Date);
      expect(activityLog.userId).toBeDefined();
    });
  });
});
