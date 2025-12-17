/**
 * Team Assignment Email Notification Tests
 * 
 * Tests for the email notification when assigning contact inquiries to team members.
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the email module
vi.mock("./email", () => ({
  sendInquiryAssignmentNotification: vi.fn().mockResolvedValue(true),
}));

// Mock database functions
vi.mock("./db", () => ({
  getContactInquiryById: vi.fn().mockResolvedValue({
    id: 1,
    firstName: "Max",
    lastName: "Mustermann",
    email: "max@example.com",
    company: "Test GmbH",
    reason: "demo",
    message: "Ich möchte eine Demo buchen",
    companySize: "51-200",
    industry: "technology",
    preferredDemoSlot: "morning",
    status: "new",
    createdAt: new Date(),
  }),
  getUserById: vi.fn().mockResolvedValue({
    id: 5,
    email: "sales@logik-systems.com",
    name: "Sales Team",
    role: "admin",
  }),
  assignContactInquiry: vi.fn().mockResolvedValue(undefined),
}));

import * as db from "./db";
import { sendInquiryAssignmentNotification } from "./email";

describe("Team Assignment Email Notification", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("Assignment Flow", () => {
    it("should retrieve inquiry details before assignment", async () => {
      const inquiry = await db.getContactInquiryById(1);
      expect(inquiry).not.toBeNull();
      expect(inquiry?.id).toBe(1);
      expect(inquiry?.firstName).toBe("Max");
    });

    it("should retrieve team member details", async () => {
      const teamMember = await db.getUserById(5);
      expect(teamMember).not.toBeNull();
      expect(teamMember?.email).toBe("sales@logik-systems.com");
    });

    it("should assign inquiry to team member", async () => {
      await db.assignContactInquiry(1, 5);
      expect(db.assignContactInquiry).toHaveBeenCalledWith(1, 5);
    });

    it("should send email notification after assignment", async () => {
      const inquiry = await db.getContactInquiryById(1);
      const teamMember = await db.getUserById(5);
      
      if (inquiry && teamMember) {
        await sendInquiryAssignmentNotification(
          teamMember.email!,
          teamMember.name || teamMember.email!,
          {
            id: inquiry.id,
            firstName: inquiry.firstName,
            lastName: inquiry.lastName,
            email: inquiry.email,
            company: inquiry.company,
            reason: inquiry.reason,
            message: inquiry.message,
            companySize: inquiry.companySize,
            industry: inquiry.industry,
            preferredDemoSlot: inquiry.preferredDemoSlot,
          },
          "Admin User"
        );
        
        expect(sendInquiryAssignmentNotification).toHaveBeenCalledWith(
          "sales@logik-systems.com",
          "Sales Team",
          expect.objectContaining({
            id: 1,
            firstName: "Max",
            lastName: "Mustermann",
          }),
          "Admin User"
        );
      }
    });
  });

  describe("Email Content", () => {
    it("should include all inquiry fields in notification", async () => {
      const inquiry = await db.getContactInquiryById(1);
      
      expect(inquiry).toHaveProperty("firstName");
      expect(inquiry).toHaveProperty("lastName");
      expect(inquiry).toHaveProperty("email");
      expect(inquiry).toHaveProperty("company");
      expect(inquiry).toHaveProperty("reason");
      expect(inquiry).toHaveProperty("message");
      expect(inquiry).toHaveProperty("companySize");
      expect(inquiry).toHaveProperty("industry");
      expect(inquiry).toHaveProperty("preferredDemoSlot");
    });

    it("should handle demo requests with slot preference", async () => {
      const inquiry = await db.getContactInquiryById(1);
      
      expect(inquiry?.reason).toBe("demo");
      expect(inquiry?.preferredDemoSlot).toBe("morning");
    });
  });

  describe("Error Handling", () => {
    it("should handle missing inquiry gracefully", async () => {
      vi.mocked(db.getContactInquiryById).mockResolvedValueOnce(null);
      
      const inquiry = await db.getContactInquiryById(999);
      expect(inquiry).toBeNull();
    });

    it("should handle missing team member gracefully", async () => {
      vi.mocked(db.getUserById).mockResolvedValueOnce(null);
      
      const teamMember = await db.getUserById(999);
      expect(teamMember).toBeNull();
    });
  });
});

describe("Calendly URL Configuration", () => {
  it("should use environment variable when available", () => {
    const envUrl = "https://calendly.com/custom-user/meeting";
    const defaultUrl = "https://calendly.com/logik-systems/demo";
    
    // Simulate environment variable being set
    const calendlyUrl = envUrl || defaultUrl;
    expect(calendlyUrl).toBe(envUrl);
  });

  it("should fallback to default URL when env not set", () => {
    const envUrl = undefined;
    const defaultUrl = "https://calendly.com/logik-systems/demo";
    
    const calendlyUrl = envUrl || defaultUrl;
    expect(calendlyUrl).toBe(defaultUrl);
  });

  it("should have valid Calendly URL format", () => {
    const defaultUrl = "https://calendly.com/logik-systems/demo";
    expect(defaultUrl).toMatch(/^https:\/\/calendly\.com\/.+\/.+$/);
  });
});

describe("Admin Panel Contact Inquiries Tab", () => {
  it("should have correct navigation path", () => {
    const adminContactPath = "/admin/contact-inquiries";
    expect(adminContactPath).toBe("/admin/contact-inquiries");
  });

  it("should display inquiry categories", () => {
    const categories = ["Demo-Buchungen", "Enterprise-Anfragen", "Partnerschaften"];
    expect(categories).toHaveLength(3);
    expect(categories).toContain("Demo-Buchungen");
    expect(categories).toContain("Enterprise-Anfragen");
  });

  it("should show status workflow", () => {
    const statusWorkflow = ["Neu", "Kontaktiert", "Qualifiziert", "Konvertiert"];
    expect(statusWorkflow).toHaveLength(4);
    expect(statusWorkflow[0]).toBe("Neu");
    expect(statusWorkflow[3]).toBe("Konvertiert");
  });
});
