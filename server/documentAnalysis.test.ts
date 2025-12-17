import { describe, it, expect } from 'vitest';
import * as documentAnalysis from './documentAnalysis';

describe('Document Analysis Service', () => {
  it('should export createDocumentAnalysis function', () => {
    expect(typeof documentAnalysis.createDocumentAnalysis).toBe('function');
  });

  it('should export getUserDocumentAnalyses function', () => {
    expect(typeof documentAnalysis.getUserDocumentAnalyses).toBe('function');
  });

  it('should export getDocumentAnalysis function', () => {
    expect(typeof documentAnalysis.getDocumentAnalysis).toBe('function');
  });

  it('should export analyzeDocument function', () => {
    expect(typeof documentAnalysis.analyzeDocument).toBe('function');
  });

  it('should export deleteDocumentAnalysis function', () => {
    expect(typeof documentAnalysis.deleteDocumentAnalysis).toBe('function');
  });

  it('should export getAnalysisStats function', () => {
    expect(typeof documentAnalysis.getAnalysisStats).toBe('function');
  });
});

describe('Industry Templates Service', () => {
  it('should have INDUSTRY_TEMPLATES defined', async () => {
    const { INDUSTRY_TEMPLATES } = await import('./industryTemplates');
    expect(INDUSTRY_TEMPLATES).toBeDefined();
    expect(typeof INDUSTRY_TEMPLATES).toBe('object');
  });

  it('should have healthcare template', async () => {
    const { INDUSTRY_TEMPLATES } = await import('./industryTemplates');
    expect(INDUSTRY_TEMPLATES.healthcare).toBeDefined();
    expect(INDUSTRY_TEMPLATES.healthcare.name).toBe('Healthcare & Medizintechnik');
  });

  it('should have finance template', async () => {
    const { INDUSTRY_TEMPLATES } = await import('./industryTemplates');
    expect(INDUSTRY_TEMPLATES.finance).toBeDefined();
    expect(INDUSTRY_TEMPLATES.finance.name).toBe('Finanzdienstleistungen');
  });

  it('should have automotive template', async () => {
    const { INDUSTRY_TEMPLATES } = await import('./industryTemplates');
    expect(INDUSTRY_TEMPLATES.automotive).toBeDefined();
    expect(INDUSTRY_TEMPLATES.automotive.name).toBe('Automotive & Mobilität');
  });

  it('should have all 8 industry templates', async () => {
    const { INDUSTRY_TEMPLATES } = await import('./industryTemplates');
    const industries = Object.keys(INDUSTRY_TEMPLATES);
    expect(industries).toHaveLength(8);
    expect(industries).toContain('healthcare');
    expect(industries).toContain('finance');
    expect(industries).toContain('automotive');
    expect(industries).toContain('manufacturing');
    expect(industries).toContain('retail');
    expect(industries).toContain('technology');
    expect(industries).toContain('government');
    expect(industries).toContain('education');
  });

  it('should have risk categories in each template', async () => {
    const { INDUSTRY_TEMPLATES } = await import('./industryTemplates');
    for (const [, template] of Object.entries(INDUSTRY_TEMPLATES)) {
      expect(template.riskCategories).toBeDefined();
      expect(Array.isArray(template.riskCategories)).toBe(true);
      expect(template.riskCategories.length).toBeGreaterThan(0);
    }
  });

  it('should have compliance checklist in each template', async () => {
    const { INDUSTRY_TEMPLATES } = await import('./industryTemplates');
    for (const [, template] of Object.entries(INDUSTRY_TEMPLATES)) {
      expect(template.complianceChecklist).toBeDefined();
      expect(Array.isArray(template.complianceChecklist)).toBe(true);
    }
  });
});

describe('Certification Workflow Service', () => {
  it('should have CERTIFICATION_STEPS defined', async () => {
    const { CERTIFICATION_STEPS } = await import('./certificationWorkflow');
    expect(CERTIFICATION_STEPS).toBeDefined();
    expect(typeof CERTIFICATION_STEPS).toBe('object');
  });

  it('should have self_assessment workflow steps', async () => {
    const { CERTIFICATION_STEPS } = await import('./certificationWorkflow');
    expect(CERTIFICATION_STEPS.self_assessment).toBeDefined();
    expect(Array.isArray(CERTIFICATION_STEPS.self_assessment)).toBe(true);
    expect(CERTIFICATION_STEPS.self_assessment.length).toBe(10);
  });

  it('should have third_party workflow steps', async () => {
    const { CERTIFICATION_STEPS } = await import('./certificationWorkflow');
    expect(CERTIFICATION_STEPS.third_party).toBeDefined();
    expect(Array.isArray(CERTIFICATION_STEPS.third_party)).toBe(true);
    expect(CERTIFICATION_STEPS.third_party.length).toBe(5);
  });

  it('should have notified_body workflow steps', async () => {
    const { CERTIFICATION_STEPS } = await import('./certificationWorkflow');
    expect(CERTIFICATION_STEPS.notified_body).toBeDefined();
    expect(Array.isArray(CERTIFICATION_STEPS.notified_body)).toBe(true);
    expect(CERTIFICATION_STEPS.notified_body.length).toBe(7);
  });

  it('should return correct recommended workflow type for risk classes', async () => {
    const { getRecommendedWorkflowType } = await import('./certificationWorkflow');
    expect(getRecommendedWorkflowType('minimal')).toBe('self_assessment');
    expect(getRecommendedWorkflowType('limited')).toBe('third_party');
    expect(getRecommendedWorkflowType('high')).toBe('notified_body');
    expect(getRecommendedWorkflowType('unacceptable')).toBe('notified_body');
  });

  it('should return certification requirements summary', async () => {
    const { getCertificationRequirements } = await import('./certificationWorkflow');
    const requirements = getCertificationRequirements('self_assessment');
    
    expect(requirements).toBeDefined();
    expect(requirements.workflowType).toBe('self_assessment');
    expect(requirements.totalSteps).toBe(10);
    expect(requirements.estimatedDuration).toBe('2-4 Wochen');
    expect(Array.isArray(requirements.requirements)).toBe(true);
    expect(Array.isArray(requirements.requiredDocuments)).toBe(true);
    expect(Array.isArray(requirements.steps)).toBe(true);
  });

  it('should have step numbers in correct order', async () => {
    const { CERTIFICATION_STEPS } = await import('./certificationWorkflow');
    
    for (const [, steps] of Object.entries(CERTIFICATION_STEPS)) {
      for (let i = 0; i < steps.length; i++) {
        expect(steps[i].stepNumber).toBe(i + 1);
      }
    }
  });
});
