/**
 * Campaign Auto-Launcher
 * 
 * Autonomous marketing campaign optimization system that:
 * - Detects low-performing campaigns
 * - Generates new variants using LLM
 * - Launches A/B tests automatically
 * - Deploys winners and pauses losers
 */

import { invokeLLM } from "../_core/llm";

interface Campaign {
  id: string;
  name: string;
  type: "email" | "social" | "ads" | "content";
  status: "active" | "paused" | "testing";
  metrics: {
    impressions: number;
    clicks: number;
    conversions: number;
    cost: number;
    revenue: number;
  };
  content: {
    subject?: string;
    body: string;
    cta: string;
    headline?: string;
  };
  createdAt: Date;
  lastOptimized?: Date;
}

interface CampaignVariant {
  originalId: string;
  variantNumber: number;
  content: {
    subject?: string;
    body: string;
    cta: string;
    headline?: string;
  };
  reasoning: string;
  expectedImprovement: number;
}

interface ABTest {
  id: string;
  campaignId: string;
  variants: Array<{
    id: string;
    content: any;
    metrics: {
      impressions: number;
      clicks: number;
      conversions: number;
    };
  }>;
  status: "running" | "completed";
  winner?: string;
  startedAt: Date;
  completedAt?: Date;
}

// In-memory storage (replace with database in production)
let campaigns: Campaign[] = [];
let abTests: ABTest[] = [];
let campaignVariants: CampaignVariant[] = [];

/**
 * Detect low-performing campaigns based on benchmarks
 */
export function detectLowPerformers(): Campaign[] {
  const benchmarks = {
    email: { ctr: 0.02, conversionRate: 0.01 }, // 2% CTR, 1% conversion
    social: { ctr: 0.015, conversionRate: 0.005 }, // 1.5% CTR, 0.5% conversion
    ads: { ctr: 0.03, conversionRate: 0.02 }, // 3% CTR, 2% conversion
    content: { ctr: 0.05, conversionRate: 0.03 }, // 5% CTR, 3% conversion
  };

  return campaigns.filter((campaign) => {
    if (campaign.status !== "active") return false;
    if (campaign.metrics.impressions < 100) return false; // Need minimum data

    const ctr = campaign.metrics.clicks / campaign.metrics.impressions;
    const conversionRate = campaign.metrics.conversions / campaign.metrics.clicks || 0;
    const benchmark = benchmarks[campaign.type];

    const isLowPerformer =
      ctr < benchmark.ctr * 0.7 || // 30% below benchmark
      conversionRate < benchmark.conversionRate * 0.7;

    // Don't re-optimize too frequently
    const daysSinceOptimization = campaign.lastOptimized
      ? (Date.now() - campaign.lastOptimized.getTime()) / (1000 * 60 * 60 * 24)
      : 999;

    return isLowPerformer && daysSinceOptimization > 7; // Wait 7 days between optimizations
  });
}

/**
 * Generate campaign variants using LLM
 */
export async function generateCampaignVariants(
  campaign: Campaign,
  count: number = 3
): Promise<CampaignVariant[]> {
  const prompt = `You are an expert marketing copywriter specializing in EU AI Act compliance solutions.

Analyze this underperforming campaign and generate ${count} improved variants:

Campaign Type: ${campaign.type}
Current Performance:
- CTR: ${((campaign.metrics.clicks / campaign.metrics.impressions) * 100).toFixed(2)}%
- Conversion Rate: ${((campaign.metrics.conversions / campaign.metrics.clicks) * 100).toFixed(2)}%

Current Content:
${campaign.content.headline ? `Headline: ${campaign.content.headline}` : ""}
${campaign.content.subject ? `Subject: ${campaign.content.subject}` : ""}
Body: ${campaign.content.body}
CTA: ${campaign.content.cta}

Generate ${count} variants that:
1. Address pain points of EU AI Act compliance (complexity, cost, risk)
2. Emphasize automation, time savings, and risk reduction
3. Use urgency and social proof
4. Have clear, compelling CTAs
5. Are optimized for the ${campaign.type} channel

Return a JSON array with this structure:
[
  {
    "variantNumber": 1,
    "content": {
      ${campaign.content.headline ? '"headline": "...",\n      ' : ""}${campaign.content.subject ? '"subject": "...",\n      ' : ""}"body": "...",
      "cta": "..."
    },
    "reasoning": "Why this variant should perform better",
    "expectedImprovement": 25
  }
]`;

  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content:
            "You are a marketing optimization AI. Return only valid JSON arrays with no additional text.",
        },
        { role: "user", content: prompt },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "campaign_variants",
          strict: true,
          schema: {
            type: "object",
            properties: {
              variants: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    variantNumber: { type: "integer" },
                    content: {
                      type: "object",
                      properties: {
                        headline: { type: "string" },
                        subject: { type: "string" },
                        body: { type: "string" },
                        cta: { type: "string" },
                      },
                      required: ["body", "cta"],
                      additionalProperties: false,
                    },
                    reasoning: { type: "string" },
                    expectedImprovement: { type: "integer" },
                  },
                  required: ["variantNumber", "content", "reasoning", "expectedImprovement"],
                  additionalProperties: false,
                },
              },
            },
            required: ["variants"],
            additionalProperties: false,
          },
        },
      },
    });

    const content = response.choices[0].message.content;
    const result = JSON.parse(typeof content === 'string' ? content : JSON.stringify(content));
    const variants: CampaignVariant[] = result.variants.map((v: any) => ({
      originalId: campaign.id,
      variantNumber: v.variantNumber,
      content: v.content,
      reasoning: v.reasoning,
      expectedImprovement: v.expectedImprovement,
    }));

    campaignVariants.push(...variants);
    return variants;
  } catch (error) {
    console.error("[CampaignAutoLauncher] Failed to generate variants:", error);
    return [];
  }
}

/**
 * Launch A/B test with variants
 */
export function launchABTest(campaign: Campaign, variants: CampaignVariant[]): ABTest {
  const test: ABTest = {
    id: `test_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    campaignId: campaign.id,
    variants: [
      {
        id: "original",
        content: campaign.content,
        metrics: { impressions: 0, clicks: 0, conversions: 0 },
      },
      ...variants.map((v) => ({
        id: `variant_${v.variantNumber}`,
        content: v.content,
        metrics: { impressions: 0, clicks: 0, conversions: 0 },
      })),
    ],
    status: "running",
    startedAt: new Date(),
  };

  abTests.push(test);
  campaign.status = "testing";

  console.log(`[CampaignAutoLauncher] ✅ Launched A/B test ${test.id} for campaign ${campaign.id}`);
  return test;
}

/**
 * Evaluate A/B test and select winner
 */
export function evaluateABTest(testId: string): { winner: string; improvement: number } | null {
  const test = abTests.find((t) => t.id === testId);
  if (!test || test.status !== "running") return null;

  // Need minimum sample size
  const totalImpressions = test.variants.reduce((sum, v) => sum + v.metrics.impressions, 0);
  if (totalImpressions < 500) return null; // Wait for more data

  // Calculate conversion rates
  const variantPerformance = test.variants.map((v) => {
    const ctr = v.metrics.impressions > 0 ? v.metrics.clicks / v.metrics.impressions : 0;
    const conversionRate = v.metrics.clicks > 0 ? v.metrics.conversions / v.metrics.clicks : 0;
    const score = ctr * 0.4 + conversionRate * 0.6; // Weight conversions higher

    return {
      id: v.id,
      ctr,
      conversionRate,
      score,
    };
  });

  // Find winner (highest score)
  const winner = variantPerformance.reduce((best, current) =>
    current.score > best.score ? current : best
  );

  const original = variantPerformance.find((v) => v.id === "original");
  if (!original) return null;

  const improvement = ((winner.score - original.score) / original.score) * 100;

  // Only declare winner if improvement is significant (>10%)
  if (improvement < 10) return null;

  test.status = "completed";
  test.winner = winner.id;
  test.completedAt = new Date();

  console.log(
    `[CampaignAutoLauncher] 🏆 Winner: ${winner.id} with ${improvement.toFixed(1)}% improvement`
  );

  return { winner: winner.id, improvement };
}

/**
 * Deploy winning variant
 */
export function deployWinner(testId: string): boolean {
  const test = abTests.find((t) => t.id === testId);
  if (!test || test.status !== "completed" || !test.winner) return false;

  const campaign = campaigns.find((c) => c.id === test.campaignId);
  if (!campaign) return false;

  const winningVariant = test.variants.find((v) => v.id === test.winner);
  if (!winningVariant) return false;

  // Update campaign with winning content
  campaign.content = winningVariant.content;
  campaign.status = "active";
  campaign.lastOptimized = new Date();

  console.log(
    `[CampaignAutoLauncher] 🚀 Deployed winner ${test.winner} to campaign ${campaign.id}`
  );
  return true;
}

/**
 * Pause losing campaigns
 */
export function pauseLosers(testId: string): number {
  const test = abTests.find((t) => t.id === testId);
  if (!test || test.status !== "completed" || !test.winner) return 0;

  const campaign = campaigns.find((c) => c.id === test.campaignId);
  if (!campaign) return 0;

  // If original was not the winner, it's already replaced
  // This function is for pausing other concurrent low performers
  const lowPerformers = detectLowPerformers().filter((c) => c.id !== campaign.id);

  let pausedCount = 0;
  for (const loser of lowPerformers) {
    if (loser.status === "active") {
      loser.status = "paused";
      pausedCount++;
      console.log(`[CampaignAutoLauncher] ⏸️  Paused low performer: ${loser.id}`);
    }
  }

  return pausedCount;
}

/**
 * Main autonomous optimization loop
 */
export async function runOptimizationCycle(): Promise<{
  detected: number;
  variantsGenerated: number;
  testsLaunched: number;
  winnersDeployed: number;
  losersPaused: number;
}> {
  console.log("[CampaignAutoLauncher] 🔄 Starting optimization cycle...");

  const stats = {
    detected: 0,
    variantsGenerated: 0,
    testsLaunched: 0,
    winnersDeployed: 0,
    losersPaused: 0,
  };

  // 1. Detect low performers
  const lowPerformers = detectLowPerformers();
  stats.detected = lowPerformers.length;

  if (lowPerformers.length === 0) {
    console.log("[CampaignAutoLauncher] ✅ No low performers detected");
    return stats;
  }

  // 2. Generate variants for each low performer
  for (const campaign of lowPerformers.slice(0, 3)) {
    // Limit to 3 per cycle
    const variants = await generateCampaignVariants(campaign, 2);
    stats.variantsGenerated += variants.length;

    if (variants.length > 0) {
      // 3. Launch A/B test
      launchABTest(campaign, variants);
      stats.testsLaunched++;
    }
  }

  // 4. Evaluate running tests
  const runningTests = abTests.filter((t) => t.status === "running");
  for (const test of runningTests) {
    const result = evaluateABTest(test.id);
    if (result) {
      // 5. Deploy winner
      if (deployWinner(test.id)) {
        stats.winnersDeployed++;
      }

      // 6. Pause losers
      const paused = pauseLosers(test.id);
      stats.losersPaused += paused;
    }
  }

  console.log("[CampaignAutoLauncher] ✅ Optimization cycle complete:", stats);
  return stats;
}

/**
 * Get campaign statistics
 */
export function getCampaignStats() {
  return {
    totalCampaigns: campaigns.length,
    activeCampaigns: campaigns.filter((c) => c.status === "active").length,
    testingCampaigns: campaigns.filter((c) => c.status === "testing").length,
    pausedCampaigns: campaigns.filter((c) => c.status === "paused").length,
    runningTests: abTests.filter((t) => t.status === "running").length,
    completedTests: abTests.filter((t) => t.status === "completed").length,
    totalVariants: campaignVariants.length,
  };
}

/**
 * Add a campaign (for testing/demo)
 */
export function addCampaign(campaign: Campaign) {
  campaigns.push(campaign);
}

/**
 * Get all campaigns
 */
export function getAllCampaigns() {
  return campaigns;
}

/**
 * Get all A/B tests
 */
export function getAllABTests() {
  return abTests;
}
