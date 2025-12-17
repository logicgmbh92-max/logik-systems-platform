import { z } from 'zod';
import { router, adminProcedure } from './_core/trpc';

// Mock validation functions - replace with real API calls in production
async function testSearchConsoleConnection(credentials: Record<string, string>): Promise<{ success: boolean; message: string }> {
  const apiKey = credentials.GOOGLE_SEARCH_CONSOLE_API_KEY;
  const property = credentials.GOOGLE_SEARCH_CONSOLE_PROPERTY;

  if (!apiKey || !property) {
    return { success: false, message: 'Missing API key or property URL' };
  }

  // In production, make actual API call to Google Search Console
  // For now, just validate format
  if (!apiKey.startsWith('AIza')) {
    return { success: false, message: 'Invalid API key format' };
  }

  if (!property.startsWith('http')) {
    return { success: false, message: 'Invalid property URL format' };
  }

  return { success: true, message: 'Search Console connection successful' };
}

async function testCRMConnection(credentials: Record<string, string>): Promise<{ success: boolean; message: string }> {
  const crmType = credentials.CRM_TYPE;
  const apiKey = credentials.CRM_API_KEY;

  if (!crmType || !apiKey) {
    return { success: false, message: 'Missing CRM type or API key' };
  }

  if (!['hubspot', 'pipedrive'].includes(crmType.toLowerCase())) {
    return { success: false, message: 'Invalid CRM type. Must be "hubspot" or "pipedrive"' };
  }

  // In production, make actual API call to CRM
  // For now, just validate format
  if (apiKey.length < 10) {
    return { success: false, message: 'Invalid API key format' };
  }

  return { success: true, message: `${crmType} connection successful` };
}

async function testAnalyticsConnection(credentials: Record<string, string>): Promise<{ success: boolean; message: string }> {
  const propertyId = credentials.GA4_PROPERTY_ID;
  const serviceAccountJson = credentials.GA4_SERVICE_ACCOUNT_JSON;

  if (!propertyId || !serviceAccountJson) {
    return { success: false, message: 'Missing property ID or service account JSON' };
  }

  // Validate JSON format
  try {
    const parsed = JSON.parse(serviceAccountJson);
    if (parsed.type !== 'service_account') {
      return { success: false, message: 'Invalid service account JSON format' };
    }
  } catch (error) {
    return { success: false, message: 'Invalid JSON format' };
  }

  // In production, make actual API call to GA4
  return { success: true, message: 'Google Analytics 4 connection successful' };
}

export const apiCredentialsRouter = router({
  // Admin-only procedures for API credential management
  saveCredentials: adminProcedure
    .input(
      z.object({
        group: z.string(),
        credentials: z.record(z.string()),
      })
    )
    .mutation(({ input }) => {
      const { group, credentials } = input;

      // In production, encrypt credentials before storing
      // For now, store in environment variables or secure storage
      
      // Store credentials securely (implementation depends on your infrastructure)
      // This is a placeholder - in production, use proper secret management
      console.log(`[APICredentials] Saving ${group} credentials:`, Object.keys(credentials));

      return {
        success: true,
        group,
        message: `${group} credentials saved successfully`,
      };
    }),

  testCredentials: adminProcedure
    .input(
      z.object({
        group: z.string(),
        credentials: z.record(z.string()),
      })
    )
    .mutation(async ({ input }) => {
      const { group, credentials } = input;

      // Cast credentials to Record<string, string>
      const creds = credentials as Record<string, string>;

      let result: { success: boolean; message: string };

      switch (group) {
        case 'search-console':
          result = await testSearchConsoleConnection(creds);
          break;
        case 'crm':
          result = await testCRMConnection(creds);
          break;
        case 'analytics':
          result = await testAnalyticsConnection(creds);
          break;
        default:
          result = { success: false, message: 'Unknown credential group' };
      }

      console.log(`[APICredentials] Test ${group}:`, result);
      return result;
    }),

  getCredentials: adminProcedure
    .input(z.object({ group: z.string() }))
    .query(async ({ input }) => {
      const { group } = input;

      // In production, retrieve encrypted credentials from secure storage
      // For now, return empty credentials
      return {
        group,
        credentials: {},
        configured: false,
      };
    }),

  getAllCredentials: adminProcedure.query(async () => {
    // Return status of all credential groups
    return {
      'search-console': { configured: false, tested: false },
      'crm': { configured: false, tested: false },
      'analytics': { configured: false, tested: false },
    };
  }),
});
