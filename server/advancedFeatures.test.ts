import { describe, it, expect } from 'vitest';

describe('PDF Generation Service', () => {
  it('should export generatePDF function', async () => {
    const pdfGen = await import('./pdfGeneration');
    expect(typeof pdfGen.generatePDF).toBe('function');
  });

  it('should export getAvailableDocumentTypes function', async () => {
    const pdfGen = await import('./pdfGeneration');
    expect(typeof pdfGen.getAvailableDocumentTypes).toBe('function');
  });

  it('should return correct document types for high risk', async () => {
    const pdfGen = await import('./pdfGeneration');
    const types = pdfGen.getAvailableDocumentTypes('high');
    expect(types).toContain('audit_report');
    expect(types).toContain('conformity_declaration');
  });

  it('should return audit_report for minimal risk', async () => {
    const pdfGen = await import('./pdfGeneration');
    const types = pdfGen.getAvailableDocumentTypes('minimal');
    expect(types).toContain('audit_report');
  });
});

describe('Compliance Monitoring Service', () => {
  it('should export monitorSystem function', async () => {
    const monitoring = await import('./complianceMonitoring');
    expect(typeof monitoring.monitorSystem).toBe('function');
  });

  it('should export runFullComplianceMonitoring function', async () => {
    const monitoring = await import('./complianceMonitoring');
    expect(typeof monitoring.runFullComplianceMonitoring).toBe('function');
  });

  it('should export getMonitoringStats function', async () => {
    const monitoring = await import('./complianceMonitoring');
    expect(typeof monitoring.getMonitoringStats).toBe('function');
  });

  it('should export getMonitoringSchedule function', async () => {
    const monitoring = await import('./complianceMonitoring');
    expect(typeof monitoring.getMonitoringSchedule).toBe('function');
  });

  it('should return valid monitoring schedule', async () => {
    const monitoring = await import('./complianceMonitoring');
    const schedule = monitoring.getMonitoringSchedule();
    expect(schedule).toHaveProperty('frequency');
    expect(schedule).toHaveProperty('nextRun');
    expect(schedule).toHaveProperty('description');
    expect(schedule.frequency).toBe('daily');
  });
});

describe('Notified Bodies Service', () => {
  it('should export getAllNotifiedBodies function', async () => {
    const nb = await import('./notifiedBodies');
    expect(typeof nb.getAllNotifiedBodies).toBe('function');
  });

  it('should return list of notified bodies', async () => {
    const nb = await import('./notifiedBodies');
    const bodies = nb.getAllNotifiedBodies();
    expect(Array.isArray(bodies)).toBe(true);
    expect(bodies.length).toBeGreaterThan(0);
  });

  it('should have TÜV Rheinland in the list', async () => {
    const nb = await import('./notifiedBodies');
    const bodies = nb.getAllNotifiedBodies();
    const tuv = bodies.find(b => b.name === 'TÜV Rheinland');
    expect(tuv).toBeDefined();
    expect(tuv?.country).toBe('Germany');
  });

  it('should get notified body by ID', async () => {
    const nb = await import('./notifiedBodies');
    const body = nb.getNotifiedBodyById('nb-de-001');
    expect(body).toBeDefined();
    expect(body?.name).toBe('TÜV Rheinland');
  });

  it('should return undefined for invalid ID', async () => {
    const nb = await import('./notifiedBodies');
    const body = nb.getNotifiedBodyById('invalid-id');
    expect(body).toBeUndefined();
  });

  it('should search by country', async () => {
    const nb = await import('./notifiedBodies');
    const results = nb.searchNotifiedBodies({ country: 'Germany' });
    expect(results.length).toBeGreaterThan(0);
    results.forEach(body => {
      expect(body.country).toBe('Germany');
    });
  });

  it('should search by service', async () => {
    const nb = await import('./notifiedBodies');
    const results = nb.searchNotifiedBodies({ service: 'conformity_assessment' });
    expect(results.length).toBeGreaterThan(0);
    results.forEach(body => {
      expect(body.services).toContain('conformity_assessment');
    });
  });

  it('should get available countries', async () => {
    const nb = await import('./notifiedBodies');
    const countries = nb.getAvailableCountries();
    expect(Array.isArray(countries)).toBe(true);
    expect(countries).toContain('Germany');
    expect(countries).toContain('France');
  });

  it('should get available services', async () => {
    const nb = await import('./notifiedBodies');
    const services = nb.getAvailableServices();
    expect(Array.isArray(services)).toBe(true);
    expect(services).toContain('conformity_assessment');
  });

  it('should get available specializations', async () => {
    const nb = await import('./notifiedBodies');
    const specs = nb.getAvailableSpecializations();
    expect(Array.isArray(specs)).toBe(true);
    expect(specs.length).toBeGreaterThan(0);
  });

  it('should calculate fee estimate', async () => {
    const nb = await import('./notifiedBodies');
    const estimate = nb.getCertificationFeeEstimate('nb-de-001', 'thirdParty', 'limited');
    expect(estimate).toBeDefined();
    expect(estimate?.currency).toBe('EUR');
    expect(estimate?.min).toBeGreaterThan(0);
    expect(estimate?.max).toBeGreaterThan(estimate?.min || 0);
  });

  it('should apply risk level multiplier to fees', async () => {
    const nb = await import('./notifiedBodies');
    const lowRisk = nb.getCertificationFeeEstimate('nb-de-001', 'thirdParty', 'minimal');
    const highRisk = nb.getCertificationFeeEstimate('nb-de-001', 'thirdParty', 'high');
    
    expect(lowRisk).toBeDefined();
    expect(highRisk).toBeDefined();
    expect(highRisk?.min).toBeGreaterThan(lowRisk?.min || 0);
  });

  it('should format service names correctly', async () => {
    const nb = await import('./notifiedBodies');
    const name = nb.formatServiceName('conformity_assessment');
    expect(name).toBe('Konformitätsbewertung');
  });
});
