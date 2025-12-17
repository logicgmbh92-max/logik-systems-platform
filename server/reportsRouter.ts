import { z } from "zod";
import { router, protectedProcedure } from "./_core/trpc";
import { db } from "./db";
import { reportHistory } from "../drizzle/schema";
import { eq, desc, and, sql, count } from "drizzle-orm";

export const reportsRouter = router({
  // Get report history
  getHistory: protectedProcedure
    .input(
      z.object({
        limit: z.number().min(1).max(100).default(50),
        offset: z.number().default(0),
        status: z.string().optional(),
        type: z.string().optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const conditions = [eq(reportHistory.userId, ctx.user.id)];

      if (input.status) {
        conditions.push(eq(reportHistory.status, input.status as any));
      }
      if (input.type) {
        conditions.push(eq(reportHistory.reportType, input.type as any));
      }

      const reports = await db
        .select()
        .from(reportHistory)
        .where(and(...conditions))
        .orderBy(desc(reportHistory.createdAt))
        .limit(input.limit)
        .offset(input.offset);

      return { reports };
    }),

  // Get history stats
  getHistoryStats: protectedProcedure.query(async ({ ctx }) => {
    const reports = await db
      .select()
      .from(reportHistory)
      .where(eq(reportHistory.userId, ctx.user.id));

    const totalSent = reports.filter((r) => r.status === "sent").length;
    const totalFailed = reports.filter((r) => r.status === "failed").length;
    const totalRecipients = reports.reduce((sum, r) => sum + r.deliveredCount, 0);
    const totalOpened = reports.reduce((sum, r) => sum + r.openedCount, 0);

    const successRate =
      totalSent + totalFailed > 0
        ? Math.round((totalSent / (totalSent + totalFailed)) * 100)
        : 0;

    const openRate =
      totalRecipients > 0 ? Math.round((totalOpened / totalRecipients) * 100) : 0;

    return {
      totalSent,
      successRate,
      totalRecipients,
      openRate,
    };
  }),

  // Create report history entry
  createEntry: protectedProcedure
    .input(
      z.object({
        reportType: z.enum(["compliance_summary", "risk_assessment", "audit_report", "custom"]),
        reportTitle: z.string(),
        recipients: z.array(z.string()),
        systemsIncluded: z.number().optional(),
        complianceScore: z.number().optional(),
        reportPeriodStart: z.date().optional(),
        reportPeriodEnd: z.date().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const result = await db.insert(reportHistory).values({
        userId: ctx.user.id,
        reportType: input.reportType,
        reportTitle: input.reportTitle,
        recipients: input.recipients,
        recipientCount: input.recipients.length,
        status: "pending",
        systemsIncluded: input.systemsIncluded || 0,
        complianceScore: input.complianceScore,
        reportPeriodStart: input.reportPeriodStart,
        reportPeriodEnd: input.reportPeriodEnd,
      });

      return { id: result[0].insertId };
    }),

  // Update report status
  updateStatus: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        status: z.enum(["pending", "sending", "sent", "failed", "partial"]),
        deliveredCount: z.number().optional(),
        failedCount: z.number().optional(),
        pdfUrl: z.string().optional(),
        lastError: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      await db
        .update(reportHistory)
        .set({
          status: input.status,
          sentAt: input.status === "sent" ? new Date() : undefined,
          deliveredCount: input.deliveredCount,
          failedCount: input.failedCount,
          pdfUrl: input.pdfUrl,
          lastError: input.lastError,
        })
        .where(
          and(eq(reportHistory.id, input.id), eq(reportHistory.userId, ctx.user.id))
        );

      return { success: true };
    }),

  // Track email open
  trackOpen: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      await db
        .update(reportHistory)
        .set({
          openedCount: sql`${reportHistory.openedCount} + 1`,
        })
        .where(
          and(eq(reportHistory.id, input.id), eq(reportHistory.userId, ctx.user.id))
        );

      return { success: true };
    }),
});
