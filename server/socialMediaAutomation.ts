/**
 * Social Media Automation Service
 * 
 * Handles automated posting to LinkedIn and Twitter/X
 * with scheduling, analytics, and content optimization.
 */

import { db } from "./db";
import { socialMediaPosts, marketingCampaigns } from "../drizzle/schema";
import { eq, and, lte, sql, desc } from "drizzle-orm";

// Platform configurations (to be set via environment variables)
export const SOCIAL_CONFIG = {
  linkedin: {
    enabled: !!process.env.LINKEDIN_ACCESS_TOKEN,
    accessToken: process.env.LINKEDIN_ACCESS_TOKEN || "",
    organizationId: process.env.LINKEDIN_ORGANIZATION_ID || "",
    apiUrl: "https://api.linkedin.com/v2",
  },
  twitter: {
    enabled: !!process.env.TWITTER_BEARER_TOKEN,
    bearerToken: process.env.TWITTER_BEARER_TOKEN || "",
    apiKey: process.env.TWITTER_API_KEY || "",
    apiSecret: process.env.TWITTER_API_SECRET || "",
    accessToken: process.env.TWITTER_ACCESS_TOKEN || "",
    accessSecret: process.env.TWITTER_ACCESS_SECRET || "",
    apiUrl: "https://api.twitter.com/2",
  },
};

// Content templates for different post types
export const POST_TEMPLATES = {
  blogPromotion: {
    linkedin: (title: string, url: string) => 
      `📚 Neuer Artikel: "${title}"\n\nLesen Sie jetzt unseren neuesten Beitrag zur EU AI Act Compliance.\n\n👉 ${url}\n\n#EUAIAct #KICompliance #AIGovernance #Compliance`,
    twitter: (title: string, url: string) =>
      `📚 Neuer Artikel: "${title}"\n\n👉 ${url}\n\n#EUAIAct #AICompliance`,
  },
  tipOfTheDay: {
    linkedin: (tip: string) =>
      `💡 Compliance-Tipp des Tages:\n\n${tip}\n\n#EUAIAct #ComplianceTipp #KIRegulierung`,
    twitter: (tip: string) =>
      `💡 Compliance-Tipp:\n\n${tip}\n\n#EUAIAct #AITipp`,
  },
  industryNews: {
    linkedin: (headline: string, summary: string) =>
      `📰 ${headline}\n\n${summary}\n\nWas bedeutet das für Ihr Unternehmen? Kontaktieren Sie uns für eine Beratung.\n\n#AINews #EUAIAct #Regulierung`,
    twitter: (headline: string, _summary: string) =>
      `📰 ${headline}\n\n#AINews #EUAIAct`,
  },
  productUpdate: {
    linkedin: (feature: string, description: string) =>
      `🚀 Neu bei LOGIK SYSTEMS: ${feature}\n\n${description}\n\nJetzt testen: https://logik-systems.com\n\n#ProductUpdate #AICompliance #Innovation`,
    twitter: (feature: string, _description: string) =>
      `🚀 Neu: ${feature}\n\nJetzt testen: https://logik-systems.com\n\n#ProductUpdate`,
  },
};

// Optimal posting times (in UTC)
export const OPTIMAL_POSTING_TIMES = {
  linkedin: [
    { day: 1, hours: [8, 12, 17] }, // Monday
    { day: 2, hours: [8, 10, 12, 17] }, // Tuesday
    { day: 3, hours: [8, 12, 17] }, // Wednesday
    { day: 4, hours: [8, 10, 14, 17] }, // Thursday
    { day: 5, hours: [8, 12] }, // Friday
  ],
  twitter: [
    { day: 1, hours: [9, 12, 15, 18] },
    { day: 2, hours: [9, 12, 15, 18] },
    { day: 3, hours: [9, 12, 15, 18] },
    { day: 4, hours: [9, 12, 15, 18] },
    { day: 5, hours: [9, 12, 15] },
    { day: 6, hours: [10, 14] },
    { day: 0, hours: [10, 14] },
  ],
};

// Schedule a post
export async function schedulePost(params: {
  platform: "linkedin" | "twitter";
  content: string;
  scheduledAt: Date;
  campaignId?: number;
  mediaUrls?: string[];
  hashtags?: string[];
}): Promise<{ id: number; scheduledAt: Date }> {
  const [result] = await db.insert(socialMediaPosts).values({
    platform: params.platform,
    content: params.content,
    scheduledAt: params.scheduledAt,
    campaignId: params.campaignId || null,
    mediaUrls: params.mediaUrls ? JSON.stringify(params.mediaUrls) : null,
    hashtags: params.hashtags ? JSON.stringify(params.hashtags) : null,
    status: "scheduled",
  });
  
  return {
    id: result.insertId,
    scheduledAt: params.scheduledAt,
  };
}

// Get next optimal posting time
export function getNextOptimalTime(platform: "linkedin" | "twitter"): Date {
  const now = new Date();
  const times = OPTIMAL_POSTING_TIMES[platform];
  
  // Find next available slot
  for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
    const checkDate = new Date(now);
    checkDate.setDate(checkDate.getDate() + dayOffset);
    const dayOfWeek = checkDate.getDay();
    
    const dayTimes = times.find(t => t.day === dayOfWeek);
    if (!dayTimes) continue;
    
    for (const hour of dayTimes.hours) {
      const slotTime = new Date(checkDate);
      slotTime.setHours(hour, 0, 0, 0);
      
      if (slotTime > now) {
        return slotTime;
      }
    }
  }
  
  // Fallback: tomorrow at 9 AM
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(9, 0, 0, 0);
  return tomorrow;
}

// Check if running in demo mode (no API keys configured)
export function isDemoMode(): boolean {
  return !SOCIAL_CONFIG.linkedin.enabled && !SOCIAL_CONFIG.twitter.enabled;
}

// Simulate post publishing in demo mode
async function simulatePublish(post: typeof socialMediaPosts.$inferSelect): Promise<{
  success: boolean;
  externalId?: string;
  error?: string;
}> {
  console.log(`[SocialMedia DEMO] Simulating ${post.platform} post:`, post.content.substring(0, 100) + "...");
  
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // Generate fake external ID
  const fakeId = `demo_${post.platform}_${Date.now()}_${Math.random().toString(36).substring(7)}`;
  
  // Simulate 95% success rate
  if (Math.random() > 0.05) {
    return { success: true, externalId: fakeId };
  } else {
    return { success: false, error: "[DEMO] Simulated rate limit error" };
  }
}

// Publish to LinkedIn (placeholder - requires OAuth setup)
async function publishToLinkedIn(post: typeof socialMediaPosts.$inferSelect): Promise<{
  success: boolean;
  externalId?: string;
  error?: string;
}> {
  // Demo mode: simulate publishing
  if (!SOCIAL_CONFIG.linkedin.enabled) {
    console.log("[SocialMedia] LinkedIn not configured - running in DEMO mode");
    return simulatePublish(post);
  }
  
  try {
    // LinkedIn API v2 UGC Post
    const response = await fetch(`${SOCIAL_CONFIG.linkedin.apiUrl}/ugcPosts`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${SOCIAL_CONFIG.linkedin.accessToken}`,
        "Content-Type": "application/json",
        "X-Restli-Protocol-Version": "2.0.0",
      },
      body: JSON.stringify({
        author: `urn:li:organization:${SOCIAL_CONFIG.linkedin.organizationId}`,
        lifecycleState: "PUBLISHED",
        specificContent: {
          "com.linkedin.ugc.ShareContent": {
            shareCommentary: {
              text: post.content,
            },
            shareMediaCategory: "NONE",
          },
        },
        visibility: {
          "com.linkedin.ugc.MemberNetworkVisibility": "PUBLIC",
        },
      }),
    });
    
    if (!response.ok) {
      const error = await response.text();
      return { success: false, error };
    }
    
    const data = await response.json();
    return { success: true, externalId: data.id };
  } catch (error) {
    return { success: false, error: String(error) };
  }
}

// Publish to Twitter/X (placeholder - requires OAuth setup)
async function publishToTwitter(post: typeof socialMediaPosts.$inferSelect): Promise<{
  success: boolean;
  externalId?: string;
  error?: string;
}> {
  // Demo mode: simulate publishing
  if (!SOCIAL_CONFIG.twitter.enabled) {
    console.log("[SocialMedia] Twitter not configured - running in DEMO mode");
    return simulatePublish(post);
  }
  
  try {
    const response = await fetch(`${SOCIAL_CONFIG.twitter.apiUrl}/tweets`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${SOCIAL_CONFIG.twitter.bearerToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text: post.content,
      }),
    });
    
    if (!response.ok) {
      const error = await response.text();
      return { success: false, error };
    }
    
    const data = await response.json();
    return { success: true, externalId: data.data?.id };
  } catch (error) {
    return { success: false, error: String(error) };
  }
}

// Process scheduled posts
export async function processScheduledPosts(): Promise<{
  processed: number;
  published: number;
  failed: number;
}> {
  const now = new Date();
  
  // Get posts due for publishing
  const duePosts = await db.select()
    .from(socialMediaPosts)
    .where(and(
      eq(socialMediaPosts.status, "scheduled"),
      lte(socialMediaPosts.scheduledAt, now)
    ))
    .limit(10);
  
  let published = 0;
  let failed = 0;
  
  for (const post of duePosts) {
    let result: { success: boolean; externalId?: string; error?: string };
    
    if (post.platform === "linkedin") {
      result = await publishToLinkedIn(post);
    } else {
      result = await publishToTwitter(post);
    }
    
    if (result.success) {
      await db.update(socialMediaPosts)
        .set({
          status: "published",
          publishedAt: now,
          externalPostId: result.externalId || null,
        })
        .where(eq(socialMediaPosts.id, post.id));
      published++;
    } else {
      await db.update(socialMediaPosts)
        .set({
          status: "failed",
          lastError: result.error || "Unknown error",
        })
        .where(eq(socialMediaPosts.id, post.id));
      failed++;
    }
  }
  
  return {
    processed: duePosts.length,
    published,
    failed,
  };
}

// Get posting analytics
export async function getPostingAnalytics(days: number = 30): Promise<{
  totalPosts: number;
  byPlatform: Record<string, number>;
  byStatus: Record<string, number>;
  engagement: {
    totalImpressions: number;
    totalLikes: number;
    totalShares: number;
    totalComments: number;
    totalClicks: number;
  };
  topPosts: Array<{
    id: number;
    platform: string;
    content: string;
    engagement: number;
    publishedAt: Date | null;
  }>;
}> {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);
  
  const posts = await db.select()
    .from(socialMediaPosts)
    .orderBy(desc(socialMediaPosts.createdAt));
  
  const byPlatform: Record<string, number> = {};
  const byStatus: Record<string, number> = {};
  let totalImpressions = 0;
  let totalLikes = 0;
  let totalShares = 0;
  let totalComments = 0;
  let totalClicks = 0;
  
  for (const post of posts) {
    byPlatform[post.platform] = (byPlatform[post.platform] || 0) + 1;
    byStatus[post.status] = (byStatus[post.status] || 0) + 1;
    totalImpressions += post.impressions;
    totalLikes += post.likes;
    totalShares += post.shares;
    totalComments += post.comments;
    totalClicks += post.clicks;
  }
  
  // Top posts by engagement
  const topPosts = posts
    .filter(p => p.status === "published")
    .map(p => ({
      id: p.id,
      platform: p.platform,
      content: p.content.substring(0, 100) + (p.content.length > 100 ? "..." : ""),
      engagement: p.likes + p.shares * 2 + p.comments * 3 + p.clicks,
      publishedAt: p.publishedAt,
    }))
    .sort((a, b) => b.engagement - a.engagement)
    .slice(0, 5);
  
  return {
    totalPosts: posts.length,
    byPlatform,
    byStatus,
    engagement: {
      totalImpressions,
      totalLikes,
      totalShares,
      totalComments,
      totalClicks,
    },
    topPosts,
  };
}

// Generate content calendar
export async function generateContentCalendar(weeks: number = 4): Promise<Array<{
  date: Date;
  platform: "linkedin" | "twitter";
  type: string;
  suggestedContent: string;
}>> {
  const calendar: Array<{
    date: Date;
    platform: "linkedin" | "twitter";
    type: string;
    suggestedContent: string;
  }> = [];
  
  const contentTypes = [
    { type: "blogPromotion", frequency: 2 }, // 2x per week
    { type: "tipOfTheDay", frequency: 3 }, // 3x per week
    { type: "industryNews", frequency: 1 }, // 1x per week
    { type: "productUpdate", frequency: 1 }, // 1x per week
  ];
  
  const tips = [
    "Dokumentieren Sie alle KI-Systeme mit hohem Risiko gemäß Artikel 11 des EU AI Act.",
    "Führen Sie regelmäßige Risikobewertungen durch - mindestens alle 6 Monate.",
    "Stellen Sie sicher, dass Ihre KI-Systeme erklärbar und transparent sind.",
    "Implementieren Sie Human-in-the-Loop für kritische Entscheidungen.",
    "Überprüfen Sie Ihre Datensätze auf Bias und Fairness.",
    "Erstellen Sie ein KI-Governance-Framework für Ihr Unternehmen.",
    "Schulen Sie Ihr Team zu den Anforderungen des EU AI Act.",
    "Bereiten Sie sich auf Audits vor - halten Sie alle Dokumentation bereit.",
  ];
  
  let tipIndex = 0;
  const now = new Date();
  
  for (let week = 0; week < weeks; week++) {
    for (const { type, frequency } of contentTypes) {
      for (let i = 0; i < frequency; i++) {
        const postDate = new Date(now);
        postDate.setDate(postDate.getDate() + week * 7 + Math.floor(Math.random() * 5));
        
        // LinkedIn post
        const linkedInTime = getNextOptimalTime("linkedin");
        linkedInTime.setDate(postDate.getDate());
        
        let content = "";
        if (type === "tipOfTheDay") {
          content = POST_TEMPLATES.tipOfTheDay.linkedin(tips[tipIndex % tips.length]);
          tipIndex++;
        } else if (type === "blogPromotion") {
          content = POST_TEMPLATES.blogPromotion.linkedin(
            "EU AI Act Compliance Guide",
            "https://logik-systems.com/blog"
          );
        } else if (type === "industryNews") {
          content = POST_TEMPLATES.industryNews.linkedin(
            "Neue EU AI Act Entwicklungen",
            "Die EU-Kommission hat neue Leitlinien veröffentlicht."
          );
        } else {
          content = POST_TEMPLATES.productUpdate.linkedin(
            "Automatische Risikobewertung",
            "Unsere KI klassifiziert Ihre Systeme automatisch nach EU AI Act Kriterien."
          );
        }
        
        calendar.push({
          date: linkedInTime,
          platform: "linkedin",
          type,
          suggestedContent: content,
        });
        
        // Twitter post (shorter version)
        const twitterTime = getNextOptimalTime("twitter");
        twitterTime.setDate(postDate.getDate());
        twitterTime.setHours(twitterTime.getHours() + 2);
        
        let twitterContent = "";
        if (type === "tipOfTheDay") {
          twitterContent = POST_TEMPLATES.tipOfTheDay.twitter(tips[(tipIndex - 1) % tips.length]);
        } else if (type === "blogPromotion") {
          twitterContent = POST_TEMPLATES.blogPromotion.twitter(
            "EU AI Act Guide",
            "https://logik-systems.com/blog"
          );
        } else {
          twitterContent = `📢 ${type} - Mehr auf logik-systems.com #EUAIAct`;
        }
        
        calendar.push({
          date: twitterTime,
          platform: "twitter",
          type,
          suggestedContent: twitterContent,
        });
      }
    }
  }
  
  return calendar.sort((a, b) => a.date.getTime() - b.date.getTime());
}

// Auto-schedule posts from calendar
export async function autoScheduleFromCalendar(
  calendar: Awaited<ReturnType<typeof generateContentCalendar>>
): Promise<{ scheduled: number }> {
  let scheduled = 0;
  
  for (const item of calendar) {
    if (item.date > new Date()) {
      await schedulePost({
        platform: item.platform,
        content: item.suggestedContent,
        scheduledAt: item.date,
      });
      scheduled++;
    }
  }
  
  return { scheduled };
}

// Start scheduler (runs every 5 minutes)
let schedulerInterval: NodeJS.Timeout | null = null;

export async function startSocialMediaScheduler() {
  if (schedulerInterval) return;
  
  console.log("[SocialMedia] Starting scheduler...");
  
  // Auto-initialize content calendar with 4 weeks of posts
  try {
    const calendar = await generateContentCalendar(4);
    const { scheduled } = await autoScheduleFromCalendar(calendar);
    if (scheduled > 0) {
      console.log(`[SocialMedia] Auto-scheduled ${scheduled} posts for the next 4 weeks`);
    }
  } catch (error) {
    console.error("[SocialMedia] Failed to initialize content calendar:", error);
  }
  
  schedulerInterval = setInterval(async () => {
    try {
      const result = await processScheduledPosts();
      if (result.processed > 0) {
        console.log(`[SocialMedia] Processed ${result.processed} posts: ${result.published} published, ${result.failed} failed`);
      }
    } catch (error) {
      console.error("[SocialMedia] Scheduler error:", error);
    }
  }, 5 * 60 * 1000); // Every 5 minutes
  
  // Initial run
  processScheduledPosts().catch(console.error);
}

export function stopSocialMediaScheduler() {
  if (schedulerInterval) {
    clearInterval(schedulerInterval);
    schedulerInterval = null;
    console.log("[SocialMedia] Scheduler stopped");
  }
}
