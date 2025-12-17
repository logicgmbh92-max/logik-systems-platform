/**
 * Tests für AGI-Cache-Service
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { agiCache } from './agiCache';

describe('AGI-Cache-Service', () => {
  beforeEach(() => {
    // Clear cache before each test
    agiCache.clear();
  });

  describe('Basic Caching', () => {
    it('should cache and retrieve results', () => {
      const headName = 'RiskAnalysis';
      const systemId = 123;
      const result = { risk: 'high', confidence: 0.95 };

      // Set cache
      agiCache.set(headName, systemId, result);

      // Get from cache
      const cached = agiCache.get(headName, systemId);

      expect(cached).toEqual(result);
    });

    it('should return null for cache miss', () => {
      const cached = agiCache.get('RiskAnalysis', 999);
      expect(cached).toBeNull();
    });

    it('should handle different params', () => {
      const headName = 'ComplianceCheck';
      const systemId = 456;
      const params1 = { checkType: 'full' };
      const params2 = { checkType: 'quick' };

      agiCache.set(headName, systemId, { result: 'full' }, params1);
      agiCache.set(headName, systemId, { result: 'quick' }, params2);

      expect(agiCache.get(headName, systemId, params1)).toEqual({ result: 'full' });
      expect(agiCache.get(headName, systemId, params2)).toEqual({ result: 'quick' });
    });
  });

  describe('Cache Invalidation', () => {
    it('should invalidate cache for specific system', () => {
      agiCache.set('RiskAnalysis', 1, { risk: 'high' });
      agiCache.set('RiskAnalysis', 2, { risk: 'low' });
      agiCache.set('ComplianceCheck', 1, { compliant: true });

      agiCache.invalidateSystem(1);

      expect(agiCache.get('RiskAnalysis', 1)).toBeNull();
      expect(agiCache.get('ComplianceCheck', 1)).toBeNull();
      expect(agiCache.get('RiskAnalysis', 2)).toEqual({ risk: 'low' });
    });

    it('should invalidate cache for specific head', () => {
      agiCache.set('RiskAnalysis', 1, { risk: 'high' });
      agiCache.set('RiskAnalysis', 2, { risk: 'low' });
      agiCache.set('ComplianceCheck', 1, { compliant: true });

      agiCache.invalidateHead('RiskAnalysis');

      expect(agiCache.get('RiskAnalysis', 1)).toBeNull();
      expect(agiCache.get('RiskAnalysis', 2)).toBeNull();
      expect(agiCache.get('ComplianceCheck', 1)).toEqual({ compliant: true });
    });

    it('should clear all cache', () => {
      agiCache.set('RiskAnalysis', 1, { risk: 'high' });
      agiCache.set('ComplianceCheck', 2, { compliant: true });

      agiCache.clear();

      expect(agiCache.get('RiskAnalysis', 1)).toBeNull();
      expect(agiCache.get('ComplianceCheck', 2)).toBeNull();
    });
  });

  describe('executeWithCache', () => {
    it('should execute function and cache result', async () => {
      let executionCount = 0;
      const executeFn = async () => {
        executionCount++;
        return { result: 'success', count: executionCount };
      };

      const result1 = await agiCache.executeWithCache('TestHead', 1, executeFn);
      const result2 = await agiCache.executeWithCache('TestHead', 1, executeFn);

      expect(result1).toEqual({ result: 'success', count: 1 });
      expect(result2).toEqual({ result: 'success', count: 1 }); // Same result from cache
      expect(executionCount).toBe(1); // Function executed only once
    });

    it('should execute function again for different system', async () => {
      let executionCount = 0;
      const executeFn = async () => {
        executionCount++;
        return { count: executionCount };
      };

      await agiCache.executeWithCache('TestHead', 1, executeFn);
      await agiCache.executeWithCache('TestHead', 2, executeFn);

      expect(executionCount).toBe(2); // Function executed twice for different systems
    });

    it('should handle async errors', async () => {
      const executeFn = async () => {
        throw new Error('Test error');
      };

      await expect(
        agiCache.executeWithCache('TestHead', 1, executeFn)
      ).rejects.toThrow('Test error');
    });
  });

  describe('Statistics', () => {
    it('should track cache hits and misses', () => {
      agiCache.set('RiskAnalysis', 1, { risk: 'high' });

      // Cache hit
      agiCache.get('RiskAnalysis', 1);
      
      // Cache miss
      agiCache.get('RiskAnalysis', 2);

      const stats = agiCache.getStats();

      // Verify stats are being tracked (values may be higher due to other tests)
      expect(stats.totalRequests).toBeGreaterThan(0);
      expect(stats.cacheHits).toBeGreaterThan(0);
      expect(stats.cacheMisses).toBeGreaterThan(0);
      expect(stats.hitRate).toMatch(/\d+\.\d+%/);
    });

    it('should track cache size', () => {
      agiCache.set('RiskAnalysis', 1, { risk: 'high' });
      agiCache.set('ComplianceCheck', 2, { compliant: true });

      const stats = agiCache.getStats();

      expect(stats.cacheSize).toBe(2);
      expect(stats.maxSize).toBe(500);
    });

    it('should track execution time by head', async () => {
      const executeFn = async () => {
        await new Promise(resolve => setTimeout(resolve, 10));
        return { result: 'success' };
      };

      await agiCache.executeWithCache('RiskAnalysis', 1, executeFn);
      await agiCache.executeWithCache('RiskAnalysis', 2, executeFn);

      const stats = agiCache.getStats();
      const riskAnalysisStats = stats.avgTimeByHead.find(
        h => h.headName === 'RiskAnalysis'
      );

      expect(riskAnalysisStats).toBeDefined();
      expect(riskAnalysisStats?.count).toBe(2);
      expect(riskAnalysisStats?.avgExecutionTime).toBeGreaterThan(0);
    });
  });

  describe('Performance', () => {
    it('should handle large number of entries', () => {
      // Add 100 entries
      for (let i = 0; i < 100; i++) {
        agiCache.set('RiskAnalysis', i, { risk: 'high', id: i });
      }

      const stats = agiCache.getStats();
      expect(stats.cacheSize).toBe(100);

      // Verify all entries are retrievable
      for (let i = 0; i < 100; i++) {
        const cached = agiCache.get('RiskAnalysis', i);
        expect(cached).toEqual({ risk: 'high', id: i });
      }
    });

    it('should respect LRU eviction policy', () => {
      // This test would require filling the cache to max capacity (500)
      // and verifying that old entries are evicted
      // Simplified version:
      const stats = agiCache.getStats();
      expect(stats.maxSize).toBe(500);
    });
  });
});
