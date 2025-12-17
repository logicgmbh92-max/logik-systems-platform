/**
 * Intercom Live Chat Helper
 * 
 * User-Identifikation und Custom-Attributes für personalisierten Support.
 */

// Extend Window interface for Intercom
declare global {
  interface Window {
    Intercom?: (...args: any[]) => void;
    intercomSettings?: any;
  }
}

/**
 * Check if Intercom is loaded
 */
function isIntercomLoaded(): boolean {
  return typeof window !== 'undefined' && typeof window.Intercom === 'function';
}

/**
 * Boot Intercom (initialize)
 */
export function bootIntercom() {
  if (!isIntercomLoaded()) return;
  
  window.Intercom!('boot', {
    app_id: import.meta.env.VITE_INTERCOM_APP_ID,
  });
}

/**
 * Identify user in Intercom
 */
export function identifyUser(user: {
  userId: string;
  email?: string;
  name?: string;
  role?: string;
  subscriptionPlan?: string;
  createdAt?: number;
}) {
  if (!isIntercomLoaded()) return;
  
  window.Intercom!('update', {
    user_id: user.userId,
    email: user.email,
    name: user.name,
    created_at: user.createdAt || Math.floor(Date.now() / 1000),
    // Custom attributes
    role: user.role,
    subscription_plan: user.subscriptionPlan,
  });
}

/**
 * Update user attributes
 */
export function updateUserAttributes(attributes: Record<string, any>) {
  if (!isIntercomLoaded()) return;
  
  window.Intercom!('update', attributes);
}

/**
 * Track event in Intercom
 */
export function trackIntercomEvent(eventName: string, metadata?: Record<string, any>) {
  if (!isIntercomLoaded()) return;
  
  window.Intercom!('trackEvent', eventName, metadata);
}

/**
 * Show Intercom messenger
 */
export function showIntercom() {
  if (!isIntercomLoaded()) return;
  
  window.Intercom!('show');
}

/**
 * Hide Intercom messenger
 */
export function hideIntercom() {
  if (!isIntercomLoaded()) return;
  
  window.Intercom!('hide');
}

/**
 * Shutdown Intercom (on logout)
 */
export function shutdownIntercom() {
  if (!isIntercomLoaded()) return;
  
  window.Intercom!('shutdown');
}

/**
 * Show new message composer
 */
export function showNewMessage(prePopulatedMessage?: string) {
  if (!isIntercomLoaded()) return;
  
  if (prePopulatedMessage) {
    window.Intercom!('showNewMessage', prePopulatedMessage);
  } else {
    window.Intercom!('showNewMessage');
  }
}

/**
 * Update unread count badge
 */
export function onUnreadCountChange(callback: (unreadCount: number) => void) {
  if (!isIntercomLoaded()) return;
  
  window.Intercom!('onUnreadCountChange', callback);
}
