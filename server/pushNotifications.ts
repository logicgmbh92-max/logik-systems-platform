/**
 * Server-Side Push Notification Service
 * Uses web-push for VAPID-based push notifications
 */

import webpush from 'web-push';
import { db } from './db';
import { pushSubscriptions } from '../drizzle/schema';
import { eq, and } from 'drizzle-orm';

// Initialize web-push with VAPID keys
const VAPID_PUBLIC_KEY = process.env.VAPID_PUBLIC_KEY;
const VAPID_PRIVATE_KEY = process.env.VAPID_PRIVATE_KEY;
const VAPID_SUBJECT = process.env.VAPID_SUBJECT || 'mailto:noreply@logik-systems.com';

// Only initialize if keys are configured
if (VAPID_PUBLIC_KEY && VAPID_PRIVATE_KEY) {
  try {
    webpush.setVapidDetails(VAPID_SUBJECT, VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY);
    console.log('[PushNotifications] VAPID keys configured');
  } catch (error) {
    console.warn('[PushNotifications] Invalid VAPID keys - push notifications disabled:', error);
  }
} else {
  console.warn('[PushNotifications] VAPID keys not configured - push notifications disabled');
}

// Notification types
export type NotificationType = 
  | 'compliance_alert'
  | 'risk_change'
  | 'regulation_update'
  | 'system_status'
  | 'subscription_update';

export interface PushNotificationPayload {
  type: NotificationType;
  title: string;
  body: string;
  url?: string;
  data?: Record<string, unknown>;
}

// Save push subscription
export async function saveSubscription(
  userId: number,
  subscription: webpush.PushSubscription
): Promise<void> {
  const endpoint = subscription.endpoint;
  const keys = subscription.keys as { p256dh: string; auth: string };

  // Check if subscription already exists
  const existing = await db
    .select()
    .from(pushSubscriptions)
    .where(eq(pushSubscriptions.endpoint, endpoint))
    .limit(1);

  if (existing.length > 0) {
    // Update existing subscription
    await db
      .update(pushSubscriptions)
      .set({
        p256dh: keys.p256dh,
        auth: keys.auth,
        updatedAt: new Date(),
      })
      .where(eq(pushSubscriptions.endpoint, endpoint));
  } else {
    // Create new subscription
    await db.insert(pushSubscriptions).values({
      userId,
      endpoint,
      p256dh: keys.p256dh,
      auth: keys.auth,
    });
  }
}

// Remove push subscription
export async function removeSubscription(endpoint: string): Promise<void> {
  await db
    .delete(pushSubscriptions)
    .where(eq(pushSubscriptions.endpoint, endpoint));
}

// Get user's subscriptions
export async function getUserSubscriptions(userId: number) {
  return db
    .select()
    .from(pushSubscriptions)
    .where(eq(pushSubscriptions.userId, userId));
}

// Send push notification to a single subscription
async function sendToSubscription(
  subscription: {
    endpoint: string;
    p256dh: string;
    auth: string;
  },
  payload: PushNotificationPayload
): Promise<boolean> {
  if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY) {
    console.warn('[PushNotifications] Cannot send - VAPID keys not configured');
    return false;
  }

  const pushSubscription: webpush.PushSubscription = {
    endpoint: subscription.endpoint,
    keys: {
      p256dh: subscription.p256dh,
      auth: subscription.auth,
    },
  };

  try {
    await webpush.sendNotification(
      pushSubscription,
      JSON.stringify(payload)
    );
    return true;
  } catch (error: unknown) {
    const webPushError = error as { statusCode?: number };
    console.error('[PushNotifications] Send failed:', error);
    
    // If subscription is invalid, remove it
    if (webPushError.statusCode === 410 || webPushError.statusCode === 404) {
      await removeSubscription(subscription.endpoint);
    }
    return false;
  }
}

// Send push notification to a user
export async function sendToUser(
  userId: number,
  payload: PushNotificationPayload
): Promise<{ sent: number; failed: number }> {
  const subscriptions = await getUserSubscriptions(userId);
  
  let sent = 0;
  let failed = 0;

  for (const sub of subscriptions) {
    const success = await sendToSubscription(sub, payload);
    if (success) {
      sent++;
    } else {
      failed++;
    }
  }

  return { sent, failed };
}

// Send push notification to all users
export async function sendToAll(
  payload: PushNotificationPayload
): Promise<{ sent: number; failed: number }> {
  const allSubscriptions = await db.select().from(pushSubscriptions);
  
  let sent = 0;
  let failed = 0;

  for (const sub of allSubscriptions) {
    const success = await sendToSubscription(sub, payload);
    if (success) {
      sent++;
    } else {
      failed++;
    }
  }

  return { sent, failed };
}

// Helper functions for specific notification types
export async function sendComplianceAlert(
  userId: number,
  systemName: string,
  issue: string,
  url?: string
): Promise<void> {
  await sendToUser(userId, {
    type: 'compliance_alert',
    title: '⚠️ Compliance-Warnung',
    body: `${systemName}: ${issue}`,
    url: url || '/dashboard',
  });
}

export async function sendRiskChangeNotification(
  userId: number,
  systemName: string,
  oldRisk: string,
  newRisk: string,
  url?: string
): Promise<void> {
  await sendToUser(userId, {
    type: 'risk_change',
    title: '📊 Risikostufe geändert',
    body: `${systemName}: ${oldRisk} → ${newRisk}`,
    url: url || '/dashboard/systems',
  });
}

export async function sendRegulationUpdate(
  title: string,
  description: string,
  url?: string
): Promise<void> {
  await sendToAll({
    type: 'regulation_update',
    title: '📜 Regulierungs-Update',
    body: `${title}: ${description}`,
    url: url || '/dashboard/regulations',
  });
}

export async function sendSubscriptionUpdate(
  userId: number,
  message: string,
  url?: string
): Promise<void> {
  await sendToUser(userId, {
    type: 'subscription_update',
    title: '💳 Abonnement-Update',
    body: message,
    url: url || '/dashboard/settings',
  });
}

// Get VAPID public key for client
export function getVapidPublicKey(): string | null {
  return VAPID_PUBLIC_KEY || null;
}
