import { describe, it, expect } from "vitest";
import { Resend } from "resend";

describe("Resend API Configuration", () => {
  it("should validate Resend API key by sending test email", async () => {
    const resend = new Resend(process.env.RESEND_API_KEY);
    
    // This is a sending-only API key, so we validate by attempting to send
    // Note: This will fail if the domain is not verified, but that's expected
    // The key validation itself will succeed if the API key is correct
    
    try {
      const { data, error } = await resend.emails.send({
        from: "test@logik-systems.com",
        to: "test@example.com",
        subject: "API Key Validation Test",
        text: "This is a test email to validate the Resend API key.",
      });
      
      // If we get a domain verification error, that means the API key is valid
      // but the domain needs to be verified (which is expected)
      if (error && error.name === "validation_error" && error.message.includes("domain")) {
        console.log("[Resend Test] API key is valid (domain verification required)");
        console.log("[Resend Test] Error:", error.message);
        // This is actually success - the API key works, just need to verify domain
        expect(error.name).toBe("validation_error");
        return;
      }
      
      // If we get a successful response, the API key is definitely valid
      if (data) {
        console.log("[Resend Test] API key is valid and email sent successfully");
        console.log("[Resend Test] Email ID:", data.id);
        expect(data.id).toBeDefined();
        return;
      }
      
      // Any other error means the API key is invalid
      if (error) {
        console.error("[Resend Test] API key validation failed:", error);
        throw new Error(`Invalid API key: ${error.message}`);
      }
    } catch (error: any) {
      console.error("[Resend Test] Validation failed:", error.message);
      throw error;
    }
  });
});
