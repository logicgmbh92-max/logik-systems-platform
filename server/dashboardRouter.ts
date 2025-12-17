// Dashboard Router - Widget Layout Management
import { z } from "zod";
import { router, protectedProcedure } from "./_core/trpc";
import { db } from "./db";
import { eq } from "drizzle-orm";
import { dashboardLayouts, complianceReportSchedules, externalIntegrations, customDashboardTemplates } from "../drizzle/schema";
import { defaultWidgets } from "./dashboardWidgets";
import { applyTemplate as applyTemplateFromService } from "./dashboardTemplates";
import { TRPCError } from "@trpc/server";

export const dashboardRouter = router({
  // Get user's dashboard layout
  getLayout: protectedProcedure.query(async ({ ctx }) => {
    const results = await db.select().from(dashboardLayouts)
      .where(eq(dashboardLayouts.userId, ctx.user.id))
      .limit(1);
    
    if (results.length === 0) {
      // Return default layout if none exists
      return {
        id: 0,
        userId: ctx.user.id,
        layout: JSON.stringify(defaultWidgets),
        createdAt: new Date(),
        updatedAt: new Date(),
      };
    }
    
    return results[0];
  }),

  // Save user's dashboard layout
  saveLayout: protectedProcedure
    .input(z.object({
      layout: z.string(),
    }))
    .mutation(async ({ ctx, input }) => {
      // Check if layout exists
      const existing = await db.select().from(dashboardLayouts)
        .where(eq(dashboardLayouts.userId, ctx.user.id))
        .limit(1);
      
      if (existing.length > 0) {
        // Update existing
        await db.update(dashboardLayouts)
          .set({ layout: input.layout, updatedAt: new Date() })
          .where(eq(dashboardLayouts.userId, ctx.user.id));
      } else {
        // Insert new
        await db.insert(dashboardLayouts).values({
          userId: ctx.user.id,
          layout: input.layout,
        });
      }
      
      return { success: true };
    }),

  // Reset layout to default
  resetLayout: protectedProcedure.mutation(async ({ ctx }) => {
    await db.delete(dashboardLayouts)
      .where(eq(dashboardLayouts.userId, ctx.user.id));
    
    return { success: true };
  }),

  // Get compliance report schedules
  getReportSchedules: protectedProcedure.query(async ({ ctx }) => {
    const schedules = await db.select().from(complianceReportSchedules)
      .where(eq(complianceReportSchedules.userId, ctx.user.id));
    
    return schedules;
  }),

  // Create compliance report schedule
  createReportSchedule: protectedProcedure
    .input(z.object({
      name: z.string().min(1),
      frequency: z.enum(["daily", "weekly", "monthly"]),
      dayOfWeek: z.number().min(0).max(6).optional(),
      dayOfMonth: z.number().min(1).max(31).optional(),
      time: z.string().regex(/^\d{2}:\d{2}$/),
      timezone: z.string().default("Europe/Berlin"),
      reportType: z.enum(["summary", "detailed", "executive"]).default("summary"),
      includeCharts: z.boolean().default(true),
      includeTrends: z.boolean().default(true),
      includeRecommendations: z.boolean().default(true),
      recipients: z.array(z.string().email()),
    }))
    .mutation(async ({ ctx, input }) => {
      const result = await db.insert(complianceReportSchedules).values({
        userId: ctx.user.id,
        name: input.name,
        frequency: input.frequency,
        dayOfWeek: input.dayOfWeek,
        dayOfMonth: input.dayOfMonth,
        time: input.time,
        timezone: input.timezone,
        reportType: input.reportType,
        includeCharts: input.includeCharts,
        includeTrends: input.includeTrends,
        includeRecommendations: input.includeRecommendations,
        recipients: JSON.stringify(input.recipients),
        isActive: true,
      });
      
      return { success: true, id: result[0].insertId };
    }),

  // Update compliance report schedule
  updateReportSchedule: protectedProcedure
    .input(z.object({
      id: z.number(),
      name: z.string().min(1).optional(),
      frequency: z.enum(["daily", "weekly", "monthly"]).optional(),
      dayOfWeek: z.number().min(0).max(6).optional(),
      dayOfMonth: z.number().min(1).max(31).optional(),
      time: z.string().regex(/^\d{2}:\d{2}$/).optional(),
      reportType: z.enum(["summary", "detailed", "executive"]).optional(),
      includeCharts: z.boolean().optional(),
      includeTrends: z.boolean().optional(),
      includeRecommendations: z.boolean().optional(),
      recipients: z.array(z.string().email()).optional(),
      isActive: z.boolean().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const { id, recipients, ...updates } = input;
      
      await db.update(complianceReportSchedules)
        .set({
          ...updates,
          ...(recipients && { recipients: JSON.stringify(recipients) }),
          updatedAt: new Date(),
        })
        .where(eq(complianceReportSchedules.id, id));
      
      return { success: true };
    }),

  // Delete compliance report schedule
  deleteReportSchedule: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      await db.delete(complianceReportSchedules)
        .where(eq(complianceReportSchedules.id, input.id));
      
      return { success: true };
    }),

  // Get external integrations
  getIntegrations: protectedProcedure.query(async ({ ctx }) => {
    const integrations = await db.select().from(externalIntegrations)
      .where(eq(externalIntegrations.userId, ctx.user.id));
    
    // Hide sensitive data
    return integrations.map(i => ({
      ...i,
      apiKey: i.apiKey ? "••••••••" : null,
      accessToken: i.accessToken ? "••••••••" : null,
      refreshToken: null,
    }));
  }),

  // Create external integration
  createIntegration: protectedProcedure
    .input(z.object({
      integrationType: z.enum(["jira", "confluence", "sharepoint", "slack", "teams"]),
      baseUrl: z.string().url().optional(),
      apiKey: z.string().optional(),
      projectKey: z.string().optional(),
      spaceKey: z.string().optional(),
      siteId: z.string().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const result = await db.insert(externalIntegrations).values({
        userId: ctx.user.id,
        integrationType: input.integrationType,
        baseUrl: input.baseUrl,
        apiKey: input.apiKey,
        projectKey: input.projectKey,
        spaceKey: input.spaceKey,
        siteId: input.siteId,
        status: "pending",
      });
      
      return { success: true, id: result[0].insertId };
    }),

  // Update integration status
  updateIntegration: protectedProcedure
    .input(z.object({
      id: z.number(),
      syncEnabled: z.boolean().optional(),
      autoCreateIssues: z.boolean().optional(),
      autoSyncDocuments: z.boolean().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const { id, ...updates } = input;
      
      await db.update(externalIntegrations)
        .set({ ...updates, updatedAt: new Date() })
        .where(eq(externalIntegrations.id, id));
      
      return { success: true };
    }),

  // Delete integration
  deleteIntegration: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      await db.delete(externalIntegrations)
        .where(eq(externalIntegrations.id, input.id));
      
      return { success: true };
    }),

  // Test integration connection
  testIntegration: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const integrations = await db.select().from(externalIntegrations)
        .where(eq(externalIntegrations.id, input.id))
        .limit(1);
      
      if (integrations.length === 0) {
        throw new Error("Integration not found");
      }
      
      const integration = integrations[0];
      
      // Simulate connection test
      // In production, this would actually test the connection
      const success = !!integration.baseUrl && !!integration.apiKey;
      
      await db.update(externalIntegrations)
        .set({
          status: success ? "connected" : "error",
          lastError: success ? null : "Connection failed - check credentials",
          updatedAt: new Date(),
        })
        .where(eq(externalIntegrations.id, input.id));
      
      return { success, message: success ? "Verbindung erfolgreich" : "Verbindung fehlgeschlagen" };
    }),

  // Apply a template to user's dashboard
  applyTemplate: protectedProcedure
    .input(z.object({ templateId: z.string() }))
    .mutation(async ({ ctx, input }) => {
      const widgets = applyTemplateFromService(input.templateId);
      if (!widgets) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Template not found" });
      }

      // Check if user has existing layout
      const existing = await db
        .select()
        .from(dashboardLayouts)
        .where(eq(dashboardLayouts.userId, ctx.user.id))
        .limit(1);

      if (existing.length > 0) {
        // Update existing layout
        await db
          .update(dashboardLayouts)
          .set({
            layout: JSON.stringify(widgets),
            updatedAt: new Date(),
          })
          .where(eq(dashboardLayouts.id, existing[0].id));
      } else {
        // Create new layout
        await db.insert(dashboardLayouts).values({
          userId: ctx.user.id,
          layout: JSON.stringify(widgets),
        });
      }

      return { success: true, widgetCount: widgets.length };
    }),

  // Get user's custom templates
  getCustomTemplates: protectedProcedure.query(async ({ ctx }) => {
    const templates = await db.select().from(customDashboardTemplates)
      .where(eq(customDashboardTemplates.userId, ctx.user.id));
    
    return { templates };
  }),

  // Create custom template
  createCustomTemplate: protectedProcedure
    .input(z.object({
      name: z.string().min(1).max(100),
      description: z.string().optional(),
      icon: z.string().default("📊"),
      layout: z.array(z.object({
        i: z.string(),
        type: z.string(),
        x: z.number(),
        y: z.number(),
        w: z.number(),
        h: z.number(),
      })),
      isPublic: z.boolean().default(false),
      isTeamTemplate: z.boolean().default(false),
    }))
    .mutation(async ({ ctx, input }) => {
      const result = await db.insert(customDashboardTemplates).values({
        userId: ctx.user.id,
        name: input.name,
        description: input.description,
        icon: input.icon,
        layout: input.layout,
        isPublic: input.isPublic,
        isTeamTemplate: input.isTeamTemplate,
      });
      
      return { success: true, id: result[0].insertId };
    }),

  // Update custom template
  updateCustomTemplate: protectedProcedure
    .input(z.object({
      id: z.number(),
      name: z.string().min(1).max(100).optional(),
      description: z.string().optional(),
      icon: z.string().optional(),
      layout: z.array(z.object({
        i: z.string(),
        type: z.string(),
        x: z.number(),
        y: z.number(),
        w: z.number(),
        h: z.number(),
      })).optional(),
      isPublic: z.boolean().optional(),
      isTeamTemplate: z.boolean().optional(),
    }))
    .mutation(async ({ ctx, input }) => {
      const { id, ...updates } = input;
      
      await db.update(customDashboardTemplates)
        .set({ ...updates, updatedAt: new Date() })
        .where(eq(customDashboardTemplates.id, id));
      
      return { success: true };
    }),

  // Delete custom template
  deleteCustomTemplate: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      await db.delete(customDashboardTemplates)
        .where(eq(customDashboardTemplates.id, input.id));
      
      return { success: true };
    }),

  // Apply custom template to dashboard
  applyCustomTemplate: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      const templates = await db.select().from(customDashboardTemplates)
        .where(eq(customDashboardTemplates.id, input.id))
        .limit(1);
      
      if (templates.length === 0) {
        throw new TRPCError({ code: "NOT_FOUND", message: "Template not found" });
      }
      
      const template = templates[0];
      
      // Increment usage count
      await db.update(customDashboardTemplates)
        .set({ usageCount: template.usageCount + 1 })
        .where(eq(customDashboardTemplates.id, input.id));
      
      // Apply to user's dashboard
      const existing = await db.select().from(dashboardLayouts)
        .where(eq(dashboardLayouts.userId, ctx.user.id))
        .limit(1);
      
      if (existing.length > 0) {
        await db.update(dashboardLayouts)
          .set({ layout: JSON.stringify(template.layout), updatedAt: new Date() })
          .where(eq(dashboardLayouts.userId, ctx.user.id));
      } else {
        await db.insert(dashboardLayouts).values({
          userId: ctx.user.id,
          layout: JSON.stringify(template.layout),
        });
      }
      
      return { success: true };
    }),
});
