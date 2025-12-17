/**
 * RealityGuardian - Ensures 100% Reality-Based Operation
 * 
 * This module prevents simulation and ensures all AGI operations
 * are based on real data sources, with complete auditability.
 */

import { db } from '../db';
import { learningJournal } from '../../drizzle/schema';

// ============================================================================
// Types & Interfaces
// ============================================================================

export type DataSourceType = 
  | 'google_search_console'
  | 'crm_api'
  | 'analytics_logs'
  | 'audit_trail'
  | 'brand_monitoring'
  | 'stripe_api'
  | 'database'
  | 'external_api';

export type ValidationAction = 
  | 'approve'
  | 'reject'
  | 'quarantine'
  | 'escalate'
  | 'log';

export interface DataSource {
  id: string;
  type: DataSourceType;
  name: string;
  apiEndpoint?: string;
  isReal: boolean;
  isSimulated: boolean;
  lastValidated: Date;
  validationStatus: 'valid' | 'invalid' | 'pending';
}

export interface ValidationRule {
  id: string;
  name: string;
  description: string;
  check: (data: any) => boolean;
  action: ValidationAction;
  severity: 'critical' | 'high' | 'medium' | 'low';
}

export interface ValidationResult {
  passed: boolean;
  action: ValidationAction;
  violations: string[];
  timestamp: Date;
  dataSourceId: string;
}

// ============================================================================
// Reality Guardian Core
// ============================================================================

class RealityGuardianCore {
  private validationRules: ValidationRule[] = [];
  private registeredDataSources: Map<string, DataSource> = new Map();
  private auditLog: any[] = [];

  constructor() {
    this.initializeValidationRules();
  }

  /**
   * Initialize core validation rules
   */
  private initializeValidationRules() {
    this.validationRules = [
      // Rule 1: No Simulated Data Sources
      {
        id: 'no-simulation',
        name: 'No Simulated Data Sources',
        description: 'Prevents use of simulated or mock data sources',
        check: (dataSource: DataSource) => !dataSource.isSimulated,
        action: 'reject',
        severity: 'critical',
      },

      // Rule 2: Real API Endpoints Only
      {
        id: 'real-api-only',
        name: 'Real API Endpoints Only',
        description: 'Ensures all data comes from real external APIs',
        check: (dataSource: DataSource) => {
          if (!dataSource.apiEndpoint) return false;
          // Check if endpoint is not localhost or mock
          const url = dataSource.apiEndpoint.toLowerCase();
          return !url.includes('localhost') && 
                 !url.includes('127.0.0.1') && 
                 !url.includes('mock') &&
                 !url.includes('fake');
        },
        action: 'reject',
        severity: 'critical',
      },

      // Rule 3: Data Freshness Check
      {
        id: 'data-freshness',
        name: 'Data Freshness Check',
        description: 'Ensures data is recent and not stale',
        check: (dataSource: DataSource) => {
          const hoursSinceValidation = (Date.now() - dataSource.lastValidated.getTime()) / (1000 * 60 * 60);
          return hoursSinceValidation < 24; // Data must be < 24 hours old
        },
        action: 'quarantine',
        severity: 'high',
      },

      // Rule 4: Audit Trail Required
      {
        id: 'audit-trail-required',
        name: 'Audit Trail Required',
        description: 'All operations must have audit trail',
        check: (operation: any) => {
          return operation.auditTrailId !== undefined && operation.auditTrailId !== null;
        },
        action: 'escalate',
        severity: 'high',
      },

      // Rule 5: No Hardcoded Values
      {
        id: 'no-hardcoded-values',
        name: 'No Hardcoded Values',
        description: 'Prevents use of hardcoded or static data',
        check: (data: any) => {
          // Check if data is dynamic (has timestamp, source, etc.)
          return data.timestamp !== undefined && data.source !== undefined;
        },
        action: 'reject',
        severity: 'medium',
      },
    ];
  }

  /**
   * Register a data source for validation
   */
  registerDataSource(dataSource: DataSource): void {
    this.registeredDataSources.set(dataSource.id, dataSource);
    this.logAudit('data_source_registered', { dataSourceId: dataSource.id, type: dataSource.type });
  }

  /**
   * Validate a data source against all rules
   */
  validateDataSource(dataSourceId: string): ValidationResult {
    const dataSource = this.registeredDataSources.get(dataSourceId);
    
    if (!dataSource) {
      return {
        passed: false,
        action: 'reject',
        violations: ['Data source not registered'],
        timestamp: new Date(),
        dataSourceId,
      };
    }

    const violations: string[] = [];
    let highestSeverityAction: ValidationAction = 'approve';

    // Run all validation rules
    for (const rule of this.validationRules) {
      if (!rule.check(dataSource)) {
        violations.push(`${rule.name}: ${rule.description}`);
        
        // Escalate action based on severity
        if (rule.severity === 'critical') {
          highestSeverityAction = 'reject';
        } else if (rule.severity === 'high' && highestSeverityAction !== 'reject') {
          highestSeverityAction = rule.action;
        }
      }
    }

    const result: ValidationResult = {
      passed: violations.length === 0,
      action: violations.length === 0 ? 'approve' : highestSeverityAction,
      violations,
      timestamp: new Date(),
      dataSourceId,
    };

    // Log validation result
    this.logAudit('validation_performed', {
      dataSourceId,
      passed: result.passed,
      action: result.action,
      violationCount: violations.length,
    });

    return result;
  }

  /**
   * Validate an AGI operation before execution
   */
  async validateOperation(operation: {
    type: string;
    dataSourceIds: string[];
    payload: any;
    agiHeadId?: string;
  }): Promise<ValidationResult> {
    const violations: string[] = [];

    // Validate all data sources
    for (const dataSourceId of operation.dataSourceIds) {
      const result = this.validateDataSource(dataSourceId);
      if (!result.passed) {
        violations.push(...result.violations);
      }
    }

    // Check for audit trail
    if (!operation.payload.auditTrailId) {
      violations.push('Audit Trail Required: Operation must have audit trail ID');
    }

    // Check for simulation flags
    if (operation.payload.isSimulated || operation.payload.isMock) {
      violations.push('No Simulated Data Sources: Operation contains simulated data');
    }

    const result: ValidationResult = {
      passed: violations.length === 0,
      action: violations.length === 0 ? 'approve' : 'reject',
      violations,
      timestamp: new Date(),
      dataSourceId: operation.dataSourceIds.join(','),
    };

    // Log to database
    await this.logToDatabase('operation_validation', {
      operationType: operation.type,
      agiHeadId: operation.agiHeadId,
      passed: result.passed,
      violations: violations.join('; '),
    });

    return result;
  }

  /**
   * Get reality compliance score (0-100)
   */
  getRealityComplianceScore(): number {
    const totalSources = this.registeredDataSources.size;
    if (totalSources === 0) return 0;

    let validSources = 0;
    this.registeredDataSources.forEach((source) => {
      const result = this.validateDataSource(source.id);
      if (result.passed) validSources++;
    });

    return Math.round((validSources / totalSources) * 100);
  }

  /**
   * Get all violations in the last 24 hours
   */
  getRecentViolations(hours: number = 24): any[] {
    const cutoff = Date.now() - (hours * 60 * 60 * 1000);
    return this.auditLog.filter(entry => 
      entry.timestamp > cutoff && 
      entry.eventType === 'validation_performed' &&
      !entry.data.passed
    );
  }

  /**
   * Log audit event
   */
  private logAudit(eventType: string, data: any): void {
    this.auditLog.push({
      timestamp: Date.now(),
      eventType,
      data,
    });

    // Keep only last 1000 entries in memory
    if (this.auditLog.length > 1000) {
      this.auditLog = this.auditLog.slice(-1000);
    }
  }

  /**
   * Log to database for permanent audit trail
   */
  private async logToDatabase(eventType: string, data: any): Promise<void> {
    try {
      await db.insert(learningJournal).values({
        event: `reality_guardian_${eventType}`,
        category: 'system',
        description: `RealityGuardian: ${eventType}`,
        insights: JSON.stringify(data),
        impact: data.passed ? 'positive' : 'negative',
        success: data.passed || false,
        metrics: JSON.stringify({
          eventType,
          timestamp: new Date().toISOString(),
        }),
      });
    } catch (error) {
      console.error('[RealityGuardian] Failed to log to database:', error);
    }
  }

  /**
   * Get system status
   */
  getStatus() {
    return {
      totalDataSources: this.registeredDataSources.size,
      realityComplianceScore: this.getRealityComplianceScore(),
      validationRules: this.validationRules.length,
      recentViolations: this.getRecentViolations(24).length,
      auditLogSize: this.auditLog.length,
    };
  }
}

// ============================================================================
// Singleton Instance
// ============================================================================

export const realityGuardian = new RealityGuardianCore();

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Register common data sources
 */
export function registerCommonDataSources() {
  // Google Search Console
  realityGuardian.registerDataSource({
    id: 'google-search-console',
    type: 'google_search_console',
    name: 'Google Search Console API',
    apiEndpoint: 'https://searchconsole.googleapis.com/v1',
    isReal: true,
    isSimulated: false,
    lastValidated: new Date(),
    validationStatus: 'valid',
  });

  // Stripe API
  realityGuardian.registerDataSource({
    id: 'stripe-api',
    type: 'stripe_api',
    name: 'Stripe Payment API',
    apiEndpoint: 'https://api.stripe.com/v1',
    isReal: true,
    isSimulated: false,
    lastValidated: new Date(),
    validationStatus: 'valid',
  });

  // Database (real)
  realityGuardian.registerDataSource({
    id: 'database',
    type: 'database',
    name: 'Production Database',
    isReal: true,
    isSimulated: false,
    lastValidated: new Date(),
    validationStatus: 'valid',
  });
}

// Auto-register common sources on import
registerCommonDataSources();
