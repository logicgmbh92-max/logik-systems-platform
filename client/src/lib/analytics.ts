/**
 * Google Analytics 4 Helper
 * 
 * Tracking-Funktionen für User-Behavior und Conversion-Events.
 */

// Extend Window interface for gtag
declare global {
  interface Window {
    gtag?: (...args: any[]) => void;
    dataLayer?: any[];
  }
}

/**
 * Check if GA4 is loaded
 */
function isGA4Loaded(): boolean {
  return typeof window !== 'undefined' && typeof window.gtag === 'function';
}

/**
 * Track page view
 */
export function trackPageView(path: string, title?: string) {
  if (!isGA4Loaded()) return;
  
  window.gtag!('event', 'page_view', {
    page_path: path,
    page_title: title || document.title,
  });
}

/**
 * Track user registration (conversion event)
 */
export function trackRegistration(userId: string, method: 'oauth' | 'email' = 'oauth') {
  if (!isGA4Loaded()) return;
  
  window.gtag!('event', 'sign_up', {
    method,
    user_id: userId,
  });
  
  // Also track as conversion
  window.gtag!('event', 'conversion', {
    send_to: import.meta.env.VITE_GA4_MEASUREMENT_ID,
    event_category: 'engagement',
    event_label: 'user_registration',
    value: 1,
  });
}

/**
 * Track subscription purchase (conversion event)
 */
export function trackSubscriptionPurchase(params: {
  transactionId: string;
  value: number;
  currency: string;
  planName: string;
  planInterval: 'month' | 'year';
}) {
  if (!isGA4Loaded()) return;
  
  // E-commerce purchase event
  window.gtag!('event', 'purchase', {
    transaction_id: params.transactionId,
    value: params.value,
    currency: params.currency,
    items: [{
      item_id: params.planName.toLowerCase().replace(/\s+/g, '_'),
      item_name: params.planName,
      item_category: 'subscription',
      item_variant: params.planInterval,
      price: params.value,
      quantity: 1,
    }],
  });
  
  // Also track as conversion
  window.gtag!('event', 'conversion', {
    send_to: import.meta.env.VITE_GA4_MEASUREMENT_ID,
    event_category: 'ecommerce',
    event_label: `subscription_${params.planInterval}`,
    value: params.value,
    currency: params.currency,
  });
}

/**
 * Track checkout start
 */
export function trackCheckoutStart(params: {
  planName: string;
  value: number;
  currency: string;
}) {
  if (!isGA4Loaded()) return;
  
  window.gtag!('event', 'begin_checkout', {
    currency: params.currency,
    value: params.value,
    items: [{
      item_id: params.planName.toLowerCase().replace(/\s+/g, '_'),
      item_name: params.planName,
      item_category: 'subscription',
      price: params.value,
      quantity: 1,
    }],
  });
}

/**
 * Track LinkedIn Ads conversion
 */
export function trackLinkedInConversion(conversionId: string, data?: { value?: number; currency?: string }) {
  if (typeof window !== 'undefined' && (window as any).lintrk) {
    (window as any).lintrk('track', { conversion_id: conversionId, ...data });
  }
  
  // Also track in GA4
  trackEvent(`linkedin_${conversionId}`, data);
}

/**
 * Track custom event
 */
export function trackEvent(eventName: string, params?: Record<string, any>) {
  if (!isGA4Loaded()) return;
  
  window.gtag!('event', eventName, params);
}

/**
 * Set user properties
 */
export function setUserProperties(properties: {
  userId?: string;
  userRole?: string;
  subscriptionPlan?: string;
  [key: string]: any;
}) {
  if (!isGA4Loaded()) return;
  
  if (properties.userId) {
    window.gtag!('set', 'user_id', properties.userId);
  }
  
  window.gtag!('set', 'user_properties', {
    role: properties.userRole,
    subscription_plan: properties.subscriptionPlan,
    ...properties,
  });
}

/**
 * Track AI system creation
 */
export function trackAISystemCreation(riskLevel: string) {
  trackEvent('ai_system_created', {
    event_category: 'engagement',
    event_label: `risk_${riskLevel}`,
    risk_level: riskLevel,
  });
}

/**
 * Track compliance check
 */
export function trackComplianceCheck(systemId: string, status: 'compliant' | 'non_compliant') {
  trackEvent('compliance_check', {
    event_category: 'engagement',
    event_label: status,
    system_id: systemId,
    status,
  });
}

/**
 * Track document generation
 */
export function trackDocumentGeneration(documentType: string) {
  trackEvent('document_generated', {
    event_category: 'engagement',
    event_label: documentType,
    document_type: documentType,
  });
}

/**
 * Track search
 */
export function trackSearch(searchTerm: string) {
  trackEvent('search', {
    search_term: searchTerm,
  });
}

/**
 * Track outbound link click
 */
export function trackOutboundLink(url: string, label?: string) {
  trackEvent('click', {
    event_category: 'outbound',
    event_label: label || url,
    link_url: url,
  });
}

/**
 * Track error
 */
export function trackError(error: string, fatal: boolean = false) {
  trackEvent('exception', {
    description: error,
    fatal,
  });
}
