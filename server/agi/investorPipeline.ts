/**
 * Investor Pipeline & Funding Automation
 * 
 * Automatisierte Investoren-Akquise und Funding-Prozesse
 * für schnelle Skalierung zur Milliarden-Bewertung.
 */

import { notifyOwner } from "../_core/notification";

// ============================================
// INVESTOR DATABASE
// ============================================

export interface Investor {
  id: string;
  name: string;
  type: "angel" | "seed" | "vc" | "growth" | "pe";
  focus: string[];
  checkSize: { min: number; max: number };
  stage: string[];
  location: string;
  portfolio: string[];
  contactStatus: "not_contacted" | "contacted" | "meeting_scheduled" | "due_diligence" | "term_sheet" | "closed";
  lastContact?: number;
  notes: string;
}

export const INVESTOR_DATABASE: Investor[] = [
  // German VCs
  {
    id: "htgf",
    name: "High-Tech Gründerfonds",
    type: "seed",
    focus: ["B2B SaaS", "DeepTech", "AI"],
    checkSize: { min: 500_000, max: 3_000_000 },
    stage: ["Pre-Seed", "Seed"],
    location: "Germany",
    portfolio: ["Celonis", "Personio", "Adjust"],
    contactStatus: "not_contacted",
    notes: "Largest German seed investor, strong B2B focus",
  },
  {
    id: "earlybird",
    name: "Earlybird Venture Capital",
    type: "vc",
    focus: ["Enterprise Software", "AI/ML", "FinTech"],
    checkSize: { min: 2_000_000, max: 15_000_000 },
    stage: ["Series A", "Series B"],
    location: "Germany",
    portfolio: ["N26", "UiPath", "Taxfix"],
    contactStatus: "not_contacted",
    notes: "Top-tier European VC, strong enterprise focus",
  },
  {
    id: "project_a",
    name: "Project A Ventures",
    type: "vc",
    focus: ["B2B SaaS", "Marketplaces", "FinTech"],
    checkSize: { min: 1_000_000, max: 10_000_000 },
    stage: ["Seed", "Series A"],
    location: "Germany",
    portfolio: ["WorldRemit", "Catawiki", "Spryker"],
    contactStatus: "not_contacted",
    notes: "Operational VC with strong support",
  },
  {
    id: "hv_capital",
    name: "HV Capital",
    type: "vc",
    focus: ["Enterprise", "FinTech", "Healthcare"],
    checkSize: { min: 5_000_000, max: 50_000_000 },
    stage: ["Series A", "Series B", "Series C"],
    location: "Germany",
    portfolio: ["Zalando", "Delivery Hero", "FlixBus"],
    contactStatus: "not_contacted",
    notes: "One of Europe's largest VCs",
  },
  
  // European VCs
  {
    id: "index",
    name: "Index Ventures",
    type: "growth",
    focus: ["Enterprise", "Consumer", "FinTech"],
    checkSize: { min: 10_000_000, max: 100_000_000 },
    stage: ["Series B", "Series C", "Growth"],
    location: "Europe",
    portfolio: ["Figma", "Notion", "Datadog"],
    contactStatus: "not_contacted",
    notes: "Top-tier global VC",
  },
  {
    id: "accel",
    name: "Accel",
    type: "growth",
    focus: ["Enterprise SaaS", "Security", "Infrastructure"],
    checkSize: { min: 15_000_000, max: 150_000_000 },
    stage: ["Series A", "Series B", "Growth"],
    location: "Global",
    portfolio: ["Slack", "Dropbox", "Crowdstrike"],
    contactStatus: "not_contacted",
    notes: "Global leader in enterprise software",
  },
  
  // Strategic Investors
  {
    id: "salesforce_ventures",
    name: "Salesforce Ventures",
    type: "growth",
    focus: ["Enterprise Cloud", "AI", "Data"],
    checkSize: { min: 5_000_000, max: 50_000_000 },
    stage: ["Series A", "Series B", "Growth"],
    location: "Global",
    portfolio: ["Snowflake", "Twilio", "DocuSign"],
    contactStatus: "not_contacted",
    notes: "Strategic value + distribution",
  },
];

// ============================================
// FUNDING ROUNDS
// ============================================

export interface FundingRound {
  stage: "pre-seed" | "seed" | "series-a" | "series-b" | "series-c" | "growth";
  targetAmount: number;
  valuation: number;
  dilution: number;
  mrrThreshold: number;
  useOfFunds: string[];
  timeline: string;
}

export const FUNDING_ROADMAP: FundingRound[] = [
  {
    stage: "pre-seed",
    targetAmount: 500_000,
    valuation: 2_500_000,
    dilution: 0.20,
    mrrThreshold: 0,
    useOfFunds: ["Product Development", "First Hires", "Initial Marketing"],
    timeline: "0-6 months",
  },
  {
    stage: "seed",
    targetAmount: 2_000_000,
    valuation: 10_000_000,
    dilution: 0.20,
    mrrThreshold: 10000_00, // €100 MRR
    useOfFunds: ["Team Expansion", "Sales", "Market Expansion DACH"],
    timeline: "6-12 months",
  },
  {
    stage: "series-a",
    targetAmount: 10_000_000,
    valuation: 50_000_000,
    dilution: 0.20,
    mrrThreshold: 100000_00, // €1K MRR
    useOfFunds: ["Scale Sales", "EU Expansion", "Product Enhancement"],
    timeline: "12-24 months",
  },
  {
    stage: "series-b",
    targetAmount: 30_000_000,
    valuation: 150_000_000,
    dilution: 0.20,
    mrrThreshold: 500000_00, // €5K MRR
    useOfFunds: ["Global Expansion", "Enterprise Sales", "M&A"],
    timeline: "24-36 months",
  },
  {
    stage: "series-c",
    targetAmount: 100_000_000,
    valuation: 500_000_000,
    dilution: 0.20,
    mrrThreshold: 2000000_00, // €20K MRR
    useOfFunds: ["US Market", "IPO Preparation", "Strategic Acquisitions"],
    timeline: "36-48 months",
  },
  {
    stage: "growth",
    targetAmount: 200_000_000,
    valuation: 1_000_000_000,
    dilution: 0.20,
    mrrThreshold: 5000000_00, // €50K MRR
    useOfFunds: ["IPO", "Global Dominance", "Platform Expansion"],
    timeline: "48-60 months",
  },
];

// ============================================
// INVESTOR PIPELINE ENGINE
// ============================================

export class InvestorPipelineEngine {
  private pipeline: Map<string, Investor> = new Map();
  private currentRound: FundingRound | null = null;
  
  constructor() {
    INVESTOR_DATABASE.forEach(inv => this.pipeline.set(inv.id, inv));
    console.log("[InvestorPipeline] 💰 Engine initialized");
    console.log(`[InvestorPipeline] ${this.pipeline.size} investors in database`);
  }
  
  // Passende Investoren für aktuelle Runde finden
  findMatchingInvestors(round: FundingRound): Investor[] {
    const stageMap: Record<string, string[]> = {
      "pre-seed": ["angel", "seed"],
      "seed": ["seed", "vc"],
      "series-a": ["vc"],
      "series-b": ["vc", "growth"],
      "series-c": ["growth", "pe"],
      "growth": ["growth", "pe"],
    };
    
    const targetTypes = stageMap[round.stage] || [];
    
    return Array.from(this.pipeline.values())
      .filter(inv => targetTypes.includes(inv.type))
      .filter(inv => inv.checkSize.min <= round.targetAmount)
      .filter(inv => inv.contactStatus !== "closed")
      .sort((a, b) => {
        // Prioritize by check size match and contact status
        const aScore = this.calculateInvestorScore(a, round);
        const bScore = this.calculateInvestorScore(b, round);
        return bScore - aScore;
      });
  }
  
  private calculateInvestorScore(investor: Investor, round: FundingRound): number {
    let score = 0;
    
    // Check size fit
    if (investor.checkSize.max >= round.targetAmount * 0.3) score += 30;
    
    // Focus area match
    if (investor.focus.some(f => f.toLowerCase().includes("ai") || f.toLowerCase().includes("saas"))) {
      score += 25;
    }
    
    // Stage match
    const stageNames = {
      "pre-seed": "Pre-Seed",
      "seed": "Seed",
      "series-a": "Series A",
      "series-b": "Series B",
      "series-c": "Series C",
      "growth": "Growth",
    };
    if (investor.stage.includes(stageNames[round.stage] || "")) score += 20;
    
    // Location preference (German investors first)
    if (investor.location === "Germany") score += 15;
    else if (investor.location === "Europe") score += 10;
    
    // Contact status (prioritize fresh contacts)
    if (investor.contactStatus === "not_contacted") score += 10;
    
    return score;
  }
  
  // Automatische Outreach-Kampagne starten
  async initiateOutreach(round: FundingRound): Promise<void> {
    this.currentRound = round;
    const matchingInvestors = this.findMatchingInvestors(round);
    
    console.log(`[InvestorPipeline] 🚀 Initiating ${round.stage} outreach`);
    console.log(`[InvestorPipeline] 📊 ${matchingInvestors.length} matching investors found`);
    
    // Generate pitch deck summary
    const pitchSummary = this.generatePitchSummary(round);
    
    // Notify owner with investor list
    await notifyOwner({
      title: `💰 ${round.stage.toUpperCase()} Funding Round initiiert`,
      content: `
LOGIK SYSTEMS startet ${round.stage.toUpperCase()} Funding Round!

Ziel: €${(round.targetAmount / 1_000_000).toFixed(1)}M
Bewertung: €${(round.valuation / 1_000_000).toFixed(0)}M
Verwässerung: ${(round.dilution * 100).toFixed(0)}%

Top Investoren für Outreach:
${matchingInvestors.slice(0, 5).map((inv, i) => `${i + 1}. ${inv.name} (${inv.type})`).join("\n")}

${pitchSummary}
      `.trim(),
    });
    
    // Update contact status for top investors
    matchingInvestors.slice(0, 10).forEach(inv => {
      const investor = this.pipeline.get(inv.id);
      if (investor) {
        investor.contactStatus = "contacted";
        investor.lastContact = Date.now();
      }
    });
  }
  
  private generatePitchSummary(round: FundingRound): string {
    return `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
PITCH SUMMARY
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

Problem: EU AI Act Compliance ist komplex und teuer
Lösung: LOGIK SYSTEMS automatisiert den gesamten Prozess
Markt: €4B+ TAM in Europa, wachsend durch Regulierung
Traktion: [MRR], [Kunden], [Wachstumsrate]
Team: Erfahrene Gründer mit Domain-Expertise

Use of Funds:
${round.useOfFunds.map(u => `• ${u}`).join("\n")}

Timeline: ${round.timeline}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    `.trim();
  }
  
  // Pipeline-Status abrufen
  getPipelineStatus(): {
    totalInvestors: number;
    byStatus: Record<string, number>;
    currentRound: FundingRound | null;
    nextMilestone: FundingRound | null;
  } {
    const byStatus: Record<string, number> = {};
    
    this.pipeline.forEach(inv => {
      byStatus[inv.contactStatus] = (byStatus[inv.contactStatus] || 0) + 1;
    });
    
    return {
      totalInvestors: this.pipeline.size,
      byStatus,
      currentRound: this.currentRound,
      nextMilestone: this.getNextFundingMilestone(0), // MRR from database
    };
  }
  
  // Nächsten Funding-Meilenstein ermitteln
  getNextFundingMilestone(currentMRR: number): FundingRound | null {
    return FUNDING_ROADMAP.find(round => currentMRR < round.mrrThreshold) || null;
  }
  
  // Automatische Funding-Trigger
  async evaluateFundingTrigger(currentMRR: number): Promise<void> {
    const nextRound = this.getNextFundingMilestone(currentMRR);
    
    if (nextRound && currentMRR >= nextRound.mrrThreshold * 0.8) {
      console.log(`[InvestorPipeline] 🎯 Approaching ${nextRound.stage} threshold`);
      
      // Check if we should start outreach
      if (!this.currentRound || this.currentRound.stage !== nextRound.stage) {
        await this.initiateOutreach(nextRound);
      }
    }
  }
}

// ============================================
// GLOBALE INSTANZ
// ============================================

export const investorPipeline = new InvestorPipelineEngine();

// ============================================
// INITIALISIERUNG
// ============================================

export function initializeInvestorPipeline(): void {
  console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("💰 INVESTOR PIPELINE ENGINE ACTIVATED");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  
  const status = investorPipeline.getPipelineStatus();
  console.log(`📊 Total Investors: ${status.totalInvestors}`);
  console.log(`📈 Funding Roadmap: ${FUNDING_ROADMAP.length} rounds planned`);
  console.log(`🎯 Target: €1B Valuation (Growth Round)`);
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
  
  // Schedule weekly funding evaluation
  setInterval(() => {
    investorPipeline.evaluateFundingTrigger(0).catch(console.error);
  }, 7 * 24 * 60 * 60 * 1000); // Weekly
}
