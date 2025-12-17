import { z } from "zod";
import { router, protectedProcedure } from "./_core/trpc";
import { db } from "./db";
import { externalIntegrations } from "../drizzle/schema";
import { eq, and } from "drizzle-orm";
import { getAuthorizationUrl, exchangeCodeForToken, saveTokens, getSites, getDocumentLibraries } from "./sharePointOAuth";

// Simple encryption for API tokens (in production, use proper encryption)
const encryptToken = (token: string): string => {
  return Buffer.from(token).toString("base64");
};

const decryptToken = (encrypted: string): string => {
  return Buffer.from(encrypted, "base64").toString("utf-8");
};

export const integrationsRouter = router({
  // Save integration credentials
  saveCredentials: protectedProcedure
    .input(
      z.object({
        type: z.enum(["jira", "confluence", "sharepoint"]),
        baseUrl: z.string().url(),
        email: z.string().email(),
        apiToken: z.string().min(1),
        projectKey: z.string().optional(),
        spaceKey: z.string().optional(),
        siteId: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const userId = ctx.user.id;
      const encryptedToken = encryptToken(input.apiToken);

      // Check if integration already exists
      const existing = await db
        .select()
        .from(externalIntegrations)
        .where(
          and(
            eq(externalIntegrations.userId, userId),
            eq(externalIntegrations.integrationType, input.type)
          )
        )
        .limit(1);

      if (existing.length > 0) {
        // Update existing
        await db
          .update(externalIntegrations)
          .set({
            baseUrl: input.baseUrl,
            apiKey: encryptedToken,
            projectKey: input.projectKey || null,
            spaceKey: input.spaceKey || null,
            siteId: input.siteId || null,
            status: "pending",
            updatedAt: new Date(),
          })
          .where(eq(externalIntegrations.id, existing[0].id));
      } else {
        // Create new
        await db.insert(externalIntegrations).values({
          userId,
          integrationType: input.type,
          baseUrl: input.baseUrl,
          apiKey: encryptedToken,
          projectKey: input.projectKey || null,
          spaceKey: input.spaceKey || null,
          siteId: input.siteId || null,
          status: "pending",
          syncEnabled: true,
          autoCreateIssues: false,
          autoSyncDocuments: false,
        });
      }

      return { success: true };
    }),

  // Test connection to external service
  testConnection: protectedProcedure
    .input(
      z.object({
        type: z.enum(["jira", "confluence", "sharepoint"]),
        baseUrl: z.string().url(),
        email: z.string().email(),
        apiToken: z.string().min(1),
      })
    )
    .mutation(async ({ input }) => {
      try {
        if (input.type === "jira") {
          // Test Jira connection
          const response = await fetch(`${input.baseUrl}/rest/api/3/myself`, {
            headers: {
              Authorization: `Basic ${Buffer.from(`${input.email}:${input.apiToken}`).toString("base64")}`,
              Accept: "application/json",
            },
          });

          if (response.ok) {
            const user = await response.json();
            return {
              success: true,
              message: `Verbunden als: ${user.displayName || user.emailAddress}`,
            };
          } else {
            return {
              success: false,
              message: `Authentifizierung fehlgeschlagen (${response.status})`,
            };
          }
        } else if (input.type === "confluence") {
          // Test Confluence connection
          const response = await fetch(`${input.baseUrl}/rest/api/user/current`, {
            headers: {
              Authorization: `Basic ${Buffer.from(`${input.email}:${input.apiToken}`).toString("base64")}`,
              Accept: "application/json",
            },
          });

          if (response.ok) {
            const user = await response.json();
            return {
              success: true,
              message: `Verbunden als: ${user.displayName || user.username}`,
            };
          } else {
            return {
              success: false,
              message: `Authentifizierung fehlgeschlagen (${response.status})`,
            };
          }
        } else if (input.type === "sharepoint") {
          // SharePoint uses Microsoft Graph API
          // This is a simplified test - in production, use proper OAuth flow
          return {
            success: true,
            message: "SharePoint-Konfiguration gespeichert. OAuth-Authentifizierung erforderlich.",
          };
        }

        return { success: false, message: "Unbekannter Integrationstyp" };
      } catch (error) {
        return {
          success: false,
          message: `Verbindungsfehler: ${error instanceof Error ? error.message : "Unbekannter Fehler"}`,
        };
      }
    }),

  // Get all integrations for current user
  getAll: protectedProcedure.query(async ({ ctx }) => {
    const integrations = await db
      .select({
        id: externalIntegrations.id,
        type: externalIntegrations.integrationType,
        baseUrl: externalIntegrations.baseUrl,
        projectKey: externalIntegrations.projectKey,
        spaceKey: externalIntegrations.spaceKey,
        siteId: externalIntegrations.siteId,
        status: externalIntegrations.status,
        syncEnabled: externalIntegrations.syncEnabled,
        lastSyncAt: externalIntegrations.lastSyncAt,
        lastError: externalIntegrations.lastError,
      })
      .from(externalIntegrations)
      .where(eq(externalIntegrations.userId, ctx.user.id));

    return integrations;
  }),

  // Update integration settings
  updateSettings: protectedProcedure
    .input(
      z.object({
        id: z.number(),
        syncEnabled: z.boolean().optional(),
        autoCreateIssues: z.boolean().optional(),
        autoSyncDocuments: z.boolean().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { id, ...updates } = input;

      await db
        .update(externalIntegrations)
        .set({
          ...updates,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(externalIntegrations.id, id),
            eq(externalIntegrations.userId, ctx.user.id)
          )
        );

      return { success: true };
    }),

  // Delete integration
  delete: protectedProcedure
    .input(z.object({ id: z.number() }))
    .mutation(async ({ ctx, input }) => {
      await db
        .delete(externalIntegrations)
        .where(
          and(
            eq(externalIntegrations.id, input.id),
            eq(externalIntegrations.userId, ctx.user.id)
          )
        );

      return { success: true };
    }),

  // Get SharePoint OAuth URL
  getSharePointAuthUrl: protectedProcedure
    .input(
      z.object({
        clientId: z.string(),
        tenantId: z.string(),
        redirectUri: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const state = `${ctx.user.id}-${Date.now()}`;
      const config = {
        clientId: input.clientId,
        clientSecret: "", // Not needed for auth URL
        tenantId: input.tenantId,
        redirectUri: input.redirectUri,
      };
      const authUrl = getAuthorizationUrl(config, state);
      return { authUrl, state };
    }),

  // Exchange SharePoint OAuth code for tokens
  exchangeSharePointCode: protectedProcedure
    .input(
      z.object({
        code: z.string(),
        clientId: z.string(),
        clientSecret: z.string(),
        tenantId: z.string(),
        redirectUri: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      try {
        const config = {
          clientId: input.clientId,
          clientSecret: input.clientSecret,
          tenantId: input.tenantId,
          redirectUri: input.redirectUri,
        };
        const tokens = await exchangeCodeForToken(config, input.code);
        await saveTokens(
          ctx.user.id,
          tokens.access_token,
          tokens.refresh_token,
          tokens.expires_in
        );
        return { success: true };
      } catch (error) {
        return {
          success: false,
          message: error instanceof Error ? error.message : "Token exchange failed",
        };
      }
    }),

  // Get SharePoint sites
  getSharePointSites: protectedProcedure.query(async ({ ctx }) => {
    const integrations = await db
      .select()
      .from(externalIntegrations)
      .where(
        and(
          eq(externalIntegrations.userId, ctx.user.id),
          eq(externalIntegrations.integrationType, "sharepoint")
        )
      )
      .limit(1);

    if (integrations.length === 0 || !integrations[0].accessToken) {
      return { sites: [], error: "SharePoint not connected" };
    }

    try {
      const sites = await getSites(integrations[0].accessToken);
      return { sites, error: null };
    } catch (error) {
      return {
        sites: [],
        error: error instanceof Error ? error.message : "Failed to get sites",
      };
    }
  }),

  // Get SharePoint document libraries
  getSharePointLibraries: protectedProcedure
    .input(z.object({ siteId: z.string() }))
    .query(async ({ ctx, input }) => {
      const integrations = await db
        .select()
        .from(externalIntegrations)
        .where(
          and(
            eq(externalIntegrations.userId, ctx.user.id),
            eq(externalIntegrations.integrationType, "sharepoint")
          )
        )
        .limit(1);

      if (integrations.length === 0 || !integrations[0].accessToken) {
        return { libraries: [], error: "SharePoint not connected" };
      }

      try {
        const libraries = await getDocumentLibraries(
          integrations[0].accessToken,
          input.siteId
        );
        return { libraries, error: null };
      } catch (error) {
        return {
          libraries: [],
          error: error instanceof Error ? error.message : "Failed to get libraries",
        };
      }
    }),
});
