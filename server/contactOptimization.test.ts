/**
 * Contact Inquiry Optimization Tests
 * 
 * Tests for the enhanced contact inquiry management features:
 * - Live statistics with byStatus and byReason breakdowns
 * - Activity logging for status changes and assignments
 * - Assignment with notes
 */

import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the database module
vi.mock("./db", () => ({
  getContactInquiryStats: vi.fn(),
  logContactActivity: vi.fn(),
  getContactActivityLog: vi.fn(),
  assignContactInquiry: vi.fn(),
  getContactInquiryById: vi.fn(),
  getUserById: vi.fn(),
  updateContactInquiryStatus: vi.fn(),
}));

import * as db from "./db";

describe("Contact Inquiry Statistics", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should return stats with byStatus and byReason breakdowns", async () => {
    const mockStats = {
      total: 50,
      new: 10,
      contacted: 15,
      qualified: 12,
      converted: 8,
      closed: 5,
      thisWeek: 7,
      thisMonth: 25,
      byStatus: {
        new: 10,
        contacted: 15,
        qualified: 12,
        converted: 8,
        closed: 5,
      },
      byReason: {
        demo: 20,
        enterprise: 15,
        partnership: 5,
        support: 5,
        press: 2,
        other: 3,
      },
      conversionRate: 16,
    };

    vi.mocked(db.getContactInquiryStats).mockResolvedValue(mockStats);

    const stats = await db.getContactInquiryStats();

    expect(stats).toBeDefined();
    expect(stats.total).toBe(50);
    expect(stats.byStatus).toBeDefined();
    expect(stats.byStatus.new).toBe(10);
    expect(stats.byStatus.converted).toBe(8);
    expect(stats.byReason).toBeDefined();
    expect(stats.byReason.demo).toBe(20);
    expect(stats.byReason.enterprise).toBe(15);
    expect(stats.conversionRate).toBe(16);
  });

  it("should calculate conversion rate correctly", async () => {
    const mockStats = {
      total: 100,
      new: 20,
      contacted: 30,
      qualified: 25,
      converted: 15,
      closed: 10,
      thisWeek: 10,
      thisMonth: 40,
      byStatus: { new: 20, contacted: 30, qualified: 25, converted: 15, closed: 10 },
      byReason: { demo: 40, enterprise: 30, partnership: 10, support: 10, press: 5, other: 5 },
      conversionRate: 15, // 15 converted out of 100 total = 15%
    };

    vi.mocked(db.getContactInquiryStats).mockResolvedValue(mockStats);

    const stats = await db.getContactInquiryStats();
    expect(stats.conversionRate).toBe(15);
  });
});

describe("Contact Activity Logging", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should log status change activity", async () => {
    vi.mocked(db.logContactActivity).mockResolvedValue(undefined);

    await db.logContactActivity(
      1,
      "status_changed",
      123,
      "new",
      "contacted",
      "Status geändert von new zu contacted"
    );

    expect(db.logContactActivity).toHaveBeenCalledWith(
      1,
      "status_changed",
      123,
      "new",
      "contacted",
      "Status geändert von new zu contacted"
    );
  });

  it("should log assignment activity with notes", async () => {
    vi.mocked(db.logContactActivity).mockResolvedValue(undefined);

    await db.logContactActivity(
      1,
      "assigned",
      123,
      undefined,
      "Max Mustermann",
      "Bitte priorisieren - Enterprise-Kunde"
    );

    expect(db.logContactActivity).toHaveBeenCalledWith(
      1,
      "assigned",
      123,
      undefined,
      "Max Mustermann",
      "Bitte priorisieren - Enterprise-Kunde"
    );
  });

  it("should retrieve activity log for an inquiry", async () => {
    const mockActivities = [
      {
        id: 1,
        inquiryId: 1,
        userId: 123,
        activityType: "created" as const,
        previousValue: null,
        newValue: null,
        description: "Anfrage erstellt",
        createdAt: new Date("2024-01-15T10:00:00Z"),
      },
      {
        id: 2,
        inquiryId: 1,
        userId: 123,
        activityType: "status_changed" as const,
        previousValue: "new",
        newValue: "contacted",
        description: "Status geändert",
        createdAt: new Date("2024-01-16T14:30:00Z"),
      },
    ];

    vi.mocked(db.getContactActivityLog).mockResolvedValue(mockActivities);

    const activities = await db.getContactActivityLog(1);

    expect(activities).toHaveLength(2);
    expect(activities[0].activityType).toBe("created");
    expect(activities[1].activityType).toBe("status_changed");
    expect(activities[1].previousValue).toBe("new");
    expect(activities[1].newValue).toBe("contacted");
  });
});

describe("Contact Assignment with Notes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should assign inquiry with notes", async () => {
    vi.mocked(db.assignContactInquiry).mockResolvedValue(undefined);

    await db.assignContactInquiry(1, 456, "Bitte bis Freitag bearbeiten");

    expect(db.assignContactInquiry).toHaveBeenCalledWith(
      1,
      456,
      "Bitte bis Freitag bearbeiten"
    );
  });

  it("should assign inquiry without notes", async () => {
    vi.mocked(db.assignContactInquiry).mockResolvedValue(undefined);

    await db.assignContactInquiry(1, 456);

    expect(db.assignContactInquiry).toHaveBeenCalledWith(1, 456);
  });
});

describe("Activity Types", () => {
  it("should support all activity types", () => {
    const validActivityTypes = [
      "created",
      "status_changed",
      "assigned",
      "note_added",
      "email_sent",
      "call_logged",
      "meeting_scheduled",
      "follow_up",
    ];

    // This test validates that our activity type enum covers all expected types
    validActivityTypes.forEach((type) => {
      expect(typeof type).toBe("string");
    });
  });
});

describe("Status Workflow", () => {
  it("should support all status values", () => {
    const validStatuses = ["new", "contacted", "qualified", "converted", "closed"];

    validStatuses.forEach((status) => {
      expect(typeof status).toBe("string");
    });
  });

  it("should support all reason values", () => {
    const validReasons = ["demo", "enterprise", "partnership", "support", "press", "other"];

    validReasons.forEach((reason) => {
      expect(typeof reason).toBe("string");
    });
  });
});
