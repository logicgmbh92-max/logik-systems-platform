/**
 * Autonomous Decision Execution Engine
 * 
 * Executes AGI decisions automatically without human approval when in autonomous mode.
 * Integrates with all AGI agents and marketing automation systems.
 */

import { isAutonomous, isActionAllowed, recordAction, getAutonomousConfig } from "./autonomousSelfRunningMode";
import { sendOwnerAlert } from "../ownerAlerts";
import { notifyCriticalDecision, notifyDecision } from "./enhancedNotifications";
import { invokeLLM } from "../_core/llm";

// Decision types
export type DecisionType =
  | "pricing_adjustment"
  | "campaign_launch"
  | "campaign_pause"
  | "budget_allocation"
  | "content_creation"
  | "outreach_target"
  | "upsell_trigger"
  | "retention_action"
  | "expansion_market"
  | "competitive_response";

// Decision interface
export interface Decision {
  id: string;
  type: DecisionType;
  title: string;
  description: string;
  confidence: number; // 0-100%
  expectedImpact: {
    revenue?: number; // EUR
    customers?: number;
    conversion?: number; // %
  };
  requiredActions: string[];
  estimatedCost: number; // EUR
  urgency: "low" | "medium" | "high" | "critical";
  createdAt: Date;
  executedAt?: Date;
  status: "pending" | "approved" | "rejected" | "executed" | "failed";
  result?: {
    success: boolean;
    actualImpact?: any;
    error?: string;
  };
}

// In-memory decision queue
const decisionQueue: Decision[] = [];
const executedDecisions: Decision[] = [];

/**
 * Generate autonomous decision using LLM
 */
export async function generateDecision(context: {
  type: DecisionType;
  data: any;
}): Promise<Decision> {
  const prompt = `You are an AGI business intelligence system. Generate a strategic decision based on the following context:

Decision Type: ${context.type}
Context Data: ${JSON.stringify(context.data, null, 2)}

Generate a decision with:
1. Title (concise, actionable)
2. Description (detailed explanation)
3. Confidence level (0-100%)
4. Expected impact (revenue, customers, conversion rate)
5. Required actions (step-by-step)
6. Estimated cost (EUR)
7. Urgency level (low/medium/high/critical)

Return as JSON with this structure:
{
  "title": "string",
  "description": "string",
  "confidence": number,
  "expectedImpact": {
    "revenue": number,
    "customers": number,
    "conversion": number
  },
  "requiredActions": ["string"],
  "estimatedCost": number,
  "urgency": "low" | "medium" | "high" | "critical"
}`;

  try {
    const response = await invokeLLM({
      messages: [
        { role: "system", content: "You are a strategic business AI. Always respond with valid JSON." },
        { role: "user", content: prompt },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "decision",
          strict: true,
          schema: {
            type: "object",
            properties: {
              title: { type: "string" },
              description: { type: "string" },
              confidence: { type: "number" },
              expectedImpact: {
                type: "object",
                properties: {
                  revenue: { type: "number" },
                  customers: { type: "number" },
                  conversion: { type: "number" },
                },
                required: ["revenue", "customers", "conversion"],
                additionalProperties: false,
              },
              requiredActions: {
                type: "array",
                items: { type: "string" },
              },
              estimatedCost: { type: "number" },
              urgency: {
                type: "string",
                enum: ["low", "medium", "high", "critical"],
              },
            },
            required: ["title", "description", "confidence", "expectedImpact", "requiredActions", "estimatedCost", "urgency"],
            additionalProperties: false,
          },
        },
      },
    });

    const content = response.choices[0].message.content;
    const contentStr = typeof content === 'string' ? content : JSON.stringify(content);
    const decisionData = JSON.parse(contentStr || "{}");

    const decision: Decision = {
      id: `dec_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: context.type,
      ...decisionData,
      createdAt: new Date(),
      status: "pending",
    };

    decisionQueue.push(decision);
    console.log(`✅ Decision generated: ${decision.title} (confidence: ${decision.confidence}%)`);

    return decision;
  } catch (error) {
    console.error("❌ Failed to generate decision:", error);
    throw error;
  }
}

/**
 * Execute a decision autonomously
 */
export async function executeDecision(decisionId: string): Promise<boolean> {
  const decision = decisionQueue.find((d) => d.id === decisionId);
  
  if (!decision) {
    console.error(`❌ Decision not found: ${decisionId}`);
    return false;
  }

  // Check if autonomous mode is active
  if (!isAutonomous()) {
    console.log(`⏸️  Decision ${decisionId} requires manual approval (autonomous mode inactive)`);
    decision.status = "pending";
    return false;
  }

  // Check confidence threshold
  const config = getAutonomousConfig();
  const minConfidence = config.autonomyLevel; // Use autonomy level as confidence threshold
  
  if (decision.confidence < minConfidence) {
    console.log(`⏸️  Decision ${decisionId} confidence too low (${decision.confidence}% < ${minConfidence}%)`);
    decision.status = "pending";
    return false;
  }

  // Check budget limits
  const budgetCheck = isActionAllowed({
    type: "budget",
    amount: decision.estimatedCost,
  });

  if (!budgetCheck.allowed) {
    console.log(`❌ Decision ${decisionId} blocked: ${budgetCheck.reason}`);
    decision.status = "rejected";
    recordAction({
      type: "budget",
      amount: decision.estimatedCost,
      success: false,
      error: budgetCheck.reason,
    });
    return false;
  }

  // Execute decision
  console.log(`🚀 Executing decision: ${decision.title}`);
  decision.status = "approved";

  try {
    // Execute based on decision type
    const result = await executeDecisionType(decision);

    decision.executedAt = new Date();
    decision.status = "executed";
    decision.result = {
      success: true,
      actualImpact: result,
    };

    // Record successful execution
    recordAction({
      type: "decision",
      success: true,
    });

    recordAction({
      type: "budget",
      amount: decision.estimatedCost,
      success: true,
    });

    // Move to executed queue
    const index = decisionQueue.indexOf(decision);
    if (index > -1) {
      decisionQueue.splice(index, 1);
    }
    executedDecisions.push(decision);

    console.log(`✅ Decision executed successfully: ${decision.title}`);

    // Send notifications
    await notifyCriticalDecision(decision);
    await notifyDecision(decision);

    return true;
  } catch (error) {
    console.error(`❌ Decision execution failed: ${decision.title}`, error);

    decision.status = "failed";
    decision.result = {
      success: false,
      error: error instanceof Error ? error.message : String(error),
    };

    recordAction({
      type: "decision",
      success: false,
      error: error instanceof Error ? error.message : String(error),
    });

    return false;
  }
}

/**
 * Execute decision based on type
 */
async function executeDecisionType(decision: Decision): Promise<any> {
  switch (decision.type) {
    case "pricing_adjustment":
      return executePricingAdjustment(decision);
    
    case "campaign_launch":
      return executeCampaignLaunch(decision);
    
    case "campaign_pause":
      return executeCampaignPause(decision);
    
    case "budget_allocation":
      return executeBudgetAllocation(decision);
    
    case "content_creation":
      return executeContentCreation(decision);
    
    case "outreach_target":
      return executeOutreachTarget(decision);
    
    case "upsell_trigger":
      return executeUpsellTrigger(decision);
    
    case "retention_action":
      return executeRetentionAction(decision);
    
    case "expansion_market":
      return executeExpansionMarket(decision);
    
    case "competitive_response":
      return executeCompetitiveResponse(decision);
    
    default:
      throw new Error(`Unknown decision type: ${decision.type}`);
  }
}

// Decision execution implementations (placeholders - to be integrated with actual systems)
async function executePricingAdjustment(decision: Decision): Promise<any> {
  console.log(`💰 Executing pricing adjustment: ${decision.description}`);
  // TODO: Integrate with pricing system
  return { adjusted: true };
}

async function executeCampaignLaunch(decision: Decision): Promise<any> {
  console.log(`📧 Launching campaign: ${decision.description}`);
  // TODO: Integrate with campaign manager
  return { launched: true };
}

async function executeCampaignPause(decision: Decision): Promise<any> {
  console.log(`⏸️  Pausing campaign: ${decision.description}`);
  // TODO: Integrate with campaign manager
  return { paused: true };
}

async function executeBudgetAllocation(decision: Decision): Promise<any> {
  console.log(`💵 Allocating budget: ${decision.description}`);
  // TODO: Integrate with budget system
  return { allocated: true };
}

async function executeContentCreation(decision: Decision): Promise<any> {
  console.log(`✍️  Creating content: ${decision.description}`);
  // TODO: Integrate with content generator
  return { created: true };
}

async function executeOutreachTarget(decision: Decision): Promise<any> {
  console.log(`🎯 Targeting outreach: ${decision.description}`);
  // TODO: Integrate with outreach system
  return { targeted: true };
}

async function executeUpsellTrigger(decision: Decision): Promise<any> {
  console.log(`⬆️  Triggering upsell: ${decision.description}`);
  // TODO: Integrate with upsell engine
  return { triggered: true };
}

async function executeRetentionAction(decision: Decision): Promise<any> {
  console.log(`🔄 Executing retention action: ${decision.description}`);
  // TODO: Integrate with retention system
  return { executed: true };
}

async function executeExpansionMarket(decision: Decision): Promise<any> {
  console.log(`🌍 Expanding to market: ${decision.description}`);
  // TODO: Integrate with expansion engine
  return { expanded: true };
}

async function executeCompetitiveResponse(decision: Decision): Promise<any> {
  console.log(`⚔️  Responding to competition: ${decision.description}`);
  // TODO: Integrate with competitive intelligence
  return { responded: true };
}

/**
 * Get pending decisions
 */
export function getPendingDecisions(): Decision[] {
  return [...decisionQueue];
}

/**
 * Get executed decisions
 */
export function getExecutedDecisions(limit: number = 50): Decision[] {
  return executedDecisions.slice(-limit).reverse();
}

/**
 * Approve decision manually
 */
export async function approveDecision(decisionId: string): Promise<boolean> {
  const decision = decisionQueue.find((d) => d.id === decisionId);
  
  if (!decision) {
    return false;
  }

  return await executeDecision(decisionId);
}

/**
 * Reject decision manually
 */
export function rejectDecision(decisionId: string, reason?: string): boolean {
  const decision = decisionQueue.find((d) => d.id === decisionId);
  
  if (!decision) {
    return false;
  }

  decision.status = "rejected";
  decision.result = {
    success: false,
    error: reason || "Manually rejected",
  };

  const index = decisionQueue.indexOf(decision);
  if (index > -1) {
    decisionQueue.splice(index, 1);
  }

  console.log(`❌ Decision rejected: ${decision.title}`);
  return true;
}

/**
 * Process decision queue automatically
 */
export async function processDecisionQueue(): Promise<void> {
  if (!isAutonomous()) {
    return;
  }

  const pendingDecisions = decisionQueue.filter((d) => d.status === "pending");

  for (const decision of pendingDecisions) {
    await executeDecision(decision.id);
    
    // Small delay between executions
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
}

/**
 * Start autonomous decision processing loop
 */
export function startAutonomousDecisionEngine(): void {
  console.log("🤖 Starting Autonomous Decision Engine...");
  
  // Process queue every 2 minutes
  setInterval(async () => {
    if (isAutonomous()) {
      await processDecisionQueue();
    }
  }, 2 * 60 * 1000);
  
  console.log("✅ Autonomous Decision Engine started (checking every 2 minutes)");
}
