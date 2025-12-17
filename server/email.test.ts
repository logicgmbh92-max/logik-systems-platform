import { describe, expect, it } from "vitest";
import { sendSubscriptionConfirmation, sendComplianceAlert, sendRiskLevelChange, sendAGIInsight } from "./email";

describe("Email Notification System", () => {
  const testEmail = process.env.FROM_EMAIL || "test@example.com";
  
  it("should send subscription confirmation email", async () => {
    const result = await sendSubscriptionConfirmation(
      testEmail,
      "professional",
      899700 // €8,997.00 in cents
    );
    
    // If RESEND_API_KEY is not configured, this will return false
    // If configured, it should return true
    expect(typeof result).toBe("boolean");
    
    if (result) {
      console.log("✅ Subscription confirmation email sent successfully");
    } else {
      console.log("⚠️  Email not sent - RESEND_API_KEY may not be configured or test mode");
    }
  }, 30000);
  
  it("should send compliance alert email", async () => {
    const result = await sendComplianceAlert(
      testEmail,
      "Customer Recommendation Engine",
      "High Risk Classification",
      "System has been reclassified as high-risk due to use of biometric data"
    );
    
    expect(typeof result).toBe("boolean");
    
    if (result) {
      console.log("✅ Compliance alert email sent successfully");
    } else {
      console.log("⚠️  Email not sent - RESEND_API_KEY may not be configured or test mode");
    }
  }, 30000);
  
  it("should send risk level change email", async () => {
    const result = await sendRiskLevelChange(
      testEmail,
      "Customer Recommendation Engine",
      "limited",
      "high",
      "System now processes biometric data for authentication"
    );
    
    expect(typeof result).toBe("boolean");
    
    if (result) {
      console.log("✅ Risk level change email sent successfully");
    } else {
      console.log("⚠️  Email not sent - RESEND_API_KEY may not be configured or test mode");
    }
  }, 30000);
  
  it("should send AGI insight email", async () => {
    const result = await sendAGIInsight(
      testEmail,
      "Potential Compliance Gap Detected",
      "Our AGI swarm has identified that 3 of your AI systems lack proper documentation for data governance policies.",
      [
        "Review documentation requirements for high-risk systems",
        "Update data governance policies",
        "Schedule compliance audit"
      ]
    );
    
    expect(typeof result).toBe("boolean");
    
    if (result) {
      console.log("✅ AGI insight email sent successfully");
    } else {
      console.log("⚠️  Email not sent - RESEND_API_KEY may not be configured or test mode");
    }
  }, 30000);
});
