/**
 * A/B Testing Engine for Win-Back Campaigns
 * 
 * Features:
 * - Create test variants (subject lines, discounts, timing)
 * - Track metrics (open rate, click rate, conversion rate)
 * - Statistical significance calculation
 * - Auto-select winning variant
 */

import { db } from './db';

// Test variant types
export type VariantType = 'subject_line' | 'discount' | 'timing' | 'content';

export interface TestVariant {
  id: string;
  name: string;
  type: VariantType;
  value: string | number;
  description: string;
}

export interface ABTest {
  id: string;
  name: string;
  description: string;
  type: VariantType;
  status: 'draft' | 'running' | 'paused' | 'completed';
  variants: TestVariant[];
  metrics: VariantMetrics[];
  startedAt?: Date;
  completedAt?: Date;
  winningVariantId?: string;
  sampleSize: number;
  confidenceLevel: number;
  createdAt: Date;
}

export interface VariantMetrics {
  variantId: string;
  sent: number;
  opened: number;
  clicked: number;
  converted: number;
  revenue: number;
  openRate: number;
  clickRate: number;
  conversionRate: number;
}

export interface ABTestSummary {
  totalTests: number;
  activeTests: number;
  completedTests: number;
  avgLift: number;
  bestPerformingVariant: string;
  totalRevenueLift: number;
}

// In-memory storage for tests
let abTests: ABTest[] = [];

// Pre-defined test templates
export const TEST_TEMPLATES = {
  subjectLines: [
    { name: 'Urgency', value: '⏰ Letzte Chance: Ihr exklusives Angebot läuft ab!' },
    { name: 'Personal', value: '{{name}}, wir vermissen Sie bei LOGIK SYSTEMS' },
    { name: 'Benefit', value: 'Sparen Sie 30% auf Ihre EU AI Act Compliance' },
    { name: 'Question', value: 'Bereit für stressfreie AI-Compliance?' },
    { name: 'FOMO', value: '500+ Unternehmen nutzen bereits LOGIK SYSTEMS' },
  ],
  discounts: [
    { name: '10% Rabatt', value: 10 },
    { name: '20% Rabatt', value: 20 },
    { name: '30% Rabatt', value: 30 },
    { name: '1 Monat gratis', value: 'free_month' },
    { name: '2 Monate gratis', value: 'two_free_months' },
  ],
  timing: [
    { name: 'Tag 1', value: 1 },
    { name: 'Tag 3', value: 3 },
    { name: 'Tag 7', value: 7 },
    { name: 'Tag 14', value: 14 },
    { name: 'Tag 21', value: 21 },
  ],
};

/**
 * Create a new A/B test
 */
export function createABTest(
  name: string,
  description: string,
  type: VariantType,
  variants: Omit<TestVariant, 'id'>[],
  sampleSize: number = 100,
  confidenceLevel: number = 95
): ABTest {
  console.log(`[ABTesting] Creating test: ${name}`);

  const test: ABTest = {
    id: `ab_${Date.now()}`,
    name,
    description,
    type,
    status: 'draft',
    variants: variants.map((v, i) => ({
      ...v,
      id: `var_${Date.now()}_${i}`,
    })),
    metrics: [],
    sampleSize,
    confidenceLevel,
    createdAt: new Date(),
  };

  // Initialize metrics for each variant
  test.metrics = test.variants.map(v => ({
    variantId: v.id,
    sent: 0,
    opened: 0,
    clicked: 0,
    converted: 0,
    revenue: 0,
    openRate: 0,
    clickRate: 0,
    conversionRate: 0,
  }));

  abTests.push(test);
  console.log(`[ABTesting] Test created with ${variants.length} variants`);
  return test;
}

/**
 * Start an A/B test
 */
export function startTest(testId: string): ABTest | null {
  const test = abTests.find(t => t.id === testId);
  if (!test) return null;

  test.status = 'running';
  test.startedAt = new Date();
  console.log(`[ABTesting] Test ${test.name} started`);
  return test;
}

/**
 * Pause an A/B test
 */
export function pauseTest(testId: string): ABTest | null {
  const test = abTests.find(t => t.id === testId);
  if (!test) return null;

  test.status = 'paused';
  console.log(`[ABTesting] Test ${test.name} paused`);
  return test;
}

/**
 * Record an event for a variant
 */
export function recordEvent(
  testId: string,
  variantId: string,
  event: 'sent' | 'opened' | 'clicked' | 'converted',
  revenue: number = 0
): boolean {
  const test = abTests.find(t => t.id === testId);
  if (!test) return false;

  const metrics = test.metrics.find(m => m.variantId === variantId);
  if (!metrics) return false;

  metrics[event]++;
  if (event === 'converted') {
    metrics.revenue += revenue;
  }

  // Recalculate rates
  metrics.openRate = metrics.sent > 0 ? (metrics.opened / metrics.sent) * 100 : 0;
  metrics.clickRate = metrics.opened > 0 ? (metrics.clicked / metrics.opened) * 100 : 0;
  metrics.conversionRate = metrics.sent > 0 ? (metrics.converted / metrics.sent) * 100 : 0;

  // Check if test should complete
  checkTestCompletion(test);

  return true;
}

/**
 * Get a random variant for assignment (weighted by sample needs)
 */
export function getVariantForAssignment(testId: string): TestVariant | null {
  const test = abTests.find(t => t.id === testId && t.status === 'running');
  if (!test) return null;

  // Simple random assignment
  const randomIndex = Math.floor(Math.random() * test.variants.length);
  return test.variants[randomIndex];
}

/**
 * Calculate statistical significance between two variants
 */
export function calculateSignificance(
  control: VariantMetrics,
  treatment: VariantMetrics
): { significant: boolean; confidence: number; lift: number } {
  if (control.sent < 30 || treatment.sent < 30) {
    return { significant: false, confidence: 0, lift: 0 };
  }

  const p1 = control.conversionRate / 100;
  const p2 = treatment.conversionRate / 100;
  const n1 = control.sent;
  const n2 = treatment.sent;

  // Pooled proportion
  const pPooled = (control.converted + treatment.converted) / (n1 + n2);
  
  // Standard error
  const se = Math.sqrt(pPooled * (1 - pPooled) * (1/n1 + 1/n2));
  
  // Z-score
  const z = se > 0 ? Math.abs(p2 - p1) / se : 0;
  
  // Convert z-score to confidence level (simplified)
  let confidence = 0;
  if (z >= 2.576) confidence = 99;
  else if (z >= 1.96) confidence = 95;
  else if (z >= 1.645) confidence = 90;
  else if (z >= 1.28) confidence = 80;
  else confidence = Math.min(z * 30, 79);

  const lift = p1 > 0 ? ((p2 - p1) / p1) * 100 : 0;

  return {
    significant: confidence >= 95,
    confidence: Math.round(confidence),
    lift: Math.round(lift * 10) / 10,
  };
}

/**
 * Check if test should be completed and select winner
 */
function checkTestCompletion(test: ABTest): void {
  const totalSent = test.metrics.reduce((sum, m) => sum + m.sent, 0);
  
  if (totalSent < test.sampleSize * test.variants.length) {
    return; // Not enough data yet
  }

  // Find best performing variant
  const sorted = [...test.metrics].sort((a, b) => b.conversionRate - a.conversionRate);
  const best = sorted[0];
  const control = test.metrics[0]; // First variant is control

  // Check significance
  const significance = calculateSignificance(control, best);
  
  if (significance.significant || totalSent >= test.sampleSize * test.variants.length * 2) {
    test.status = 'completed';
    test.completedAt = new Date();
    test.winningVariantId = best.variantId;
    console.log(`[ABTesting] Test ${test.name} completed. Winner: ${best.variantId}`);
  }
}

/**
 * Get all tests
 */
export function getAllTests(): ABTest[] {
  return [...abTests].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

/**
 * Get active tests
 */
export function getActiveTests(): ABTest[] {
  return abTests.filter(t => t.status === 'running');
}

/**
 * Get test by ID
 */
export function getTestById(testId: string): ABTest | null {
  return abTests.find(t => t.id === testId) || null;
}

/**
 * Get A/B testing summary
 */
export function getABTestSummary(): ABTestSummary {
  const completed = abTests.filter(t => t.status === 'completed');
  
  // Calculate average lift from completed tests
  let totalLift = 0;
  let totalRevenueLift = 0;
  let bestVariant = '';
  let bestConversion = 0;

  for (const test of completed) {
    if (test.winningVariantId) {
      const winner = test.metrics.find(m => m.variantId === test.winningVariantId);
      const control = test.metrics[0];
      
      if (winner && control) {
        const lift = control.conversionRate > 0 
          ? ((winner.conversionRate - control.conversionRate) / control.conversionRate) * 100 
          : 0;
        totalLift += lift;
        totalRevenueLift += winner.revenue - control.revenue;
        
        if (winner.conversionRate > bestConversion) {
          bestConversion = winner.conversionRate;
          const variant = test.variants.find(v => v.id === test.winningVariantId);
          bestVariant = variant?.name || '';
        }
      }
    }
  }

  return {
    totalTests: abTests.length,
    activeTests: abTests.filter(t => t.status === 'running').length,
    completedTests: completed.length,
    avgLift: completed.length > 0 ? Math.round(totalLift / completed.length * 10) / 10 : 0,
    bestPerformingVariant: bestVariant,
    totalRevenueLift: Math.round(totalRevenueLift),
  };
}

/**
 * Delete a test
 */
export function deleteTest(testId: string): boolean {
  const index = abTests.findIndex(t => t.id === testId);
  if (index === -1) return false;
  
  abTests.splice(index, 1);
  return true;
}

/**
 * Create a quick test from templates
 */
export function createQuickTest(
  type: 'subject_line' | 'discount',
  name: string
): ABTest {
  const templates = type === 'subject_line' 
    ? TEST_TEMPLATES.subjectLines 
    : TEST_TEMPLATES.discounts;

  const variants = templates.map(t => ({
    name: t.name,
    type: type === 'subject_line' ? 'subject_line' as VariantType : 'discount' as VariantType,
    value: t.value,
    description: `Test variant: ${t.name}`,
  }));

  return createABTest(
    name,
    `Quick ${type} test`,
    type === 'subject_line' ? 'subject_line' : 'discount',
    variants
  );
}

console.log('[ABTesting] A/B Testing Engine initialized');
