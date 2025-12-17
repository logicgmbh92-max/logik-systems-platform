import { describe, it, expect } from 'vitest';

// Test Compliance Score Service
describe('Compliance Score Service', () => {
  it('should export score calculation functions', async () => {
    const complianceScore = await import('./complianceScore');
    
    expect(typeof complianceScore.calculateSystemScore).toBe('function');
    expect(typeof complianceScore.getDashboardSummary).toBe('function');
    expect(typeof complianceScore.getAllSystemScores).toBe('function');
    expect(typeof complianceScore.getScoreLevel).toBe('function');
    expect(typeof complianceScore.getTrafficLight).toBe('function');
  });

  it('should correctly determine score levels', async () => {
    const { getScoreLevel, getTrafficLight } = await import('./complianceScore');
    
    expect(getScoreLevel(90)).toBe('excellent');
    expect(getScoreLevel(75)).toBe('good');
    expect(getScoreLevel(55)).toBe('warning');
    expect(getScoreLevel(30)).toBe('critical');
    
    expect(getTrafficLight(90)).toBe('green');
    expect(getTrafficLight(75)).toBe('yellow');
    expect(getTrafficLight(55)).toBe('orange');
    expect(getTrafficLight(30)).toBe('red');
  });
});

// Test Email Digest Service
describe('Email Digest Service', () => {
  it('should export digest functions', async () => {
    const emailDigest = await import('./emailDigest');
    
    expect(typeof emailDigest.generateDigestContent).toBe('function');
    expect(typeof emailDigest.generateDigestHTML).toBe('function');
    expect(typeof emailDigest.sendDigestEmail).toBe('function');
  });
});

// Test Benchmarking Service
describe('Benchmarking Service', () => {
  it('should export benchmarking functions', async () => {
    const benchmarking = await import('./benchmarking');
    
    expect(typeof benchmarking.getIndustryBenchmark).toBe('function');
    expect(typeof benchmarking.getAllBenchmarks).toBe('function');
    expect(typeof benchmarking.compareToIndustry).toBe('function');
    expect(typeof benchmarking.getIndustryName).toBe('function');
  });

  it('should return all industry benchmarks', async () => {
    const { getAllBenchmarks } = await import('./benchmarking');
    
    const benchmarks = getAllBenchmarks();
    
    expect(Array.isArray(benchmarks)).toBe(true);
    expect(benchmarks.length).toBe(9); // 9 industries
    
    // Check structure of first benchmark
    const firstBenchmark = benchmarks[0];
    expect(firstBenchmark).toHaveProperty('industry');
    expect(firstBenchmark).toHaveProperty('averageScore');
    expect(firstBenchmark).toHaveProperty('medianScore');
    expect(firstBenchmark).toHaveProperty('topPercentileScore');
    expect(firstBenchmark).toHaveProperty('totalOrganizations');
    expect(firstBenchmark).toHaveProperty('scoreDistribution');
    expect(firstBenchmark).toHaveProperty('commonIssues');
    expect(firstBenchmark).toHaveProperty('bestPractices');
  });

  it('should return correct industry benchmark', async () => {
    const { getIndustryBenchmark } = await import('./benchmarking');
    
    const healthcareBenchmark = getIndustryBenchmark('healthcare');
    expect(healthcareBenchmark.industry).toBe('healthcare');
    expect(healthcareBenchmark.averageScore).toBe(72);
    
    const financeBenchmark = getIndustryBenchmark('finance');
    expect(financeBenchmark.industry).toBe('finance');
    expect(financeBenchmark.averageScore).toBe(78);
  });

  it('should return German industry names', async () => {
    const { getIndustryName } = await import('./benchmarking');
    
    expect(getIndustryName('healthcare')).toBe('Gesundheitswesen');
    expect(getIndustryName('finance')).toBe('Finanzdienstleistungen');
    expect(getIndustryName('technology')).toBe('Technologie');
  });
});

// Test Router Integration
describe('Compliance Intelligence Router Integration', () => {
  it('should have all routers defined', async () => {
    const { appRouter } = await import('./routers');
    
    expect(appRouter).toBeDefined();
    expect(appRouter._def.procedures).toBeDefined();
  });
});
