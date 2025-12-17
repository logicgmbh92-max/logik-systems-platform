import { describe, it, expect } from 'vitest';

// Test Deadline Detection Service
describe('Deadline Detection Service', () => {
  it('should export detection functions', async () => {
    const deadlineDetection = await import('./deadlineDetection');
    
    expect(typeof deadlineDetection.detectDeadlinesFromText).toBe('function');
    expect(typeof deadlineDetection.importDetectedDeadlines).toBe('function');
    expect(typeof deadlineDetection.getStandardEUAIActDeadlines).toBe('function');
  });

  it('should return standard EU AI Act deadlines', async () => {
    const { getStandardEUAIActDeadlines } = await import('./deadlineDetection');
    
    const deadlines = getStandardEUAIActDeadlines();
    
    expect(Array.isArray(deadlines)).toBe(true);
    expect(deadlines.length).toBeGreaterThan(0);
    
    // Check structure of first deadline
    const firstDeadline = deadlines[0];
    expect(firstDeadline).toHaveProperty('title');
    expect(firstDeadline).toHaveProperty('description');
    expect(firstDeadline).toHaveProperty('deadlineType');
    expect(firstDeadline).toHaveProperty('dueDate');
    expect(firstDeadline).toHaveProperty('confidence');
    expect(firstDeadline).toHaveProperty('priority');
  });
});

// Test Audit Report Generator Service
describe('Audit Report Generator Service', () => {
  it('should export report generation functions', async () => {
    const auditReportGenerator = await import('./auditReportGenerator');
    
    expect(typeof auditReportGenerator.generateAuditReport).toBe('function');
    expect(typeof auditReportGenerator.generateHTMLReport).toBe('function');
    expect(typeof auditReportGenerator.exportReportAsJSON).toBe('function');
  });
});

// Test Router Integration
describe('Advanced Management Router Integration', () => {
  it('should have all routers defined', async () => {
    const { appRouter } = await import('./routers');
    
    expect(appRouter).toBeDefined();
    expect(appRouter._def.procedures).toBeDefined();
  });
});
