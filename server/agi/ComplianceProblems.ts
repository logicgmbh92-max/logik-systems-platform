/**
 * Real EU AI Act Compliance Problems for Algorithm Generation
 * These problems will be used to activate the algorithm generators
 */

export interface ComplianceProblem {
  id: string;
  domain: string;
  title: string;
  description: string;
  inputs: string[];
  expectedOutput: string;
  constraints: string[];
  complexity: number;
}

export const COMPLIANCE_PROBLEMS: ComplianceProblem[] = [
  {
    id: "risk-score-calculation",
    domain: "risk-analysis",
    title: "EU AI Act Risk Score Calculation",
    description: "Calculate comprehensive risk score for an AI system based on EU AI Act criteria including purpose, data sensitivity, impact on fundamental rights, and deployment context",
    inputs: [
      "systemPurpose: string",
      "dataSensitivity: 'low' | 'medium' | 'high' | 'critical'",
      "impactOnRights: number (0-100)",
      "deploymentContext: string",
      "userVulnerability: boolean",
      "automationLevel: number (0-100)",
    ],
    expectedOutput: "{ score: number (0-100), riskLevel: 'minimal' | 'limited' | 'high' | 'unacceptable', factors: string[], recommendations: string[] }",
    constraints: [
      "Score must be between 0-100",
      "High-risk systems (score >= 70) require human oversight",
      "Unacceptable risk (score >= 90) should be flagged for prohibition",
      "Must consider all EU AI Act Article 6 criteria",
    ],
    complexity: 75,
  },
  {
    id: "prohibited-use-detection",
    domain: "compliance",
    title: "Prohibited AI Use Case Detection",
    description: "Detect if an AI system falls under prohibited use cases according to EU AI Act Article 5 (social scoring, manipulation, real-time biometric identification in public spaces, etc.)",
    inputs: [
      "systemDescription: string",
      "useCases: string[]",
      "deploymentLocation: 'public' | 'private' | 'workplace'",
      "biometricData: boolean",
      "realTimeProcessing: boolean",
    ],
    expectedOutput: "{ isProhibited: boolean, violatedArticles: string[], severity: 'none' | 'warning' | 'critical', explanation: string }",
    constraints: [
      "Must check all Article 5 prohibited practices",
      "Real-time biometric identification in public spaces is prohibited (with exceptions)",
      "Social scoring by public authorities is prohibited",
      "Subliminal manipulation is prohibited",
    ],
    complexity: 85,
  },
  {
    id: "transparency-requirements-check",
    domain: "compliance",
    title: "Transparency Requirements Compliance Check",
    description: "Verify if an AI system meets EU AI Act transparency requirements (Article 13) including user notification, explainability, and documentation",
    inputs: [
      "hasUserNotification: boolean",
      "providesExplanations: boolean",
      "documentationComplete: boolean",
      "systemType: 'emotion-recognition' | 'biometric' | 'content-generation' | 'other'",
      "interactsWithHumans: boolean",
    ],
    expectedOutput: "{ compliant: boolean, missingRequirements: string[], complianceScore: number (0-100), actionItems: string[] }",
    constraints: [
      "Emotion recognition and biometric systems must inform users",
      "AI-generated content must be labeled",
      "Chatbots must disclose they are AI",
      "Deep fakes must be clearly marked",
    ],
    complexity: 60,
  },
  {
    id: "data-governance-assessment",
    domain: "compliance",
    title: "Data Governance Quality Assessment",
    description: "Assess data governance practices for training datasets according to EU AI Act Article 10 requirements",
    inputs: [
      "dataQualityChecks: boolean",
      "biasAssessment: boolean",
      "dataProvenance: boolean",
      "privacyCompliance: boolean",
      "datasetSize: number",
      "dataTypes: string[]",
    ],
    expectedOutput: "{ governanceScore: number (0-100), gaps: string[], risks: string[], recommendations: string[] }",
    constraints: [
      "Training data must be relevant, representative, and free of errors",
      "Bias detection and mitigation required",
      "Data provenance must be documented",
      "GDPR compliance mandatory",
    ],
    complexity: 70,
  },
  {
    id: "conformity-assessment-readiness",
    domain: "compliance",
    title: "Conformity Assessment Readiness Check",
    description: "Determine if a high-risk AI system is ready for conformity assessment according to EU AI Act Article 43",
    inputs: [
      "technicalDocumentation: boolean",
      "riskManagementSystem: boolean",
      "qualityManagementSystem: boolean",
      "logKeeping: boolean",
      "humanOversight: boolean",
      "accuracyMetrics: number (0-100)",
      "robustnessTesting: boolean",
    ],
    expectedOutput: "{ ready: boolean, completionPercentage: number, missingComponents: string[], estimatedTimeToReady: string }",
    constraints: [
      "All Article 9-15 requirements must be met",
      "Technical documentation must be complete",
      "Quality management system required",
      "Conformity assessment by notified body required for Annex III systems",
    ],
    complexity: 90,
  },
  {
    id: "monitoring-alert-prioritization",
    domain: "monitoring",
    title: "Compliance Alert Prioritization Algorithm",
    description: "Prioritize compliance alerts based on severity, regulatory impact, and time sensitivity",
    inputs: [
      "alertType: string",
      "severity: 'low' | 'medium' | 'high' | 'critical'",
      "affectedSystems: number",
      "regulatoryDeadline: Date | null",
      "potentialFine: number",
      "userImpact: number (0-100)",
    ],
    expectedOutput: "{ priority: number (1-10), urgency: 'immediate' | 'urgent' | 'normal' | 'low', suggestedAction: string, escalate: boolean }",
    constraints: [
      "Critical alerts must have priority >= 8",
      "Regulatory deadlines within 7 days trigger immediate urgency",
      "Potential fines > €1M require escalation",
      "User impact > 80 requires urgent response",
    ],
    complexity: 55,
  },
];

/**
 * Generate algorithms for all compliance problems
 */
export async function generateComplianceAlgorithms() {
  const { getSuperintelligence } = await import("./SuperintelligenceEngine");
  const si = getSuperintelligence();
  
  const results = [];
  
  for (const problem of COMPLIANCE_PROBLEMS) {
    console.log(`[ComplianceProblems] Generating algorithm for: ${problem.title}`);
    
    try {
      const generator = si.getAlgorithmGenerator(problem.domain);
      
      const algorithm = await generator.generateAlgorithm(
        `${problem.description}\n\nInputs: ${problem.inputs.join(", ")}\nExpected Output: ${problem.expectedOutput}\nConstraints: ${problem.constraints.join("; ")}`,
        { maxComplexity: problem.complexity, language: "typescript" }
      );
      
      results.push({
        problemId: problem.id,
        algorithmId: algorithm.id,
        domain: problem.domain,
        title: problem.title,
        generated: true,
      });
      
      console.log(`[ComplianceProblems] ✅ Generated algorithm ${algorithm.id} for ${problem.title}`);
    } catch (error) {
      console.error(`[ComplianceProblems] ❌ Failed to generate algorithm for ${problem.title}:`, error);
      results.push({
        problemId: problem.id,
        domain: problem.domain,
        title: problem.title,
        generated: false,
        error: String(error),
      });
    }
  }
  
  return results;
}
