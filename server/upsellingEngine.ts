/**
 * Upselling Engine Service
 * 
 * Automated system for identifying upsell opportunities:
 * - Usage pattern analysis
 * - Upgrade recommendation algorithm
 * - Automatic upgrade suggestion emails
 * - In-app upgrade prompts
 * - Conversion tracking
 */

import { db } from './db';
import { subscriptions, users, aiSystems, complianceChecks, auditTrail, documentAnalysis } from '../drizzle/schema';
import { eq, and, gte, sql, desc, count } from 'drizzle-orm';
import { sendEmail } from './email';
import { notifyOwner } from './_core/notification';

// Plan limits and features
const PLAN_LIMITS = {
  starter: {
    aiSystems: 5,
    complianceChecks: 10,
    documentScans: 5,
    apiCalls: 100,
    users: 1,
    price: 299,
  },
  professional: {
    aiSystems: 25,
    complianceChecks: 50,
    documentScans: 25,
    apiCalls: 1000,
    users: 5,
    price: 799,
  },
  enterprise: {
    aiSystems: 100,
    complianceChecks: 200,
    documentScans: 100,
    apiCalls: 10000,
    users: 20,
    price: 2499,
  },
  ultimate: {
    aiSystems: -1, // unlimited
    complianceChecks: -1,
    documentScans: -1,
    apiCalls: -1,
    users: -1,
    price: 7999,
  },
};

// Upsell triggers
const UPSELL_TRIGGERS = {
  LIMIT_APPROACHING: 0.8, // 80% of limit
  LIMIT_REACHED: 1.0,
  HIGH_ENGAGEMENT: 0.7, // 70% feature utilization
  FEATURE_REQUEST: true,
};

export interface UsageMetrics {
  userId: number;
  tier: string;
  aiSystemsCount: number;
  aiSystemsLimit: number;
  aiSystemsUsage: number;
  complianceChecksCount: number;
  complianceChecksLimit: number;
  complianceChecksUsage: number;
  documentScansCount: number;
  documentScansLimit: number;
  documentScansUsage: number;
  featureUtilization: number;
  engagementScore: number;
}

export interface UpgradeRecommendation {
  userId: number;
  userName: string;
  email: string;
  currentTier: string;
  recommendedTier: string;
  reasons: string[];
  potentialValue: number;
  urgency: 'high' | 'medium' | 'low';
  triggers: string[];
  savings: string;
}

export interface UpsellCampaign {
  id: string;
  name: string;
  fromTier: string;
  toTier: string;
  trigger: string;
  emailSubject: string;
  emailTemplate: string;
  discount?: number;
  active: boolean;
}

// Upsell campaign templates
const UPSELL_CAMPAIGNS: UpsellCampaign[] = [
  {
    id: 'starter-to-professional-limit',
    name: 'Starter → Professional (Limit erreicht)',
    fromTier: 'starter',
    toTier: 'professional',
    trigger: 'limit_reached',
    emailSubject: 'Mehr KI-Systeme? Upgrade auf Professional!',
    emailTemplate: 'limit_reached_upgrade',
    discount: 10,
    active: true,
  },
  {
    id: 'professional-to-enterprise-growth',
    name: 'Professional → Enterprise (Wachstum)',
    fromTier: 'professional',
    toTier: 'enterprise',
    trigger: 'high_engagement',
    emailSubject: 'Ihr Team wächst - Zeit für Enterprise!',
    emailTemplate: 'growth_upgrade',
    discount: 15,
    active: true,
  },
  {
    id: 'enterprise-to-ultimate-scale',
    name: 'Enterprise → Ultimate (Skalierung)',
    fromTier: 'enterprise',
    toTier: 'ultimate',
    trigger: 'limit_approaching',
    emailSubject: 'Unbegrenzte Möglichkeiten mit Ultimate',
    emailTemplate: 'scale_upgrade',
    discount: 20,
    active: true,
  },
];

/**
 * Calculate usage metrics for a user
 */
export async function calculateUsageMetrics(userId: number): Promise<UsageMetrics | null> {
  try {
    // Get user subscription
    const subResult = await db.select().from(subscriptions).where(eq(subscriptions.userId, userId)).limit(1);
    const subscription = subResult[0];
    if (!subscription) return null;

    const tier = subscription.tier || 'starter';
    const limits = PLAN_LIMITS[tier as keyof typeof PLAN_LIMITS] || PLAN_LIMITS.starter;

    // Count AI systems
    const aiSystemsResult = await db
      .select({ count: count() })
      .from(aiSystems)
      .where(eq(aiSystems.userId, userId));
    const aiSystemsCount = aiSystemsResult[0]?.count || 0;

    // Count compliance checks (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const complianceChecksResult = await db
      .select({ count: count() })
      .from(complianceChecks)
      .where(
        and(
          eq(complianceChecks.userId, userId),
          gte(complianceChecks.createdAt, thirtyDaysAgo)
        )
      );
    const complianceChecksCount = complianceChecksResult[0]?.count || 0;

    // Count document scans (last 30 days)
    const documentScansResult = await db
      .select({ count: count() })
      .from(documentAnalysis)
      .where(
        and(
          eq(documentAnalysis.userId, userId),
          gte(documentAnalysis.createdAt, thirtyDaysAgo)
        )
      );
    const documentScansCount = documentScansResult[0]?.count || 0;

    // Calculate usage percentages
    const aiSystemsUsage = limits.aiSystems === -1 ? 0 : aiSystemsCount / limits.aiSystems;
    const complianceChecksUsage = limits.complianceChecks === -1 ? 0 : complianceChecksCount / limits.complianceChecks;
    const documentScansUsage = limits.documentScans === -1 ? 0 : documentScansCount / limits.documentScans;

    // Calculate feature utilization (how many features are being used)
    const featuresUsed = [
      aiSystemsCount > 0,
      complianceChecksCount > 0,
      documentScansCount > 0,
    ].filter(Boolean).length;
    const featureUtilization = featuresUsed / 3;

    // Calculate engagement score (activity in last 30 days)
    const activityResult = await db
      .select({ count: count() })
      .from(auditTrail)
      .where(
        and(
          eq(auditTrail.userId, userId),
          gte(auditTrail.createdAt, thirtyDaysAgo)
        )
      );
    const activityCount = activityResult[0]?.count || 0;
    const engagementScore = Math.min(1, activityCount / 50); // 50+ actions = max engagement

    return {
      userId,
      tier,
      aiSystemsCount,
      aiSystemsLimit: limits.aiSystems,
      aiSystemsUsage,
      complianceChecksCount,
      complianceChecksLimit: limits.complianceChecks,
      complianceChecksUsage,
      documentScansCount,
      documentScansLimit: limits.documentScans,
      documentScansUsage,
      featureUtilization,
      engagementScore,
    };
  } catch (error) {
    console.error('[UpsellingEngine] Error calculating usage metrics:', error);
    return null;
  }
}

/**
 * Generate upgrade recommendation for a user
 */
export async function generateUpgradeRecommendation(userId: number): Promise<UpgradeRecommendation | null> {
  try {
    const metrics = await calculateUsageMetrics(userId);
    if (!metrics) return null;

    // Get user info
    const userResult = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    const user = userResult[0];
    if (!user) return null;

    const currentTier = metrics.tier;
    const triggers: string[] = [];
    const reasons: string[] = [];

    // Check for limit triggers
    if (metrics.aiSystemsUsage >= UPSELL_TRIGGERS.LIMIT_REACHED) {
      triggers.push('ai_systems_limit_reached');
      reasons.push(`Sie haben das Limit von ${metrics.aiSystemsLimit} KI-Systemen erreicht`);
    } else if (metrics.aiSystemsUsage >= UPSELL_TRIGGERS.LIMIT_APPROACHING) {
      triggers.push('ai_systems_limit_approaching');
      reasons.push(`Sie nutzen ${Math.round(metrics.aiSystemsUsage * 100)}% Ihrer KI-System-Kapazität`);
    }

    if (metrics.complianceChecksUsage >= UPSELL_TRIGGERS.LIMIT_REACHED) {
      triggers.push('compliance_checks_limit_reached');
      reasons.push(`Sie haben das monatliche Limit für Compliance-Checks erreicht`);
    } else if (metrics.complianceChecksUsage >= UPSELL_TRIGGERS.LIMIT_APPROACHING) {
      triggers.push('compliance_checks_limit_approaching');
      reasons.push(`Sie nutzen ${Math.round(metrics.complianceChecksUsage * 100)}% Ihrer Compliance-Checks`);
    }

    if (metrics.documentScansUsage >= UPSELL_TRIGGERS.LIMIT_REACHED) {
      triggers.push('document_scans_limit_reached');
      reasons.push(`Sie haben das monatliche Limit für Dokumentenscans erreicht`);
    }

    // Check for high engagement
    if (metrics.engagementScore >= UPSELL_TRIGGERS.HIGH_ENGAGEMENT) {
      triggers.push('high_engagement');
      reasons.push('Ihre hohe Nutzung zeigt, dass Sie von erweiterten Features profitieren würden');
    }

    // No triggers = no recommendation
    if (triggers.length === 0) return null;

    // Determine recommended tier
    const tierOrder = ['starter', 'professional', 'enterprise', 'ultimate'];
    const currentIndex = tierOrder.indexOf(currentTier);
    if (currentIndex === -1 || currentIndex >= tierOrder.length - 1) return null;

    const recommendedTier = tierOrder[currentIndex + 1];
    const currentPrice = PLAN_LIMITS[currentTier as keyof typeof PLAN_LIMITS]?.price || 299;
    const recommendedPrice = PLAN_LIMITS[recommendedTier as keyof typeof PLAN_LIMITS]?.price || 799;
    const potentialValue = (recommendedPrice - currentPrice) * 12; // Annual value

    // Determine urgency
    const limitReachedTriggers = triggers.filter(t => t.includes('limit_reached'));
    const urgency: 'high' | 'medium' | 'low' = 
      limitReachedTriggers.length > 0 ? 'high' :
      triggers.length >= 2 ? 'medium' : 'low';

    // Calculate savings message
    const savings = `Sparen Sie ${Math.round((1 - currentPrice / recommendedPrice) * 100)}% pro Feature im Vergleich zu Einzelkäufen`;

    return {
      userId,
      userName: user.name || 'Unknown',
      email: user.email || '',
      currentTier,
      recommendedTier,
      reasons,
      potentialValue,
      urgency,
      triggers,
      savings,
    };
  } catch (error) {
    console.error('[UpsellingEngine] Error generating recommendation:', error);
    return null;
  }
}

/**
 * Get all upgrade recommendations
 */
export async function getAllUpgradeRecommendations(): Promise<UpgradeRecommendation[]> {
  try {
    // Get all active subscriptions (excluding ultimate)
    const activeSubscriptions = await db
      .select({ userId: subscriptions.userId })
      .from(subscriptions)
      .where(
        and(
          eq(subscriptions.status, 'active'),
          sql`${subscriptions.tier} != 'ultimate'`
        )
      );

    const recommendations: UpgradeRecommendation[] = [];
    for (const { userId } of activeSubscriptions) {
      const recommendation = await generateUpgradeRecommendation(userId);
      if (recommendation) {
        recommendations.push(recommendation);
      }
    }

    // Sort by potential value descending
    return recommendations.sort((a, b) => b.potentialValue - a.potentialValue);
  } catch (error) {
    console.error('[UpsellingEngine] Error getting all recommendations:', error);
    return [];
  }
}

/**
 * Get upsell summary
 */
export async function getUpsellSummary(): Promise<{
  totalOpportunities: number;
  highUrgency: number;
  mediumUrgency: number;
  lowUrgency: number;
  totalPotentialValue: number;
  avgPotentialValue: number;
}> {
  const recommendations = await getAllUpgradeRecommendations();
  
  const highUrgency = recommendations.filter(r => r.urgency === 'high');
  const mediumUrgency = recommendations.filter(r => r.urgency === 'medium');
  const lowUrgency = recommendations.filter(r => r.urgency === 'low');

  const totalPotentialValue = recommendations.reduce((sum, r) => sum + r.potentialValue, 0);
  const avgPotentialValue = recommendations.length > 0
    ? totalPotentialValue / recommendations.length
    : 0;

  return {
    totalOpportunities: recommendations.length,
    highUrgency: highUrgency.length,
    mediumUrgency: mediumUrgency.length,
    lowUrgency: lowUrgency.length,
    totalPotentialValue: Math.round(totalPotentialValue),
    avgPotentialValue: Math.round(avgPotentialValue),
  };
}

/**
 * Send upsell email to user
 */
export async function sendUpsellEmail(
  userId: number,
  campaignId: string
): Promise<{ success: boolean; message: string }> {
  try {
    const campaign = UPSELL_CAMPAIGNS.find(c => c.id === campaignId);
    if (!campaign || !campaign.active) {
      return { success: false, message: 'Campaign not found or inactive' };
    }

    const recommendation = await generateUpgradeRecommendation(userId);
    if (!recommendation) {
      return { success: false, message: 'No upgrade recommendation for user' };
    }

    // Generate email content
    const emailContent = generateUpsellEmailContent(
      recommendation,
      campaign
    );

    await sendEmail({
      to: recommendation.email,
      subject: campaign.emailSubject,
      html: emailContent,
    });

    // Notify owner
    await notifyOwner({
      title: `Upsell-E-Mail gesendet: ${campaign.name}`,
      content: `Kunde: ${recommendation.userName} (${recommendation.email})\nVon: ${recommendation.currentTier} → ${recommendation.recommendedTier}\nPotenzial: €${recommendation.potentialValue}/Jahr`,
    });

    console.log(`[UpsellingEngine] Sent upsell email for campaign ${campaignId} to user ${userId}`);
    return { success: true, message: 'Upsell email sent' };
  } catch (error) {
    console.error('[UpsellingEngine] Error sending upsell email:', error);
    return { success: false, message: 'Failed to send email' };
  }
}

/**
 * Generate upsell email content
 */
function generateUpsellEmailContent(
  recommendation: UpgradeRecommendation,
  campaign: UpsellCampaign
): string {
  const discountText = campaign.discount 
    ? `<p style="background: #10b981; color: white; padding: 15px; border-radius: 8px; text-align: center; font-size: 18px;">
        Exklusiv für Sie: <strong>${campaign.discount}% Rabatt</strong> auf Ihr Upgrade!
       </p>`
    : '';

  const reasonsList = recommendation.reasons
    .map(r => `<li>${r}</li>`)
    .join('');

  const tierBenefits: Record<string, string[]> = {
    professional: [
      '25 KI-Systeme (statt 5)',
      '50 Compliance-Checks/Monat',
      '25 Dokumentenscans/Monat',
      '5 Team-Mitglieder',
      'Prioritäts-Support',
    ],
    enterprise: [
      '100 KI-Systeme',
      '200 Compliance-Checks/Monat',
      '100 Dokumentenscans/Monat',
      '20 Team-Mitglieder',
      'Dedizierter Account Manager',
      'Custom Integrations',
    ],
    ultimate: [
      'Unbegrenzte KI-Systeme',
      'Unbegrenzte Compliance-Checks',
      'Unbegrenzte Dokumentenscans',
      'Unbegrenzte Team-Mitglieder',
      '24/7 Premium Support',
      'White-Label Option',
      'On-Premise Deployment',
    ],
  };

  const benefits = tierBenefits[recommendation.recommendedTier] || [];
  const benefitsList = benefits.map(b => `<li>✓ ${b}</li>`).join('');

  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2>Hallo ${recommendation.userName},</h2>
      
      <p>Wir haben bemerkt, dass Sie LOGIK SYSTEMS intensiv nutzen - das freut uns!</p>
      
      <h3>Warum ein Upgrade sinnvoll ist:</h3>
      <ul>${reasonsList}</ul>
      
      ${discountText}
      
      <h3>Das erwartet Sie mit ${recommendation.recommendedTier.charAt(0).toUpperCase() + recommendation.recommendedTier.slice(1)}:</h3>
      <ul style="list-style: none; padding: 0;">${benefitsList}</ul>
      
      <div style="text-align: center; margin: 30px 0;">
        <a href="https://logikaiact-7dvrvsuw.manus.space/pricing" 
           style="background: #3b82f6; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold;">
          Jetzt upgraden
        </a>
      </div>
      
      <p>Haben Sie Fragen? Antworten Sie einfach auf diese E-Mail oder buchen Sie einen Beratungstermin.</p>
      
      <p>Mit freundlichen Grüßen,<br>Ihr LOGIK SYSTEMS Team</p>
    </div>
  `;
}

/**
 * Run automated upsell check
 */
export async function runUpsellCheck(): Promise<void> {
  console.log('[UpsellingEngine] Running automated check...');
  
  try {
    const recommendations = await getAllUpgradeRecommendations();
    const highUrgency = recommendations.filter(r => r.urgency === 'high');

    // Send emails to high-urgency users
    for (const rec of highUrgency) {
      const campaign = UPSELL_CAMPAIGNS.find(
        c => c.fromTier === rec.currentTier && c.toTier === rec.recommendedTier
      );
      if (campaign) {
        await sendUpsellEmail(rec.userId, campaign.id);
      }
    }

    if (recommendations.length > 0) {
      const totalValue = recommendations.reduce((sum, r) => sum + r.potentialValue, 0);
      await notifyOwner({
        title: `Upsell-Opportunities: ${recommendations.length} Kunden`,
        content: `High Urgency: ${highUrgency.length}\nGesamtpotenzial: €${totalValue}/Jahr`,
      });
    }

    console.log(`[UpsellingEngine] Check complete. ${recommendations.length} opportunities found.`);
  } catch (error) {
    console.error('[UpsellingEngine] Error in automated check:', error);
  }
}

/**
 * Get available upsell campaigns
 */
export function getUpsellCampaigns(): UpsellCampaign[] {
  return UPSELL_CAMPAIGNS;
}

/**
 * Get in-app upgrade prompt for user
 */
export async function getInAppUpgradePrompt(userId: number): Promise<{
  show: boolean;
  message?: string;
  recommendedTier?: string;
  discount?: number;
} | null> {
  try {
    const recommendation = await generateUpgradeRecommendation(userId);
    if (!recommendation || recommendation.urgency !== 'high') {
      return { show: false };
    }

    const campaign = UPSELL_CAMPAIGNS.find(
      c => c.fromTier === recommendation.currentTier && c.toTier === recommendation.recommendedTier
    );

    return {
      show: true,
      message: recommendation.reasons[0] || 'Upgrade für mehr Funktionen',
      recommendedTier: recommendation.recommendedTier,
      discount: campaign?.discount,
    };
  } catch (error) {
    console.error('[UpsellingEngine] Error getting upgrade prompt:', error);
    return { show: false };
  }
}

console.log('[UpsellingEngine] Service initialized');
