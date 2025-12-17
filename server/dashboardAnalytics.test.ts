import { describe, it, expect } from "vitest";
import * as bulkImport from "./bulkImport";
import * as complianceTrend from "./complianceTrend";

describe("Bulk Import Service", () => {
  it("should export bulk import functions", () => {
    expect(bulkImport.getImportFields).toBeDefined();
    expect(bulkImport.getRequiredFields).toBeDefined();
    expect(bulkImport.generateCSVTemplate).toBeDefined();
    expect(bulkImport.validateRow).toBeDefined();
    expect(bulkImport.parseCSV).toBeDefined();
    expect(bulkImport.createImportResult).toBeDefined();
  });

  it("should return all import fields", () => {
    const fields = bulkImport.getImportFields();
    expect(fields).toBeDefined();
    expect(Array.isArray(fields)).toBe(true);
    expect(fields.length).toBeGreaterThan(0);
  });

  it("should return required fields only", () => {
    const required = bulkImport.getRequiredFields();
    expect(required).toBeDefined();
    expect(required.every(f => f.required)).toBe(true);
  });

  it("should generate CSV template", () => {
    const template = bulkImport.generateCSVTemplate();
    expect(template).toBeDefined();
    expect(template).toContain("name");
    expect(template).toContain("purpose");
  });

  it("should validate valid row", () => {
    const row = bulkImport.validateRow({
      name: "Test System",
      purpose: "Testing",
      description: "A test system",
    }, 1);
    expect(row.valid).toBe(true);
    expect(row.errors.length).toBe(0);
  });

  it("should validate invalid row with missing required fields", () => {
    const row = bulkImport.validateRow({
      description: "Missing name and purpose",
    }, 1);
    expect(row.valid).toBe(false);
    expect(row.errors.length).toBeGreaterThan(0);
  });

  it("should validate enum values", () => {
    const row = bulkImport.validateRow({
      name: "Test",
      purpose: "Testing",
      riskLevel: "invalid_level",
    }, 1);
    expect(row.errors.some(e => e.includes("Risikostufe"))).toBe(true);
  });

  it("should parse CSV content", () => {
    const csv = `name,purpose,description
"System A","Purpose A","Description A"
"System B","Purpose B","Description B"`;
    const rows = bulkImport.parseCSV(csv);
    expect(rows.length).toBe(2);
    expect(rows[0].name).toBe("System A");
    expect(rows[1].name).toBe("System B");
  });

  it("should create import result", () => {
    const rows = [
      bulkImport.validateRow({ name: "Test", purpose: "Testing" }, 1),
      bulkImport.validateRow({ name: "", purpose: "" }, 2),
    ];
    const result = bulkImport.createImportResult(1, "test.csv", "csv", rows);
    expect(result.totalRows).toBe(2);
    expect(result.validRows).toBe(1);
    expect(result.invalidRows).toBe(1);
    expect(result.status).toBe("partial");
  });

  it("should get status name in German", () => {
    expect(bulkImport.getStatusName("completed")).toBe("Abgeschlossen");
    expect(bulkImport.getStatusName("failed")).toBe("Fehlgeschlagen");
  });

  it("should get status color", () => {
    expect(bulkImport.getStatusColor("completed")).toBe("green");
    expect(bulkImport.getStatusColor("failed")).toBe("red");
  });
});

describe("Compliance Trend Service", () => {
  it("should export trend analysis functions", () => {
    expect(complianceTrend.calculateTrendAnalysis).toBeDefined();
    expect(complianceTrend.getCategoryTrends).toBeDefined();
    expect(complianceTrend.generateForecast).toBeDefined();
    expect(complianceTrend.getIndustryComparison).toBeDefined();
    expect(complianceTrend.getTimeRangeName).toBeDefined();
    expect(complianceTrend.formatChartData).toBeDefined();
  });

  it("should calculate trend analysis for week", () => {
    const analysis = complianceTrend.calculateTrendAnalysis("week");
    expect(analysis).toBeDefined();
    expect(analysis.currentScore).toBeGreaterThanOrEqual(0);
    expect(analysis.currentScore).toBeLessThanOrEqual(100);
    expect(analysis.dataPoints.length).toBeGreaterThan(0);
    expect(["up", "down", "stable"]).toContain(analysis.direction);
  });

  it("should calculate trend analysis for month", () => {
    const analysis = complianceTrend.calculateTrendAnalysis("month");
    expect(analysis.dataPoints.length).toBeGreaterThan(0);
    expect(analysis.averageScore).toBeGreaterThan(0);
  });

  it("should get category trends", () => {
    const categories = complianceTrend.getCategoryTrends();
    expect(categories).toBeDefined();
    expect(Array.isArray(categories)).toBe(true);
    expect(categories.length).toBe(6);
    categories.forEach(cat => {
      expect(cat.category).toBeDefined();
      expect(cat.categoryName).toBeDefined();
      expect(cat.currentScore).toBeGreaterThanOrEqual(0);
    });
  });

  it("should generate forecast", () => {
    const trend = complianceTrend.calculateTrendAnalysis("month");
    const forecast = complianceTrend.generateForecast(trend);
    expect(forecast).toBeDefined();
    expect(forecast.predictedScore).toBeGreaterThanOrEqual(0);
    expect(forecast.confidence).toBeGreaterThan(0);
    expect(forecast.factors.length).toBeGreaterThan(0);
    expect(forecast.recommendations.length).toBeGreaterThan(0);
  });

  it("should get industry comparison", () => {
    const comparison = complianceTrend.getIndustryComparison("month");
    expect(comparison).toBeDefined();
    expect(Array.isArray(comparison)).toBe(true);
    comparison.forEach(data => {
      expect(data.period).toBeDefined();
      expect(data.yourScore).toBeGreaterThanOrEqual(0);
      expect(data.industryAverage).toBeGreaterThanOrEqual(0);
      expect(data.topPerformers).toBeGreaterThanOrEqual(0);
    });
  });

  it("should get time range name in German", () => {
    expect(complianceTrend.getTimeRangeName("week")).toBe("Letzte Woche");
    expect(complianceTrend.getTimeRangeName("month")).toBe("Letzter Monat");
    expect(complianceTrend.getTimeRangeName("year")).toBe("Letztes Jahr");
  });

  it("should get trend direction name in German", () => {
    expect(complianceTrend.getTrendDirectionName("up")).toBe("Steigend");
    expect(complianceTrend.getTrendDirectionName("down")).toBe("Fallend");
    expect(complianceTrend.getTrendDirectionName("stable")).toBe("Stabil");
  });

  it("should get trend color", () => {
    expect(complianceTrend.getTrendColor("up")).toBe("green");
    expect(complianceTrend.getTrendColor("down")).toBe("red");
    expect(complianceTrend.getTrendColor("stable")).toBe("gray");
  });

  it("should format chart data", () => {
    const analysis = complianceTrend.calculateTrendAnalysis("week");
    const chartData = complianceTrend.formatChartData(analysis.dataPoints);
    expect(chartData.labels).toBeDefined();
    expect(chartData.data).toBeDefined();
    expect(chartData.labels.length).toBe(chartData.data.length);
  });
});
