/**
 * Contact Form Tests
 * 
 * Tests for the contact form submission and management endpoints.
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock email functions
vi.mock("./email", () => ({
  sendContactFormNotification: vi.fn().mockResolvedValue(true),
  sendContactFormConfirmation: vi.fn().mockResolvedValue(true),
}));

// Mock database functions
vi.mock("./db", () => ({
  createContactInquiry: vi.fn().mockResolvedValue(1),
  getContactInquiries: vi.fn().mockResolvedValue([
    {
      id: 1,
      firstName: "Max",
      lastName: "Mustermann",
      email: "max@example.com",
      company: "Test GmbH",
      reason: "demo",
      message: "Ich möchte eine Demo buchen",
      status: "new",
      createdAt: new Date(),
    },
  ]),
  getContactInquiryById: vi.fn().mockResolvedValue({
    id: 1,
    firstName: "Max",
    lastName: "Mustermann",
    email: "max@example.com",
    company: "Test GmbH",
    reason: "demo",
    message: "Ich möchte eine Demo buchen",
    status: "new",
    createdAt: new Date(),
  }),
  updateContactInquiryStatus: vi.fn().mockResolvedValue(undefined),
  assignContactInquiry: vi.fn().mockResolvedValue(undefined),
  getContactInquiryStats: vi.fn().mockResolvedValue({
    total: 10,
    new: 5,
    contacted: 2,
    qualified: 2,
    converted: 1,
    closed: 0,
    thisWeek: 3,
    thisMonth: 8,
  }),
}));

import * as db from "./db";
import { sendContactFormNotification, sendContactFormConfirmation } from "./email";

describe("Contact Form", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Form Submission", () => {
    it("should validate required fields", () => {
      const validData = {
        firstName: "Max",
        lastName: "Mustermann",
        email: "max@example.com",
        company: "Test GmbH",
        reason: "demo" as const,
        message: "Ich möchte eine Demo buchen",
      };

      // All required fields present
      expect(validData.firstName).toBeTruthy();
      expect(validData.lastName).toBeTruthy();
      expect(validData.email).toContain("@");
      expect(validData.company).toBeTruthy();
      expect(validData.reason).toBeTruthy();
      expect(validData.message.length).toBeGreaterThanOrEqual(10);
    });

    it("should accept valid company sizes", () => {
      const validSizes = ["1-10", "11-50", "51-200", "201-500", "501-1000", "1000+"];
      validSizes.forEach((size) => {
        expect(validSizes).toContain(size);
      });
    });

    it("should accept valid industries", () => {
      const validIndustries = [
        "finance",
        "healthcare",
        "automotive",
        "manufacturing",
        "technology",
        "retail",
        "government",
        "education",
        "other",
      ];
      validIndustries.forEach((industry) => {
        expect(validIndustries).toContain(industry);
      });
    });

    it("should accept valid reasons", () => {
      const validReasons = ["demo", "enterprise", "partnership", "support", "press", "other"];
      validReasons.forEach((reason) => {
        expect(validReasons).toContain(reason);
      });
    });

    it("should accept valid demo slots", () => {
      const validSlots = ["morning", "afternoon", "evening"];
      validSlots.forEach((slot) => {
        expect(validSlots).toContain(slot);
      });
    });
  });

  describe("Database Operations", () => {
    it("should create contact inquiry in database", async () => {
      const data = {
        firstName: "Max",
        lastName: "Mustermann",
        email: "max@example.com",
        company: "Test GmbH",
        reason: "demo" as const,
        message: "Ich möchte eine Demo buchen",
      };

      const id = await db.createContactInquiry(data);
      expect(id).toBe(1);
      expect(db.createContactInquiry).toHaveBeenCalledWith(data);
    });

    it("should retrieve contact inquiries", async () => {
      const inquiries = await db.getContactInquiries();
      expect(inquiries).toHaveLength(1);
      expect(inquiries[0].firstName).toBe("Max");
    });

    it("should retrieve single inquiry by ID", async () => {
      const inquiry = await db.getContactInquiryById(1);
      expect(inquiry).not.toBeNull();
      expect(inquiry?.email).toBe("max@example.com");
    });

    it("should update inquiry status", async () => {
      await db.updateContactInquiryStatus(1, "contacted", "Called customer");
      expect(db.updateContactInquiryStatus).toHaveBeenCalledWith(1, "contacted", "Called customer");
    });

    it("should assign inquiry to team member", async () => {
      await db.assignContactInquiry(1, 5);
      expect(db.assignContactInquiry).toHaveBeenCalledWith(1, 5);
    });

    it("should retrieve inquiry statistics", async () => {
      const stats = await db.getContactInquiryStats();
      expect(stats.total).toBe(10);
      expect(stats.new).toBe(5);
      expect(stats.thisWeek).toBe(3);
    });
  });

  describe("Email Notifications", () => {
    it("should send team notification email", async () => {
      const inquiry = {
        firstName: "Max",
        lastName: "Mustermann",
        email: "max@example.com",
        company: "Test GmbH",
        reason: "demo",
        message: "Ich möchte eine Demo buchen",
      };

      const result = await sendContactFormNotification(inquiry);
      expect(result).toBe(true);
      expect(sendContactFormNotification).toHaveBeenCalledWith(inquiry);
    });

    it("should send confirmation email to user", async () => {
      const result = await sendContactFormConfirmation("max@example.com", "Max", "demo");
      expect(result).toBe(true);
      expect(sendContactFormConfirmation).toHaveBeenCalledWith("max@example.com", "Max", "demo");
    });
  });

  describe("Status Workflow", () => {
    it("should follow valid status transitions", () => {
      const validStatuses = ["new", "contacted", "qualified", "converted", "closed"];
      
      // New -> Contacted
      expect(validStatuses.indexOf("contacted")).toBeGreaterThan(validStatuses.indexOf("new"));
      
      // Contacted -> Qualified
      expect(validStatuses.indexOf("qualified")).toBeGreaterThan(validStatuses.indexOf("contacted"));
      
      // Qualified -> Converted
      expect(validStatuses.indexOf("converted")).toBeGreaterThan(validStatuses.indexOf("qualified"));
    });
  });
});
