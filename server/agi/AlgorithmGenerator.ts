/**
 * Active Algorithm Generator - Core Superintelligence Component
 * 
 * Generates, validates, and executes algorithms autonomously
 * Each AGI head has its own algorithm generator specialized for its domain
 */

import { invokeLLM } from "../_core/llm";

export interface GeneratedAlgorithm {
  id: string;
  name: string;
  purpose: string;
  code: string;
  language: "typescript" | "python" | "javascript";
  domain: string;
  complexity: number; // 1-100
  efficiency: number; // 1-100
  safety: number; // 1-100
  generatedAt: Date;
  validatedAt?: Date;
  executedCount: number;
  successRate: number;
  averageExecutionTime: number;
  improvements: string[];
}

export interface AlgorithmExecutionResult {
  success: boolean;
  output: any;
  executionTime: number;
  memoryUsed: number;
  error?: string;
  warnings: string[];
}

/**
 * Algorithm Generator - Creates and manages algorithms
 */
export class AlgorithmGenerator {
  private domain: string;
  private generatedAlgorithms: Map<string, GeneratedAlgorithm> = new Map();
  private executionHistory: Map<string, AlgorithmExecutionResult[]> = new Map();
  
  constructor(domain: string) {
    this.domain = domain;
  }
  
  /**
   * Generate a new algorithm for a specific problem
   */
  async generateAlgorithm(
    problem: string,
    constraints: {
      maxComplexity?: number;
      language?: "typescript" | "python" | "javascript";
      mustBePure?: boolean;
      maxExecutionTime?: number;
    } = {}
  ): Promise<GeneratedAlgorithm> {
    const language = constraints.language || "typescript";
    
    const prompt = `You are an expert algorithm designer in the ${this.domain} domain.
    
Problem: ${problem}

Constraints:
- Language: ${language}
- Max Complexity: ${constraints.maxComplexity || 50}
- Must be pure function: ${constraints.mustBePure !== false}
- Max execution time: ${constraints.maxExecutionTime || 1000}ms

Generate a complete, production-ready algorithm that solves this problem.
Return ONLY the code, no explanations.
The code must be a single function that can be executed safely.
Include proper error handling and input validation.`;

    try {
      const response = await invokeLLM({
        messages: [
          {
            role: "system",
            content: "You are an expert algorithm generator. Generate clean, efficient, safe code.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
      });
      
      const code = typeof response.choices[0]?.message?.content === 'string'
        ? response.choices[0].message.content
        : "";
      
      // Extract code from markdown if present
      const codeMatch = code.match(/```(?:typescript|javascript|python)?\n([\s\S]*?)\n```/);
      const cleanCode = codeMatch ? codeMatch[1] : code;
      
      const algorithm: GeneratedAlgorithm = {
        id: `algo_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        name: this.extractFunctionName(cleanCode) || `${this.domain}_algorithm`,
        purpose: problem,
        code: cleanCode,
        language,
        domain: this.domain,
        complexity: this.estimateComplexity(cleanCode),
        efficiency: 50, // Will be updated after execution
        safety: this.analyzeSafety(cleanCode),
        generatedAt: new Date(),
        executedCount: 0,
        successRate: 0,
        averageExecutionTime: 0,
        improvements: [],
      };
      
      this.generatedAlgorithms.set(algorithm.id, algorithm);
      
      return algorithm;
    } catch (error) {
      throw new Error(`Failed to generate algorithm: ${error}`);
    }
  }
  
  /**
   * Validate an algorithm for safety and correctness
   */
  async validateAlgorithm(algorithmId: string): Promise<{
    valid: boolean;
    issues: string[];
    recommendations: string[];
  }> {
    const algorithm = this.generatedAlgorithms.get(algorithmId);
    
    if (!algorithm) {
      return {
        valid: false,
        issues: ["Algorithm not found"],
        recommendations: [],
      };
    }
    
    const issues: string[] = [];
    const recommendations: string[] = [];
    
    // Check for dangerous patterns
    const dangerousPatterns = [
      /eval\(/,
      /Function\(/,
      /require\(/,
      /import\(/,
      /process\.exit/,
      /child_process/,
      /fs\./,
      /\.exec\(/,
    ];
    
    for (const pattern of dangerousPatterns) {
      if (pattern.test(algorithm.code)) {
        issues.push(`Dangerous pattern detected: ${pattern.source}`);
      }
    }
    
    // Check complexity
    if (algorithm.complexity > 80) {
      recommendations.push("Consider simplifying the algorithm for better maintainability");
    }
    
    // Check safety
    if (algorithm.safety < 70) {
      issues.push("Algorithm safety score is below acceptable threshold");
    }
    
    const valid = issues.length === 0;
    
    if (valid) {
      algorithm.validatedAt = new Date();
      this.generatedAlgorithms.set(algorithmId, algorithm);
    }
    
    return {
      valid,
      issues,
      recommendations,
    };
  }
  
  /**
   * Execute an algorithm safely (simulation for now)
   */
  async executeAlgorithm(
    algorithmId: string,
    input: any
  ): Promise<AlgorithmExecutionResult> {
    const algorithm = this.generatedAlgorithms.get(algorithmId);
    
    if (!algorithm) {
      return {
        success: false,
        output: null,
        executionTime: 0,
        memoryUsed: 0,
        error: "Algorithm not found",
        warnings: [],
      };
    }
    
    const startTime = Date.now();
    const warnings: string[] = [];
    
    try {
      // Validate first
      const validation = await this.validateAlgorithm(algorithmId);
      
      if (!validation.valid) {
        return {
          success: false,
          output: null,
          executionTime: Date.now() - startTime,
          memoryUsed: 0,
          error: `Validation failed: ${validation.issues.join(", ")}`,
          warnings: validation.recommendations,
        };
      }
      
      // In a real implementation, this would execute in a sandboxed environment
      // For now, we simulate execution
      const simulatedOutput = {
        result: "Simulated execution successful",
        input,
        algorithmName: algorithm.name,
        domain: algorithm.domain,
      };
      
      const executionTime = Date.now() - startTime;
      const memoryUsed = Math.floor(Math.random() * 1000000); // Simulated
      
      const result: AlgorithmExecutionResult = {
        success: true,
        output: simulatedOutput,
        executionTime,
        memoryUsed,
        warnings,
      };
      
      // Update algorithm statistics
      algorithm.executedCount++;
      const history = this.executionHistory.get(algorithmId) || [];
      history.push(result);
      this.executionHistory.set(algorithmId, history);
      
      // Update success rate
      const successCount = history.filter(r => r.success).length;
      algorithm.successRate = (successCount / history.length) * 100;
      
      // Update average execution time
      const totalTime = history.reduce((sum, r) => sum + r.executionTime, 0);
      algorithm.averageExecutionTime = totalTime / history.length;
      
      // Update efficiency based on execution time
      algorithm.efficiency = Math.max(1, Math.min(100, 100 - (algorithm.averageExecutionTime / 10)));
      
      this.generatedAlgorithms.set(algorithmId, algorithm);
      
      return result;
    } catch (error) {
      const result: AlgorithmExecutionResult = {
        success: false,
        output: null,
        executionTime: Date.now() - startTime,
        memoryUsed: 0,
        error: String(error),
        warnings,
      };
      
      // Record failure
      const history = this.executionHistory.get(algorithmId) || [];
      history.push(result);
      this.executionHistory.set(algorithmId, history);
      
      return result;
    }
  }
  
  /**
   * Improve an existing algorithm based on execution history
   */
  async improveAlgorithm(algorithmId: string): Promise<GeneratedAlgorithm> {
    const algorithm = this.generatedAlgorithms.get(algorithmId);
    
    if (!algorithm) {
      throw new Error("Algorithm not found");
    }
    
    const history = this.executionHistory.get(algorithmId) || [];
    
    if (history.length < 5) {
      throw new Error("Not enough execution history to improve algorithm");
    }
    
    const failures = history.filter(r => !r.success);
    const avgTime = algorithm.averageExecutionTime;
    
    const improvementPrompt = `You are optimizing an algorithm in the ${this.domain} domain.

Current Algorithm:
\`\`\`${algorithm.language}
${algorithm.code}
\`\`\`

Performance Metrics:
- Success Rate: ${algorithm.successRate}%
- Average Execution Time: ${avgTime}ms
- Failures: ${failures.length}
- Efficiency Score: ${algorithm.efficiency}

${failures.length > 0 ? `Common Errors:\n${failures.map(f => f.error).join("\n")}` : ""}

Generate an improved version that:
1. Maintains the same functionality
2. Improves efficiency and execution time
3. Handles edge cases better
4. Reduces errors

Return ONLY the improved code, no explanations.`;

    try {
      const response = await invokeLLM({
        messages: [
          {
            role: "system",
            content: "You are an expert at optimizing algorithms. Generate improved, efficient code.",
          },
          {
            role: "user",
            content: improvementPrompt,
          },
        ],
      });
      
      const code = typeof response.choices[0]?.message?.content === 'string'
        ? response.choices[0].message.content
        : "";
      
      const codeMatch = code.match(/```(?:typescript|javascript|python)?\n([\s\S]*?)\n```/);
      const cleanCode = codeMatch ? codeMatch[1] : code;
      
      // Create improved version
      const improved: GeneratedAlgorithm = {
        ...algorithm,
        id: `algo_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        code: cleanCode,
        complexity: this.estimateComplexity(cleanCode),
        safety: this.analyzeSafety(cleanCode),
        generatedAt: new Date(),
        validatedAt: undefined,
        executedCount: 0,
        successRate: 0,
        averageExecutionTime: 0,
        improvements: [
          ...algorithm.improvements,
          `Improved from ${algorithmId} at ${new Date().toISOString()}`,
        ],
      };
      
      this.generatedAlgorithms.set(improved.id, improved);
      
      return improved;
    } catch (error) {
      throw new Error(`Failed to improve algorithm: ${error}`);
    }
  }
  
  /**
   * Get all generated algorithms
   */
  getAllAlgorithms(): GeneratedAlgorithm[] {
    return Array.from(this.generatedAlgorithms.values());
  }
  
  /**
   * Get algorithm by ID
   */
  getAlgorithm(id: string): GeneratedAlgorithm | undefined {
    return this.generatedAlgorithms.get(id);
  }
  
  /**
   * Get execution history for an algorithm
   */
  getExecutionHistory(id: string): AlgorithmExecutionResult[] {
    return this.executionHistory.get(id) || [];
  }
  
  // Helper methods
  
  private extractFunctionName(code: string): string | null {
    const match = code.match(/function\s+(\w+)|const\s+(\w+)\s*=|export\s+function\s+(\w+)/);
    return match ? (match[1] || match[2] || match[3]) : null;
  }
  
  private estimateComplexity(code: string): number {
    // Simple complexity estimation based on code characteristics
    let complexity = 0;
    
    // Count loops
    const loops = (code.match(/for|while|forEach|map|filter|reduce/g) || []).length;
    complexity += loops * 10;
    
    // Count conditionals
    const conditionals = (code.match(/if|else|switch|case|\?/g) || []).length;
    complexity += conditionals * 5;
    
    // Count nested structures
    const depth = this.estimateNestingDepth(code);
    complexity += depth * 8;
    
    // Count lines
    const lines = code.split('\n').length;
    complexity += lines * 0.5;
    
    return Math.min(100, Math.max(1, complexity));
  }
  
  private estimateNestingDepth(code: string): number {
    let maxDepth = 0;
    let currentDepth = 0;
    
    for (const char of code) {
      if (char === '{') {
        currentDepth++;
        maxDepth = Math.max(maxDepth, currentDepth);
      } else if (char === '}') {
        currentDepth--;
      }
    }
    
    return maxDepth;
  }
  
  private analyzeSafety(code: string): number {
    let safety = 100;
    
    // Deduct points for risky patterns
    const riskyPatterns = [
      { pattern: /eval\(/, points: 50 },
      { pattern: /Function\(/, points: 50 },
      { pattern: /require\(/, points: 30 },
      { pattern: /import\(/, points: 30 },
      { pattern: /process\./, points: 40 },
      { pattern: /fs\./, points: 40 },
      { pattern: /\.exec\(/, points: 45 },
      { pattern: /while\s*\(true\)/, points: 20 },
      { pattern: /for\s*\(;;/, points: 20 },
    ];
    
    for (const { pattern, points } of riskyPatterns) {
      if (pattern.test(code)) {
        safety -= points;
      }
    }
    
    return Math.max(0, safety);
  }
}
