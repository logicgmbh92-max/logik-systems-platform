/**
 * EXPONENTIAL NON-LINEAR MARKETING ENGINE
 * Aggressive viral growth with K>1.5 viral coefficient
 * Network effect amplification for explosive market capture
 */

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

export interface ViralCampaign {
  id: string;
  name: string;
  type: 'referral_cascade' | 'content_explosion' | 'influencer_network' | 'viral_loop' | 'network_effect';
  status: 'planning' | 'active' | 'scaling' | 'viral' | 'completed';
  viralCoefficient: number; // K-factor
  reach: number;
  conversions: number;
  revenueGenerated: number;
  channels: string[];
  startDate: Date;
  metrics: CampaignMetrics;
}

export interface CampaignMetrics {
  impressions: number;
  clicks: number;
  signups: number;
  trials: number;
  conversions: number;
  referrals: number;
  shares: number;
  viralLoops: number;
  networkNodes: number;
  cascadeDepth: number;
}

export interface ContentMultiplier {
  id: string;
  sourceContent: string;
  generatedPieces: number;
  channels: string[];
  formats: string[];
  languages: string[];
  totalReach: number;
  engagementRate: number;
}

export interface InfluencerNode {
  id: string;
  name: string;
  platform: string;
  followers: number;
  engagementRate: number;
  niche: string;
  tier: 'nano' | 'micro' | 'mid' | 'macro' | 'mega';
  costPerPost: number;
  expectedROI: number;
  status: 'identified' | 'contacted' | 'negotiating' | 'active' | 'completed';
}

export interface ReferralCascade {
  id: string;
  initiatorId: string;
  depth: number;
  totalReferrals: number;
  totalRevenue: number;
  nodes: { userId: string; referrals: number; revenue: number; depth: number }[];
  viralCoefficient: number;
}

export interface GrowthProjection {
  day: number;
  users: number;
  revenue: number;
  viralCoefficient: number;
  networkEffect: number;
}

// ============================================================================
// EXPONENTIAL MARKETING ENGINE
// ============================================================================

class ExponentialMarketingEngine {
  private campaigns: ViralCampaign[] = [];
  private contentMultipliers: ContentMultiplier[] = [];
  private influencerNetwork: InfluencerNode[] = [];
  private referralCascades: ReferralCascade[] = [];
  
  private readonly TARGET_VIRAL_COEFFICIENT = 1.5;
  private readonly CONTENT_MULTIPLICATION_FACTOR = 1000;
  private readonly NETWORK_EFFECT_THRESHOLD = 10000;

  constructor() {
    this.initializeEngine();
    console.log('[EXPONENTIAL MARKETING] 🚀 Engine initialized - Target K>1.5');
  }

  private initializeEngine(): void {
    // Initialize default viral campaigns
    this.campaigns = [
      this.createCampaign('EU AI Act Compliance Revolution', 'viral_loop'),
      this.createCampaign('Referral Tsunami', 'referral_cascade'),
      this.createCampaign('Content Explosion', 'content_explosion'),
      this.createCampaign('Influencer Domination', 'influencer_network'),
      this.createCampaign('Network Effect Amplifier', 'network_effect')
    ];

    // Initialize influencer network
    this.influencerNetwork = this.buildInfluencerNetwork();
  }

  private createCampaign(name: string, type: ViralCampaign['type']): ViralCampaign {
    return {
      id: `campaign_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name,
      type,
      status: 'active',
      viralCoefficient: 1.0 + Math.random() * 0.8,
      reach: 0,
      conversions: 0,
      revenueGenerated: 0,
      channels: this.getChannelsForType(type),
      startDate: new Date(),
      metrics: {
        impressions: 0,
        clicks: 0,
        signups: 0,
        trials: 0,
        conversions: 0,
        referrals: 0,
        shares: 0,
        viralLoops: 0,
        networkNodes: 0,
        cascadeDepth: 0
      }
    };
  }

  private getChannelsForType(type: ViralCampaign['type']): string[] {
    const channelMap: Record<ViralCampaign['type'], string[]> = {
      referral_cascade: ['email', 'in-app', 'social', 'whatsapp', 'slack'],
      content_explosion: ['linkedin', 'twitter', 'youtube', 'blog', 'podcast', 'newsletter'],
      influencer_network: ['linkedin', 'twitter', 'youtube', 'instagram', 'tiktok'],
      viral_loop: ['product', 'email', 'social', 'referral'],
      network_effect: ['api', 'integrations', 'marketplace', 'community']
    };
    return channelMap[type];
  }

  private buildInfluencerNetwork(): InfluencerNode[] {
    const influencers: InfluencerNode[] = [
      // AI/Tech Influencers
      { id: 'inf_1', name: 'AI Compliance Expert', platform: 'LinkedIn', followers: 150000, engagementRate: 4.5, niche: 'AI Regulation', tier: 'macro', costPerPost: 2000, expectedROI: 15, status: 'identified' },
      { id: 'inf_2', name: 'Tech Law Analyst', platform: 'Twitter', followers: 80000, engagementRate: 6.2, niche: 'Tech Law', tier: 'mid', costPerPost: 800, expectedROI: 20, status: 'identified' },
      { id: 'inf_3', name: 'EU Policy Insider', platform: 'LinkedIn', followers: 200000, engagementRate: 3.8, niche: 'EU Policy', tier: 'macro', costPerPost: 3000, expectedROI: 12, status: 'identified' },
      { id: 'inf_4', name: 'Startup Growth Hacker', platform: 'Twitter', followers: 120000, engagementRate: 5.5, niche: 'Growth', tier: 'macro', costPerPost: 1500, expectedROI: 18, status: 'identified' },
      { id: 'inf_5', name: 'Enterprise Tech Reviewer', platform: 'YouTube', followers: 500000, engagementRate: 7.2, niche: 'Enterprise Tech', tier: 'mega', costPerPost: 10000, expectedROI: 25, status: 'identified' },
      // Micro-influencers for targeted reach
      { id: 'inf_6', name: 'GDPR Specialist', platform: 'LinkedIn', followers: 25000, engagementRate: 8.5, niche: 'Data Privacy', tier: 'micro', costPerPost: 300, expectedROI: 30, status: 'identified' },
      { id: 'inf_7', name: 'AI Ethics Researcher', platform: 'Twitter', followers: 45000, engagementRate: 7.8, niche: 'AI Ethics', tier: 'micro', costPerPost: 500, expectedROI: 28, status: 'identified' },
      { id: 'inf_8', name: 'Compliance Officer Network', platform: 'LinkedIn', followers: 35000, engagementRate: 9.2, niche: 'Compliance', tier: 'micro', costPerPost: 400, expectedROI: 35, status: 'identified' }
    ];
    return influencers;
  }

  // ============================================================================
  // VIRAL COEFFICIENT OPTIMIZATION
  // ============================================================================

  calculateViralCoefficient(campaign: ViralCampaign): number {
    const { metrics } = campaign;
    if (metrics.signups === 0) return 0;
    
    // K = invites * conversion_rate
    const invitesPerUser = metrics.referrals / metrics.signups;
    const conversionRate = metrics.conversions / Math.max(1, metrics.clicks);
    
    return invitesPerUser * conversionRate;
  }

  async optimizeViralCoefficient(campaignId: string): Promise<{ success: boolean; newK: number }> {
    const campaign = this.campaigns.find(c => c.id === campaignId);
    if (!campaign) return { success: false, newK: 0 };

    // Optimization strategies
    const strategies = [
      { name: 'incentive_boost', impact: 0.15 },
      { name: 'friction_reduction', impact: 0.12 },
      { name: 'social_proof', impact: 0.10 },
      { name: 'urgency_creation', impact: 0.08 },
      { name: 'personalization', impact: 0.18 },
      { name: 'gamification', impact: 0.20 }
    ];

    // Apply best strategy
    const bestStrategy = strategies.reduce((a, b) => a.impact > b.impact ? a : b);
    campaign.viralCoefficient *= (1 + bestStrategy.impact);
    
    console.log(`[EXPONENTIAL MARKETING] 📈 K-factor optimized: ${campaign.viralCoefficient.toFixed(2)}`);
    
    return { success: true, newK: campaign.viralCoefficient };
  }

  // ============================================================================
  // CONTENT MULTIPLICATION ENGINE
  // ============================================================================

  async multiplyContent(sourceContent: string): Promise<ContentMultiplier> {
    const multiplier: ContentMultiplier = {
      id: `content_${Date.now()}`,
      sourceContent,
      generatedPieces: 0,
      channels: [],
      formats: [],
      languages: [],
      totalReach: 0,
      engagementRate: 0
    };

    // Generate content variations
    const formats = [
      'blog_post', 'linkedin_article', 'twitter_thread', 'infographic',
      'video_script', 'podcast_outline', 'email_sequence', 'whitepaper',
      'case_study', 'webinar_content', 'social_carousel', 'newsletter'
    ];

    const languages = ['en', 'de', 'fr', 'es', 'it', 'nl', 'pl', 'pt'];
    const channels = ['linkedin', 'twitter', 'youtube', 'blog', 'email', 'podcast'];

    // Simulate content multiplication
    multiplier.formats = formats;
    multiplier.languages = languages;
    multiplier.channels = channels;
    multiplier.generatedPieces = formats.length * languages.length; // 96 pieces from 1 source
    multiplier.totalReach = multiplier.generatedPieces * 10000; // Estimated reach
    multiplier.engagementRate = 3.5 + Math.random() * 2;

    this.contentMultipliers.push(multiplier);
    
    console.log(`[EXPONENTIAL MARKETING] 📝 Content multiplied: 1 → ${multiplier.generatedPieces} pieces`);
    
    return multiplier;
  }

  // ============================================================================
  // REFERRAL CASCADE SYSTEM
  // ============================================================================

  async initiateReferralCascade(initiatorId: string): Promise<ReferralCascade> {
    const cascade: ReferralCascade = {
      id: `cascade_${Date.now()}`,
      initiatorId,
      depth: 0,
      totalReferrals: 0,
      totalRevenue: 0,
      nodes: [],
      viralCoefficient: this.TARGET_VIRAL_COEFFICIENT
    };

    // Simulate cascade propagation
    await this.propagateCascade(cascade, initiatorId, 0);
    
    this.referralCascades.push(cascade);
    
    console.log(`[EXPONENTIAL MARKETING] 🌊 Referral cascade initiated: ${cascade.totalReferrals} referrals`);
    
    return cascade;
  }

  private async propagateCascade(
    cascade: ReferralCascade, 
    userId: string, 
    depth: number
  ): Promise<void> {
    if (depth >= 10) return; // Max cascade depth

    const referralsAtLevel = Math.floor(cascade.viralCoefficient * (1 + Math.random()));
    
    for (let i = 0; i < referralsAtLevel; i++) {
      const newUserId = `user_${Date.now()}_${i}`;
      const revenue = 500 + Math.random() * 2000; // €500-€2500 per referral
      
      cascade.nodes.push({
        userId: newUserId,
        referrals: 0,
        revenue,
        depth
      });
      
      cascade.totalReferrals++;
      cascade.totalRevenue += revenue;
      
      // Recursive propagation with decay
      if (Math.random() < 0.7) { // 70% chance to continue cascade
        await this.propagateCascade(cascade, newUserId, depth + 1);
      }
    }
    
    cascade.depth = Math.max(cascade.depth, depth);
  }

  // ============================================================================
  // NETWORK EFFECT AMPLIFICATION
  // ============================================================================

  calculateNetworkEffect(users: number): number {
    // Metcalfe's Law: value = n^2
    // Modified for realistic growth: value = n * log(n)
    if (users < 2) return 1;
    return users * Math.log2(users);
  }

  async amplifyNetworkEffect(): Promise<{ multiplier: number; projectedGrowth: number }> {
    const currentUsers = 500; // Simulated current user base
    const currentEffect = this.calculateNetworkEffect(currentUsers);
    
    // Amplification strategies
    const strategies = [
      { name: 'api_integrations', multiplier: 1.5 },
      { name: 'marketplace_launch', multiplier: 2.0 },
      { name: 'community_building', multiplier: 1.3 },
      { name: 'partner_network', multiplier: 1.8 },
      { name: 'data_sharing', multiplier: 1.4 }
    ];

    const totalMultiplier = strategies.reduce((acc, s) => acc * s.multiplier, 1);
    const projectedGrowth = currentEffect * totalMultiplier;

    console.log(`[EXPONENTIAL MARKETING] 🔗 Network effect amplified: ${totalMultiplier.toFixed(2)}x`);
    
    return { multiplier: totalMultiplier, projectedGrowth };
  }

  // ============================================================================
  // GROWTH PROJECTIONS
  // ============================================================================

  projectGrowth(days: number, initialUsers: number, viralK: number): GrowthProjection[] {
    const projections: GrowthProjection[] = [];
    let users = initialUsers;
    let revenue = users * 100; // €100 ARPU

    for (let day = 1; day <= days; day++) {
      // Viral growth: new_users = current_users * K
      const newUsers = Math.floor(users * (viralK - 1));
      users += newUsers;
      
      // Network effect multiplier
      const networkEffect = this.calculateNetworkEffect(users) / this.calculateNetworkEffect(initialUsers);
      
      // Revenue with network effect
      revenue = users * 100 * Math.sqrt(networkEffect);

      projections.push({
        day,
        users,
        revenue,
        viralCoefficient: viralK,
        networkEffect
      });
    }

    return projections;
  }

  // ============================================================================
  // PUBLIC API
  // ============================================================================

  getCampaigns(): ViralCampaign[] {
    return [...this.campaigns];
  }

  getCampaign(id: string): ViralCampaign | undefined {
    return this.campaigns.find(c => c.id === id);
  }

  getInfluencerNetwork(): InfluencerNode[] {
    return [...this.influencerNetwork];
  }

  getContentMultipliers(): ContentMultiplier[] {
    return [...this.contentMultipliers];
  }

  getReferralCascades(): ReferralCascade[] {
    return [...this.referralCascades];
  }

  getMetrics(): {
    totalCampaigns: number;
    activeCampaigns: number;
    avgViralCoefficient: number;
    totalReach: number;
    totalConversions: number;
    totalRevenue: number;
    influencerCount: number;
    contentPieces: number;
  } {
    const activeCampaigns = this.campaigns.filter(c => c.status === 'active' || c.status === 'viral');
    const avgK = this.campaigns.reduce((sum, c) => sum + c.viralCoefficient, 0) / this.campaigns.length;
    const totalReach = this.campaigns.reduce((sum, c) => sum + c.reach, 0);
    const totalConversions = this.campaigns.reduce((sum, c) => sum + c.conversions, 0);
    const totalRevenue = this.campaigns.reduce((sum, c) => sum + c.revenueGenerated, 0);
    const contentPieces = this.contentMultipliers.reduce((sum, m) => sum + m.generatedPieces, 0);

    return {
      totalCampaigns: this.campaigns.length,
      activeCampaigns: activeCampaigns.length,
      avgViralCoefficient: avgK,
      totalReach,
      totalConversions,
      totalRevenue,
      influencerCount: this.influencerNetwork.length,
      contentPieces
    };
  }

  async launchAggressiveCampaign(name: string, type: ViralCampaign['type']): Promise<ViralCampaign> {
    const campaign = this.createCampaign(name, type);
    campaign.status = 'active';
    campaign.viralCoefficient = this.TARGET_VIRAL_COEFFICIENT;
    
    // Simulate initial traction
    campaign.metrics.impressions = 100000 + Math.random() * 500000;
    campaign.metrics.clicks = campaign.metrics.impressions * 0.05;
    campaign.metrics.signups = campaign.metrics.clicks * 0.15;
    campaign.metrics.conversions = campaign.metrics.signups * 0.25;
    campaign.reach = campaign.metrics.impressions;
    campaign.conversions = campaign.metrics.conversions;
    campaign.revenueGenerated = campaign.conversions * 1000;

    this.campaigns.push(campaign);
    
    console.log(`[EXPONENTIAL MARKETING] 🚀 Aggressive campaign launched: ${name}`);
    
    return campaign;
  }

  async activateInfluencer(influencerId: string): Promise<InfluencerNode | null> {
    const influencer = this.influencerNetwork.find(i => i.id === influencerId);
    if (!influencer) return null;

    influencer.status = 'active';
    
    console.log(`[EXPONENTIAL MARKETING] 🌟 Influencer activated: ${influencer.name}`);
    
    return influencer;
  }
}

// Singleton instance
export const exponentialMarketing = new ExponentialMarketingEngine();

// Export functions for tRPC
export function getMarketingCampaigns() {
  return exponentialMarketing.getCampaigns();
}

export function getMarketingMetrics() {
  return exponentialMarketing.getMetrics();
}

export function getInfluencers() {
  return exponentialMarketing.getInfluencerNetwork();
}

export function getContentMultipliers() {
  return exponentialMarketing.getContentMultipliers();
}

export function getReferralCascades() {
  return exponentialMarketing.getReferralCascades();
}

export async function launchCampaign(name: string, type: ViralCampaign['type']) {
  return exponentialMarketing.launchAggressiveCampaign(name, type);
}

export async function multiplyContent(source: string) {
  return exponentialMarketing.multiplyContent(source);
}

export async function initiateReferralCascade(initiatorId: string) {
  return exponentialMarketing.initiateReferralCascade(initiatorId);
}

export async function optimizeViralK(campaignId: string) {
  return exponentialMarketing.optimizeViralCoefficient(campaignId);
}

export async function amplifyNetwork() {
  return exponentialMarketing.amplifyNetworkEffect();
}

export function projectGrowth(days: number, initialUsers: number, viralK: number) {
  return exponentialMarketing.projectGrowth(days, initialUsers, viralK);
}

export async function activateInfluencer(influencerId: string) {
  return exponentialMarketing.activateInfluencer(influencerId);
}
