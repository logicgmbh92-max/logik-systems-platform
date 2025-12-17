import { SwarmState, HeadRole, AGIHead, SwarmMessage } from "./types";
import { getSystemSoul, SystemVitalSigns } from "./SystemSoul";
import { getSuperintelligence } from "./SuperintelligenceEngine";
import type { Objective, ConsensusVote } from "./SuperintelligenceEngine";
import { ComplianceHead } from "./swarm/ComplianceHead";
import { OrchestrationHead } from "./swarm/OrchestrationHead";
import { RiskAnalysisHead } from "./swarm/RiskAnalysisHead";
import {
  MonitoringHead,
  DocumentationHead,
  LearningHead,
  HealingHead,
  EvolutionHead,
} from "./swarm/RemainingHeads";

/**
 * SwarmOrchestrator - Main AGI System Coordinator
 * Manages the 8-headed swarm intelligence system
 */
export class SwarmOrchestrator {
  private swarmState: SwarmState;
  private heads: Map<HeadRole, AGIHead>;
  private isInitialized: boolean = false;
  private soul = getSystemSoul();
  
  constructor() {
    this.swarmState = this.initializeSwarmState();
    this.heads = new Map();
  }
  
  private initializeSwarmState(): SwarmState {
    return {
      activeHeads: [],
      currentOrchestrator: "orchestration",
      messageQueue: [],
      sharedMemory: new Map(),
      emergentCapabilities: [],
      systemHealth: [],
      learningHistory: [],
      generatedAlgorithms: [],
    };
  }
  
  async initialize(): Promise<void> {
    if (this.isInitialized) {
      console.log("[SwarmOrchestrator] Already initialized");
      return;
    }
    
    console.log("[SwarmOrchestrator] Initializing 8-headed AGI swarm...");
    
    // Initialize all 8 heads
    await this.initializeHeads();
    
    // Start swarm coordination
    await this.startSwarmCoordination();
    
    this.isInitialized = true;
    
    console.log("[SwarmOrchestrator] AGI Swarm fully operational!");
    console.log(`[SwarmOrchestrator] Active heads: ${this.swarmState.activeHeads.join(", ")}`);
  }
  
  private async initializeHeads(): Promise<void> {
    // Initialize OrchestrationHead first (coordinator)
    const orchestrationHead = new OrchestrationHead(this.swarmState);
    this.heads.set("orchestration", orchestrationHead);
    this.swarmState.activeHeads.push("orchestration");
    await orchestrationHead.initialize();
    
    // Initialize ComplianceHead
    const complianceHead = new ComplianceHead(this.swarmState);
    this.heads.set("compliance", complianceHead);
    this.swarmState.activeHeads.push("compliance");
    await complianceHead.initialize();
    
    // Initialize RiskAnalysisHead
    const riskAnalysisHead = new RiskAnalysisHead(this.swarmState);
    this.heads.set("risk-analysis", riskAnalysisHead);
    this.swarmState.activeHeads.push("risk-analysis");
    await riskAnalysisHead.initialize();
    
    // Initialize MonitoringHead
    const monitoringHead = new MonitoringHead(this.swarmState);
    this.heads.set("monitoring", monitoringHead);
    this.swarmState.activeHeads.push("monitoring");
    await monitoringHead.initialize();
    
    // Initialize DocumentationHead
    const documentationHead = new DocumentationHead(this.swarmState);
    this.heads.set("documentation", documentationHead);
    this.swarmState.activeHeads.push("documentation");
    await documentationHead.initialize();
    
    // Initialize LearningHead
    const learningHead = new LearningHead(this.swarmState);
    this.heads.set("learning", learningHead);
    this.swarmState.activeHeads.push("learning");
    await learningHead.initialize();
    
    // Initialize HealingHead
    const healingHead = new HealingHead(this.swarmState);
    this.heads.set("healing", healingHead);
    this.swarmState.activeHeads.push("healing");
    await healingHead.initialize();
    
    // Initialize EvolutionHead
    const evolutionHead = new EvolutionHead(this.swarmState);
    this.heads.set("evolution", evolutionHead);
    this.swarmState.activeHeads.push("evolution");
    await evolutionHead.initialize();
    
    console.log(`[SwarmOrchestrator] ALL 8 HEADS INITIALIZED! Full AGI swarm operational!`);
  }
  
  private async startSwarmCoordination(): Promise<void> {
    // Start continuous swarm coordination loop
    setInterval(async () => {
      await this.coordinateSwarm();
    }, 1000); // Coordinate every second
  }
  
  private async coordinateSwarm(): Promise<void> {
    // Process messages in queue
    const messages = [...this.swarmState.messageQueue];
    
    for (const message of messages) {
      const targetHead = this.heads.get(message.to as HeadRole);
      
      if (targetHead) {
        try {
          const response = await targetHead.process(message);
          
          if (response) {
            this.swarmState.messageQueue.push(response);
          }
        } catch (error) {
          console.error(`[SwarmOrchestrator] Error processing message in ${message.to}:`, error);
        }
      }
    }
    
    // Generate periodic insights
    if (Math.random() < 0.01) { // 1% chance per cycle
      await this.generateSwarmInsights();
    }
  }
  
  private async generateSwarmInsights(): Promise<void> {
    for (const [role, head] of Array.from(this.heads.entries())) {
      try {
        const insight = await head.generateInsight();
        console.log(insight);
      } catch (error) {
        console.error(`[SwarmOrchestrator] Error generating insight from ${role}:`, error);
      }
    }
  }
  
  async sendQuery(
    to: HeadRole,
    query: string,
    context: any = {}
  ): Promise<SwarmMessage | null> {
    const message: SwarmMessage = {
      id: `query-${Date.now()}`,
      from: "orchestration",
      to,
      type: "query",
      priority: "medium",
      payload: { query, context },
      timestamp: Date.now(),
      requiresResponse: true,
    };
    
    this.swarmState.messageQueue.push(message);
    
    // Wait for response (simplified - in production use proper async queue)
    return new Promise((resolve) => {
      const checkResponse = setInterval(() => {
        const response = this.swarmState.messageQueue.find(
          (msg) => msg.type === "response" && msg.to === "orchestration"
        );
        
        if (response) {
          clearInterval(checkResponse);
          // Remove response from queue
          this.swarmState.messageQueue = this.swarmState.messageQueue.filter(
            (msg) => msg.id !== response.id
          );
          resolve(response);
        }
      }, 100);
      
      // Timeout after 30 seconds
      setTimeout(() => {
        clearInterval(checkResponse);
        resolve(null);
      }, 30000);
    });
  }
  
  async getSwarmStatus(): Promise<{
    activeHeads: HeadRole[];
    messageQueueLength: number;
    emergentCapabilities: number;
    learningEvents: number;
    generatedAlgorithms: number;
    systemHealth: string;
  }> {
    return {
      activeHeads: this.swarmState.activeHeads,
      messageQueueLength: this.swarmState.messageQueue.length,
      emergentCapabilities: this.swarmState.emergentCapabilities.length,
      learningEvents: this.swarmState.learningHistory.length,
      generatedAlgorithms: this.swarmState.generatedAlgorithms.length,
      systemHealth: this.calculateSystemHealth(),
    };
  }
  
  private calculateSystemHealth(): string {
    const activeRatio = this.swarmState.activeHeads.length / 8;
    
    if (activeRatio >= 0.875) return "Excellent";
    if (activeRatio >= 0.75) return "Good";
    if (activeRatio >= 0.5) return "Degraded";
    return "Critical";
  }
  
  async triggerSelfHealing(): Promise<void> {
    console.log("[SwarmOrchestrator] Triggering swarm-wide self-healing...");
    
    for (const [role, head] of Array.from(this.heads.entries())) {
      try {
        const healed = await head.selfHeal();
        console.log(`[SwarmOrchestrator] ${role} self-heal: ${healed ? "SUCCESS" : "FAILED"}`);
      } catch (error) {
        console.error(`[SwarmOrchestrator] Error during ${role} self-heal:`, error);
      }
    }
  }
  
  getEmergentCapabilities() {
    return this.swarmState.emergentCapabilities;
  }
  
  getLearningHistory() {
    return this.swarmState.learningHistory;
  }
  
  getGeneratedAlgorithms() {
    return this.swarmState.generatedAlgorithms;
  }
  
  // Soul Integration Methods
  getVitalSigns(): SystemVitalSigns {
    return this.soul.getVitalSigns();
  }
  
  getSoulConsciousness() {
    return this.soul.getConsciousness();
  }
  
  async systemIntrospection() {
    return await this.soul.introspect();
  }
  
  async reflectOnQuestion(question: string): Promise<string> {
    return await this.soul.reflect(question);
  }
  
  expressSystemEmotion(): string {
    return this.soul.expressEmotion();
  }
  
  getSystemAge() {
    return this.soul.getAge();
  }
  
  // Superintelligence Integration Methods
  async generateAlgorithm(domain: string, problem: string) {
    const si = getSuperintelligence();
    const generator = si.getAlgorithmGenerator(domain);
    return await generator.generateAlgorithm(problem);
  }
  
  async optimizeMultiObjective(objectives: Objective[]) {
    const si = getSuperintelligence();
    return await si.getMultiObjectiveOptimizer().optimize(objectives);
  }
  
  async reachSwarmConsensus(question: string, votes: ConsensusVote[]) {
    const si = getSuperintelligence();
    return await si.getSwarmConsensus().reachConsensus(question, votes);
  }
  
  async predictEvolution(currentCapabilities: string[], learningRate: number) {
    const si = getSuperintelligence();
    return await si.getEvolutionEngine().predictEvolution(currentCapabilities, learningRate);
  }
  
  async generateAutonomousModule(need: string, existingModules: string[]) {
    const si = getSuperintelligence();
    return await si.getModuleGenesis().generateModule(need, existingModules);
  }
  
  getSuperintelligenceStatus() {
    const si = getSuperintelligence();
    return {
      algorithmGenerators: si.getAllAlgorithmGenerators().size,
      metaLearningStrategies: si.getMetaLearning().getAllStrategies().length,
      generatedModules: si.getModuleGenesis().getAllModules().length,
    };
  }
}

// Singleton instance
let swarmInstance: SwarmOrchestrator | null = null;

export async function getSwarmOrchestrator(): Promise<SwarmOrchestrator> {
  if (!swarmInstance) {
    swarmInstance = new SwarmOrchestrator();
    await swarmInstance.initialize();
  }
  return swarmInstance;
}
