/**
 * Churn Prevention Service
 * 
 * Automated system for detecting churn risk and triggering retention campaigns:
 * - Risk scoring algorithm (usage, engagement, payment history)
 * - Automatic intervention triggers
 * - Retention campaign management
 * - Email sequences for at-risk customers
 */

import { db } from './db';
import { subscriptions, users, payments, aiSystems, complianceChecks, auditTrail } from '../drizzle/schema';
import { eq, and, gte, lte, sql, desc, count, lt } from 'drizzle-orm';
import { sendEmail } from './email';
import { notifyOwner } from './_core/notification';

// Risk thresholds
const RISK_THRESHOLDS = {
  HIGH: 70,
  MEDIUM: 40,
  LOW: 0,
};

// Risk factors and weights
const RISK_WEIGHTS = {
  inactivityDays: 0.25,      // Days since last login
  paymentFailures: 0.20,     // Failed payment attempts
  featureUsage: 0.20,        // Low feature adoption
  supportTickets: 0.10,      // Unresolved issues
  engagementDecline: 0.15,   // Declining activity trend
  subscriptionAge: 0.10,     // New customers more likely to churn
};

export interface ChurnRiskScore {
      userId: number;
      userName: string;
  email: string;
  tier: string;
  score: number;
  riskLevel: 'high' | 'medium' | 'low';
  factors: {
    inactivityDays: number;
    paymentFailures: number;
    featureUsage: number;
    engagementDecline: number;
    subscriptionAge: number;
  };
  lastActivity: Date | null;
  subscriptionStart: Date | null;
  mrr: number;
  recommendedAction: string;
}

export interface RetentionCampaign {
  id: string;
  name: string;
  trigger: string;
  emailSequence: EmailTemplate[];
  discountOffer?: {
    percentage: number;
    validDays: number;
  };
  active: boolean;
}

export interface EmailTemplate {
  day: number;
  subject: string;
  template: string;
}

// Retention campaign templates
const RETENTION_CAMPAIGNS: RetentionCampaign[] = [
  {
    id: 'high-risk-immediate',
    name: 'High Risk - Sofortmaßnahme',
    trigger: 'risk_score >= 70',
    emailSequence: [
      {
        day: 0,
        subject: 'Wir vermissen Sie bei LOGIK SYSTEMS',
        template: 'high_risk_day0',
      },
      {
        day: 3,
        subject: 'Exklusives Angebot: 20% Rabatt auf Ihr Abonnement',
        template: 'high_risk_day3_discount',
      },
      {
        day: 7,
        subject: 'Persönlicher Support für Ihren EU AI Act Compliance-Erfolg',
        template: 'high_risk_day7_support',
      },
    ],
    discountOffer: {
      percentage: 20,
      validDays: 14,
    },
    active: true,
  },
  {
    id: 'medium-risk-engagement',
    name: 'Medium Risk - Engagement Boost',
    trigger: 'risk_score >= 40 && risk_score < 70',
    emailSequence: [
      {
        day: 0,
        subject: 'Neue Features, die Sie noch nicht entdeckt haben',
        template: 'medium_risk_day0_features',
      },
      {
        day: 5,
        subject: 'Tipps für maximale EU AI Act Compliance',
        template: 'medium_risk_day5_tips',
      },
    ],
    active: true,
  },
  {
    id: 'payment-failure',
    name: 'Zahlungsproblem - Recovery',
    trigger: 'payment_failed',
    emailSequence: [
      {
        day: 0,
        subject: 'Wichtig: Zahlungsproblem mit Ihrem LOGIK SYSTEMS Konto',
        template: 'payment_failed_day0',
      },
      {
        day: 3,
        subject: 'Erinnerung: Aktualisieren Sie Ihre Zahlungsmethode',
        template: 'payment_failed_day3',
      },
      {
        day: 7,
        subject: 'Letzte Erinnerung: Ihr Konto wird bald pausiert',
        template: 'payment_failed_day7_final',
      },
    ],
    active: true,
  },
  {
    id: 'inactive-user',
    name: 'Inaktiver Nutzer - Re-Engagement',
    trigger: 'inactivity_days >= 14',
    emailSequence: [
      {
        day: 0,
        subject: 'Was gibt es Neues bei LOGIK SYSTEMS?',
        template: 'inactive_day0_updates',
      },
      {
        day: 7,
        subject: 'Ihre EU AI Act Compliance wartet auf Sie',
        template: 'inactive_day7_reminder',
      },
    ],
    active: true,
  },
];

/**
 * Calculate churn risk score for a user
 */
export async function calculateChurnRiskScore(userId: number): Promise<ChurnRiskScore | null> {
  try {
    // Get user data
    const userResult = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    if (userResult.length === 0) return null;
    const user = userResult[0];

    // Get subscription data
    const subResult = await db.select().from(subscriptions).where(eq(subscriptions.userId, userId)).limit(1);
    const subscription = subResult[0];

    // Calculate inactivity (days since last audit trail entry)
    const lastActivityResult = await db
      .select({ createdAt: auditTrail.createdAt })
      .from(auditTrail)
      .where(eq(auditTrail.userId, userId))
      .orderBy(desc(auditTrail.createdAt))
      .limit(1);
    
    const lastActivity = lastActivityResult[0]?.createdAt || user.createdAt;
    const inactivityDays = Math.floor((Date.now() - new Date(lastActivity).getTime()) / (1000 * 60 * 60 * 24));

    // Calculate payment failures (last 90 days)
    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
    
    const failedPaymentsResult = await db
      .select({ count: count() })
      .from(payments)
      .where(
        and(
          eq(payments.userId, userId),
          eq(payments.status, 'failed'),
          gte(payments.createdAt, ninetyDaysAgo)
        )
      );
    const paymentFailures = failedPaymentsResult[0]?.count || 0;

    // Calculate feature usage (AI systems registered)
    const aiSystemsResult = await db
      .select({ count: count() })
      .from(aiSystems)
      .where(eq(aiSystems.userId, userId));
    const aiSystemsCount = aiSystemsResult[0]?.count || 0;

    // Calculate engagement decline (compare last 30 days to previous 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const sixtyDaysAgo = new Date();
    sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);

    const recentActivityResult = await db
      .select({ count: count() })
      .from(auditTrail)
      .where(
        and(
          eq(auditTrail.userId, userId),
          gte(auditTrail.createdAt, thirtyDaysAgo)
        )
      );
    const recentActivity = recentActivityResult[0]?.count || 0;

    const previousActivityResult = await db
      .select({ count: count() })
      .from(auditTrail)
      .where(
        and(
          eq(auditTrail.userId, userId),
          gte(auditTrail.createdAt, sixtyDaysAgo),
          lt(auditTrail.createdAt, thirtyDaysAgo)
        )
      );
    const previousActivity = previousActivityResult[0]?.count || 1;

    const engagementDecline = previousActivity > 0 
      ? Math.max(0, (previousActivity - recentActivity) / previousActivity) 
      : 0;

    // Calculate subscription age factor (newer = higher risk)
    const subscriptionStart = subscription?.createdAt || user.createdAt;
    const subscriptionDays = Math.floor((Date.now() - new Date(subscriptionStart).getTime()) / (1000 * 60 * 60 * 24));
    const subscriptionAgeFactor = subscriptionDays < 30 ? 1 : subscriptionDays < 90 ? 0.5 : 0;

    // Calculate individual risk scores (0-100)
    const inactivityScore = Math.min(100, inactivityDays * 3); // 33+ days = max
    const paymentScore = Math.min(100, paymentFailures * 50); // 2+ failures = max
    const featureScore = aiSystemsCount === 0 ? 100 : aiSystemsCount < 3 ? 50 : 0;
    const engagementScore = engagementDecline * 100;
    const ageScore = subscriptionAgeFactor * 100;

    // Calculate weighted total score
    const totalScore = Math.round(
      inactivityScore * RISK_WEIGHTS.inactivityDays +
      paymentScore * RISK_WEIGHTS.paymentFailures +
      featureScore * RISK_WEIGHTS.featureUsage +
      engagementScore * RISK_WEIGHTS.engagementDecline +
      ageScore * RISK_WEIGHTS.subscriptionAge
    );

    // Determine risk level
    const riskLevel: 'high' | 'medium' | 'low' = 
      totalScore >= RISK_THRESHOLDS.HIGH ? 'high' :
      totalScore >= RISK_THRESHOLDS.MEDIUM ? 'medium' : 'low';

    // Calculate MRR
    const tierPrices: Record<string, number> = {
      starter: 299,
      professional: 799,
      enterprise: 2499,
      ultimate: 7999,
    };
    const mrr = tierPrices[subscription?.tier || 'starter'] || 299;

    // Determine recommended action
    let recommendedAction = 'Weiter beobachten';
    if (riskLevel === 'high') {
      recommendedAction = 'Sofortige Kontaktaufnahme + Rabattangebot';
    } else if (riskLevel === 'medium') {
      recommendedAction = 'Feature-Onboarding + Engagement-Kampagne';
    } else if (paymentFailures > 0) {
      recommendedAction = 'Zahlungsmethode aktualisieren lassen';
    }

    return {
      userId,
      userName: user.name || 'Unknown',
      email: user.email || '',
      tier: subscription?.tier || 'starter',
      score: totalScore,
      riskLevel,
      factors: {
        inactivityDays,
        paymentFailures,
        featureUsage: aiSystemsCount,
        engagementDecline: Math.round(engagementDecline * 100),
        subscriptionAge: subscriptionDays,
      },
      lastActivity: lastActivity ? new Date(lastActivity) : null,
      subscriptionStart: subscriptionStart ? new Date(subscriptionStart) : null,
      mrr,
      recommendedAction,
    };
  } catch (error) {
    console.error('[ChurnPrevention] Error calculating risk score:', error);
    return null;
  }
}

/**
 * Get all users with churn risk scores
 */
export async function getAllChurnRiskScores(): Promise<ChurnRiskScore[]> {
  try {
    // Get all users with active subscriptions
    const activeUsers = await db
      .select({ userId: subscriptions.userId })
      .from(subscriptions)
      .where(eq(subscriptions.status, 'active'));

    const scores: ChurnRiskScore[] = [];
    for (const { userId } of activeUsers) {
      const score = await calculateChurnRiskScore(userId);
      if (score) {
        scores.push(score);
      }
    }

    // Sort by risk score descending
    return scores.sort((a, b) => b.score - a.score);
  } catch (error) {
    console.error('[ChurnPrevention] Error getting all risk scores:', error);
    return [];
  }
}

/**
 * Get high-risk users
 */
export async function getHighRiskUsers(): Promise<ChurnRiskScore[]> {
  const allScores = await getAllChurnRiskScores();
  return allScores.filter(s => s.riskLevel === 'high');
}

/**
 * Get churn risk summary
 */
export async function getChurnRiskSummary(): Promise<{
  totalAtRisk: number;
  highRisk: number;
  mediumRisk: number;
  lowRisk: number;
  mrrAtRisk: number;
  avgRiskScore: number;
}> {
  const allScores = await getAllChurnRiskScores();
  
  const highRisk = allScores.filter(s => s.riskLevel === 'high');
  const mediumRisk = allScores.filter(s => s.riskLevel === 'medium');
  const lowRisk = allScores.filter(s => s.riskLevel === 'low');

  const mrrAtRisk = highRisk.reduce((sum, s) => sum + s.mrr, 0) + 
                   mediumRisk.reduce((sum, s) => sum + s.mrr * 0.5, 0);

  const avgRiskScore = allScores.length > 0
    ? allScores.reduce((sum, s) => sum + s.score, 0) / allScores.length
    : 0;

  return {
    totalAtRisk: highRisk.length + mediumRisk.length,
    highRisk: highRisk.length,
    mediumRisk: mediumRisk.length,
    lowRisk: lowRisk.length,
    mrrAtRisk: Math.round(mrrAtRisk),
    avgRiskScore: Math.round(avgRiskScore),
  };
}

/**
 * Trigger retention campaign for a user
 */
export async function triggerRetentionCampaign(
  userId: number, 
  campaignId: string
): Promise<{ success: boolean; message: string }> {
  try {
    const campaign = RETENTION_CAMPAIGNS.find(c => c.id === campaignId);
    if (!campaign || !campaign.active) {
      return { success: false, message: 'Campaign not found or inactive' };
    }

    const riskScore = await calculateChurnRiskScore(userId);
    if (!riskScore) {
      return { success: false, message: 'User not found' };
    }

    // Send first email in sequence
    const firstEmail = campaign.emailSequence[0];
    if (firstEmail) {
      await sendRetentionEmail(riskScore.email, riskScore.userName, firstEmail, campaign.discountOffer);
    }

    // Notify owner
    await notifyOwner({
      title: `Retention-Kampagne gestartet: ${campaign.name}`,
      content: `Kunde: ${riskScore.userName} (${riskScore.email})\nRisiko-Score: ${riskScore.score}\nMRR: €${riskScore.mrr}`,
    });

    console.log(`[ChurnPrevention] Triggered campaign ${campaignId} for user ${userId}`);
    return { success: true, message: `Campaign "${campaign.name}" triggered` };
  } catch (error) {
    console.error('[ChurnPrevention] Error triggering campaign:', error);
    return { success: false, message: 'Failed to trigger campaign' };
  }
}

/**
 * Send retention email
 */
async function sendRetentionEmail(
  email: string,
  userName: string,
  template: EmailTemplate,
  discountOffer?: { percentage: number; validDays: number }
): Promise<void> {
  const discountText = discountOffer 
    ? `\n\nExklusives Angebot: ${discountOffer.percentage}% Rabatt für die nächsten ${discountOffer.validDays} Tage!`
    : '';

  const emailContent = getEmailContent(template.template, userName, discountText);

  await sendEmail({
    to: email,
    subject: template.subject,
    html: emailContent,
  });
}

/**
 * Get email content by template name
 */
function getEmailContent(templateName: string, userName: string, discountText: string): string {
  const templates: Record<string, string> = {
    high_risk_day0: `
      <h2>Hallo ${userName},</h2>
      <p>wir haben bemerkt, dass Sie LOGIK SYSTEMS in letzter Zeit nicht mehr so häufig nutzen.</p>
      <p>Gibt es etwas, womit wir Ihnen helfen können? Unser Team steht bereit, um Sie bei Ihrer EU AI Act Compliance zu unterstützen.</p>
      <p>Haben Sie Fragen zu bestimmten Features oder benötigen Sie Hilfe bei der Einrichtung?</p>
      ${discountText}
      <p>Antworten Sie einfach auf diese E-Mail oder buchen Sie einen kostenlosen Beratungstermin.</p>
      <p>Mit freundlichen Grüßen,<br>Ihr LOGIK SYSTEMS Team</p>
    `,
    high_risk_day3_discount: `
      <h2>Hallo ${userName},</h2>
      <p>Wir möchten Ihnen ein exklusives Angebot machen!</p>
      ${discountText}
      <p>Nutzen Sie diese Gelegenheit, um Ihre EU AI Act Compliance weiter voranzutreiben.</p>
      <p>Bei Fragen stehen wir Ihnen jederzeit zur Verfügung.</p>
      <p>Mit freundlichen Grüßen,<br>Ihr LOGIK SYSTEMS Team</p>
    `,
    high_risk_day7_support: `
      <h2>Hallo ${userName},</h2>
      <p>Wir würden gerne verstehen, wie wir Ihnen besser helfen können.</p>
      <p>Unser Customer Success Team bietet Ihnen einen persönlichen Onboarding-Call an, um:</p>
      <ul>
        <li>Ihre spezifischen Compliance-Anforderungen zu besprechen</li>
        <li>Die für Sie relevanten Features zu zeigen</li>
        <li>Einen maßgeschneiderten Aktionsplan zu erstellen</li>
      </ul>
      <p>Buchen Sie jetzt Ihren kostenlosen Termin!</p>
      <p>Mit freundlichen Grüßen,<br>Ihr LOGIK SYSTEMS Team</p>
    `,
    medium_risk_day0_features: `
      <h2>Hallo ${userName},</h2>
      <p>Wussten Sie, dass LOGIK SYSTEMS viele Features bietet, die Ihre Compliance-Arbeit erleichtern?</p>
      <ul>
        <li>Automatische Risikoklassifizierung Ihrer KI-Systeme</li>
        <li>Echtzeit-Compliance-Monitoring</li>
        <li>Audit-ready Dokumentation auf Knopfdruck</li>
        <li>KI-gestützte Dokumentenanalyse</li>
      </ul>
      <p>Entdecken Sie diese Features in Ihrem Dashboard!</p>
      <p>Mit freundlichen Grüßen,<br>Ihr LOGIK SYSTEMS Team</p>
    `,
    medium_risk_day5_tips: `
      <h2>Hallo ${userName},</h2>
      <p>Hier sind unsere Top-Tipps für maximale EU AI Act Compliance:</p>
      <ol>
        <li>Registrieren Sie alle Ihre KI-Systeme in LOGIK SYSTEMS</li>
        <li>Führen Sie regelmäßige Compliance-Checks durch</li>
        <li>Nutzen Sie die automatischen Alerts für Regulierungsänderungen</li>
        <li>Exportieren Sie Audit-Berichte vor wichtigen Deadlines</li>
      </ol>
      <p>Haben Sie Fragen? Wir helfen gerne!</p>
      <p>Mit freundlichen Grüßen,<br>Ihr LOGIK SYSTEMS Team</p>
    `,
    payment_failed_day0: `
      <h2>Hallo ${userName},</h2>
      <p>Leider konnte Ihre letzte Zahlung nicht verarbeitet werden.</p>
      <p>Bitte aktualisieren Sie Ihre Zahlungsmethode, um Ihren Zugang zu LOGIK SYSTEMS aufrechtzuerhalten.</p>
      <p>Sie können Ihre Zahlungsdaten im Kundenportal aktualisieren.</p>
      <p>Bei Fragen kontaktieren Sie uns gerne.</p>
      <p>Mit freundlichen Grüßen,<br>Ihr LOGIK SYSTEMS Team</p>
    `,
    payment_failed_day3: `
      <h2>Hallo ${userName},</h2>
      <p>Dies ist eine freundliche Erinnerung, dass Ihre Zahlungsmethode aktualisiert werden muss.</p>
      <p>Um Unterbrechungen zu vermeiden, aktualisieren Sie bitte Ihre Daten so bald wie möglich.</p>
      <p>Mit freundlichen Grüßen,<br>Ihr LOGIK SYSTEMS Team</p>
    `,
    payment_failed_day7_final: `
      <h2>Hallo ${userName},</h2>
      <p>Letzte Erinnerung: Ihr LOGIK SYSTEMS Konto wird in Kürze pausiert.</p>
      <p>Bitte aktualisieren Sie Ihre Zahlungsmethode heute noch, um den Zugang zu behalten.</p>
      <p>Bei Problemen helfen wir Ihnen gerne weiter.</p>
      <p>Mit freundlichen Grüßen,<br>Ihr LOGIK SYSTEMS Team</p>
    `,
    inactive_day0_updates: `
      <h2>Hallo ${userName},</h2>
      <p>Es ist eine Weile her! Hier sind die neuesten Updates bei LOGIK SYSTEMS:</p>
      <ul>
        <li>Verbesserte AGI-gestützte Compliance-Analyse</li>
        <li>Neue Branchen-Templates für schnellere Einrichtung</li>
        <li>Erweiterte Reporting-Funktionen</li>
      </ul>
      <p>Schauen Sie vorbei und entdecken Sie die Neuerungen!</p>
      <p>Mit freundlichen Grüßen,<br>Ihr LOGIK SYSTEMS Team</p>
    `,
    inactive_day7_reminder: `
      <h2>Hallo ${userName},</h2>
      <p>Ihre EU AI Act Compliance wartet auf Sie!</p>
      <p>Die Fristen rücken näher - stellen Sie sicher, dass Ihre KI-Systeme compliant sind.</p>
      <p>Loggen Sie sich heute ein und überprüfen Sie Ihren Compliance-Status.</p>
      <p>Mit freundlichen Grüßen,<br>Ihr LOGIK SYSTEMS Team</p>
    `,
  };

  return templates[templateName] || templates.inactive_day0_updates;
}

/**
 * Run automated churn prevention check
 */
export async function runChurnPreventionCheck(): Promise<void> {
  console.log('[ChurnPrevention] Running automated check...');
  
  try {
    const highRiskUsers = await getHighRiskUsers();
    
    for (const user of highRiskUsers) {
      // Trigger high-risk campaign
      await triggerRetentionCampaign(user.userId, 'high-risk-immediate');
    }

    if (highRiskUsers.length > 0) {
      await notifyOwner({
        title: `Churn Prevention Alert: ${highRiskUsers.length} High-Risk Kunden`,
        content: `${highRiskUsers.map(u => `- ${u.userName}: Score ${u.score}, MRR €${u.mrr}`).join('\n')}`,
      });
    }

    console.log(`[ChurnPrevention] Check complete. ${highRiskUsers.length} high-risk users identified.`);
  } catch (error) {
    console.error('[ChurnPrevention] Error in automated check:', error);
  }
}

/**
 * Get available retention campaigns
 */
export function getRetentionCampaigns(): RetentionCampaign[] {
  return RETENTION_CAMPAIGNS;
}

console.log('[ChurnPrevention] Service initialized');
