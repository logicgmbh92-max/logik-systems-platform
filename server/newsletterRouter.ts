/**
 * Newsletter Router
 * 
 * Mailchimp-Integration für Newsletter-Anmeldungen.
 */

import { router, publicProcedure } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";

// Mailchimp API-Konfiguration
const MAILCHIMP_API_KEY = process.env.MAILCHIMP_API_KEY || '';
const MAILCHIMP_SERVER_PREFIX = process.env.MAILCHIMP_SERVER_PREFIX || ''; // z.B. "us1"
const MAILCHIMP_AUDIENCE_ID = process.env.MAILCHIMP_AUDIENCE_ID || '';

/**
 * Subscribe email to Mailchimp audience
 */
async function subscribeToMailchimp(email: string): Promise<void> {
  if (!MAILCHIMP_API_KEY || !MAILCHIMP_SERVER_PREFIX || !MAILCHIMP_AUDIENCE_ID) {
    throw new TRPCError({
      code: 'INTERNAL_SERVER_ERROR',
      message: 'Mailchimp not configured. Please add MAILCHIMP_API_KEY, MAILCHIMP_SERVER_PREFIX, and MAILCHIMP_AUDIENCE_ID to environment variables.',
    });
  }

  const url = `https://${MAILCHIMP_SERVER_PREFIX}.api.mailchimp.com/3.0/lists/${MAILCHIMP_AUDIENCE_ID}/members`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${MAILCHIMP_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email_address: email,
      status: 'pending', // Double-Opt-In (requires confirmation)
      tags: ['Website Signup'],
    }),
  });

  if (!response.ok) {
    const error = await response.json();
    
    // Handle already subscribed
    if (error.title === 'Member Exists') {
      throw new TRPCError({
        code: 'BAD_REQUEST',
        message: 'Diese E-Mail-Adresse ist bereits angemeldet.',
      });
    }

    throw new TRPCError({
      code: 'INTERNAL_SERVER_ERROR',
      message: error.detail || 'Fehler bei der Anmeldung. Bitte versuchen Sie es später erneut.',
    });
  }
}

export const newsletterRouter = router({
  /**
   * Subscribe to newsletter
   */
  subscribe: publicProcedure
    .input(z.object({
      email: z.string().email('Ungültige E-Mail-Adresse'),
    }))
    .mutation(async ({ input }) => {
      await subscribeToMailchimp(input.email);
      
      return {
        success: true,
        message: 'Bitte bestätigen Sie Ihre E-Mail-Adresse, um die Anmeldung abzuschließen.',
      };
    }),
});
