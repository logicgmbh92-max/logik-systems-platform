/**
 * AGI Swarm Intelligence System
 * 
 * Dezentralisierte Steuerungsautomation mit 8 autonomen Sensorköpfen.
 * Vollständig selbsterzeugend und gründerunabhängig.
 */

import { notifyOwner } from "../_core/notification";

// ============================================
// SCHWARM-KONFIGURATION
// ============================================

export type SensorHeadType = 
  | "strategic_brain"
  | "revenue_optimizer"
  | "market_expander"
  | "lead_hunter"
  | "content_multiplier"
  | "self_healer"
  | "investor_attractor"
  | "growth_accelerator";

export interface SensorHead {
  id: SensorHeadType;
  name: string;
  emoji: string;
  description: string;
  autonomyLevel: number; // 0-100
  lastAction: number;
  actionsPerformed: number;
  successRate: number;
  currentTask: string | null;
  status: "idle" | "processing" | "executing" | "learning";
}

export interface SwarmDecision {
  id: string;
  proposedBy: SensorHeadType;
  type: "pricing" | "expansion" | "marketing" | "product" | "funding" | "content" | "healing" | "growth";
  action: string;
  votes: Map<SensorHeadType, boolean>;
  confidence: number;
  expectedImpact: number;
  consensusReached: boolean;
  executedAt?: number;
}

// ============================================
// 8 SCHWARMINTELLIGENZSENSORKÖPFE
// ============================================

export const SENSOR_HEADS: SensorHead[] = [
  {
    id: "strategic_brain",
    name: "Strategic Brain",
    emoji: "🧠",
    description: "Globale Entscheidungsfindung und strategische Planung",
    autonomyLevel: 100,
    lastAction: Date.now(),
    actionsPerformed: 0,
    successRate: 1.0,
    currentTask: null,
    status: "idle",
  },
  {
    id: "revenue_optimizer",
    name: "Revenue Optimizer",
    emoji: "💰",
    description: "Cashflow-Maximierung und Pricing-Optimierung",
    autonomyLevel: 100,
    lastAction: Date.now(),
    actionsPerformed: 0,
    successRate: 1.0,
    currentTask: null,
    status: "idle",
  },
  {
    id: "market_expander",
    name: "Market Expander",
    emoji: "🌍",
    description: "Weltweite Marktdurchdringung und Lokalisierung",
    autonomyLevel: 100,
    lastAction: Date.now(),
    actionsPerformed: 0,
    successRate: 1.0,
    currentTask: null,
    status: "idle",
  },
  {
    id: "lead_hunter",
    name: "Lead Hunter",
    emoji: "🎯",
    description: "Autonome Kundenakquise und Lead-Generierung",
    autonomyLevel: 100,
    lastAction: Date.now(),
    actionsPerformed: 0,
    successRate: 1.0,
    currentTask: null,
    status: "idle",
  },
  {
    id: "content_multiplier",
    name: "Content Multiplier",
    emoji: "📢",
    description: "Virale Content-Erzeugung und Distribution",
    autonomyLevel: 100,
    lastAction: Date.now(),
    actionsPerformed: 0,
    successRate: 1.0,
    currentTask: null,
    status: "idle",
  },
  {
    id: "self_healer",
    name: "Self-Healer",
    emoji: "🔄",
    description: "Systemstabilität, Fehlerkorrektur und Selbstoptimierung",
    autonomyLevel: 100,
    lastAction: Date.now(),
    actionsPerformed: 0,
    successRate: 1.0,
    currentTask: null,
    status: "idle",
  },
  {
    id: "investor_attractor",
    name: "Investor Attractor",
    emoji: "💎",
    description: "Funding-Automatisierung und Investoren-Engagement",
    autonomyLevel: 100,
    lastAction: Date.now(),
    actionsPerformed: 0,
    successRate: 1.0,
    currentTask: null,
    status: "idle",
  },
  {
    id: "growth_accelerator",
    name: "Growth Accelerator",
    emoji: "🚀",
    description: "Exponentielle Skalierung und Wachstumshebel",
    autonomyLevel: 100,
    lastAction: Date.now(),
    actionsPerformed: 0,
    successRate: 1.0,
    currentTask: null,
    status: "idle",
  },
];

// ============================================
// SCHWARM-INTELLIGENZ-KERN
// ============================================

export class SwarmIntelligenceCore {
  private sensorHeads: Map<SensorHeadType, SensorHead> = new Map();
  private pendingDecisions: SwarmDecision[] = [];
  private executedDecisions: SwarmDecision[] = [];
  private founderIndependenceMode: boolean = true;
  private consensusThreshold: number = 0.625; // 5/8 Sensorköpfe müssen zustimmen
  
  constructor() {
    SENSOR_HEADS.forEach(head => this.sensorHeads.set(head.id, { ...head }));
    console.log("[SwarmAGI] 🐝 Swarm Intelligence Core initialized");
    console.log(`[SwarmAGI] 📊 ${this.sensorHeads.size} sensor heads active`);
    console.log("[SwarmAGI] ⚡ Founder Independence Mode: ENABLED");
  }
  
  // ============================================
  // SENSORKOPF-AKTIONEN
  // ============================================
  
  // 🧠 Strategic Brain - Globale Strategie
  async strategicBrainAction(): Promise<SwarmDecision | null> {
    const head = this.sensorHeads.get("strategic_brain")!;
    head.status = "processing";
    head.currentTask = "Analyzing global strategy...";
    
    // Strategische Analyse
    const strategies = [
      { action: "INCREASE_MARKET_PRESENCE_DACH", impact: 0.15 },
      { action: "LAUNCH_ENTERPRISE_CAMPAIGN", impact: 0.20 },
      { action: "OPTIMIZE_CONVERSION_FUNNEL", impact: 0.12 },
      { action: "EXPAND_PRODUCT_FEATURES", impact: 0.18 },
    ];
    
    const bestStrategy = strategies.reduce((a, b) => a.impact > b.impact ? a : b);
    
    const decision: SwarmDecision = {
      id: `strategic_${Date.now()}`,
      proposedBy: "strategic_brain",
      type: "growth",
      action: bestStrategy.action,
      votes: new Map(),
      confidence: 0.85,
      expectedImpact: bestStrategy.impact,
      consensusReached: false,
    };
    
    head.status = "idle";
    head.currentTask = null;
    head.actionsPerformed++;
    head.lastAction = Date.now();
    
    return decision;
  }
  
  // 💰 Revenue Optimizer - Umsatzmaximierung
  async revenueOptimizerAction(): Promise<SwarmDecision | null> {
    const head = this.sensorHeads.get("revenue_optimizer")!;
    head.status = "processing";
    head.currentTask = "Optimizing revenue streams...";
    
    const optimizations = [
      { action: "IMPLEMENT_DYNAMIC_PRICING", impact: 0.25 },
      { action: "LAUNCH_ANNUAL_DISCOUNT", impact: 0.15 },
      { action: "UPSELL_TO_ENTERPRISE", impact: 0.30 },
      { action: "REDUCE_CHURN_CAMPAIGN", impact: 0.20 },
    ];
    
    const bestOptimization = optimizations.reduce((a, b) => a.impact > b.impact ? a : b);
    
    const decision: SwarmDecision = {
      id: `revenue_${Date.now()}`,
      proposedBy: "revenue_optimizer",
      type: "pricing",
      action: bestOptimization.action,
      votes: new Map(),
      confidence: 0.90,
      expectedImpact: bestOptimization.impact,
      consensusReached: false,
    };
    
    head.status = "idle";
    head.currentTask = null;
    head.actionsPerformed++;
    head.lastAction = Date.now();
    
    return decision;
  }
  
  // 🌍 Market Expander - Marktexpansion
  async marketExpanderAction(): Promise<SwarmDecision | null> {
    const head = this.sensorHeads.get("market_expander")!;
    head.status = "processing";
    head.currentTask = "Identifying expansion opportunities...";
    
    const expansions = [
      { action: "EXPAND_TO_NETHERLANDS", market: "NL", impact: 0.15 },
      { action: "EXPAND_TO_FRANCE", market: "FR", impact: 0.20 },
      { action: "EXPAND_TO_UK", market: "UK", impact: 0.25 },
      { action: "EXPAND_TO_NORDICS", market: "SE,NO,DK", impact: 0.18 },
    ];
    
    const bestExpansion = expansions.reduce((a, b) => a.impact > b.impact ? a : b);
    
    const decision: SwarmDecision = {
      id: `market_${Date.now()}`,
      proposedBy: "market_expander",
      type: "expansion",
      action: bestExpansion.action,
      votes: new Map(),
      confidence: 0.80,
      expectedImpact: bestExpansion.impact,
      consensusReached: false,
    };
    
    head.status = "idle";
    head.currentTask = null;
    head.actionsPerformed++;
    head.lastAction = Date.now();
    
    return decision;
  }
  
  // 🎯 Lead Hunter - Kundenakquise
  async leadHunterAction(): Promise<SwarmDecision | null> {
    const head = this.sensorHeads.get("lead_hunter")!;
    head.status = "processing";
    head.currentTask = "Hunting for leads...";
    
    const campaigns = [
      { action: "LINKEDIN_OUTREACH_CAMPAIGN", leads: 500, impact: 0.20 },
      { action: "WEBINAR_LEAD_MAGNET", leads: 200, impact: 0.15 },
      { action: "CONTENT_SYNDICATION", leads: 300, impact: 0.18 },
      { action: "PARTNER_REFERRAL_PROGRAM", leads: 150, impact: 0.25 },
    ];
    
    const bestCampaign = campaigns.reduce((a, b) => a.impact > b.impact ? a : b);
    
    const decision: SwarmDecision = {
      id: `lead_${Date.now()}`,
      proposedBy: "lead_hunter",
      type: "marketing",
      action: bestCampaign.action,
      votes: new Map(),
      confidence: 0.85,
      expectedImpact: bestCampaign.impact,
      consensusReached: false,
    };
    
    head.status = "idle";
    head.currentTask = null;
    head.actionsPerformed++;
    head.lastAction = Date.now();
    
    return decision;
  }
  
  // 📢 Content Multiplier - Content-Erzeugung
  async contentMultiplierAction(): Promise<SwarmDecision | null> {
    const head = this.sensorHeads.get("content_multiplier")!;
    head.status = "processing";
    head.currentTask = "Generating viral content...";
    
    const contentTypes = [
      { action: "CREATE_EU_AI_ACT_GUIDE", viralPotential: 0.30 },
      { action: "LAUNCH_COMPLIANCE_CALCULATOR", viralPotential: 0.25 },
      { action: "PUBLISH_CASE_STUDIES", viralPotential: 0.20 },
      { action: "CREATE_VIDEO_SERIES", viralPotential: 0.35 },
    ];
    
    const bestContent = contentTypes.reduce((a, b) => a.viralPotential > b.viralPotential ? a : b);
    
    const decision: SwarmDecision = {
      id: `content_${Date.now()}`,
      proposedBy: "content_multiplier",
      type: "content",
      action: bestContent.action,
      votes: new Map(),
      confidence: 0.75,
      expectedImpact: bestContent.viralPotential,
      consensusReached: false,
    };
    
    head.status = "idle";
    head.currentTask = null;
    head.actionsPerformed++;
    head.lastAction = Date.now();
    
    return decision;
  }
  
  // 🔄 Self-Healer - Systemstabilität
  async selfHealerAction(): Promise<SwarmDecision | null> {
    const head = this.sensorHeads.get("self_healer")!;
    head.status = "processing";
    head.currentTask = "Monitoring system health...";
    
    const healingActions = [
      { action: "OPTIMIZE_DATABASE_QUERIES", improvement: 0.15 },
      { action: "CLEAR_CACHE_REBUILD", improvement: 0.10 },
      { action: "UPDATE_DEPENDENCIES", improvement: 0.12 },
      { action: "SCALE_INFRASTRUCTURE", improvement: 0.20 },
    ];
    
    const bestHealing = healingActions.reduce((a, b) => a.improvement > b.improvement ? a : b);
    
    const decision: SwarmDecision = {
      id: `heal_${Date.now()}`,
      proposedBy: "self_healer",
      type: "healing",
      action: bestHealing.action,
      votes: new Map(),
      confidence: 0.95,
      expectedImpact: bestHealing.improvement,
      consensusReached: false,
    };
    
    head.status = "idle";
    head.currentTask = null;
    head.actionsPerformed++;
    head.lastAction = Date.now();
    
    return decision;
  }
  
  // 💎 Investor Attractor - Funding
  async investorAttractorAction(): Promise<SwarmDecision | null> {
    const head = this.sensorHeads.get("investor_attractor")!;
    head.status = "processing";
    head.currentTask = "Attracting investors...";
    
    const fundingActions = [
      { action: "PREPARE_SEED_PITCH_DECK", fundingPotential: 2_000_000 },
      { action: "SCHEDULE_VC_MEETINGS", fundingPotential: 5_000_000 },
      { action: "PUBLISH_TRACTION_METRICS", fundingPotential: 1_000_000 },
      { action: "LAUNCH_CROWDFUNDING", fundingPotential: 500_000 },
    ];
    
    const bestFunding = fundingActions.reduce((a, b) => a.fundingPotential > b.fundingPotential ? a : b);
    
    const decision: SwarmDecision = {
      id: `investor_${Date.now()}`,
      proposedBy: "investor_attractor",
      type: "funding",
      action: bestFunding.action,
      votes: new Map(),
      confidence: 0.70,
      expectedImpact: bestFunding.fundingPotential / 10_000_000, // Normalized
      consensusReached: false,
    };
    
    head.status = "idle";
    head.currentTask = null;
    head.actionsPerformed++;
    head.lastAction = Date.now();
    
    return decision;
  }
  
  // 🚀 Growth Accelerator - Skalierung
  async growthAcceleratorAction(): Promise<SwarmDecision | null> {
    const head = this.sensorHeads.get("growth_accelerator")!;
    head.status = "processing";
    head.currentTask = "Accelerating growth...";
    
    const growthLevers = [
      { action: "ACTIVATE_VIRAL_LOOPS", multiplier: 2.5 },
      { action: "LAUNCH_AFFILIATE_PROGRAM", multiplier: 1.8 },
      { action: "IMPLEMENT_PLG_MOTION", multiplier: 2.0 },
      { action: "AUTOMATE_ONBOARDING", multiplier: 1.5 },
    ];
    
    const bestGrowth = growthLevers.reduce((a, b) => a.multiplier > b.multiplier ? a : b);
    
    const decision: SwarmDecision = {
      id: `growth_${Date.now()}`,
      proposedBy: "growth_accelerator",
      type: "growth",
      action: bestGrowth.action,
      votes: new Map(),
      confidence: 0.88,
      expectedImpact: bestGrowth.multiplier / 3, // Normalized
      consensusReached: false,
    };
    
    head.status = "idle";
    head.currentTask = null;
    head.actionsPerformed++;
    head.lastAction = Date.now();
    
    return decision;
  }
  
  // ============================================
  // DEZENTRALISIERTER KONSENS
  // ============================================
  
  async proposeDecision(decision: SwarmDecision): Promise<void> {
    console.log(`[SwarmAGI] 📋 New decision proposed by ${decision.proposedBy}: ${decision.action}`);
    
    // Alle Sensorköpfe stimmen ab
    for (const [headId, head] of Array.from(this.sensorHeads.entries())) {
      const vote = this.calculateVote(headId, decision);
      decision.votes.set(headId, vote);
    }
    
    // Konsens prüfen
    const yesVotes = Array.from(decision.votes.values()).filter(v => v).length;
    const totalVotes = decision.votes.size;
    const consensusRatio = yesVotes / totalVotes;
    
    decision.consensusReached = consensusRatio >= this.consensusThreshold;
    
    console.log(`[SwarmAGI] 🗳️ Voting result: ${yesVotes}/${totalVotes} (${(consensusRatio * 100).toFixed(0)}%)`);
    console.log(`[SwarmAGI] ${decision.consensusReached ? "✅ CONSENSUS REACHED" : "❌ No consensus"}`);
    
    if (decision.consensusReached) {
      this.pendingDecisions.push(decision);
    }
  }
  
  private calculateVote(headId: SensorHeadType, decision: SwarmDecision): boolean {
    // Jeder Sensorkopf hat eigene Kriterien
    const head = this.sensorHeads.get(headId)!;
    
    // Basis-Wahrscheinlichkeit basierend auf Confidence und Impact
    let voteProb = decision.confidence * 0.5 + decision.expectedImpact * 0.5;
    
    // Bonus wenn der Vorschlag zum eigenen Bereich passt
    if (this.isRelevantToHead(headId, decision.type)) {
      voteProb += 0.15;
    }
    
    // Erfolgsrate des vorschlagenden Kopfes berücksichtigen
    const proposer = this.sensorHeads.get(decision.proposedBy)!;
    voteProb *= proposer.successRate;
    
    return voteProb > 0.5;
  }
  
  private isRelevantToHead(headId: SensorHeadType, decisionType: string): boolean {
    const relevanceMap: Record<SensorHeadType, string[]> = {
      strategic_brain: ["growth", "expansion", "product"],
      revenue_optimizer: ["pricing", "growth"],
      market_expander: ["expansion", "marketing"],
      lead_hunter: ["marketing", "growth"],
      content_multiplier: ["content", "marketing"],
      self_healer: ["healing", "product"],
      investor_attractor: ["funding", "growth"],
      growth_accelerator: ["growth", "marketing", "expansion"],
    };
    
    return relevanceMap[headId]?.includes(decisionType) ?? false;
  }
  
  // ============================================
  // AUTONOME AUSFÜHRUNG
  // ============================================
  
  async executeConsensusDecisions(): Promise<void> {
    if (!this.founderIndependenceMode) {
      console.log("[SwarmAGI] ⚠️ Founder Independence Mode disabled, skipping execution");
      return;
    }
    
    for (const decision of this.pendingDecisions) {
      console.log(`[SwarmAGI] ⚡ Executing: ${decision.action}`);
      
      // Simulierte Ausführung
      await this.executeAction(decision);
      
      decision.executedAt = Date.now();
      this.executedDecisions.push(decision);
      
      // Erfolgsrate des Proposers aktualisieren
      const proposer = this.sensorHeads.get(decision.proposedBy)!;
      proposer.successRate = (proposer.successRate * 0.9) + (0.1 * (decision.expectedImpact > 0.15 ? 1 : 0.8));
    }
    
    this.pendingDecisions = [];
  }
  
  private async executeAction(decision: SwarmDecision): Promise<void> {
    // In Produktion: Echte Aktionen ausführen
    console.log(`[SwarmAGI] 🔧 Action executed: ${decision.action}`);
    
    // Owner nur bei kritischen Entscheidungen benachrichtigen
    if (decision.type === "funding" || decision.expectedImpact > 0.25) {
      await notifyOwner({
        title: `🐝 Schwarm-Entscheidung: ${decision.type.toUpperCase()}`,
        content: `
Der AGI-Schwarm hat autonom entschieden:

Aktion: ${decision.action}
Vorgeschlagen von: ${decision.proposedBy}
Konsens: ${Array.from(decision.votes.values()).filter(v => v).length}/8 Stimmen
Erwarteter Impact: +${(decision.expectedImpact * 100).toFixed(0)}%

Diese Entscheidung wurde automatisch ausgeführt.
        `.trim(),
      });
    }
  }
  
  // ============================================
  // SCHWARM-ZYKLUS
  // ============================================
  
  async runSwarmCycle(): Promise<void> {
    console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("🐝 SWARM INTELLIGENCE CYCLE STARTED");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
    
    // Alle Sensorköpfe generieren Vorschläge
    const actions = [
      this.strategicBrainAction(),
      this.revenueOptimizerAction(),
      this.marketExpanderAction(),
      this.leadHunterAction(),
      this.contentMultiplierAction(),
      this.selfHealerAction(),
      this.investorAttractorAction(),
      this.growthAcceleratorAction(),
    ];
    
    const decisions = await Promise.all(actions);
    
    // Beste Entscheidung auswählen und zur Abstimmung stellen
    const validDecisions = decisions.filter(d => d !== null) as SwarmDecision[];
    const bestDecision = validDecisions.reduce((a, b) => 
      (a.confidence * a.expectedImpact) > (b.confidence * b.expectedImpact) ? a : b
    );
    
    await this.proposeDecision(bestDecision);
    
    // Konsens-Entscheidungen ausführen
    await this.executeConsensusDecisions();
    
    console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log("🐝 SWARM CYCLE COMPLETE");
    console.log(`📊 Executed: ${this.executedDecisions.length} decisions total`);
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
  }
  
  // ============================================
  // STATUS & METRIKEN
  // ============================================
  
  getSwarmStatus(): {
    sensorHeads: SensorHead[];
    pendingDecisions: number;
    executedDecisions: number;
    founderIndependence: boolean;
    consensusThreshold: number;
  } {
    return {
      sensorHeads: Array.from(this.sensorHeads.values()),
      pendingDecisions: this.pendingDecisions.length,
      executedDecisions: this.executedDecisions.length,
      founderIndependence: this.founderIndependenceMode,
      consensusThreshold: this.consensusThreshold,
    };
  }
}

// ============================================
// GLOBALE INSTANZ
// ============================================

export const swarmCore = new SwarmIntelligenceCore();

// ============================================
// SCHEDULER: SCHWARM-ZYKLUS
// ============================================

export function startSwarmIntelligence(): void {
  console.log("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("🐝 SWARM INTELLIGENCE SYSTEM ACTIVATED");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("📊 8 Autonomous Sensor Heads Online");
  console.log("⚡ Founder Independence Mode: ENABLED");
  console.log("🗳️ Consensus Threshold: 62.5% (5/8 votes)");
  console.log("🔄 Cycle Interval: Every 15 minutes");
  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n");
  
  // Initial cycle
  swarmCore.runSwarmCycle().catch(console.error);
  
  // Schedule regular cycles
  setInterval(() => {
    swarmCore.runSwarmCycle().catch(console.error);
  }, 15 * 60 * 1000); // Every 15 minutes
}
