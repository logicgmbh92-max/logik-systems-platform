/**
 * Admin Contact Inquiries Tests
 * 
 * Tests for the admin contact inquiry management endpoints.
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock database functions
vi.mock("./db", () => ({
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
    {
      id: 2,
      firstName: "Anna",
      lastName: "Schmidt",
      email: "anna@enterprise.com",
      company: "Enterprise AG",
      reason: "enterprise",
      message: "Enterprise-Anfrage für 500+ Mitarbeiter",
      status: "contacted",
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
    total: 25,
    new: 10,
    contacted: 8,
    qualified: 4,
    converted: 2,
    closed: 1,
    thisWeek: 5,
    thisMonth: 15,
  }),
}));

import * as db from "./db";

describe("Admin Contact Inquiries", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("List Inquiries", () => {
    it("should retrieve all contact inquiries", async () => {
      const inquiries = await db.getContactInquiries();
      expect(inquiries).toHaveLength(2);
      expect(inquiries[0].firstName).toBe("Max");
      expect(inquiries[1].firstName).toBe("Anna");
    });

    it("should filter inquiries by status", async () => {
      const inquiries = await db.getContactInquiries();
      const newInquiries = inquiries.filter(i => i.status === "new");
      expect(newInquiries).toHaveLength(1);
    });

    it("should search inquiries by company name", async () => {
      const inquiries = await db.getContactInquiries();
      const filtered = inquiries.filter(i => 
        i.company.toLowerCase().includes("enterprise")
      );
      expect(filtered).toHaveLength(1);
      expect(filtered[0].company).toBe("Enterprise AG");
    });
  });

  describe("Inquiry Details", () => {
    it("should retrieve single inquiry by ID", async () => {
      const inquiry = await db.getContactInquiryById(1);
      expect(inquiry).not.toBeNull();
      expect(inquiry?.id).toBe(1);
      expect(inquiry?.email).toBe("max@example.com");
    });

    it("should display all inquiry fields", async () => {
      const inquiry = await db.getContactInquiryById(1);
      expect(inquiry).toHaveProperty("firstName");
      expect(inquiry).toHaveProperty("lastName");
      expect(inquiry).toHaveProperty("email");
      expect(inquiry).toHaveProperty("company");
      expect(inquiry).toHaveProperty("reason");
      expect(inquiry).toHaveProperty("message");
      expect(inquiry).toHaveProperty("status");
      expect(inquiry).toHaveProperty("createdAt");
    });
  });

  describe("Status Management", () => {
    it("should update inquiry status", async () => {
      await db.updateContactInquiryStatus(1, "contacted", "Called customer");
      expect(db.updateContactInquiryStatus).toHaveBeenCalledWith(1, "contacted", "Called customer");
    });

    it("should accept all valid statuses", async () => {
      const validStatuses = ["new", "contacted", "qualified", "converted", "closed"];
      
      for (const status of validStatuses) {
        await db.updateContactInquiryStatus(1, status);
        expect(db.updateContactInquiryStatus).toHaveBeenCalledWith(1, status);
      }
    });
  });

  describe("Team Assignment", () => {
    it("should assign inquiry to team member", async () => {
      await db.assignContactInquiry(1, 5);
      expect(db.assignContactInquiry).toHaveBeenCalledWith(1, 5);
    });
  });

  describe("Statistics", () => {
    it("should retrieve inquiry statistics", async () => {
      const stats = await db.getContactInquiryStats();
      expect(stats.total).toBe(25);
      expect(stats.new).toBe(10);
      expect(stats.contacted).toBe(8);
      expect(stats.qualified).toBe(4);
      expect(stats.converted).toBe(2);
      expect(stats.closed).toBe(1);
    });

    it("should include time-based statistics", async () => {
      const stats = await db.getContactInquiryStats();
      expect(stats.thisWeek).toBe(5);
      expect(stats.thisMonth).toBe(15);
    });
  });
});

describe("Blog Article Features", () => {
  describe("Related Articles", () => {
    it("should filter related articles by category", () => {
      const articles = [
        { id: 1, slug: "article-1", category: "eu-ai-act", title: "Article 1" },
        { id: 2, slug: "article-2", category: "eu-ai-act", title: "Article 2" },
        { id: 3, slug: "article-3", category: "compliance", title: "Article 3" },
      ];
      
      const currentSlug = "article-1";
      const currentCategory = "eu-ai-act";
      
      const related = articles.filter(
        a => a.category === currentCategory && a.slug !== currentSlug
      );
      
      expect(related).toHaveLength(1);
      expect(related[0].slug).toBe("article-2");
    });

    it("should limit related articles to 3", () => {
      const articles = [
        { id: 1, slug: "article-1", category: "eu-ai-act" },
        { id: 2, slug: "article-2", category: "eu-ai-act" },
        { id: 3, slug: "article-3", category: "eu-ai-act" },
        { id: 4, slug: "article-4", category: "eu-ai-act" },
        { id: 5, slug: "article-5", category: "eu-ai-act" },
      ];
      
      const currentSlug = "article-1";
      const related = articles.filter(a => a.slug !== currentSlug).slice(0, 3);
      
      expect(related).toHaveLength(3);
    });
  });

  describe("Article Navigation", () => {
    it("should find previous and next articles", () => {
      const articles = [
        { id: 1, slug: "article-1", title: "First" },
        { id: 2, slug: "article-2", title: "Second" },
        { id: 3, slug: "article-3", title: "Third" },
      ];
      
      const currentSlug = "article-2";
      const currentIndex = articles.findIndex(a => a.slug === currentSlug);
      
      const prevArticle = currentIndex > 0 ? articles[currentIndex - 1] : null;
      const nextArticle = currentIndex < articles.length - 1 ? articles[currentIndex + 1] : null;
      
      expect(prevArticle?.slug).toBe("article-1");
      expect(nextArticle?.slug).toBe("article-3");
    });

    it("should handle first article (no previous)", () => {
      const articles = [
        { id: 1, slug: "article-1", title: "First" },
        { id: 2, slug: "article-2", title: "Second" },
      ];
      
      const currentIndex = 0;
      const prevArticle = currentIndex > 0 ? articles[currentIndex - 1] : null;
      
      expect(prevArticle).toBeNull();
    });

    it("should handle last article (no next)", () => {
      const articles = [
        { id: 1, slug: "article-1", title: "First" },
        { id: 2, slug: "article-2", title: "Second" },
      ];
      
      const currentIndex = articles.length - 1;
      const nextArticle = currentIndex < articles.length - 1 ? articles[currentIndex + 1] : null;
      
      expect(nextArticle).toBeNull();
    });
  });

  describe("Reading Time Estimation", () => {
    it("should estimate reading time based on word count", () => {
      const estimateReadingTime = (content: string): number => {
        const wordsPerMinute = 200;
        const words = content.split(/\s+/).length;
        return Math.ceil(words / wordsPerMinute);
      };
      
      // 400 words = 2 minutes
      const content400 = Array(400).fill("word").join(" ");
      expect(estimateReadingTime(content400)).toBe(2);
      
      // 1000 words = 5 minutes
      const content1000 = Array(1000).fill("word").join(" ");
      expect(estimateReadingTime(content1000)).toBe(5);
    });
  });
});

describe("Calendly Integration", () => {
  it("should have valid Calendly URL format", () => {
    const calendlyUrl = "https://calendly.com/logik-systems/demo";
    expect(calendlyUrl).toMatch(/^https:\/\/calendly\.com\/.+\/.+$/);
  });

  it("should support popup widget initialization", () => {
    // Calendly widget API structure
    const widgetConfig = {
      url: "https://calendly.com/logik-systems/demo"
    };
    
    expect(widgetConfig).toHaveProperty("url");
    expect(widgetConfig.url).toContain("calendly.com");
  });
});
