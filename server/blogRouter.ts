/**
 * Blog Router
 * 
 * Manages blog posts for SEO content marketing.
 */

import { router, publicProcedure, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { getDb } from "./db";
import { blogPosts } from "../drizzle/schema";
import { eq, desc, and } from "drizzle-orm";

// Helper to check if user has admin role
const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
  }
  return next({ ctx });
});

// Helper to generate slug from title
function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export const blogRouter = router({
  /**
   * Get all published blog posts (public)
   */
  list: publicProcedure
    .input(z.object({
      category: z.enum(["eu-ai-act", "compliance", "risk-management", "case-studies", "guides"]).optional(),
      limit: z.number().optional().default(10),
      offset: z.number().optional().default(0),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

      const conditions = [eq(blogPosts.status, 'published')];
      if (input.category) {
        conditions.push(eq(blogPosts.category, input.category));
      }

      const posts = await db
        .select()
        .from(blogPosts)
        .where(and(...conditions))
        .orderBy(desc(blogPosts.publishedAt))
        .limit(input.limit)
        .offset(input.offset);

      return posts;
    }),

  /**
   * Get single blog post by slug (public)
   */
  getBySlug: publicProcedure
    .input(z.object({
      slug: z.string(),
    }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

      const [post] = await db
        .select()
        .from(blogPosts)
        .where(and(
          eq(blogPosts.slug, input.slug),
          eq(blogPosts.status, 'published')
        ))
        .limit(1);

      if (!post) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Blog post not found' });
      }

      // Increment view count
      await db
        .update(blogPosts)
        .set({ viewCount: post.viewCount + 1 })
        .where(eq(blogPosts.id, post.id));

      return { ...post, viewCount: post.viewCount + 1 };
    }),

  /**
   * Get all blog posts (admin only, includes drafts)
   */
  listAll: adminProcedure
    .query(async () => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

      const posts = await db
        .select()
        .from(blogPosts)
        .orderBy(desc(blogPosts.createdAt));

      return posts;
    }),

  /**
   * Create blog post (admin only)
   */
  create: adminProcedure
    .input(z.object({
      title: z.string().min(1).max(255),
      excerpt: z.string().optional(),
      content: z.string().min(1),
      coverImage: z.string().optional(),
      category: z.enum(["eu-ai-act", "compliance", "risk-management", "case-studies", "guides"]),
      tags: z.array(z.string()).optional(),
      metaDescription: z.string().max(320).optional(),
      metaKeywords: z.string().optional(),
      status: z.enum(["draft", "published", "archived"]).default("draft"),
    }))
    .mutation(async ({ input, ctx }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

      const slug = generateSlug(input.title);

      // Check if slug already exists
      const [existing] = await db
        .select()
        .from(blogPosts)
        .where(eq(blogPosts.slug, slug))
        .limit(1);

      if (existing) {
        throw new TRPCError({ 
          code: 'BAD_REQUEST', 
          message: 'A blog post with this title already exists' 
        });
      }

      const [post] = await db
        .insert(blogPosts)
        .values({
          title: input.title,
          slug,
          excerpt: input.excerpt,
          content: input.content,
          coverImage: input.coverImage,
          category: input.category,
          tags: input.tags ? JSON.stringify(input.tags) : null,
          metaDescription: input.metaDescription,
          metaKeywords: input.metaKeywords,
          status: input.status,
          authorId: ctx.user.id,
          authorName: ctx.user.name || 'Anonymous',
          publishedAt: input.status === 'published' ? new Date() : null,
        });

      return post;
    }),

  /**
   * Update blog post (admin only)
   */
  update: adminProcedure
    .input(z.object({
      id: z.number(),
      title: z.string().min(1).max(255).optional(),
      excerpt: z.string().optional(),
      content: z.string().min(1).optional(),
      coverImage: z.string().optional(),
      category: z.enum(["eu-ai-act", "compliance", "risk-management", "case-studies", "guides"]).optional(),
      tags: z.array(z.string()).optional(),
      metaDescription: z.string().max(320).optional(),
      metaKeywords: z.string().optional(),
      status: z.enum(["draft", "published", "archived"]).optional(),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

      const [existing] = await db
        .select()
        .from(blogPosts)
        .where(eq(blogPosts.id, input.id))
        .limit(1);

      if (!existing) {
        throw new TRPCError({ code: 'NOT_FOUND', message: 'Blog post not found' });
      }

      const updateData: any = {};
      
      if (input.title) {
        updateData.title = input.title;
        updateData.slug = generateSlug(input.title);
      }
      if (input.excerpt !== undefined) updateData.excerpt = input.excerpt;
      if (input.content) updateData.content = input.content;
      if (input.coverImage !== undefined) updateData.coverImage = input.coverImage;
      if (input.category) updateData.category = input.category;
      if (input.tags) updateData.tags = JSON.stringify(input.tags);
      if (input.metaDescription !== undefined) updateData.metaDescription = input.metaDescription;
      if (input.metaKeywords !== undefined) updateData.metaKeywords = input.metaKeywords;
      if (input.status) {
        updateData.status = input.status;
        // Set publishedAt when publishing for the first time
        if (input.status === 'published' && !existing.publishedAt) {
          updateData.publishedAt = new Date();
        }
      }

      await db
        .update(blogPosts)
        .set(updateData)
        .where(eq(blogPosts.id, input.id));

      return { success: true };
    }),

  /**
   * Delete blog post (admin only)
   */
  delete: adminProcedure
    .input(z.object({
      id: z.number(),
    }))
    .mutation(async ({ input }) => {
      const db = await getDb();
      if (!db) throw new TRPCError({ code: 'INTERNAL_SERVER_ERROR', message: 'Database not available' });

      await db
        .delete(blogPosts)
        .where(eq(blogPosts.id, input.id));

      return { success: true };
    }),
});
