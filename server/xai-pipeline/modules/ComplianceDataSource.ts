/**
 * XAI Datenpipeline - Compliance Data Source Module
 * 
 * Beispiel-Modul: Lädt Compliance-Daten aus der Datenbank
 */

import type { PipelineModule, ModuleConfig, PipelineData, XAIExplanation } from '../types';
import * as db from '../../db';

export class ComplianceDataSource implements PipelineModule {
  readonly config: ModuleConfig = {
    id: 'compliance-data-source',
    name: 'Compliance Data Source',
    type: 'source',
    version: '1.0.0',
    enabled: true,
    config: {},
  };

  async initialize(config: Record<string, any>): Promise<void> {
    this.config.config = config;
    console.log(`[ComplianceDataSource] Initialized with config:`, config);
  }

  async process(data: PipelineData): Promise<PipelineData> {
    // Extract user ID from input
    const userId = data.payload.userId;
    
    if (!userId) {
      throw new Error('userId is required in payload');
    }

    // Load compliance stats from database
    const stats = await db.getUserComplianceStats(userId);
    const systems = await db.getUserAiSystems(userId);

    return {
      ...data,
      payload: {
        userId,
        complianceStats: stats,
        aiSystems: systems,
        loadedAt: new Date().toISOString(),
      },
      metadata: {
        ...data.metadata,
        source: 'database',
        recordCount: systems.length,
      },
    };
  }

  async validate(data: PipelineData): Promise<boolean> {
    return !!data.payload.userId;
  }

  async explain(data: PipelineData): Promise<XAIExplanation> {
    return {
      decision: 'Load compliance data from database',
      confidence: 1.0,
      factors: [
        {
          factor: 'User ID',
          impact: 1.0,
          description: `Loading data for user ${data.payload.userId}`,
        },
      ],
    };
  }

  async destroy(): Promise<void> {
    console.log('[ComplianceDataSource] Destroyed');
  }

  async healthCheck(): Promise<{ healthy: boolean; message?: string }> {
    try {
      // Check database connection
      const dbInstance = await db.getDb();
      if (!dbInstance) {
        return { healthy: false, message: 'Database connection failed' };
      }
      return { healthy: true };
    } catch (error) {
      return {
        healthy: false,
        message: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }
}
