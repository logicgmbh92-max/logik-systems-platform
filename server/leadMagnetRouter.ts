/**
 * Lead Magnet Router
 * 
 * Handles lead magnet downloads, lead capture, and CRM integration.
 */

import { router, publicProcedure, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { getDb } from "./db";
import { leadMagnets, leadDownloads, contactInquiries } from "../drizzle/schema";
import { eq, desc, sql } from "drizzle-orm";
import { storagePut } from "./storage";
import { invokeLLM } from "./_core/llm";

// Helper to check if user has admin role
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
  }
  return next({ ctx });
});

export const leadMagnetRouter = router({
  /**
   * List all published lead magnets (public)
   */
  list: publicProcedure
    .input(z.object({
      category: z.string().optional(),
      type: z.enum(["whitepaper", "checklist", "guide", "template", "report"]).optional(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

      let query = db
        .select()
        .from(leadMagnets)
        .where(eq(leadMagnets.status, 'published'))
        .orderBy(desc(leadMagnets.downloadCount));

      const magnets = await query;

      // Filter by category and type if provided
      return magnets.filter(magnet => {
        if (input.category && magnet.category !== input.category) return false;
        if (input.type && magnet.type !== input.type) return false;
        return true;
      });
    }),

  /**
   * Get single lead magnet by slug (public)
   */
  getBySlug: publicProcedure
    .input(z.object({
      slug: z.string(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

      const magnets = await db
        .select()
        .from(leadMagnets)
        .where(eq(leadMagnets.slug, input.slug));

      const magnet = magnets[0];
      if (!magnet) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Lead magnet not found' });
      }

      // Increment view count
      await db
        .update(leadMagnets)
        .set({ 
          viewCount: sql`${leadMagnets.viewCount} + 1`,
        })
        .where(eq(leadMagnets.id, magnet.id));

      return magnet;
    }),

  /**
   * Download lead magnet (requires lead capture)
   */
  download: publicProcedure
    .input(z.object({
      leadMagnetId: z.number(),
      email: z.string().email(),
      name: z.string().optional(),
      companyName: z.string().optional(),
      companySize: z.enum(["1-50", "51-200", "201-1000", "1000+"]).optional(),
      industry: z.string().optional(),
      phoneNumber: z.string().optional(),
      // Tracking
      referrer: z.string().optional(),
      utmSource: z.string().optional(),
      utmMedium: z.string().optional(),
      utmCampaign: z.string().optional(),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

      // Get lead magnet
      const magnets = await db
        .select()
        .from(leadMagnets)
        .where(eq(leadMagnets.id, input.leadMagnetId));

      const magnet = magnets[0];
      if (!magnet) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Lead magnet not found' });
      }

      // Record download
      const [download] = await db.insert(leadDownloads).values({
        leadMagnetId: input.leadMagnetId,
        email: input.email,
        name: input.name,
        companyName: input.companyName,
        companySize: input.companySize,
        industry: input.industry,
        phoneNumber: input.phoneNumber,
        referrer: input.referrer,
        utmSource: input.utmSource,
        utmMedium: input.utmMedium,
        utmCampaign: input.utmCampaign,
      });

      // Increment download count
      await db
        .update(leadMagnets)
        .set({ 
          downloadCount: sql`${leadMagnets.downloadCount} + 1`,
        })
        .where(eq(leadMagnets.id, magnet.id));

      // Create contact inquiry in CRM
      const leadScore = calculateLeadScore(input);
      const priority = leadScore >= 80 ? 'high' : leadScore >= 50 ? 'medium' : 'low';

      // Split name into first and last name
      const nameParts = (input.name || 'Unknown').split(' ');
      const firstName = nameParts[0] || 'Unknown';
      const lastName = nameParts.slice(1).join(' ') || '';

      // Map company size to correct enum values
      const companySizeMap: Record<string, '1-10' | '11-50' | '51-200' | '201-500' | '501-1000' | '1000+'> = {
        '1-50': '11-50',
        '51-200': '51-200',
        '201-1000': '501-1000',
        '1000+': '1000+',
      };

      const [inquiry] = await db.insert(contactInquiries).values({
        firstName,
        lastName,
        email: input.email,
        company: input.companyName || 'Unknown',
        companySize: input.companySize ? companySizeMap[input.companySize] : undefined,
        industry: (input.industry as any) || 'other',
        reason: 'other',
        message: `Downloaded lead magnet: ${magnet.title}. Lead score: ${leadScore}. Source: ${input.utmSource || 'organic'}`,
        status: 'new',
      });

      // Update lead download with CRM link
      await db
        .update(leadDownloads)
        .set({ contactInquiryId: inquiry.insertId })
        .where(eq(leadDownloads.id, download.insertId));

      return {
        downloadUrl: magnet.fileUrl,
        success: true,
      };
    }),

  /**
   * Get lead magnet analytics (admin only)
   */
  getAnalytics: adminProcedure
    .input(z.object({
      leadMagnetId: z.number().optional(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

      if (input.leadMagnetId) {
        // Get analytics for specific lead magnet
        const downloads = await db
          .select()
          .from(leadDownloads)
          .where(eq(leadDownloads.leadMagnetId, input.leadMagnetId))
          .orderBy(desc(leadDownloads.createdAt));

        const magnet = await db
          .select()
          .from(leadMagnets)
          .where(eq(leadMagnets.id, input.leadMagnetId));

        return {
          magnet: magnet[0],
          downloads,
          totalDownloads: downloads.length,
          conversionRate: magnet[0]?.viewCount ? (downloads.length / magnet[0].viewCount) * 100 : 0,
        };
      } else {
        // Get overview analytics
        const magnets = await db.select().from(leadMagnets);
        const downloads = await db.select().from(leadDownloads);

        return {
          totalMagnets: magnets.length,
          totalDownloads: downloads.length,
          totalViews: magnets.reduce((sum, m) => sum + m.viewCount, 0),
          topMagnets: magnets
            .sort((a, b) => b.downloadCount - a.downloadCount)
            .slice(0, 5),
        };
      }
    }),

  /**
   * Create new lead magnet (admin only)
   */
  create: adminProcedure
    .input(z.object({
      title: z.string(),
      description: z.string(),
      type: z.enum(["whitepaper", "checklist", "guide", "template", "report"]),
      category: z.string().optional(),
      requiresCompanyInfo: z.boolean().default(false),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

      // Generate slug
      const slug = input.title.toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');

      // Generate PDF content using LLM
      const pdfContent = await generateLeadMagnetContent(input.title, input.type, input.description);

      // TODO: Generate actual PDF file and upload to S3
      // For now, we'll create a placeholder
      const fileUrl = `/lead-magnets/${slug}.pdf`;
      const fileKey = `lead-magnets/${slug}.pdf`;

      const [result] = await db.insert(leadMagnets).values({
        title: input.title,
        slug,
        description: input.description,
        type: input.type,
        category: input.category,
        fileUrl,
        fileKey,
        requiresEmail: true,
        requiresCompanyInfo: input.requiresCompanyInfo,
        status: 'draft',
      });

      return { id: result.insertId, slug };
    }),

  /**
   * Update lead magnet (admin only)
   */
  update: adminProcedure
    .input(z.object({
      id: z.number(),
      title: z.string().optional(),
      description: z.string().optional(),
      status: z.enum(["draft", "published", "archived"]).optional(),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

      const updates: any = {};
      if (input.title) updates.title = input.title;
      if (input.description) updates.description = input.description;
      if (input.status) {
        updates.status = input.status;
        if (input.status === 'published') {
          updates.publishedAt = new Date();
        }
      }

      await db
        .update(leadMagnets)
        .set(updates)
        .where(eq(leadMagnets.id, input.id));

      return { success: true };
    }),
});

/**
 * Calculate lead score based on provided information
 */
function calculateLeadScore(input: {
  companyName?: string;
  companySize?: string;
  industry?: string;
  phoneNumber?: string;
}): number {
  let score = 50; // Base score

  if (input.companyName) score += 15;
  if (input.companySize === '1000+') score += 25;
  else if (input.companySize === '201-1000') score += 20;
  else if (input.companySize === '51-200') score += 10;
  
  if (input.industry) score += 10;
  if (input.phoneNumber) score += 20;

  return Math.min(score, 120);
}

/**
 * Generate lead magnet content using LLM
 */
async function generateLeadMagnetContent(
  title: string,
  type: string,
  description: string
): Promise<string> {
  const prompt = `Generate comprehensive content for a ${type} titled "${title}".

Description: ${description}

Requirements:
- Professional, authoritative tone
- Actionable insights and practical advice
- Well-structured with clear sections
- Include examples and best practices
- 3000-5000 words
- Format in Markdown

Generate the complete ${type} content:`;

  const response = await invokeLLM({
    messages: [
      { role: 'system', content: 'You are an expert EU AI Act compliance consultant and technical writer.' },
      { role: 'user', content: prompt }
    ]
  });

  const content = response.choices[0].message.content;
  return typeof content === 'string' ? content : '';
}
