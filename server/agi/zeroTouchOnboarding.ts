/**
 * Zero-Touch Customer Onboarding
 * 
 * Fully automated customer journey:
 * 1. User registers → AI analyzes signup data
 * 2. AI system automatically classified
 * 3. Risk assessment performed instantly
 * 4. Compliance documentation generated
 * 5. Welcome email sent with compliance report
 * 
 * NO HUMAN INTERVENTION REQUIRED
 */

import { db } from "../db";
import { aiSystems, users } from "../../drizzle/schema";
import { eq } from "drizzle-orm";
import { invokeLLM } from "../_core/llm";
import { SelfImprovingRiskClassifier } from "./selfImprovingRiskClassifier";
import { sendEmail } from "../email";

interface OnboardingData {
  userId: string;
  companyName?: string;
  industry?: string;
  aiSystemDescription?: string;
  email: string;
  name: string;
}

interface OnboardingResult {
  success: boolean;
  aiSystemId?: number;
  riskLevel?: string;
  complianceScore?: number;
  documentationGenerated: boolean;
  emailSent: boolean;
  error?: string;
}

export class ZeroTouchOnboarding {
  private riskClassifier: SelfImprovingRiskClassifier;

  constructor() {
    this.riskClassifier = new SelfImprovingRiskClassifier();
  }

  /**
   * Execute zero-touch onboarding for new user
   */
  async onboardNewUser(data: OnboardingData): Promise<OnboardingResult> {
    try {
      console.log(`🚀 Zero-Touch Onboarding started for user: ${data.userId}`);

      // Step 1: Analyze signup data and extract AI system info
      const aiSystemInfo = await this.analyzeSignupData(data);

      // Step 2: Create AI system automatically
      const aiSystemId = await this.createAISystem(data.userId, aiSystemInfo);

      // Step 3: Perform automatic risk classification
      const riskAssessment = await this.performRiskAssessment(aiSystemId, aiSystemInfo);

      // Step 4: Generate compliance documentation
      const documentation = await this.generateComplianceDocumentation(
        aiSystemId,
        aiSystemInfo,
        riskAssessment
      );

      // Step 5: Send welcome email with compliance report
      const emailSent = await this.sendWelcomeEmail(data, riskAssessment, documentation);

      console.log(`✅ Zero-Touch Onboarding completed for user: ${data.userId}`);

      return {
        success: true,
        aiSystemId,
        riskLevel: riskAssessment.riskLevel,
        complianceScore: riskAssessment.score,
        documentationGenerated: true,
        emailSent,
      };
    } catch (error) {
      console.error("❌ Zero-Touch Onboarding failed:", error);
      return {
        success: false,
        documentationGenerated: false,
        emailSent: false,
        error: error instanceof Error ? error.message : "Unknown error",
      };
    }
  }

  /**
   * Analyze signup data using LLM to extract AI system information
   */
  private async analyzeSignupData(data: OnboardingData): Promise<any> {
    const prompt = `Analyze the following user signup data and extract AI system information:

Company: ${data.companyName || "Not provided"}
Industry: ${data.industry || "Not provided"}
AI System Description: ${data.aiSystemDescription || "Not provided"}

Extract the following information:
1. AI system name (generate a meaningful name if not provided)
2. AI system type (e.g., chatbot, recommendation system, predictive analytics)
3. Intended purpose
4. Target users
5. Data types processed
6. Deployment status (planned, development, production)

Return as JSON with keys: name, type, purpose, targetUsers, dataTypes, deploymentStatus`;

    const response = await invokeLLM({
      messages: [
        { role: "system", content: "You are an AI system analyst. Extract structured information from user input." },
        { role: "user", content: prompt },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "ai_system_info",
          strict: true,
          schema: {
            type: "object",
            properties: {
              name: { type: "string" },
              type: { type: "string" },
              purpose: { type: "string" },
              targetUsers: { type: "string" },
              dataTypes: { type: "string" },
              deploymentStatus: { type: "string" },
            },
            required: ["name", "type", "purpose", "targetUsers", "dataTypes", "deploymentStatus"],
            additionalProperties: false,
          },
        },
      },
    });

    const content = response.choices[0].message.content;
    return JSON.parse(typeof content === "string" ? content : "{}");
  }

  /**
   * Create AI system automatically
   */
  private async createAISystem(userId: string, aiSystemInfo: any): Promise<number> {
    const [aiSystem] = await db
      .insert(aiSystems)
      .values({
        userId: parseInt(userId),
        name: aiSystemInfo.name,
        description: `${aiSystemInfo.purpose} - ${aiSystemInfo.type}`,
        category: aiSystemInfo.type,
        purpose: aiSystemInfo.purpose,
        dataTypes: aiSystemInfo.dataTypes,
        riskLevel: null, // Will be updated by risk assessment
        complianceStatus: "pending",
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .$returningId();

    return aiSystem.id;
  }

  /**
   * Perform automatic risk assessment
   */
  private async performRiskAssessment(
    aiSystemId: number,
    aiSystemInfo: any
  ): Promise<{ riskLevel: string; score: number; recommendations: string[] }> {
    // Use Self-Improving Risk Classifier
    const classification = await this.riskClassifier.classify({
      name: aiSystemInfo.name,
      description: aiSystemInfo.purpose,
      category: aiSystemInfo.type,
      purpose: aiSystemInfo.purpose,
      dataTypes: aiSystemInfo.dataTypes,
      technology: null,
      deployment: null,
    });

    // Update AI system with risk level
    await db
      .update(aiSystems)
      .set({
        riskLevel: classification.riskLevel,
        complianceStatus: classification.riskLevel === "minimal" ? "compliant" : "review-needed",
        updatedAt: new Date(),
      })
      .where(eq(aiSystems.id, aiSystemId));

    // Note: Compliance check will be created separately by the compliance check system

    return {
      riskLevel: classification.riskLevel,
      score: classification.confidence,
      recommendations: classification.reasoning ? [classification.reasoning] : [],
    };
  }

  /**
   * Generate compliance documentation
   */
  private async generateComplianceDocumentation(
    aiSystemId: number,
    aiSystemInfo: any,
    riskAssessment: any
  ): Promise<string> {
    const prompt = `Generate a comprehensive EU AI Act compliance report for the following AI system:

**AI System Information:**
- Name: ${aiSystemInfo.name}
- Type: ${aiSystemInfo.type}
- Purpose: ${aiSystemInfo.purpose}
- Risk Level: ${riskAssessment.riskLevel}
- Compliance Score: ${(riskAssessment.score * 100).toFixed(1)}%

**Risk Assessment:**
${riskAssessment.recommendations.join("\n")}

Generate a professional compliance report that includes:
1. Executive Summary
2. Risk Classification Justification
3. Applicable EU AI Act Articles
4. Required Compliance Measures
5. Next Steps and Recommendations

Format as Markdown.`;

    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: "You are an EU AI Act compliance expert. Generate professional compliance reports.",
        },
        { role: "user", content: prompt },
      ],
    });

    const content = response.choices[0].message.content;
    return typeof content === "string" ? content : "";
  }

  /**
   * Send welcome email with compliance report
   */
  private async sendWelcomeEmail(
    data: OnboardingData,
    riskAssessment: any,
    documentation: string
  ): Promise<boolean> {
    try {
      await sendEmail({
        to: data.email,
        subject: "Welcome to LOGIK SYSTEMS - Your AI Compliance Report is Ready! 🎉",
        html: `
          <h1>Welcome to LOGIK SYSTEMS, ${data.name}! 🚀</h1>
          
          <p>Thank you for choosing LOGIK SYSTEMS for your EU AI Act compliance needs. We've automatically analyzed your AI system and generated a comprehensive compliance report.</p>
          
          <h2>📊 Quick Summary</h2>
          <ul>
            <li><strong>Risk Level:</strong> ${riskAssessment.riskLevel.toUpperCase()}</li>
            <li><strong>Compliance Score:</strong> ${(riskAssessment.score * 100).toFixed(1)}%</li>
            <li><strong>Status:</strong> ${riskAssessment.riskLevel === "minimal" ? "✅ Compliant" : "⚠️ Needs Review"}</li>
          </ul>
          
          <h2>📄 Your Compliance Report</h2>
          <div style="background: #f5f5f5; padding: 20px; border-radius: 8px; white-space: pre-wrap; font-family: monospace;">
${documentation}
          </div>
          
          <h2>🎯 Next Steps</h2>
          <ol>
            <li>Review your compliance report in the dashboard</li>
            <li>Complete any recommended actions</li>
            <li>Download your audit-ready documentation</li>
          </ol>
          
          <p style="margin-top: 30px;">
            <a href="https://www.logik-systems.com/dashboard" style="background: #0066ff; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block;">
              Go to Dashboard →
            </a>
          </p>
          
          <p style="color: #666; margin-top: 30px;">
            Questions? Reply to this email or visit our <a href="https://www.logik-systems.com/support">support center</a>.
          </p>
          
          <p style="color: #999; font-size: 12px; margin-top: 40px;">
            LOGIK SYSTEMS GMBH<br>
            Hristo Botev 78, St. 5, Wohnung 11<br>
            3000 Vratsa, Bulgaria<br>
            HRN: 208569532
          </p>
        `,
      });

      return true;
    } catch (error) {
      console.error("Failed to send welcome email:", error);
      return false;
    }
  }
}

/**
 * Global instance
 */
export const zeroTouchOnboarding = new ZeroTouchOnboarding();

/**
 * Trigger onboarding for new user registration
 */
export async function triggerOnboarding(data: OnboardingData): Promise<OnboardingResult> {
  return zeroTouchOnboarding.onboardNewUser(data);
}
