/**
 * XAI Datenpipeline - Type Definitions
 * 
 * Modulare Architektur für dynamische Pipeline-Erweiterung
 */

export type ModuleType = 'source' | 'transformer' | 'processor' | 'sink' | 'analyzer';

export type DataFormat = 'json' | 'csv' | 'xml' | 'binary' | 'stream';

export interface PipelineData {
  id: string;
  timestamp: number;
  format: DataFormat;
  payload: any;
  metadata: Record<string, any>;
  trace: PipelineTrace[];
}

export interface PipelineTrace {
  moduleId: string;
  moduleName: string;
  timestamp: number;
  duration: number;
  input: any;
  output: any;
  explanation?: XAIExplanation;
}

export interface XAIExplanation {
  decision: string;
  confidence: number;
  factors: Array<{
    factor: string;
    impact: number;
    description: string;
  }>;
  alternatives?: Array<{
    decision: string;
    confidence: number;
    reason: string;
  }>;
}

export interface ModuleConfig {
  id: string;
  name: string;
  type: ModuleType;
  version: string;
  enabled: boolean;
  config: Record<string, any>;
  dependencies?: string[];
}

export interface PipelineModule {
  readonly config: ModuleConfig;
  
  /**
   * Initialize module with configuration
   */
  initialize(config: Record<string, any>): Promise<void>;
  
  /**
   * Process data through the module
   */
  process(data: PipelineData): Promise<PipelineData>;
  
  /**
   * Validate input data
   */
  validate(data: PipelineData): Promise<boolean>;
  
  /**
   * Get XAI explanation for processing decision
   */
  explain(data: PipelineData): Promise<XAIExplanation>;
  
  /**
   * Cleanup resources
   */
  destroy(): Promise<void>;
  
  /**
   * Health check
   */
  healthCheck(): Promise<{
    healthy: boolean;
    message?: string;
  }>;
}

export interface PipelineDefinition {
  id: string;
  name: string;
  description: string;
  modules: string[]; // Module IDs in execution order
  config: {
    parallelism?: number;
    timeout?: number;
    retryPolicy?: {
      maxRetries: number;
      backoff: 'linear' | 'exponential';
    };
    errorHandling?: 'stop' | 'skip' | 'retry';
  };
}

export interface PipelineExecution {
  id: string;
  pipelineId: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  startTime: number;
  endTime?: number;
  data: PipelineData;
  trace: PipelineTrace[];
  error?: {
    moduleId: string;
    message: string;
    stack?: string;
  };
}

export interface ModuleRegistry {
  /**
   * Register a new module
   */
  register(module: PipelineModule): void;
  
  /**
   * Unregister a module
   */
  unregister(moduleId: string): void;
  
  /**
   * Get module by ID
   */
  get(moduleId: string): PipelineModule | undefined;
  
  /**
   * List all registered modules
   */
  list(): ModuleConfig[];
  
  /**
   * Check if module exists
   */
  has(moduleId: string): boolean;
}

export interface PipelineOrchestrator {
  /**
   * Create a new pipeline
   */
  createPipeline(definition: PipelineDefinition): Promise<void>;
  
  /**
   * Execute a pipeline
   */
  execute(pipelineId: string, data: PipelineData): Promise<PipelineExecution>;
  
  /**
   * Get pipeline execution status
   */
  getExecution(executionId: string): Promise<PipelineExecution | null>;
  
  /**
   * List all pipelines
   */
  listPipelines(): Promise<PipelineDefinition[]>;
  
  /**
   * Delete a pipeline
   */
  deletePipeline(pipelineId: string): Promise<void>;
}
