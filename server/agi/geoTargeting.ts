/**
 * Geo-Targeting Service
 * 
 * IP-based location detection and regional targeting
 */

export interface GeoLocation {
  country: string;
  countryCode: string;
  region: string;
  city: string;
  latitude: number;
  longitude: number;
  timezone: string;
  currency: string;
  language: string;
}

export interface RegionalConfig {
  countryCode: string;
  language: string;
  currency: string;
  pricingTier: "low" | "medium" | "high" | "premium";
  pppMultiplier: number; // Purchasing Power Parity adjustment
  taxRate: number;
  preferredPaymentMethods: string[];
}

/**
 * Regional configurations for major markets
 */
export const REGIONAL_CONFIGS: Record<string, RegionalConfig> = {
  // Western Europe - Premium Tier
  DE: {
    countryCode: "DE",
    language: "de",
    currency: "EUR",
    pricingTier: "premium",
    pppMultiplier: 1.0,
    taxRate: 0.19,
    preferredPaymentMethods: ["sepa", "card", "paypal"],
  },
  FR: {
    countryCode: "FR",
    language: "fr",
    currency: "EUR",
    pricingTier: "premium",
    pppMultiplier: 1.0,
    taxRate: 0.20,
    preferredPaymentMethods: ["sepa", "card", "paypal"],
  },
  GB: {
    countryCode: "GB",
    language: "en",
    currency: "GBP",
    pricingTier: "premium",
    pppMultiplier: 0.95,
    taxRate: 0.20,
    preferredPaymentMethods: ["card", "paypal", "bacs"],
  },
  NL: {
    countryCode: "NL",
    language: "nl",
    currency: "EUR",
    pricingTier: "premium",
    pppMultiplier: 1.0,
    taxRate: 0.21,
    preferredPaymentMethods: ["ideal", "sepa", "card"],
  },
  IT: {
    countryCode: "IT",
    language: "it",
    currency: "EUR",
    pricingTier: "high",
    pppMultiplier: 0.85,
    taxRate: 0.22,
    preferredPaymentMethods: ["sepa", "card", "paypal"],
  },
  ES: {
    countryCode: "ES",
    language: "es",
    currency: "EUR",
    pricingTier: "high",
    pppMultiplier: 0.80,
    taxRate: 0.21,
    preferredPaymentMethods: ["sepa", "card", "paypal"],
  },

  // North America
  US: {
    countryCode: "US",
    language: "en",
    currency: "USD",
    pricingTier: "premium",
    pppMultiplier: 1.1,
    taxRate: 0.0, // Varies by state
    preferredPaymentMethods: ["card", "paypal", "ach"],
  },
  CA: {
    countryCode: "CA",
    language: "en",
    currency: "CAD",
    pricingTier: "premium",
    pppMultiplier: 0.95,
    taxRate: 0.13, // Average
    preferredPaymentMethods: ["card", "paypal", "interac"],
  },

  // Eastern Europe - Medium Tier
  PL: {
    countryCode: "PL",
    language: "en",
    currency: "PLN",
    pricingTier: "medium",
    pppMultiplier: 0.60,
    taxRate: 0.23,
    preferredPaymentMethods: ["card", "blik", "przelewy24"],
  },
  CZ: {
    countryCode: "CZ",
    language: "en",
    currency: "CZK",
    pricingTier: "medium",
    pppMultiplier: 0.65,
    taxRate: 0.21,
    preferredPaymentMethods: ["card", "bank_transfer"],
  },

  // Asia Pacific
  SG: {
    countryCode: "SG",
    language: "en",
    currency: "SGD",
    pricingTier: "premium",
    pppMultiplier: 1.05,
    taxRate: 0.08,
    preferredPaymentMethods: ["card", "paynow", "grabpay"],
  },
  AU: {
    countryCode: "AU",
    language: "en",
    currency: "AUD",
    pricingTier: "premium",
    pppMultiplier: 1.0,
    taxRate: 0.10,
    preferredPaymentMethods: ["card", "paypal", "bpay"],
  },

  // Emerging Markets - Low Tier
  IN: {
    countryCode: "IN",
    language: "en",
    currency: "INR",
    pricingTier: "low",
    pppMultiplier: 0.30,
    taxRate: 0.18,
    preferredPaymentMethods: ["upi", "card", "netbanking"],
  },
  BR: {
    countryCode: "BR",
    language: "en",
    currency: "BRL",
    pricingTier: "medium",
    pppMultiplier: 0.50,
    taxRate: 0.17,
    preferredPaymentMethods: ["pix", "card", "boleto"],
  },
};

/**
 * Default config for unknown countries
 */
const DEFAULT_CONFIG: RegionalConfig = {
  countryCode: "US",
  language: "en",
  currency: "EUR",
  pricingTier: "premium",
  pppMultiplier: 1.0,
  taxRate: 0.0,
  preferredPaymentMethods: ["card", "paypal"],
};

/**
 * Detect user location from IP address
 * In production, use a service like ipapi.co, ipinfo.io, or MaxMind
 */
export async function detectLocationFromIP(ipAddress: string): Promise<GeoLocation> {
  try {
    // Use ipapi.co for IP geolocation (free tier: 30k requests/month)
    const response = await fetch(`https://ipapi.co/${ipAddress}/json/`);
    
    if (!response.ok) {
      throw new Error("IP geolocation failed");
    }

    const data = await response.json();

    return {
      country: data.country_name || "Unknown",
      countryCode: data.country_code || "US",
      region: data.region || "",
      city: data.city || "",
      latitude: data.latitude || 0,
      longitude: data.longitude || 0,
      timezone: data.timezone || "UTC",
      currency: data.currency || "USD",
      language: data.languages?.split(",")[0] || "en",
    };
  } catch (error) {
    console.error("[GeoTargeting] IP detection failed:", error);
    
    // Fallback to default location
    return {
      country: "United States",
      countryCode: "US",
      region: "",
      city: "",
      latitude: 0,
      longitude: 0,
      timezone: "UTC",
      currency: "USD",
      language: "en",
    };
  }
}

/**
 * Get regional configuration for a country
 */
export function getRegionalConfig(countryCode: string): RegionalConfig {
  return REGIONAL_CONFIGS[countryCode.toUpperCase()] || DEFAULT_CONFIG;
}

/**
 * Calculate regional price based on PPP
 */
export function calculateRegionalPrice(
  basePrice: number,
  countryCode: string
): {
  price: number;
  currency: string;
  pppAdjusted: boolean;
  savings: number;
} {
  const config = getRegionalConfig(countryCode);
  const adjustedPrice = Math.round(basePrice * config.pppMultiplier);
  const savings = basePrice - adjustedPrice;

  return {
    price: adjustedPrice,
    currency: config.currency,
    pppAdjusted: config.pppMultiplier !== 1.0,
    savings: savings > 0 ? savings : 0,
  };
}

/**
 * Get recommended language for a country
 */
export function getRecommendedLanguage(countryCode: string): string {
  const config = getRegionalConfig(countryCode);
  return config.language;
}

/**
 * Get payment methods for a country
 */
export function getPaymentMethods(countryCode: string): string[] {
  const config = getRegionalConfig(countryCode);
  return config.preferredPaymentMethods;
}

/**
 * Determine if user should see regional landing page
 */
export function shouldShowRegionalLanding(countryCode: string): boolean {
  // Show regional landing for configured countries
  return countryCode.toUpperCase() in REGIONAL_CONFIGS;
}

/**
 * Get regional content variations
 */
export function getRegionalContent(countryCode: string): {
  heroTitle: string;
  heroSubtitle: string;
  ctaText: string;
  socialProof: string;
} {
  const config = getRegionalConfig(countryCode);

  // Regional content variations
  const content: Record<string, any> = {
    DE: {
      heroTitle: "EU AI Act Compliance Made Simple",
      heroSubtitle:
        "Die All-in-One-Plattform für KI-Systeme und vollständige EU AI Act Compliance",
      ctaText: "Kostenlos testen",
      socialProof: "Vertraut von 500+ Unternehmen in Deutschland",
    },
    FR: {
      heroTitle: "Conformité EU AI Act Simplifiée",
      heroSubtitle:
        "La plateforme tout-en-un pour gérer les systèmes d'IA et assurer la conformité",
      ctaText: "Essai gratuit",
      socialProof: "Approuvé par 500+ entreprises en France",
    },
    ES: {
      heroTitle: "Cumplimiento EU AI Act Simplificado",
      heroSubtitle:
        "La plataforma todo-en-uno para gestionar sistemas de IA y garantizar el cumplimiento",
      ctaText: "Prueba gratuita",
      socialProof: "Confiado por 500+ empresas en España",
    },
    IT: {
      heroTitle: "Conformità EU AI Act Semplificata",
      heroSubtitle:
        "La piattaforma all-in-one per gestire i sistemi di IA e garantire la conformità",
      ctaText: "Prova gratuita",
      socialProof: "Scelto da 500+ aziende in Italia",
    },
    NL: {
      heroTitle: "EU AI Act Compliance Vereenvoudigd",
      heroSubtitle:
        "Het alles-in-één platform voor AI-systemen en volledige compliance",
      ctaText: "Gratis proberen",
      socialProof: "Vertrouwd door 500+ bedrijven in Nederland",
    },
  };

  return (
    content[countryCode.toUpperCase()] || {
      heroTitle: "EU AI Act Compliance Made Simple",
      heroSubtitle:
        "The all-in-one platform for managing AI systems and ensuring full compliance",
      ctaText: "Start Free Trial",
      socialProof: "Trusted by 500+ Companies",
    }
  );
}

console.log("[GeoTargeting] ✅ Service initialized with", Object.keys(REGIONAL_CONFIGS).length, "regional configs");
