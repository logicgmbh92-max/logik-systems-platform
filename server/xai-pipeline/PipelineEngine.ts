/**
 * XAI Datenpipeline - Pipeline Engine
 * 
 * Stream-Processing-Engine für modulare Datenverarbeitung
 */

import type {
  PipelineData,
  PipelineTrace,
  PipelineModule,
  PipelineDefinition,
  PipelineExecution,
} from './types';
import { moduleRegistry } from './ModuleRegistry';
import { randomUUID } from 'crypto';

export class PipelineEngine {
  private pipelines: Map<string, PipelineDefinition> = new Map();
  private executions: Map<string, PipelineExecution> = new Map();
  private static instance: PipelineEngine;

  private constructor() {}

  /**
   * Get singleton instance
   */
  static getInstance(): PipelineEngine {
    if (!PipelineEngine.instance) {
      PipelineEngine.instance = new PipelineEngine();
    }
    return PipelineEngine.instance;
  }

  /**
   * Create a new pipeline
   */
  async createPipeline(definition: PipelineDefinition): Promise<void> {
    // Validate all modules exist
    for (const moduleId of definition.modules) {
      if (!moduleRegistry.has(moduleId)) {
        throw new Error(`Module "${moduleId}" not found in registry`);
      }
    }

    this.pipelines.set(definition.id, definition);
    console.log(`[PipelineEngine] Created pipeline: ${definition.name} (${definition.id})`);
  }

  /**
   * Execute a pipeline
   */
  async execute(pipelineId: string, inputData: PipelineData): Promise<PipelineExecution> {
    const pipeline = this.pipelines.get(pipelineId);
    if (!pipeline) {
      throw new Error(`Pipeline "${pipelineId}" not found`);
    }

    const executionId = randomUUID();
    const execution: PipelineExecution = {
      id: executionId,
      pipelineId,
      status: 'pending',
      startTime: Date.now(),
      data: inputData,
      trace: [],
    };

    this.executions.set(executionId, execution);

    try {
      execution.status = 'running';
      
      let currentData = inputData;
      
      // Execute modules in sequence
      for (const moduleId of pipeline.modules) {
        const module = moduleRegistry.get(moduleId);
        if (!module) {
          throw new Error(`Module "${moduleId}" not found`);
        }

        if (!module.config.enabled) {
          console.log(`[PipelineEngine] Skipping disabled module: ${moduleId}`);
          continue;
        }

        const startTime = Date.now();
        
        // Validate input
        const isValid = await module.validate(currentData);
        if (!isValid) {
          throw new Error(`Validation failed for module "${moduleId}"`);
        }

        // Process data
        const outputData = await this.executeWithRetry(
          module,
          currentData,
          pipeline.config.retryPolicy
        );

        // Get XAI explanation
        const explanation = await module.explain(currentData);

        // Record trace
        const trace: PipelineTrace = {
          moduleId,
          moduleName: module.config.name,
          timestamp: startTime,
          duration: Date.now() - startTime,
          input: currentData.payload,
          output: outputData.payload,
          explanation,
        };

        execution.trace.push(trace);
        currentData = outputData;
      }

      execution.data = currentData;
      execution.status = 'completed';
      execution.endTime = Date.now();

      console.log(
        `[PipelineEngine] Pipeline "${pipelineId}" completed in ${execution.endTime - execution.startTime}ms`
      );
    } catch (error) {
      execution.status = 'failed';
      execution.endTime = Date.now();
      execution.error = {
        moduleId: execution.trace[execution.trace.length - 1]?.moduleId || 'unknown',
        message: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
      };

      console.error(`[PipelineEngine] Pipeline "${pipelineId}" failed:`, error);
    }

    return execution;
  }

  /**
   * Execute module with retry logic
   */
  private async executeWithRetry(
    module: PipelineModule,
    data: PipelineData,
    retryPolicy?: PipelineDefinition['config']['retryPolicy']
  ): Promise<PipelineData> {
    const maxRetries = retryPolicy?.maxRetries || 0;
    const backoff = retryPolicy?.backoff || 'linear';

    let lastError: Error | null = null;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        return await module.process(data);
      } catch (error) {
        lastError = error instanceof Error ? error : new Error('Unknown error');
        
        if (attempt < maxRetries) {
          const delay = this.calculateBackoff(attempt, backoff);
          console.log(
            `[PipelineEngine] Retrying module "${module.config.id}" (attempt ${attempt + 1}/${maxRetries}) after ${delay}ms`
          );
          await this.sleep(delay);
        }
      }
    }

    throw lastError;
  }

  /**
   * Calculate backoff delay
   */
  private calculateBackoff(attempt: number, strategy: 'linear' | 'exponential'): number {
    if (strategy === 'exponential') {
      return Math.pow(2, attempt) * 1000; // 1s, 2s, 4s, 8s, ...
    }
    return (attempt + 1) * 1000; // 1s, 2s, 3s, 4s, ...
  }

  /**
   * Sleep helper
   */
  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Get pipeline execution
   */
  async getExecution(executionId: string): Promise<PipelineExecution | null> {
    return this.executions.get(executionId) || null;
  }

  /**
   * List all pipelines
   */
  async listPipelines(): Promise<PipelineDefinition[]> {
    return Array.from(this.pipelines.values());
  }

  /**
   * Delete a pipeline
   */
  async deletePipeline(pipelineId: string): Promise<void> {
    this.pipelines.delete(pipelineId);
    console.log(`[PipelineEngine] Deleted pipeline: ${pipelineId}`);
  }

  /**
   * Get pipeline statistics
   */
  async getStatistics(pipelineId: string): Promise<{
    totalExecutions: number;
    successfulExecutions: number;
    failedExecutions: number;
    averageDuration: number;
  }> {
    const executions = Array.from(this.executions.values()).filter(
      (exec) => exec.pipelineId === pipelineId
    );

    const successful = executions.filter((exec) => exec.status === 'completed');
    const failed = executions.filter((exec) => exec.status === 'failed');

    const totalDuration = successful.reduce(
      (sum, exec) => sum + ((exec.endTime || 0) - exec.startTime),
      0
    );

    return {
      totalExecutions: executions.length,
      successfulExecutions: successful.length,
      failedExecutions: failed.length,
      averageDuration: successful.length > 0 ? totalDuration / successful.length : 0,
    };
  }

  /**
   * Clear all executions (for testing)
   */
  clear(): void {
    this.pipelines.clear();
    this.executions.clear();
    console.log('[PipelineEngine] Cleared all pipelines and executions');
  }
}

// Export singleton instance
export const pipelineEngine = PipelineEngine.getInstance();
