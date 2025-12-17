import { AGIHead, SwarmMessage, SwarmState, HeadRole, Priority } from "../types";

/**
 * OrchestrationHead - Swarm Coordination Master
 * IQ: 1000
 * Specialization: Coordinates all 8 heads, manages message routing, optimizes swarm performance
 */
export class OrchestrationHead extends AGIHead {
  private messageRouter: Map<string, HeadRole>;
  private loadBalancer: Map<HeadRole, number>;
  private performanceMetrics: Map<HeadRole, number[]>;
  
  constructor(swarmState: SwarmState) {
    super("orchestration", swarmState);
    this.messageRouter = new Map();
    this.loadBalancer = new Map();
    this.performanceMetrics = new Map();
  }
  
  async initialize(): Promise<void> {
    console.log("[OrchestrationHead] Initializing swarm coordination system...");
    
    // Initialize load balancer for all heads
    const heads: HeadRole[] = [
      "compliance",
      "risk-analysis",
      "monitoring",
      "documentation",
      "learning",
      "healing",
      "evolution",
    ];
    
    heads.forEach((head) => {
      this.loadBalancer.set(head, 0);
      this.performanceMetrics.set(head, []);
    });
    
    // Start message processing loop
    this.startMessageProcessing();
    
    // Start health monitoring
    this.startHealthMonitoring();
    
    await this.sendMessage(
      "broadcast",
      "command",
      { action: "report-status" },
      "high"
    );
    
    console.log("[OrchestrationHead] Swarm coordination active");
  }
  
  async process(message: SwarmMessage): Promise<SwarmMessage | null> {
    switch (message.type) {
      case "alert":
        return await this.handleAlert(message);
      case "insight":
        return await this.processInsight(message);
      case "response":
        return await this.routeResponse(message);
      case "emergency":
        return await this.handleEmergency(message);
      default:
        return await this.routeMessage(message);
    }
  }
  
  async generateInsight(): Promise<string> {
    // Analyze swarm performance
    const swarmHealth = this.calculateSwarmHealth();
    const bottlenecks = this.identifyBottlenecks();
    const optimization = await this.proposeOptimization();
    
    const insight = `
[OrchestrationHead Insight]
Swarm Health: ${(swarmHealth * 100).toFixed(1)}%
Active Heads: ${this.swarmState.activeHeads.length}/8
Message Queue: ${this.swarmState.messageQueue.length} pending
Bottlenecks: ${bottlenecks.join(", ") || "None"}
Optimization: ${optimization}
    `.trim();
    
    return insight;
  }
  
  async selfHeal(): Promise<boolean> {
    console.log("[OrchestrationHead] Running swarm diagnostics...");
    
    // Check all heads are responsive
    const unresponsiveHeads = await this.detectUnresponsiveHeads();
    
    if (unresponsiveHeads.length > 0) {
      console.log(`[OrchestrationHead] Detected unresponsive heads: ${unresponsiveHeads.join(", ")}`);
      
      // Request healing head to revive them
      await this.sendMessage(
        "healing",
        "command",
        { action: "revive-heads", targets: unresponsiveHeads },
        "critical"
      );
    }
    
    // Clear stale messages
    this.cleanupMessageQueue();
    
    // Rebalance load
    await this.rebalanceLoad();
    
    return true;
  }
  
  private startMessageProcessing(): void {
    // Process message queue continuously
    setInterval(async () => {
      await this.processMessageQueue();
    }, 100); // Process every 100ms
  }
  
  private startHealthMonitoring(): void {
    // Monitor swarm health continuously
    setInterval(async () => {
      await this.monitorSwarmHealth();
    }, 5000); // Check every 5 seconds
  }
  
  private async processMessageQueue(): Promise<void> {
    const queue = this.swarmState.messageQueue;
    
    // Sort by priority
    queue.sort((a, b) => {
      const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
    
    // Process top priority messages
    const batch = queue.splice(0, 10);
    
    for (const message of batch) {
      await this.routeMessage(message);
    }
  }
  
  private async routeMessage(message: SwarmMessage): Promise<SwarmMessage | null> {
    if (message.to === "broadcast") {
      // Broadcast to all heads
      this.swarmState.activeHeads.forEach((head) => {
        if (head !== message.from) {
          this.messageRouter.set(`${message.id}-${head}`, head);
        }
      });
    } else {
      // Route to specific head
      this.messageRouter.set(message.id, message.to as HeadRole);
      
      // Update load balancer
      const currentLoad = this.loadBalancer.get(message.to as HeadRole) || 0;
      this.loadBalancer.set(message.to as HeadRole, currentLoad + 1);
    }
    
    return null;
  }
  
  private async handleAlert(message: SwarmMessage): Promise<SwarmMessage | null> {
    const { type, severity, description } = message.payload;
    
    console.log(`[OrchestrationHead] Alert from ${message.from}: ${type} (${severity})`);
    
    if (severity === "critical") {
      // Escalate to all relevant heads
      await this.sendMessage(
        "broadcast",
        "emergency",
        {
          originalAlert: message,
          action: "immediate-response-required",
        },
        "critical"
      );
      
      // Log for learning
      await this.recordLearning(
        "pattern",
        { alert: message },
        { escalated: true },
        `Critical alert pattern: ${type}`
      );
    }
    
    return null;
  }
  
  private async processInsight(message: SwarmMessage): Promise<SwarmMessage | null> {
    const { type, capability } = message.payload;
    
    if (type === "emergent-capability") {
      console.log(`[OrchestrationHead] New capability discovered by ${message.from}: ${capability.name}`);
      
      // Coordinate validation with relevant heads
      await this.sendMessage(
        "learning",
        "command",
        {
          action: "validate-capability",
          capability,
        },
        "high"
      );
      
      // Generate algorithm for this capability
      const algorithm = await this.generateAlgorithm(
        `Implement ${capability.name}`,
        { capability, discoveredBy: message.from }
      );
      
      this.swarmState.generatedAlgorithms.push(algorithm);
    }
    
    return null;
  }
  
  private async routeResponse(message: SwarmMessage): Promise<SwarmMessage | null> {
    // Response routing logic
    return null;
  }
  
  private async handleEmergency(message: SwarmMessage): Promise<SwarmMessage | null> {
    console.log(`[OrchestrationHead] EMERGENCY from ${message.from}`);
    
    // Activate all heads for emergency response
    await this.sendMessage(
      "broadcast",
      "command",
      {
        action: "emergency-mode",
        details: message.payload,
      },
      "critical"
    );
    
    return null;
  }
  
  private calculateSwarmHealth(): number {
    const activeRatio = this.swarmState.activeHeads.length / 8;
    const queueHealth = Math.max(0, 1 - this.swarmState.messageQueue.length / 1000);
    
    return (activeRatio + queueHealth) / 2;
  }
  
  private identifyBottlenecks(): string[] {
    const bottlenecks: string[] = [];
    
    this.loadBalancer.forEach((load, head) => {
      if (load > 100) {
        bottlenecks.push(`${head} (${load} pending)`);
      }
    });
    
    return bottlenecks;
  }
  
  private async proposeOptimization(): Promise<string> {
    const bottlenecks = this.identifyBottlenecks();
    
    if (bottlenecks.length > 0) {
      return `Redistribute load from ${bottlenecks[0]} to other heads`;
    }
    
    return "Swarm operating at optimal efficiency";
  }
  
  private async detectUnresponsiveHeads(): Promise<HeadRole[]> {
    // In production, check actual head responsiveness
    return [];
  }
  
  private cleanupMessageQueue(): void {
    const now = Date.now();
    const maxAge = 60000; // 1 minute
    
    this.swarmState.messageQueue = this.swarmState.messageQueue.filter(
      (msg) => now - msg.timestamp < maxAge
    );
  }
  
  private async rebalanceLoad(): Promise<void> {
    // Reset load balancer
    this.loadBalancer.forEach((_, head) => {
      this.loadBalancer.set(head, 0);
    });
  }
  
  private async monitorSwarmHealth(): Promise<void> {
    const health = this.calculateSwarmHealth();
    
    if (health < 0.7) {
      console.log(`[OrchestrationHead] Swarm health degraded: ${(health * 100).toFixed(1)}%`);
      
      await this.sendMessage(
        "healing",
        "command",
        { action: "system-health-check" },
        "high"
      );
    }
  }
}
