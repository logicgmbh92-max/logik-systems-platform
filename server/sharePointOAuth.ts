// SharePoint OAuth Service - Microsoft Graph API Integration
// Implements OAuth 2.0 authorization code flow for SharePoint access

import { db } from "./db";
import { externalIntegrations } from "../drizzle/schema";
import { eq, and } from "drizzle-orm";

// Microsoft OAuth endpoints
const MICROSOFT_AUTH_URL = "https://login.microsoftonline.com";
const MICROSOFT_GRAPH_URL = "https://graph.microsoft.com/v1.0";

// OAuth configuration interface
export interface SharePointOAuthConfig {
  clientId: string;
  clientSecret: string;
  tenantId: string;
  redirectUri: string;
}

// Token response from Microsoft
interface TokenResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  token_type: string;
  scope: string;
}

// SharePoint site info
export interface SharePointSite {
  id: string;
  name: string;
  displayName: string;
  webUrl: string;
}

// SharePoint document library
export interface SharePointLibrary {
  id: string;
  name: string;
  webUrl: string;
}

// SharePoint file
export interface SharePointFile {
  id: string;
  name: string;
  webUrl: string;
  size: number;
  createdDateTime: string;
  lastModifiedDateTime: string;
}

/**
 * Generate the OAuth authorization URL for SharePoint
 */
export function getAuthorizationUrl(config: SharePointOAuthConfig, state: string): string {
  const params = new URLSearchParams({
    client_id: config.clientId,
    response_type: "code",
    redirect_uri: config.redirectUri,
    response_mode: "query",
    scope: "https://graph.microsoft.com/Sites.ReadWrite.All https://graph.microsoft.com/Files.ReadWrite.All offline_access",
    state: state,
  });

  return `${MICROSOFT_AUTH_URL}/${config.tenantId}/oauth2/v2.0/authorize?${params.toString()}`;
}

/**
 * Exchange authorization code for access token
 */
export async function exchangeCodeForToken(
  config: SharePointOAuthConfig,
  code: string
): Promise<TokenResponse> {
  const params = new URLSearchParams({
    client_id: config.clientId,
    client_secret: config.clientSecret,
    code: code,
    redirect_uri: config.redirectUri,
    grant_type: "authorization_code",
    scope: "https://graph.microsoft.com/Sites.ReadWrite.All https://graph.microsoft.com/Files.ReadWrite.All offline_access",
  });

  const response = await fetch(`${MICROSOFT_AUTH_URL}/${config.tenantId}/oauth2/v2.0/token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params.toString(),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Token exchange failed: ${error}`);
  }

  return response.json();
}

/**
 * Refresh access token using refresh token
 */
export async function refreshAccessToken(
  config: SharePointOAuthConfig,
  refreshToken: string
): Promise<TokenResponse> {
  const params = new URLSearchParams({
    client_id: config.clientId,
    client_secret: config.clientSecret,
    refresh_token: refreshToken,
    grant_type: "refresh_token",
    scope: "https://graph.microsoft.com/Sites.ReadWrite.All https://graph.microsoft.com/Files.ReadWrite.All offline_access",
  });

  const response = await fetch(`${MICROSOFT_AUTH_URL}/${config.tenantId}/oauth2/v2.0/token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params.toString(),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Token refresh failed: ${error}`);
  }

  return response.json();
}

/**
 * Save OAuth tokens to database
 */
export async function saveTokens(
  userId: number,
  accessToken: string,
  refreshToken: string,
  expiresIn: number
): Promise<void> {
  const expiresAt = new Date(Date.now() + expiresIn * 1000);

  await db
    .update(externalIntegrations)
    .set({
      accessToken: accessToken,
      refreshToken: refreshToken,
      tokenExpiresAt: expiresAt,
      status: "connected",
      lastError: null,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(externalIntegrations.userId, userId),
        eq(externalIntegrations.integrationType, "sharepoint")
      )
    );
}

/**
 * Get valid access token (refresh if needed)
 */
export async function getValidAccessToken(
  userId: number,
  config: SharePointOAuthConfig
): Promise<string | null> {
  const integrations = await db
    .select()
    .from(externalIntegrations)
    .where(
      and(
        eq(externalIntegrations.userId, userId),
        eq(externalIntegrations.integrationType, "sharepoint")
      )
    )
    .limit(1);

  if (integrations.length === 0) {
    return null;
  }

  const integration = integrations[0];

  if (!integration.accessToken || !integration.refreshToken) {
    return null;
  }

  // Check if token is expired (with 5 minute buffer)
  const now = new Date();
  const expiresAt = integration.tokenExpiresAt;
  const bufferMs = 5 * 60 * 1000;

  if (expiresAt && expiresAt.getTime() - bufferMs > now.getTime()) {
    // Token is still valid
    return integration.accessToken;
  }

  // Token expired, refresh it
  try {
    const newTokens = await refreshAccessToken(config, integration.refreshToken);
    await saveTokens(userId, newTokens.access_token, newTokens.refresh_token, newTokens.expires_in);
    return newTokens.access_token;
  } catch (error) {
    console.error("Failed to refresh SharePoint token:", error);
    
    // Mark integration as needing re-authentication
    await db
      .update(externalIntegrations)
      .set({
        status: "error",
        lastError: "Token refresh failed - please re-authenticate",
        updatedAt: new Date(),
      })
      .where(eq(externalIntegrations.id, integration.id));

    return null;
  }
}

/**
 * Get SharePoint sites accessible to the user
 */
export async function getSites(accessToken: string): Promise<SharePointSite[]> {
  const response = await fetch(`${MICROSOFT_GRAPH_URL}/sites?search=*`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to get sites: ${response.statusText}`);
  }

  const data = await response.json();
  return data.value.map((site: any) => ({
    id: site.id,
    name: site.name,
    displayName: site.displayName,
    webUrl: site.webUrl,
  }));
}

/**
 * Get document libraries in a site
 */
export async function getDocumentLibraries(
  accessToken: string,
  siteId: string
): Promise<SharePointLibrary[]> {
  const response = await fetch(`${MICROSOFT_GRAPH_URL}/sites/${siteId}/drives`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to get libraries: ${response.statusText}`);
  }

  const data = await response.json();
  return data.value.map((drive: any) => ({
    id: drive.id,
    name: drive.name,
    webUrl: drive.webUrl,
  }));
}

/**
 * Get files in a document library
 */
export async function getFiles(
  accessToken: string,
  siteId: string,
  driveId: string,
  folderId?: string
): Promise<SharePointFile[]> {
  const path = folderId
    ? `${MICROSOFT_GRAPH_URL}/sites/${siteId}/drives/${driveId}/items/${folderId}/children`
    : `${MICROSOFT_GRAPH_URL}/sites/${siteId}/drives/${driveId}/root/children`;

  const response = await fetch(path, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to get files: ${response.statusText}`);
  }

  const data = await response.json();
  return data.value
    .filter((item: any) => item.file) // Only files, not folders
    .map((file: any) => ({
      id: file.id,
      name: file.name,
      webUrl: file.webUrl,
      size: file.size,
      createdDateTime: file.createdDateTime,
      lastModifiedDateTime: file.lastModifiedDateTime,
    }));
}

/**
 * Upload a file to SharePoint
 */
export async function uploadFile(
  accessToken: string,
  siteId: string,
  driveId: string,
  fileName: string,
  content: Uint8Array,
  folderId?: string
): Promise<SharePointFile> {
  const path = folderId
    ? `${MICROSOFT_GRAPH_URL}/sites/${siteId}/drives/${driveId}/items/${folderId}:/${fileName}:/content`
    : `${MICROSOFT_GRAPH_URL}/sites/${siteId}/drives/${driveId}/root:/${fileName}:/content`;

  const response = await fetch(path, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/octet-stream",
    },
    body: content as unknown as BodyInit,
  });

  if (!response.ok) {
    throw new Error(`Failed to upload file: ${response.statusText}`);
  }

  const file = await response.json();
  return {
    id: file.id,
    name: file.name,
    webUrl: file.webUrl,
    size: file.size,
    createdDateTime: file.createdDateTime,
    lastModifiedDateTime: file.lastModifiedDateTime,
  };
}

/**
 * Create a folder in SharePoint
 */
export async function createFolder(
  accessToken: string,
  siteId: string,
  driveId: string,
  folderName: string,
  parentFolderId?: string
): Promise<{ id: string; name: string; webUrl: string }> {
  const path = parentFolderId
    ? `${MICROSOFT_GRAPH_URL}/sites/${siteId}/drives/${driveId}/items/${parentFolderId}/children`
    : `${MICROSOFT_GRAPH_URL}/sites/${siteId}/drives/${driveId}/root/children`;

  const response = await fetch(path, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name: folderName,
      folder: {},
      "@microsoft.graph.conflictBehavior": "rename",
    }),
  });

  if (!response.ok) {
    throw new Error(`Failed to create folder: ${response.statusText}`);
  }

  const folder = await response.json();
  return {
    id: folder.id,
    name: folder.name,
    webUrl: folder.webUrl,
  };
}

/**
 * Delete a file or folder from SharePoint
 */
export async function deleteItem(
  accessToken: string,
  siteId: string,
  driveId: string,
  itemId: string
): Promise<void> {
  const response = await fetch(
    `${MICROSOFT_GRAPH_URL}/sites/${siteId}/drives/${driveId}/items/${itemId}`,
    {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!response.ok && response.status !== 204) {
    throw new Error(`Failed to delete item: ${response.statusText}`);
  }
}
