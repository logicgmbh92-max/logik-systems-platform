/**
 * XAI Datenpipeline - tRPC Router
 * 
 * API für Pipeline-Management und -Ausführung
 */

import { z } from 'zod';
import { publicProcedure, protectedProcedure, router } from './_core/trpc';
import { moduleRegistry } from './xai-pipeline/ModuleRegistry';
import { pipelineEngine } from './xai-pipeline/PipelineEngine';

export const xaiPipelineRouter = router({
  // List all registered modules
  listModules: publicProcedure.query(async () => {
    return moduleRegistry.list();
  }),

  // Get module health status
  moduleHealth: protectedProcedure.query(async () => {
    return await moduleRegistry.healthCheckAll();
  }),

  // Create a new pipeline
  createPipeline: protectedProcedure
    .input(
      z.object({
        id: z.string(),
        name: z.string(),
        description: z.string(),
        modules: z.array(z.string()),
        config: z.object({
          parallelism: z.number().optional(),
          timeout: z.number().optional(),
          retryPolicy: z
            .object({
              maxRetries: z.number(),
              backoff: z.enum(['linear', 'exponential']),
            })
            .optional(),
          errorHandling: z.enum(['stop', 'skip', 'retry']).optional(),
        }),
      })
    )
    .mutation(async (opts) => {
      await pipelineEngine.createPipeline(opts.input);
      return { success: true };
    }),

  // List all pipelines
  listPipelines: protectedProcedure.query(async () => {
    return await pipelineEngine.listPipelines();
  }),

  // Execute a pipeline
  executePipeline: protectedProcedure
    .input(
      z.object({
        pipelineId: z.string(),
        data: z.object({
          id: z.string(),
          timestamp: z.number(),
          format: z.enum(['json', 'csv', 'xml', 'binary', 'stream']),
          payload: z.any(),
          metadata: z.record(z.string(), z.any()),
        }),
      })
    )
    .mutation(async (opts) => {
      const execution = await pipelineEngine.execute(opts.input.pipelineId, {
        ...opts.input.data,
        trace: [],
      });
      return execution;
    }),

  // Get pipeline execution status
  getExecution: protectedProcedure
    .input(z.object({ executionId: z.string() }))
    .query(async (opts) => {
      return await pipelineEngine.getExecution(opts.input.executionId);
    }),

  // Get pipeline statistics
  getPipelineStats: protectedProcedure
    .input(z.object({ pipelineId: z.string() }))
    .query(async (opts) => {
      return await pipelineEngine.getStatistics(opts.input.pipelineId);
    }),

  // Delete a pipeline
  deletePipeline: protectedProcedure
    .input(z.object({ pipelineId: z.string() }))
    .mutation(async (opts) => {
      await pipelineEngine.deletePipeline(opts.input.pipelineId);
      return { success: true };
    }),
});
