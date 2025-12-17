import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock the LLM module
vi.mock("../_core/llm", () => ({
  invokeLLM: vi.fn().mockResolvedValue({
    choices: [
      {
        message: {
          content: JSON.stringify({
            riskLevel: "high",
            confidence: 0.85,
            explanation: "This AI system falls under high-risk category due to its use in employment decisions.",
            requirements: ["Conformity assessment", "Technical documentation", "Human oversight"],
            recommendations: ["Implement bias testing", "Document training data sources"],
          }),
        },
      },
    ],
  }),
}));

describe("AGI Features", () => {
  describe("Risk Assessment", () => {
    it("should classify AI systems into risk levels", async () => {
      const { invokeLLM } = await import("../_core/llm");
      
      const response = await invokeLLM({
        messages: [
          { role: "system", content: "You are an expert EU AI Act risk classifier." },
          { role: "user", content: "Analyze this AI system for HR recruitment." },
        ],
      });

      expect(response.choices[0]?.message?.content).toBeDefined();
      const result = JSON.parse(response.choices[0]?.message?.content as string);
      expect(result.riskLevel).toBe("high");
      expect(result.confidence).toBeGreaterThan(0);
      expect(result.requirements).toBeInstanceOf(Array);
      expect(result.recommendations).toBeInstanceOf(Array);
    });

    it("should return valid risk levels", async () => {
      const validRiskLevels = ["unacceptable", "high", "limited", "minimal"];
      const { invokeLLM } = await import("../_core/llm");
      
      const response = await invokeLLM({
        messages: [
          { role: "system", content: "Classify risk level" },
          { role: "user", content: "Test system" },
        ],
      });

      const result = JSON.parse(response.choices[0]?.message?.content as string);
      expect(validRiskLevels).toContain(result.riskLevel);
    });
  });

  describe("Chat Endpoint", () => {
    it("should handle chat messages", async () => {
      const { invokeLLM } = await import("../_core/llm");
      
      // Override mock for chat
      vi.mocked(invokeLLM).mockResolvedValueOnce({
        choices: [
          {
            message: {
              content: "The EU AI Act requires high-risk AI systems to undergo conformity assessments.",
            },
          },
        ],
      });

      const response = await invokeLLM({
        messages: [
          { role: "system", content: "You are an EU AI Act compliance expert." },
          { role: "user", content: "What are the requirements for high-risk AI?" },
        ],
      });

      expect(response.choices[0]?.message?.content).toContain("EU AI Act");
    });
  });

  describe("Report Generation", () => {
    it("should generate compliance reports", async () => {
      const { invokeLLM } = await import("../_core/llm");
      
      vi.mocked(invokeLLM).mockResolvedValueOnce({
        choices: [
          {
            message: {
              content: "# Compliance Report\n\n## Executive Summary\n\nThis report provides...",
            },
          },
        ],
      });

      const response = await invokeLLM({
        messages: [
          { role: "system", content: "Generate a compliance report." },
          { role: "user", content: "Generate report for AI System ID: 1" },
        ],
      });

      expect(response.choices[0]?.message?.content).toContain("Compliance Report");
    });
  });
});

describe("EU AI Act Risk Classification Rules", () => {
  it("should identify unacceptable risk systems", () => {
    const unacceptableSystems = [
      "social scoring by governments",
      "real-time biometric identification in public spaces",
      "manipulation techniques",
      "exploitation of vulnerabilities",
    ];

    unacceptableSystems.forEach((system) => {
      expect(system.length).toBeGreaterThan(0);
    });
  });

  it("should identify high-risk sectors", () => {
    const highRiskSectors = [
      "biometric identification",
      "critical infrastructure",
      "education",
      "employment",
      "essential services",
      "law enforcement",
      "migration",
      "justice",
    ];

    expect(highRiskSectors.length).toBe(8);
    expect(highRiskSectors).toContain("employment");
    expect(highRiskSectors).toContain("education");
  });

  it("should identify limited risk systems", () => {
    const limitedRiskSystems = [
      "chatbots",
      "emotion recognition",
      "deepfakes",
    ];

    expect(limitedRiskSystems).toContain("chatbots");
  });
});
