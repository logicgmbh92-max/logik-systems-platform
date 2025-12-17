import { describe, it, expect } from "vitest";
import Stripe from "stripe";

describe("Stripe Price IDs Configuration", () => {
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || "", {
    apiVersion: "2025-04-30.basil",
  });

  it("should have valid STRIPE_PRICE_STARTER_MONTHLY", async () => {
    const priceId = process.env.STRIPE_PRICE_STARTER_MONTHLY;
    expect(priceId).toBeDefined();
    expect(priceId).toMatch(/^price_/);
    
    const price = await stripe.prices.retrieve(priceId!);
    expect(price.id).toBe(priceId);
    expect(price.active).toBe(true);
    expect(price.recurring?.interval).toBe("month");
  });

  it("should have valid STRIPE_PRICE_PROFESSIONAL_MONTHLY", async () => {
    const priceId = process.env.STRIPE_PRICE_PROFESSIONAL_MONTHLY;
    expect(priceId).toBeDefined();
    expect(priceId).toMatch(/^price_/);
    
    const price = await stripe.prices.retrieve(priceId!);
    expect(price.id).toBe(priceId);
    expect(price.active).toBe(true);
    expect(price.recurring?.interval).toBe("month");
  });

  it("should have valid STRIPE_PRICE_ENTERPRISE_MONTHLY", async () => {
    const priceId = process.env.STRIPE_PRICE_ENTERPRISE_MONTHLY;
    expect(priceId).toBeDefined();
    expect(priceId).toMatch(/^price_/);
    
    const price = await stripe.prices.retrieve(priceId!);
    expect(price.id).toBe(priceId);
    expect(price.active).toBe(true);
    expect(price.recurring?.interval).toBe("month");
  });

  it("should have valid STRIPE_PRICE_ULTIMATE_MONTHLY", async () => {
    const priceId = process.env.STRIPE_PRICE_ULTIMATE_MONTHLY;
    expect(priceId).toBeDefined();
    expect(priceId).toMatch(/^price_/);
    
    const price = await stripe.prices.retrieve(priceId!);
    expect(price.id).toBe(priceId);
    expect(price.active).toBe(true);
    expect(price.recurring?.interval).toBe("month");
  });
});
