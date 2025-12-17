import { describe, it, expect } from "vitest";

describe("Wise Webhook Configuration", () => {
  it("should have WISE_WEBHOOK_SECRET configured", () => {
    const secret = process.env.WISE_WEBHOOK_SECRET;
    expect(secret).toBeDefined();
    expect(secret).not.toBe("");
    expect(secret?.length).toBeGreaterThan(10);
  });

  it("should have WISE_WEBHOOK_SECRET in correct format", () => {
    const secret = process.env.WISE_WEBHOOK_SECRET;
    // Wise webhook secrets typically start with 'whsec_'
    expect(secret).toMatch(/^whsec_/);
  });

  it("should have WISE_API_TOKEN configured for fetching transfer details", () => {
    const token = process.env.WISE_API_TOKEN;
    expect(token).toBeDefined();
    expect(token).not.toBe("");
  });
});
