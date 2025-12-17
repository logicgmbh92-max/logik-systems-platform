/**
 * XAI Datenpipeline - Module Initialization
 * 
 * Registriert alle verfügbaren Module beim Start
 */

import { moduleRegistry } from './ModuleRegistry';
import { pipelineEngine } from './PipelineEngine';
import { ComplianceDataSource } from './modules/ComplianceDataSource';
import { RiskAnalyzer } from './modules/RiskAnalyzer';
import { ComplianceRecommender } from './modules/ComplianceRecommender';
import { WebhookSink } from './modules/WebhookSink';
import { RiskTrendPredictor } from './modules/RiskTrendPredictor';

/**
 * Initialize all XAI Pipeline modules
 */
export async function initializeXAIPipeline(): Promise<void> {
  console.log('[XAI Pipeline] Initializing modules...');

  // Register modules
  const dataSource = new ComplianceDataSource();
  await dataSource.initialize({});
  moduleRegistry.register(dataSource);

  const riskAnalyzer = new RiskAnalyzer();
  await riskAnalyzer.initialize({});
  moduleRegistry.register(riskAnalyzer);

  const recommender = new ComplianceRecommender();
  await recommender.initialize({});
  moduleRegistry.register(recommender);

  const webhookSink = new WebhookSink();
  await webhookSink.initialize({
    triggers: {
      onCritical: true,
      onHigh: true,
      onMedium: false,
      onLow: false,
    },
  });
  moduleRegistry.register(webhookSink);

  const riskPredictor = new RiskTrendPredictor();
  await riskPredictor.initialize({});
  moduleRegistry.register(riskPredictor);

  // Create default compliance analysis pipeline
  await pipelineEngine.createPipeline({
    id: 'compliance-analysis',
    name: 'Compliance Analysis Pipeline',
    description: 'Analyzes user compliance data and generates recommendations',
    modules: ['compliance-data-source', 'risk-analyzer', 'compliance-recommender'],
    config: {
      timeout: 30000, // 30 seconds
      retryPolicy: {
        maxRetries: 2,
        backoff: 'exponential',
      },
      errorHandling: 'stop',
    },
  });

  console.log('[XAI Pipeline] Initialized successfully');
  console.log(`[XAI Pipeline] Registered modules: ${moduleRegistry.list().length}`);
  console.log(`[XAI Pipeline] Available pipelines: ${(await pipelineEngine.listPipelines()).length}`);
}

/**
 * Cleanup XAI Pipeline resources
 */
export async function shutdownXAIPipeline(): Promise<void> {
  console.log('[XAI Pipeline] Shutting down...');
  
  // Cleanup all modules
  for (const config of moduleRegistry.list()) {
    const module = moduleRegistry.get(config.id);
    if (module) {
      await module.destroy();
    }
  }
  
  moduleRegistry.clear();
  pipelineEngine.clear();
  
  console.log('[XAI Pipeline] Shutdown complete');
}
