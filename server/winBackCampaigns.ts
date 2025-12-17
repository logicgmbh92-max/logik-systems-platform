/**
 * Win-Back Campaigns Service
 * 
 * Automatically re-engages churned customers with:
 * - 3-email win-back sequences
 * - Special reactivation offers
 * - Conversion tracking
 */

import { db } from './db';
import { subscriptions, users, payments } from '../drizzle/schema';
import { eq, and, gte, lte, sql, desc, lt, isNull, or } from 'drizzle-orm';

// Plan prices for discount calculations
const PLAN_PRICES = {
  starter: { monthly: 299, yearly: 2990 },
  professional: { monthly: 799, yearly: 7990 },
  enterprise: { monthly: 2499, yearly: 24990 },
  ultimate: { monthly: 7999, yearly: 79990 },
};

// Win-back email templates
export const WIN_BACK_TEMPLATES = {
  day1: {
    subject: 'Wir vermissen Sie bei LOGIK SYSTEMS',
    delay: 1, // days after cancellation
    discount: 0, // no discount yet
    template: 'win_back_day1',
  },
  day7: {
    subject: 'Exklusives Angebot: 20% Rabatt auf Ihre Rückkehr',
    delay: 7,
    discount: 20,
    template: 'win_back_day7',
  },
  day14: {
    subject: 'Letzte Chance: 30% Rabatt + 1 Monat gratis',
    delay: 14,
    discount: 30,
    template: 'win_back_day14',
  },
};

export interface ChurnedCustomer {
  userId: number;
  email: string;
  name: string;
  previousTier: string;
  cancelledAt: Date;
  totalSpent: number;
  monthsActive: number;
  cancellationReason?: string;
}

export interface WinBackCampaign {
  id: string;
  customerId: number;
  customerEmail: string;
  customerName: string;
  previousTier: string;
  status: 'pending' | 'email1_sent' | 'email2_sent' | 'email3_sent' | 'converted' | 'expired';
  email1SentAt?: Date;
  email2SentAt?: Date;
  email3SentAt?: Date;
  convertedAt?: Date;
  discountCode?: string;
  discountPercent: number;
  createdAt: Date;
}

export interface WinBackStats {
  totalCampaigns: number;
  activeCampaigns: number;
  conversions: number;
  conversionRate: number;
  revenueRecovered: number;
  avgTimeToConvert: number;
  emailsSent: number;
  openRate: number;
}

// In-memory campaign storage (would be database in production)
let campaigns: WinBackCampaign[] = [];

/**
 * Get all churned customers eligible for win-back
 */
export async function getChurnedCustomers(daysBack: number = 30): Promise<ChurnedCustomer[]> {
  console.log('[WinBack] Fetching churned customers...');

  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - daysBack);

  const churned = await db
    .select({
      userId: subscriptions.userId,
      tier: subscriptions.tier,
      status: subscriptions.status,
      updatedAt: subscriptions.updatedAt,
      createdAt: subscriptions.createdAt,
      email: users.email,
      name: users.name,
    })
    .from(subscriptions)
    .innerJoin(users, eq(subscriptions.userId, users.id))
    .where(
      and(
        eq(subscriptions.status, 'cancelled'),
        gte(subscriptions.updatedAt, cutoffDate)
      )
    );

  const result: ChurnedCustomer[] = churned.map(c => {
    const monthsActive = c.createdAt && c.updatedAt
      ? Math.floor((new Date(c.updatedAt).getTime() - new Date(c.createdAt).getTime()) / (30 * 24 * 60 * 60 * 1000))
      : 0;

    const tier = c.tier as keyof typeof PLAN_PRICES;
    const prices = PLAN_PRICES[tier] || PLAN_PRICES.starter;
    const totalSpent = monthsActive * prices.monthly;

    return {
      userId: c.userId,
      email: c.email || '',
      name: c.name || 'Kunde',
      previousTier: c.tier,
      cancelledAt: c.updatedAt || new Date(),
      totalSpent,
      monthsActive,
    };
  });

  console.log(`[WinBack] Found ${result.length} churned customers`);
  return result;
}

/**
 * Start a win-back campaign for a customer
 */
export async function startWinBackCampaign(customer: ChurnedCustomer): Promise<WinBackCampaign> {
  console.log(`[WinBack] Starting campaign for ${customer.email}`);

  const campaign: WinBackCampaign = {
    id: `wb_${Date.now()}_${customer.userId}`,
    customerId: customer.userId,
    customerEmail: customer.email,
    customerName: customer.name,
    previousTier: customer.previousTier,
    status: 'pending',
    discountPercent: 0,
    createdAt: new Date(),
  };

  campaigns.push(campaign);
  
  // Send first email immediately
  await sendWinBackEmail(campaign, 'day1');

  return campaign;
}

/**
 * Send a win-back email
 */
async function sendWinBackEmail(
  campaign: WinBackCampaign, 
  stage: 'day1' | 'day7' | 'day14'
): Promise<boolean> {
  const template = WIN_BACK_TEMPLATES[stage];
  
  console.log(`[WinBack] Sending ${stage} email to ${campaign.customerEmail}`);

  // Generate discount code if applicable
  let discountCode: string | undefined;
  if (template.discount > 0) {
    discountCode = `WINBACK${template.discount}_${campaign.customerId}`;
    campaign.discountCode = discountCode;
    campaign.discountPercent = template.discount;
  }

  // In production, this would send via email service
  // For now, we simulate the send
  const emailContent = generateEmailContent(campaign, stage);
  
  // Update campaign status
  const now = new Date();
  if (stage === 'day1') {
    campaign.status = 'email1_sent';
    campaign.email1SentAt = now;
  } else if (stage === 'day7') {
    campaign.status = 'email2_sent';
    campaign.email2SentAt = now;
  } else if (stage === 'day14') {
    campaign.status = 'email3_sent';
    campaign.email3SentAt = now;
  }

  console.log(`[WinBack] Email sent: ${template.subject}`);
  return true;
}

/**
 * Generate email content for win-back
 */
function generateEmailContent(campaign: WinBackCampaign, stage: 'day1' | 'day7' | 'day14'): string {
  const template = WIN_BACK_TEMPLATES[stage];
  const tier = campaign.previousTier as keyof typeof PLAN_PRICES;
  const prices = PLAN_PRICES[tier] || PLAN_PRICES.starter;
  
  const discountedPrice = template.discount > 0 
    ? Math.round(prices.monthly * (1 - template.discount / 100))
    : prices.monthly;

  if (stage === 'day1') {
    return `
      <h1>Hallo ${campaign.customerName},</h1>
      <p>Wir haben bemerkt, dass Sie Ihr LOGIK SYSTEMS Abonnement kürzlich beendet haben.</p>
      <p>Wir würden gerne verstehen, was wir besser machen können. Ihr Feedback ist uns sehr wichtig.</p>
      <p>Falls Sie Fragen haben oder Hilfe benötigen, sind wir jederzeit für Sie da.</p>
      <a href="https://logik-systems.eu/contact">Kontaktieren Sie uns</a>
    `;
  } else if (stage === 'day7') {
    return `
      <h1>Exklusives Angebot für ${campaign.customerName}</h1>
      <p>Wir möchten Ihnen ein besonderes Angebot machen:</p>
      <h2>20% Rabatt auf Ihren ${campaign.previousTier} Plan</h2>
      <p>Nur <strong>€${(discountedPrice / 100).toFixed(2)}/Monat</strong> statt €${(prices.monthly / 100).toFixed(2)}/Monat</p>
      <p>Code: <strong>${campaign.discountCode}</strong></p>
      <a href="https://logik-systems.eu/pricing?code=${campaign.discountCode}">Jetzt reaktivieren</a>
    `;
  } else {
    return `
      <h1>Letzte Chance, ${campaign.customerName}!</h1>
      <p>Unser bestes Angebot für Sie:</p>
      <h2>30% Rabatt + 1 Monat GRATIS</h2>
      <p>Nur <strong>€${(discountedPrice / 100).toFixed(2)}/Monat</strong></p>
      <p>Code: <strong>${campaign.discountCode}</strong></p>
      <p>Dieses Angebot gilt nur noch 7 Tage!</p>
      <a href="https://logik-systems.eu/pricing?code=${campaign.discountCode}">Jetzt reaktivieren</a>
    `;
  }
}

/**
 * Process pending win-back campaigns
 */
export async function processWinBackCampaigns(): Promise<{
  processed: number;
  emailsSent: number;
}> {
  console.log('[WinBack] Processing pending campaigns...');

  const now = new Date();
  let emailsSent = 0;

  for (const campaign of campaigns) {
    if (campaign.status === 'converted' || campaign.status === 'expired') {
      continue;
    }

    const daysSinceCreation = Math.floor(
      (now.getTime() - campaign.createdAt.getTime()) / (24 * 60 * 60 * 1000)
    );

    // Check if we need to send next email
    if (campaign.status === 'email1_sent' && daysSinceCreation >= 7 && !campaign.email2SentAt) {
      await sendWinBackEmail(campaign, 'day7');
      emailsSent++;
    } else if (campaign.status === 'email2_sent' && daysSinceCreation >= 14 && !campaign.email3SentAt) {
      await sendWinBackEmail(campaign, 'day14');
      emailsSent++;
    } else if (campaign.status === 'email3_sent' && daysSinceCreation >= 21) {
      // Mark as expired after 21 days
      campaign.status = 'expired';
    }
  }

  console.log(`[WinBack] Processed ${campaigns.length} campaigns, sent ${emailsSent} emails`);
  return { processed: campaigns.length, emailsSent };
}

/**
 * Mark a campaign as converted
 */
export async function markCampaignConverted(customerId: number): Promise<boolean> {
  const campaign = campaigns.find(c => c.customerId === customerId && c.status !== 'converted');
  
  if (campaign) {
    campaign.status = 'converted';
    campaign.convertedAt = new Date();
    console.log(`[WinBack] Campaign converted for customer ${customerId}`);
    return true;
  }
  
  return false;
}

/**
 * Get win-back campaign statistics
 */
export async function getWinBackStats(): Promise<WinBackStats> {
  const total = campaigns.length;
  const active = campaigns.filter(c => 
    !['converted', 'expired'].includes(c.status)
  ).length;
  const converted = campaigns.filter(c => c.status === 'converted').length;
  
  const emailsSent = campaigns.reduce((sum, c) => {
    let count = 0;
    if (c.email1SentAt) count++;
    if (c.email2SentAt) count++;
    if (c.email3SentAt) count++;
    return sum + count;
  }, 0);

  // Calculate revenue recovered (estimate based on converted customers)
  const revenueRecovered = campaigns
    .filter(c => c.status === 'converted')
    .reduce((sum, c) => {
      const tier = c.previousTier as keyof typeof PLAN_PRICES;
      const prices = PLAN_PRICES[tier] || PLAN_PRICES.starter;
      // Assume 6 months average retention after win-back
      return sum + (prices.monthly * 6 * (1 - c.discountPercent / 100));
    }, 0);

  // Calculate average time to convert
  const convertedCampaigns = campaigns.filter(c => c.status === 'converted' && c.convertedAt);
  const avgTimeToConvert = convertedCampaigns.length > 0
    ? convertedCampaigns.reduce((sum, c) => {
        const days = Math.floor(
          (c.convertedAt!.getTime() - c.createdAt.getTime()) / (24 * 60 * 60 * 1000)
        );
        return sum + days;
      }, 0) / convertedCampaigns.length
    : 0;

  return {
    totalCampaigns: total,
    activeCampaigns: active,
    conversions: converted,
    conversionRate: total > 0 ? (converted / total) * 100 : 0,
    revenueRecovered: Math.round(revenueRecovered),
    avgTimeToConvert: Math.round(avgTimeToConvert * 10) / 10,
    emailsSent,
    openRate: 35, // Simulated open rate
  };
}

/**
 * Get all campaigns
 */
export function getAllCampaigns(): WinBackCampaign[] {
  return [...campaigns].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

/**
 * Get active campaigns
 */
export function getActiveCampaigns(): WinBackCampaign[] {
  return campaigns
    .filter(c => !['converted', 'expired'].includes(c.status))
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

/**
 * Auto-start campaigns for newly churned customers
 */
export async function autoStartCampaigns(): Promise<number> {
  console.log('[WinBack] Auto-starting campaigns for churned customers...');

  const churned = await getChurnedCustomers(7); // Last 7 days
  let started = 0;

  for (const customer of churned) {
    // Check if campaign already exists
    const existing = campaigns.find(c => c.customerId === customer.userId);
    if (!existing) {
      await startWinBackCampaign(customer);
      started++;
    }
  }

  console.log(`[WinBack] Auto-started ${started} new campaigns`);
  return started;
}

console.log('[WinBack] Win-Back Campaigns service initialized');
