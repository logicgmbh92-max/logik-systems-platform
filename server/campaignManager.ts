/**
 * Marketing Campaign Manager
 * 
 * Handles campaign creation, activation, A/B testing,
 * and performance tracking for all marketing initiatives.
 */

import { db } from "./db";
import { marketingCampaigns, dripCampaigns, dripEnrollments, users } from "../drizzle/schema";
import { eq, and, sql, desc, gte, lte } from "drizzle-orm";
import { sendEmail } from "./email";

// Pre-configured campaign templates
export const CAMPAIGN_TEMPLATES = {
  welcomeSeries: {
    name: "Welcome Email Series",
    type: "email" as const,
    trigger: "signup" as const,
    sequence: [
      {
        delay: 0, // Immediately
        subject: "Willkommen bei LOGIK SYSTEMS! 🎉",
        content: `
          <h1>Willkommen bei LOGIK SYSTEMS!</h1>
          <p>Vielen Dank für Ihre Anmeldung. Sie haben den ersten Schritt zur EU AI Act Compliance gemacht.</p>
          <h2>Was Sie jetzt tun können:</h2>
          <ul>
            <li>Fügen Sie Ihr erstes KI-System hinzu</li>
            <li>Starten Sie die automatische Risikobewertung</li>
            <li>Erkunden Sie unsere Compliance-Checklisten</li>
          </ul>
          <p><a href="https://logik-systems.com/dashboard">Zum Dashboard →</a></p>
        `,
      },
      {
        delay: 24 * 60 * 60 * 1000, // 24 hours
        subject: "Haben Sie schon Ihr erstes KI-System registriert?",
        content: `
          <h1>Ihr nächster Schritt zur Compliance</h1>
          <p>Die Registrierung Ihrer KI-Systeme ist der wichtigste Schritt zur EU AI Act Compliance.</p>
          <p>Unser System klassifiziert automatisch das Risikoniveau und zeigt Ihnen genau, welche Anforderungen erfüllt werden müssen.</p>
          <p><a href="https://logik-systems.com/dashboard/systems">KI-System hinzufügen →</a></p>
        `,
      },
      {
        delay: 3 * 24 * 60 * 60 * 1000, // 3 days
        subject: "💡 5 Tipps für Ihre EU AI Act Compliance",
        content: `
          <h1>5 Tipps für erfolgreiche Compliance</h1>
          <ol>
            <li><strong>Inventarisieren:</strong> Erfassen Sie alle KI-Systeme in Ihrem Unternehmen</li>
            <li><strong>Klassifizieren:</strong> Bestimmen Sie das Risikoniveau jedes Systems</li>
            <li><strong>Dokumentieren:</strong> Erstellen Sie technische Dokumentation</li>
            <li><strong>Überwachen:</strong> Implementieren Sie kontinuierliches Monitoring</li>
            <li><strong>Schulen:</strong> Bilden Sie Ihr Team weiter</li>
          </ol>
          <p><a href="https://logik-systems.com/blog">Mehr erfahren →</a></p>
        `,
      },
      {
        delay: 7 * 24 * 60 * 60 * 1000, // 7 days
        subject: "Ihre erste Woche mit LOGIK SYSTEMS",
        content: `
          <h1>Wie war Ihre erste Woche?</h1>
          <p>Wir hoffen, Sie haben bereits erste Fortschritte bei Ihrer EU AI Act Compliance gemacht.</p>
          <p>Falls Sie Fragen haben oder Unterstützung benötigen, sind wir für Sie da:</p>
          <ul>
            <li>📧 support@logik-systems.com</li>
            <li>📞 +49 30 1234567</li>
            <li>💬 Live-Chat auf unserer Website</li>
          </ul>
          <p><a href="https://logik-systems.com/contact">Kontakt aufnehmen →</a></p>
        `,
      },
    ],
  },
  trialConversion: {
    name: "Trial Conversion Campaign",
    type: "email" as const,
    trigger: "trial_start" as const,
    sequence: [
      {
        delay: 7 * 24 * 60 * 60 * 1000, // 7 days
        subject: "Ihre Testphase läuft - Nutzen Sie alle Features?",
        content: `
          <h1>Holen Sie das Maximum aus Ihrer Testphase</h1>
          <p>Sie haben noch 7 Tage, um alle Premium-Features zu testen:</p>
          <ul>
            <li>✅ Automatische Risikobewertung</li>
            <li>✅ Compliance-Berichte</li>
            <li>✅ Team-Zusammenarbeit</li>
            <li>✅ API-Zugang</li>
          </ul>
          <p><a href="https://logik-systems.com/pricing">Jetzt upgraden →</a></p>
        `,
      },
      {
        delay: 11 * 24 * 60 * 60 * 1000, // 11 days
        subject: "⏰ Nur noch 3 Tage Testphase",
        content: `
          <h1>Ihre Testphase endet bald</h1>
          <p>In 3 Tagen endet Ihre kostenlose Testphase. Sichern Sie sich jetzt Ihren Zugang:</p>
          <p><strong>Exklusives Angebot:</strong> 20% Rabatt auf das erste Jahr!</p>
          <p><a href="https://logik-systems.com/pricing">Jetzt sichern →</a></p>
        `,
      },
      {
        delay: 13 * 24 * 60 * 60 * 1000, // 13 days
        subject: "Letzte Chance: Morgen endet Ihre Testphase",
        content: `
          <h1>Morgen ist es soweit</h1>
          <p>Ihre Testphase endet morgen. Verlieren Sie nicht den Zugang zu:</p>
          <ul>
            <li>Ihren registrierten KI-Systemen</li>
            <li>Ihren Compliance-Berichten</li>
            <li>Ihrem Team-Workspace</li>
          </ul>
          <p><a href="https://logik-systems.com/pricing">Jetzt upgraden →</a></p>
        `,
      },
    ],
  },
  reEngagement: {
    name: "Re-Engagement Campaign",
    type: "email" as const,
    trigger: "inactivity" as const,
    sequence: [
      {
        delay: 14 * 24 * 60 * 60 * 1000, // 14 days inactive
        subject: "Wir vermissen Sie! 👋",
        content: `
          <h1>Ist alles in Ordnung?</h1>
          <p>Wir haben bemerkt, dass Sie sich eine Weile nicht eingeloggt haben.</p>
          <p>In der Zwischenzeit haben wir neue Features hinzugefügt:</p>
          <ul>
            <li>🆕 Verbesserte Risikobewertung</li>
            <li>🆕 Neue Compliance-Checklisten</li>
            <li>🆕 Erweiterte Berichtsfunktionen</li>
          </ul>
          <p><a href="https://logik-systems.com/dashboard">Jetzt entdecken →</a></p>
        `,
      },
      {
        delay: 30 * 24 * 60 * 60 * 1000, // 30 days inactive
        subject: "Wichtige EU AI Act Updates - Sind Sie vorbereitet?",
        content: `
          <h1>Der EU AI Act rückt näher</h1>
          <p>Die Fristen für die Compliance nähern sich. Sind Sie vorbereitet?</p>
          <p>Loggen Sie sich jetzt ein und überprüfen Sie Ihren Compliance-Status.</p>
          <p><a href="https://logik-systems.com/dashboard">Status prüfen →</a></p>
        `,
      },
    ],
  },
};

// Create a new drip campaign from template
export async function createDripCampaign(
  templateKey: keyof typeof CAMPAIGN_TEMPLATES
): Promise<{ id: number; name: string }> {
  const template = CAMPAIGN_TEMPLATES[templateKey];
  
  const [result] = await db.insert(dripCampaigns).values({
    name: template.name,
    trigger: template.trigger,
    sequence: JSON.stringify(template.sequence),
    status: "draft",
  });
  
  return {
    id: result.insertId,
    name: template.name,
  };
}

// Activate a drip campaign
export async function activateDripCampaign(campaignId: number): Promise<boolean> {
  await db.update(dripCampaigns)
    .set({ status: "active" })
    .where(eq(dripCampaigns.id, campaignId));
  
  return true;
}

// Enroll user in drip campaign
export async function enrollUserInCampaign(
  campaignId: number,
  userId: number,
  email: string
): Promise<{ enrollmentId: number }> {
  const now = new Date();
  
  // Get campaign to calculate first email time
  const [campaign] = await db.select()
    .from(dripCampaigns)
    .where(eq(dripCampaigns.id, campaignId))
    .limit(1);
  
  if (!campaign || campaign.status !== "active") {
    throw new Error("Campaign not found or not active");
  }
  
  const sequence = JSON.parse(campaign.sequence as string) as Array<{
    delay: number;
    subject: string;
    content: string;
  }>;
  
  const firstEmailDelay = sequence[0]?.delay || 0;
  const nextEmailAt = new Date(now.getTime() + firstEmailDelay);
  
  const [result] = await db.insert(dripEnrollments).values({
    campaignId,
    userId,
    email,
    currentStep: 0,
    status: "active",
    nextEmailAt,
  });
  
  // Update campaign stats
  await db.update(dripCampaigns)
    .set({ totalEnrolled: sql`${dripCampaigns.totalEnrolled} + 1` })
    .where(eq(dripCampaigns.id, campaignId));
  
  return { enrollmentId: result.insertId };
}

// Process drip campaign emails
export async function processDripEmails(): Promise<{
  processed: number;
  sent: number;
  failed: number;
}> {
  const now = new Date();
  
  // Get enrollments due for next email
  const dueEnrollments = await db.select()
    .from(dripEnrollments)
    .where(and(
      eq(dripEnrollments.status, "active"),
      lte(dripEnrollments.nextEmailAt, now)
    ))
    .limit(50);
  
  let sent = 0;
  let failed = 0;
  
  for (const enrollment of dueEnrollments) {
    try {
      // Get campaign
      const [campaign] = await db.select()
        .from(dripCampaigns)
        .where(eq(dripCampaigns.id, enrollment.campaignId))
        .limit(1);
      
      if (!campaign) continue;
      
      const sequence = JSON.parse(campaign.sequence as string) as Array<{
        delay: number;
        subject: string;
        content: string;
      }>;
      
      const currentEmail = sequence[enrollment.currentStep];
      if (!currentEmail) {
        // Campaign completed
        await db.update(dripEnrollments)
          .set({
            status: "completed",
            completedAt: now,
          })
          .where(eq(dripEnrollments.id, enrollment.id));
        
        await db.update(dripCampaigns)
          .set({ totalCompleted: sql`${dripCampaigns.totalCompleted} + 1` })
          .where(eq(dripCampaigns.id, campaign.id));
        
        continue;
      }
      
      // Send email
      const success = await sendEmail({
        to: enrollment.email,
        subject: currentEmail.subject,
        html: currentEmail.content,
      });
      
      if (success) {
        // Calculate next email time
        const nextStep = enrollment.currentStep + 1;
        const nextEmail = sequence[nextStep];
        const nextEmailAt = nextEmail 
          ? new Date(now.getTime() + nextEmail.delay)
          : null;
        
        await db.update(dripEnrollments)
          .set({
            currentStep: nextStep,
            lastEmailSentAt: now,
            nextEmailAt,
          })
          .where(eq(dripEnrollments.id, enrollment.id));
        
        sent++;
      } else {
        failed++;
      }
    } catch (error) {
      console.error(`[DripCampaign] Error processing enrollment ${enrollment.id}:`, error);
      failed++;
    }
  }
  
  return {
    processed: dueEnrollments.length,
    sent,
    failed,
  };
}

// Create marketing campaign
export async function createMarketingCampaign(params: {
  name: string;
  type: "email" | "social" | "content" | "referral" | "paid" | "event";
  description?: string;
  targetAudience?: object;
  channels?: string[];
  subject?: string;
  content?: string;
  ctaUrl?: string;
  ctaText?: string;
  budget?: number;
  scheduledAt?: Date;
  isAbTest?: boolean;
  variantA?: object;
  variantB?: object;
}): Promise<{ id: number }> {
  const [result] = await db.insert(marketingCampaigns).values({
    name: params.name,
    type: params.type,
    description: params.description || null,
    targetAudience: params.targetAudience ? JSON.stringify(params.targetAudience) : null,
    channels: params.channels ? JSON.stringify(params.channels) : null,
    subject: params.subject || null,
    content: params.content || null,
    ctaUrl: params.ctaUrl || null,
    ctaText: params.ctaText || null,
    budget: params.budget || null,
    scheduledAt: params.scheduledAt || null,
    isAbTest: params.isAbTest || false,
    variantA: params.variantA ? JSON.stringify(params.variantA) : null,
    variantB: params.variantB ? JSON.stringify(params.variantB) : null,
    status: "draft",
  });
  
  return { id: result.insertId };
}

// Activate marketing campaign
export async function activateMarketingCampaign(campaignId: number): Promise<boolean> {
  await db.update(marketingCampaigns)
    .set({
      status: "active",
      startedAt: new Date(),
    })
    .where(eq(marketingCampaigns.id, campaignId));
  
  return true;
}

// Track campaign conversion
export async function trackCampaignConversion(
  campaignId: number,
  revenue: number
): Promise<void> {
  await db.update(marketingCampaigns)
    .set({
      conversions: sql`${marketingCampaigns.conversions} + 1`,
      revenue: sql`${marketingCampaigns.revenue} + ${revenue}`,
    })
    .where(eq(marketingCampaigns.id, campaignId));
}

// Get campaign performance
export async function getCampaignPerformance(campaignId: number): Promise<{
  campaign: typeof marketingCampaigns.$inferSelect;
  metrics: {
    ctr: number; // Click-through rate
    conversionRate: number;
    roi: number;
    costPerConversion: number;
  };
} | null> {
  const [campaign] = await db.select()
    .from(marketingCampaigns)
    .where(eq(marketingCampaigns.id, campaignId))
    .limit(1);
  
  if (!campaign) return null;
  
  const ctr = campaign.impressions > 0 
    ? (campaign.clicks / campaign.impressions) * 100 
    : 0;
  
  const conversionRate = campaign.clicks > 0 
    ? (campaign.conversions / campaign.clicks) * 100 
    : 0;
  
  const roi = campaign.spent > 0 
    ? ((campaign.revenue - campaign.spent) / campaign.spent) * 100 
    : 0;
  
  const costPerConversion = campaign.conversions > 0 
    ? campaign.spent / campaign.conversions 
    : 0;
  
  return {
    campaign,
    metrics: {
      ctr: Math.round(ctr * 100) / 100,
      conversionRate: Math.round(conversionRate * 100) / 100,
      roi: Math.round(roi * 100) / 100,
      costPerConversion: Math.round(costPerConversion),
    },
  };
}

// Get all active campaigns
export async function getActiveCampaigns(): Promise<Array<typeof marketingCampaigns.$inferSelect>> {
  return db.select()
    .from(marketingCampaigns)
    .where(eq(marketingCampaigns.status, "active"))
    .orderBy(desc(marketingCampaigns.startedAt));
}

// Initialize default campaigns and activate them
export async function initializeDefaultCampaigns(): Promise<{
  created: string[];
  activated: string[];
}> {
  const created: string[] = [];
  const activated: string[] = [];
  
  // Check if welcome series exists
  let [existingWelcome] = await db.select()
    .from(dripCampaigns)
    .where(eq(dripCampaigns.name, CAMPAIGN_TEMPLATES.welcomeSeries.name))
    .limit(1);
  
  if (!existingWelcome) {
    const result = await createDripCampaign("welcomeSeries");
    created.push("welcomeSeries");
    existingWelcome = { id: result.id, status: "draft" } as any;
  }
  
  // Activate welcome series if not active
  if (existingWelcome && existingWelcome.status !== "active") {
    await activateDripCampaign(existingWelcome.id);
    activated.push("welcomeSeries");
  }
  
  // Check if trial conversion exists
  let [existingTrial] = await db.select()
    .from(dripCampaigns)
    .where(eq(dripCampaigns.name, CAMPAIGN_TEMPLATES.trialConversion.name))
    .limit(1);
  
  if (!existingTrial) {
    const result = await createDripCampaign("trialConversion");
    created.push("trialConversion");
    existingTrial = { id: result.id, status: "draft" } as any;
  }
  
  // Activate trial conversion if not active
  if (existingTrial && existingTrial.status !== "active") {
    await activateDripCampaign(existingTrial.id);
    activated.push("trialConversion");
  }
  
  // Check if re-engagement exists
  let [existingReEngagement] = await db.select()
    .from(dripCampaigns)
    .where(eq(dripCampaigns.name, CAMPAIGN_TEMPLATES.reEngagement.name))
    .limit(1);
  
  if (!existingReEngagement) {
    const result = await createDripCampaign("reEngagement");
    created.push("reEngagement");
    existingReEngagement = { id: result.id, status: "draft" } as any;
  }
  
  // Activate re-engagement if not active
  if (existingReEngagement && existingReEngagement.status !== "active") {
    await activateDripCampaign(existingReEngagement.id);
    activated.push("reEngagement");
  }
  
  return { created, activated };
}

// Start campaign processor
let campaignInterval: NodeJS.Timeout | null = null;

export function startCampaignProcessor() {
  if (campaignInterval) return;
  
  console.log("[CampaignManager] Starting processor...");
  
  // Initialize and activate default campaigns
  initializeDefaultCampaigns()
    .then(({ created, activated }) => {
      if (created.length > 0) {
        console.log(`[CampaignManager] Created campaigns: ${created.join(", ")}`);
      }
      if (activated.length > 0) {
        console.log(`[CampaignManager] Activated campaigns: ${activated.join(", ")}`);
      }
    })
    .catch(console.error);
  
  campaignInterval = setInterval(async () => {
    try {
      const result = await processDripEmails();
      if (result.processed > 0) {
        console.log(`[CampaignManager] Processed ${result.processed} drip emails: ${result.sent} sent, ${result.failed} failed`);
      }
    } catch (error) {
      console.error("[CampaignManager] Processor error:", error);
    }
  }, 5 * 60 * 1000); // Every 5 minutes
  
  // Initial run
  processDripEmails().catch(console.error);
}

export function stopCampaignProcessor() {
  if (campaignInterval) {
    clearInterval(campaignInterval);
    campaignInterval = null;
    console.log("[CampaignManager] Processor stopped");
  }
}
