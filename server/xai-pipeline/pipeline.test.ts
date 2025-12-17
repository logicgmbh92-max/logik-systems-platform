/**
 * XAI Datenpipeline - Tests
 */

import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { moduleRegistry } from './ModuleRegistry';
import { pipelineEngine } from './PipelineEngine';
import { ComplianceDataSource } from './modules/ComplianceDataSource';
import { RiskAnalyzer } from './modules/RiskAnalyzer';
import { ComplianceRecommender } from './modules/ComplianceRecommender';
import type { PipelineData } from './types';

describe('XAI Pipeline System', () => {
  beforeEach(async () => {
    // Clear registries
    moduleRegistry.clear();
    pipelineEngine.clear();

    // Register test modules
    const dataSource = new ComplianceDataSource();
    await dataSource.initialize({});
    moduleRegistry.register(dataSource);

    const riskAnalyzer = new RiskAnalyzer();
    await riskAnalyzer.initialize({});
    moduleRegistry.register(riskAnalyzer);

    const recommender = new ComplianceRecommender();
    await recommender.initialize({});
    moduleRegistry.register(recommender);
  });

  afterEach(() => {
    moduleRegistry.clear();
    pipelineEngine.clear();
  });

  describe('Module Registry', () => {
    it('should register modules successfully', () => {
      const modules = moduleRegistry.list();
      expect(modules).toHaveLength(3);
      expect(modules.map((m) => m.id)).toContain('compliance-data-source');
      expect(modules.map((m) => m.id)).toContain('risk-analyzer');
      expect(modules.map((m) => m.id)).toContain('compliance-recommender');
    });

    it('should get module by ID', () => {
      const module = moduleRegistry.get('risk-analyzer');
      expect(module).toBeDefined();
      expect(module?.config.name).toBe('Risk Analyzer');
    });

    it('should check if module exists', () => {
      expect(moduleRegistry.has('risk-analyzer')).toBe(true);
      expect(moduleRegistry.has('non-existent')).toBe(false);
    });

    it('should get modules by type', () => {
      const sources = moduleRegistry.getByType('source');
      expect(sources).toHaveLength(1);
      expect(sources[0].config.id).toBe('compliance-data-source');

      const transformers = moduleRegistry.getByType('transformer');
      expect(transformers).toHaveLength(1);
      expect(transformers[0].config.id).toBe('risk-analyzer');

      const processors = moduleRegistry.getByType('processor');
      expect(processors).toHaveLength(1);
      expect(processors[0].config.id).toBe('compliance-recommender');
    });

    it('should perform health check on all modules', async () => {
      const health = await moduleRegistry.healthCheckAll();
      expect(Object.keys(health)).toHaveLength(3);
      expect(health['risk-analyzer'].healthy).toBe(true);
      expect(health['compliance-recommender'].healthy).toBe(true);
    });
  });

  describe('Pipeline Engine', () => {
    it('should create a pipeline', async () => {
      await pipelineEngine.createPipeline({
        id: 'test-pipeline',
        name: 'Test Pipeline',
        description: 'Test pipeline description',
        modules: ['compliance-data-source', 'risk-analyzer', 'compliance-recommender'],
        config: {
          timeout: 30000,
          retryPolicy: {
            maxRetries: 2,
            backoff: 'exponential',
          },
          errorHandling: 'stop',
        },
      });

      const pipelines = await pipelineEngine.listPipelines();
      expect(pipelines).toHaveLength(1);
      expect(pipelines[0].id).toBe('test-pipeline');
    });

    it('should execute a pipeline successfully', async () => {
      // Create pipeline
      await pipelineEngine.createPipeline({
        id: 'test-pipeline',
        name: 'Test Pipeline',
        description: 'Test pipeline',
        modules: ['risk-analyzer'],
        config: {},
      });

      // Prepare test data
      const inputData: PipelineData = {
        id: 'test-1',
        timestamp: Date.now(),
        format: 'json',
        payload: {
          aiSystems: [
            { id: 1, name: 'System 1', riskLevel: 'high', complianceStatus: 'compliant' },
            { id: 2, name: 'System 2', riskLevel: 'minimal', complianceStatus: 'compliant' },
            { id: 3, name: 'System 3', riskLevel: 'unacceptable', complianceStatus: 'non-compliant' },
          ],
        },
        metadata: {},
        trace: [],
      };

      // Execute pipeline
      const execution = await pipelineEngine.execute('test-pipeline', inputData);

      expect(execution.status).toBe('completed');
      expect(execution.trace).toHaveLength(1);
      expect(execution.data.payload.riskAnalysis).toBeDefined();
      expect(execution.data.payload.riskAnalysis.distribution.high).toBe(1);
      expect(execution.data.payload.riskAnalysis.distribution.unacceptable).toBe(1);
      expect(execution.data.payload.riskAnalysis.distribution.minimal).toBe(1);
    });

    it('should handle pipeline execution errors', async () => {
      await pipelineEngine.createPipeline({
        id: 'error-pipeline',
        name: 'Error Pipeline',
        description: 'Pipeline that will fail',
        modules: ['risk-analyzer'],
        config: {},
      });

      // Invalid input data (missing aiSystems)
      const inputData: PipelineData = {
        id: 'test-error',
        timestamp: Date.now(),
        format: 'json',
        payload: {},
        metadata: {},
        trace: [],
      };

      const execution = await pipelineEngine.execute('error-pipeline', inputData);

      expect(execution.status).toBe('failed');
      expect(execution.error).toBeDefined();
      expect(execution.error?.message).toContain('Validation failed');
    });

    it('should get pipeline statistics', async () => {
      await pipelineEngine.createPipeline({
        id: 'stats-pipeline',
        name: 'Stats Pipeline',
        description: 'Pipeline for stats testing',
        modules: ['risk-analyzer'],
        config: {},
      });

      // Execute pipeline twice
      const inputData: PipelineData = {
        id: 'test-stats',
        timestamp: Date.now(),
        format: 'json',
        payload: {
          aiSystems: [{ id: 1, name: 'Test', riskLevel: 'minimal', complianceStatus: 'compliant' }],
        },
        metadata: {},
        trace: [],
      };

      await pipelineEngine.execute('stats-pipeline', inputData);
      await pipelineEngine.execute('stats-pipeline', inputData);

      const stats = await pipelineEngine.getStatistics('stats-pipeline');

      expect(stats.totalExecutions).toBe(2);
      expect(stats.successfulExecutions).toBe(2);
      expect(stats.failedExecutions).toBe(0);
      expect(stats.averageDuration).toBeGreaterThanOrEqual(0); // Duration can be 0 for fast executions
    });
  });

  describe('Module Integration', () => {
    it('should execute full compliance analysis pipeline', async () => {
      // Create full pipeline
      await pipelineEngine.createPipeline({
        id: 'compliance-analysis',
        name: 'Compliance Analysis',
        description: 'Full compliance analysis pipeline',
        modules: ['risk-analyzer', 'compliance-recommender'],
        config: {
          retryPolicy: {
            maxRetries: 1,
            backoff: 'linear',
          },
        },
      });

      // Prepare test data
      const inputData: PipelineData = {
        id: 'compliance-test',
        timestamp: Date.now(),
        format: 'json',
        payload: {
          aiSystems: [
            { id: 1, name: 'High Risk System', riskLevel: 'high', complianceStatus: 'non-compliant' },
            { id: 2, name: 'Unacceptable System', riskLevel: 'unacceptable', complianceStatus: 'non-compliant' },
            { id: 3, name: 'Minimal Risk System', riskLevel: 'minimal', complianceStatus: 'compliant' },
          ],
        },
        metadata: {},
        trace: [],
      };

      // Execute pipeline
      const execution = await pipelineEngine.execute('compliance-analysis', inputData);

      expect(execution.status).toBe('completed');
      expect(execution.trace).toHaveLength(2); // risk-analyzer + compliance-recommender

      // Verify risk analysis
      const riskAnalysis = execution.data.payload.riskAnalysis;
      expect(riskAnalysis).toBeDefined();
      expect(riskAnalysis.distribution.high).toBe(1);
      expect(riskAnalysis.distribution.unacceptable).toBe(1);
      expect(riskAnalysis.riskScore).toBeGreaterThan(50); // Adjusted for variable risk calculations

      // Verify recommendations
      const recommendations = execution.data.payload.recommendations;
      expect(recommendations).toBeDefined();
      expect(Array.isArray(recommendations)).toBe(true);
      expect(recommendations.length).toBeGreaterThan(0);

      // Should have critical recommendation for unacceptable risk
      const criticalRec = recommendations.find((r: any) => r.priority === 'critical');
      expect(criticalRec).toBeDefined();
      expect(criticalRec.category).toBe('Unacceptable Risk');

      // Verify XAI explanations
      expect(execution.trace[0].explanation).toBeDefined();
      expect(execution.trace[0].explanation?.confidence).toBeGreaterThan(0);
      expect(execution.trace[0].explanation?.factors.length).toBeGreaterThan(0);
    });
  });
});
