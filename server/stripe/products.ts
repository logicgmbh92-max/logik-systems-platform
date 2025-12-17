/**
 * Stripe Product & Price Configuration
 * Define all subscription tiers and pricing
 */

export const SUBSCRIPTION_TIERS_CONFIG = {
  STARTER: {
    name: "Starter",
    priceMonthly: 2997, // €29.97 in cents
    priceYearly: 35964, // €359.64 in cents (€29.97 * 12)
    maxAiSystems: 5,
    features: [
      "Up to 5 AI Systems",
      "Basic Compliance Monitoring",
      "Standard Risk Classification",
      "Email Support (48h response)",
      "Monthly Compliance Reports",
      "Basic Documentation Templates",
    ],
    stripePriceIdMonthly: process.env.STRIPE_PRICE_STARTER_MONTHLY || "",
    stripePriceIdYearly: process.env.STRIPE_PRICE_STARTER_YEARLY || "",
  },
  PROFESSIONAL: {
    name: "Professional",
    priceMonthly: 8997, // €89.97 in cents
    priceYearly: 107964, // €1,079.64 in cents
    maxAiSystems: 25,
    features: [
      "Up to 25 AI Systems",
      "Real-time Compliance Monitoring",
      "Advanced Risk Classification",
      "Priority Support (24h response)",
      "Weekly Compliance Reports",
      "Custom Documentation Templates",
      "API Access",
      "AGI Compliance Assistant",
    ],
    stripePriceIdMonthly: process.env.STRIPE_PRICE_PROFESSIONAL_MONTHLY || "",
    stripePriceIdYearly: process.env.STRIPE_PRICE_PROFESSIONAL_YEARLY || "",
  },
  ENTERPRISE: {
    name: "Enterprise",
    priceMonthly: 24997, // €249.97 in cents
    priceYearly: 299964, // €2,999.64 in cents
    maxAiSystems: 100,
    features: [
      "Up to 100 AI Systems",
      "24/7 Real-time Monitoring",
      "Predictive Risk Analytics",
      "Premium Support (4h response)",
      "Daily Compliance Reports",
      "White-label Documentation",
      "Full API Access",
      "AGI Swarm Intelligence Access",
      "Dedicated Customer Success Manager",
      "Custom Integrations",
      "SLA Guarantee",
    ],
    stripePriceIdMonthly: process.env.STRIPE_PRICE_ENTERPRISE_MONTHLY || "",
    stripePriceIdYearly: process.env.STRIPE_PRICE_ENTERPRISE_YEARLY || "",
  },
  ULTIMATE: {
    name: "Ultimate",
    priceMonthly: 75000, // €750 in cents (starting price)
    priceYearly: 900000, // €9,000 in cents
    maxAiSystems: -1, // Unlimited
    features: [
      "Unlimited AI Systems",
      "Real-time AGI-powered Monitoring",
      "Autonomous Compliance Management",
      "24/7 Premium Support (1h response)",
      "Real-time Compliance Dashboard",
      "Fully Custom Documentation",
      "Dedicated Compliance Team (3-5 people)",
      "Full AGI Swarm Access",
      "White-label Platform Option",
      "On-premise Deployment Available",
      "Custom SLA",
      "Regulatory Representation Support",
    ],
    stripePriceIdMonthly: process.env.STRIPE_PRICE_ULTIMATE_MONTHLY || "",
    stripePriceIdYearly: process.env.STRIPE_PRICE_ULTIMATE_YEARLY || "",
    customPricing: true,
  },
} as const;

export type SubscriptionTier = "starter" | "professional" | "enterprise" | "ultimate";

export const SUBSCRIPTION_TIERS = {
  starter: SUBSCRIPTION_TIERS_CONFIG.STARTER,
  professional: SUBSCRIPTION_TIERS_CONFIG.PROFESSIONAL,
  enterprise: SUBSCRIPTION_TIERS_CONFIG.ENTERPRISE,
  ultimate: SUBSCRIPTION_TIERS_CONFIG.ULTIMATE,
} as const;

export function getTierByName(name: string): SubscriptionTier | null {
  const normalized = name.toLowerCase() as SubscriptionTier;
  return SUBSCRIPTION_TIERS[normalized] ? normalized : null;
}

export function getTierConfig(tier: SubscriptionTier) {
  return SUBSCRIPTION_TIERS[tier];
}

export function getTierByPriceId(priceId: string): SubscriptionTier | null {
  for (const [tier, config] of Object.entries(SUBSCRIPTION_TIERS)) {
    if (
      config.stripePriceIdMonthly === priceId ||
      config.stripePriceIdYearly === priceId
    ) {
      return tier as SubscriptionTier;
    }
  }
  return null;
}
