/**
 * XAI Datenpipeline - Module Registry
 * 
 * Zentrale Registry für dynamisches Modul-Management
 */

import type { ModuleRegistry as IModuleRegistry, PipelineModule, ModuleConfig } from './types';

export class ModuleRegistry implements IModuleRegistry {
  private modules: Map<string, PipelineModule> = new Map();
  private static instance: ModuleRegistry;

  private constructor() {}

  /**
   * Get singleton instance
   */
  static getInstance(): ModuleRegistry {
    if (!ModuleRegistry.instance) {
      ModuleRegistry.instance = new ModuleRegistry();
    }
    return ModuleRegistry.instance;
  }

  /**
   * Register a new module
   */
  register(module: PipelineModule): void {
    const { id, name, version } = module.config;
    
    if (this.modules.has(id)) {
      throw new Error(`Module with ID "${id}" is already registered`);
    }

    // Validate dependencies
    if (module.config.dependencies) {
      for (const depId of module.config.dependencies) {
        if (!this.modules.has(depId)) {
          throw new Error(`Dependency "${depId}" not found for module "${id}"`);
        }
      }
    }

    this.modules.set(id, module);
    console.log(`[ModuleRegistry] Registered module: ${name} (${id}) v${version}`);
  }

  /**
   * Unregister a module
   */
  unregister(moduleId: string): void {
    const module = this.modules.get(moduleId);
    if (!module) {
      throw new Error(`Module "${moduleId}" not found`);
    }

    // Check if other modules depend on this one
    for (const [id, mod] of Array.from(this.modules.entries())) {
      if (mod.config.dependencies?.includes(moduleId)) {
        throw new Error(
          `Cannot unregister module "${moduleId}": module "${id}" depends on it`
        );
      }
    }

    this.modules.delete(moduleId);
    console.log(`[ModuleRegistry] Unregistered module: ${moduleId}`);
  }

  /**
   * Get module by ID
   */
  get(moduleId: string): PipelineModule | undefined {
    return this.modules.get(moduleId);
  }

  /**
   * List all registered modules
   */
  list(): ModuleConfig[] {
    return Array.from(this.modules.values()).map((module) => module.config);
  }

  /**
   * Check if module exists
   */
  has(moduleId: string): boolean {
    return this.modules.has(moduleId);
  }

  /**
   * Get modules by type
   */
  getByType(type: ModuleConfig['type']): PipelineModule[] {
    return Array.from(this.modules.values()).filter(
      (module) => module.config.type === type
    );
  }

  /**
   * Enable/disable module
   */
  setEnabled(moduleId: string, enabled: boolean): void {
    const module = this.modules.get(moduleId);
    if (!module) {
      throw new Error(`Module "${moduleId}" not found`);
    }
    module.config.enabled = enabled;
    console.log(`[ModuleRegistry] Module "${moduleId}" ${enabled ? 'enabled' : 'disabled'}`);
  }

  /**
   * Health check for all modules
   */
  async healthCheckAll(): Promise<Record<string, { healthy: boolean; message?: string }>> {
    const results: Record<string, { healthy: boolean; message?: string }> = {};
    
    for (const [id, module] of Array.from(this.modules.entries())) {
      try {
        results[id] = await module.healthCheck();
      } catch (error) {
        results[id] = {
          healthy: false,
          message: error instanceof Error ? error.message : 'Unknown error',
        };
      }
    }
    
    return results;
  }

  /**
   * Clear all modules (for testing)
   */
  clear(): void {
    this.modules.clear();
    console.log('[ModuleRegistry] Cleared all modules');
  }
}

// Export singleton instance
export const moduleRegistry = ModuleRegistry.getInstance();
