/**
 * Global Market Expansion System
 * 
 * Automatische Marktexpansion von DACH → EU → Global
 * für Milliarden-Skalierung.
 */

import { notifyOwner } from "../_core/notification";

// ============================================
// MARKT-KONFIGURATION
// ============================================

export interface MarketConfig {
  code: string;
  name: string;
  language: string;
  currency: string;
  timezone: string;
  euAiActRelevance: "high" | "medium" | "low";
  marketSize: number; // Estimated TAM in EUR
  competitorDensity: "low" | "medium" | "high";
  expansionPriority: number; // 1-10
  localizations: {
    website: boolean;
    emails: boolean;
    support: boolean;
    legal: boolean;
  };
}

export const GLOBAL_MARKETS: MarketConfig[] = [
  // Phase 1: DACH (Already Active)
  {
    code: "DE",
    name: "Deutschland",
    language: "de",
    currency: "EUR",
    timezone: "Europe/Berlin",
    euAiActRelevance: "high",
    marketSize: 500_000_000,
    competitorDensity: "medium",
    expansionPriority: 10,
    localizations: { website: true, emails: true, support: true, legal: true },
  },
  {
    code: "AT",
    name: "Österreich",
    language: "de",
    currency: "EUR",
    timezone: "Europe/Vienna",
    euAiActRelevance: "high",
    marketSize: 50_000_000,
    competitorDensity: "low",
    expansionPriority: 9,
    localizations: { website: true, emails: true, support: true, legal: true },
  },
  {
    code: "CH",
    name: "Schweiz",
    language: "de",
    currency: "CHF",
    timezone: "Europe/Zurich",
    euAiActRelevance: "medium",
    marketSize: 80_000_000,
    competitorDensity: "low",
    expansionPriority: 9,
    localizations: { website: true, emails: true, support: true, legal: true },
  },
  
  // Phase 2: Benelux + France
  {
    code: "NL",
    name: "Netherlands",
    language: "nl",
    currency: "EUR",
    timezone: "Europe/Amsterdam",
    euAiActRelevance: "high",
    marketSize: 100_000_000,
    competitorDensity: "medium",
    expansionPriority: 8,
    localizations: { website: false, emails: false, support: false, legal: false },
  },
  {
    code: "BE",
    name: "Belgium",
    language: "nl",
    currency: "EUR",
    timezone: "Europe/Brussels",
    euAiActRelevance: "high",
    marketSize: 60_000_000,
    competitorDensity: "low",
    expansionPriority: 8,
    localizations: { website: false, emails: false, support: false, legal: false },
  },
  {
    code: "FR",
    name: "France",
    language: "fr",
    currency: "EUR",
    timezone: "Europe/Paris",
    euAiActRelevance: "high",
    marketSize: 300_000_000,
    competitorDensity: "high",
    expansionPriority: 7,
    localizations: { website: false, emails: false, support: false, legal: false },
  },
  
  // Phase 3: Southern Europe
  {
    code: "IT",
    name: "Italy",
    language: "it",
    currency: "EUR",
    timezone: "Europe/Rome",
    euAiActRelevance: "high",
    marketSize: 200_000_000,
    competitorDensity: "medium",
    expansionPriority: 6,
    localizations: { website: false, emails: false, support: false, legal: false },
  },
  {
    code: "ES",
    name: "Spain",
    language: "es",
    currency: "EUR",
    timezone: "Europe/Madrid",
    euAiActRelevance: "high",
    marketSize: 150_000_000,
    competitorDensity: "medium",
    expansionPriority: 6,
    localizations: { website: false, emails: false, support: false, legal: false },
  },
  
  // Phase 4: Nordics + UK
  {
    code: "UK",
    name: "United Kingdom",
    language: "en",
    currency: "GBP",
    timezone: "Europe/London",
    euAiActRelevance: "medium",
    marketSize: 400_000_000,
    competitorDensity: "high",
    expansionPriority: 7,
    localizations: { website: false, emails: false, support: false, legal: false },
  },
  {
    code: "SE",
    name: "Sweden",
    language: "sv",
    currency: "SEK",
    timezone: "Europe/Stockholm",
    euAiActRelevance: "high",
    marketSize: 80_000_000,
    competitorDensity: "low",
    expansionPriority: 5,
    localizations: { website: false, emails: false, support: false, legal: false },
  },
  
  // Phase 5: Global
  {
    code: "US",
    name: "United States",
    language: "en",
    currency: "USD",
    timezone: "America/New_York",
    euAiActRelevance: "medium",
    marketSize: 2_000_000_000,
    competitorDensity: "high",
    expansionPriority: 8,
    localizations: { website: false, emails: false, support: false, legal: false },
  },
  {
    code: "SG",
    name: "Singapore",
    language: "en",
    currency: "SGD",
    timezone: "Asia/Singapore",
    euAiActRelevance: "low",
    marketSize: 50_000_000,
    competitorDensity: "low",
    expansionPriority: 4,
    localizations: { website: false, emails: false, support: false, legal: false },
  },
];

// ============================================
// EXPANSION ENGINE
// ============================================

export class GlobalExpansionEngine {
  private activeMarkets: Set<string> = new Set(["DE", "AT", "CH"]);
  private expansionQueue: MarketConfig[] = [];
  
  constructor() {
    this.buildExpansionQueue();
    console.log("[GlobalExpansion] 🌍 Engine initialized");
    console.log(`[GlobalExpansion] Active markets: ${Array.from(this.activeMarkets).join(", ")}`);
  }
  
  private buildExpansionQueue(): void {
    this.expansionQueue = GLOBAL_MARKETS
      .filter(m => !this.activeMarkets.has(m.code))
      .sort((a, b) => b.expansionPriority - a.expansionPriority);
  }
  
  // Automatische Marktexpansion basierend auf MRR
  async evaluateExpansion(currentMRR: number): Promise<MarketConfig | null> {
    // Expansion thresholds
    const thresholds = [
      { mrr: 50000_00, markets: 5 },   // €500 MRR → 5 markets
      { mrr: 100000_00, markets: 8 },  // €1K MRR → 8 markets
      { mrr: 500000_00, markets: 12 }, // €5K MRR → 12 markets
      { mrr: 1000000_00, markets: 15 }, // €10K MRR → all EU
    ];
    
    const targetMarkets = thresholds
      .filter(t => currentMRR >= t.mrr)
      .reduce((max, t) => Math.max(max, t.markets), 3);
    
    if (this.activeMarkets.size < targetMarkets && this.expansionQueue.length > 0) {
      return this.expansionQueue[0];
    }
    
    return null;
  }
  
  // Markt aktivieren
  async activateMarket(market: MarketConfig): Promise<void> {
    console.log(`[GlobalExpansion] 🚀 Activating market: ${market.name}`);
    
    this.activeMarkets.add(market.code);
    this.expansionQueue = this.expansionQueue.filter(m => m.code !== market.code);
    
    // Notify owner
    await notifyOwner({
      title: `🌍 Neuer Markt aktiviert: ${market.name}`,
      content: `
LOGIK SYSTEMS expandiert nach ${market.name}!

Marktgröße: €${(market.marketSize / 1_000_000).toFixed(0)}M TAM
Sprache: ${market.language.toUpperCase()}
Währung: ${market.currency}
EU AI Act Relevanz: ${market.euAiActRelevance.toUpperCase()}

Nächste Schritte:
1. Lokalisierte Landing Page erstellen
2. Lokale SEO-Kampagne starten
3. Regionale Partnerschaften aufbauen
      `.trim(),
    });
  }
  
  // Marktanalyse
  getMarketAnalysis(): {
    activeMarkets: number;
    totalTAM: number;
    penetratedTAM: number;
    expansionOpportunities: MarketConfig[];
  } {
    const activeConfigs = GLOBAL_MARKETS.filter(m => this.activeMarkets.has(m.code));
    const totalTAM = GLOBAL_MARKETS.reduce((sum, m) => sum + m.marketSize, 0);
    const penetratedTAM = activeConfigs.reduce((sum, m) => sum + m.marketSize, 0);
    
    return {
      activeMarkets: this.activeMarkets.size,
      totalTAM,
      penetratedTAM,
      expansionOpportunities: this.expansionQueue.slice(0, 5),
    };
  }
  
  // Lokalisierungsstatus
  getLocalizationStatus(): Record<string, { complete: number; total: number }> {
    const status: Record<string, { complete: number; total: number }> = {};
    
    for (const market of GLOBAL_MARKETS) {
      const loc = market.localizations;
      const complete = [loc.website, loc.emails, loc.support, loc.legal].filter(Boolean).length;
      status[market.code] = { complete, total: 4 };
    }
    
    return status;
  }
}

// ============================================
// GLOBALE INSTANZ
// ============================================

export const expansionEngine = new GlobalExpansionEngine();

// ============================================
// SCHEDULER: TÄGLICHE EXPANSIONS-ANALYSE
// ============================================

export async function runExpansionAnalysis(currentMRR: number): Promise<void> {
  console.log("[GlobalExpansion] 🔄 Running expansion analysis...");
  
  const nextMarket = await expansionEngine.evaluateExpansion(currentMRR);
  
  if (nextMarket) {
    console.log(`[GlobalExpansion] 📊 Recommended expansion: ${nextMarket.name}`);
    await expansionEngine.activateMarket(nextMarket);
  } else {
    console.log("[GlobalExpansion] ✅ Current expansion pace optimal");
  }
  
  const analysis = expansionEngine.getMarketAnalysis();
  console.log(`[GlobalExpansion] 🌍 Active: ${analysis.activeMarkets} markets`);
  console.log(`[GlobalExpansion] 💰 TAM coverage: ${((analysis.penetratedTAM / analysis.totalTAM) * 100).toFixed(1)}%`);
}

// ============================================
// INITIALISIERUNG
// ============================================

export function initializeGlobalExpansion(): void {
  console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("🌍 GLOBAL EXPANSION ENGINE ACTIVATED");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  
  const analysis = expansionEngine.getMarketAnalysis();
  console.log(`📊 Active Markets: ${analysis.activeMarkets}`);
  console.log(`💰 Total TAM: €${(analysis.totalTAM / 1_000_000_000).toFixed(1)}B`);
  console.log(`🎯 Penetrated TAM: €${(analysis.penetratedTAM / 1_000_000_000).toFixed(1)}B`);
  console.log(`📈 Next opportunities: ${analysis.expansionOpportunities.map(m => m.code).join(", ")}`);
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
  
  // Schedule daily expansion analysis
  setInterval(() => {
    runExpansionAnalysis(0).catch(console.error); // MRR would come from database
  }, 24 * 60 * 60 * 1000); // Daily
}
