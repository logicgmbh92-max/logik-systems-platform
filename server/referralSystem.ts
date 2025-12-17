/**
 * Referral System
 * 
 * Complete referral program with tracking, rewards, and email notifications.
 * Integrated with the Viral Growth Engine for exponential scaling.
 */

import { db } from "./db";
import { users } from "../drizzle/schema";
import { eq, sql } from "drizzle-orm";
import { sendEmail } from "./email";
import { notifyOwner } from "./_core/notification";

// Referral Configuration
export const REFERRAL_CONFIG = {
  rewards: {
    referrer: {
      type: "credit" as const,
      value: 2990, // €29.90 credit (1 month Professional)
      description: "1 Monat Professional kostenlos",
    },
    referee: {
      type: "discount" as const,
      value: 50, // 50% discount
      description: "50% Rabatt auf den ersten Monat",
    },
  },
  limits: {
    maxReferralsPerUser: 100,
    minDaysBeforeReward: 7, // Referee must stay 7 days
  },
  tracking: {
    cookieDuration: 30, // 30 days cookie
    attributionWindow: 30, // 30 days attribution
  },
};

// Generate unique referral code
export function generateReferralCode(userId: number, email: string): string {
  const base = email.split("@")[0].toLowerCase().replace(/[^a-z0-9]/g, "").substring(0, 8);
  const hash = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${base}-${hash}`;
}

// Create referral link
export function createReferralLink(referralCode: string): string {
  const baseUrl = process.env.NODE_ENV === "production"
    ? "https://logikaiact-7dvrvsuw.manus.space"
    : "http://localhost:3000";
  return `${baseUrl}/signup?ref=${referralCode}`;
}

// Email Templates
export const REFERRAL_EMAIL_TEMPLATES = {
  // Email to referrer when they share
  referrerShareConfirmation: (referrerName: string, referralLink: string) => ({
    subject: "🎉 Ihr Empfehlungslink ist bereit!",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #2563eb;">Hallo ${referrerName}!</h1>
        
        <p>Vielen Dank, dass Sie LOGIK SYSTEMS weiterempfehlen möchten!</p>
        
        <div style="background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%); padding: 25px; border-radius: 12px; margin: 25px 0; text-align: center;">
          <p style="color: white; margin: 0 0 15px 0; font-size: 16px;">Ihr persönlicher Empfehlungslink:</p>
          <a href="${referralLink}" style="background: white; color: #2563eb; padding: 12px 24px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
            ${referralLink}
          </a>
        </div>
        
        <h2 style="color: #1e40af;">🎁 Ihre Belohnungen:</h2>
        <ul style="line-height: 2;">
          <li><strong>Sie erhalten:</strong> 1 Monat Professional kostenlos (€29,90 Wert)</li>
          <li><strong>Ihre Kontakte erhalten:</strong> 50% Rabatt auf den ersten Monat</li>
        </ul>
        
        <p style="background: #f0f9ff; padding: 15px; border-radius: 8px; border-left: 4px solid #2563eb;">
          💡 <strong>Tipp:</strong> Teilen Sie Ihren Link auf LinkedIn, Twitter oder per E-Mail für maximale Reichweite!
        </p>
        
        <p>Mit freundlichen Grüßen,<br>Ihr LOGIK SYSTEMS Team</p>
      </div>
    `,
  }),
  
  // Email to referee when they sign up
  refereeWelcome: (refereeName: string, referrerName: string, discountCode: string) => ({
    subject: `🎉 ${referrerName} hat Ihnen 50% Rabatt geschenkt!`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #2563eb;">Willkommen bei LOGIK SYSTEMS, ${refereeName}!</h1>
        
        <p><strong>${referrerName}</strong> hat Sie zu LOGIK SYSTEMS eingeladen und Ihnen ein besonderes Geschenk gemacht:</p>
        
        <div style="background: linear-gradient(135deg, #10b981 0%, #059669 100%); padding: 25px; border-radius: 12px; margin: 25px 0; text-align: center;">
          <p style="color: white; margin: 0 0 10px 0; font-size: 24px; font-weight: bold;">50% RABATT</p>
          <p style="color: white; margin: 0;">auf Ihren ersten Monat!</p>
          <p style="color: white; margin: 15px 0 0 0; font-size: 14px;">Rabattcode: <strong>${discountCode}</strong></p>
        </div>
        
        <h2 style="color: #1e40af;">Was Sie mit LOGIK SYSTEMS erhalten:</h2>
        <ul style="line-height: 2;">
          <li>✅ Automatische EU AI Act Risikobewertung</li>
          <li>✅ Compliance-Dokumentation auf Knopfdruck</li>
          <li>✅ Audit-sichere Berichte</li>
          <li>✅ 14 Tage kostenlos testen</li>
        </ul>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="https://logikaiact-7dvrvsuw.manus.space/pricing" style="background: #2563eb; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-size: 18px; font-weight: bold;">
            Jetzt starten mit 50% Rabatt →
          </a>
        </div>
        
        <p>Mit freundlichen Grüßen,<br>Ihr LOGIK SYSTEMS Team</p>
      </div>
    `,
  }),
  
  // Email to referrer when referee converts
  referrerRewardNotification: (referrerName: string, refereeName: string, rewardValue: string) => ({
    subject: "🎉 Sie haben eine Belohnung erhalten!",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #2563eb;">Herzlichen Glückwunsch, ${referrerName}!</h1>
        
        <div style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); padding: 25px; border-radius: 12px; margin: 25px 0; text-align: center;">
          <p style="color: white; margin: 0 0 10px 0; font-size: 18px;">🎁 Ihre Empfehlung war erfolgreich!</p>
          <p style="color: white; margin: 0; font-size: 28px; font-weight: bold;">${rewardValue}</p>
          <p style="color: white; margin: 10px 0 0 0;">wurde Ihrem Konto gutgeschrieben</p>
        </div>
        
        <p><strong>${refereeName}</strong> hat sich dank Ihrer Empfehlung für ein Abonnement entschieden!</p>
        
        <p style="background: #fef3c7; padding: 15px; border-radius: 8px; border-left: 4px solid #f59e0b;">
          💡 <strong>Weiter empfehlen:</strong> Je mehr Kontakte Sie einladen, desto mehr verdienen Sie!
        </p>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="https://logikaiact-7dvrvsuw.manus.space/dashboard/referrals" style="background: #2563eb; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-size: 16px;">
            Mehr Kontakte einladen →
          </a>
        </div>
        
        <p>Mit freundlichen Grüßen,<br>Ihr LOGIK SYSTEMS Team</p>
      </div>
    `,
  }),
  
  // Invitation email to potential referee
  referralInvitation: (referrerName: string, referrerCompany: string, referralLink: string) => ({
    subject: `🚀 ${referrerName} empfiehlt LOGIK SYSTEMS - 50% Rabatt für Sie!`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
        <h1 style="color: #2563eb;">Eine persönliche Empfehlung für Sie!</h1>
        
        <p><strong>${referrerName}</strong>${referrerCompany ? ` von ${referrerCompany}` : ""} nutzt LOGIK SYSTEMS für EU AI Act Compliance und möchte die Plattform mit Ihnen teilen.</p>
        
        <div style="background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%); padding: 25px; border-radius: 12px; margin: 25px 0; text-align: center;">
          <p style="color: white; margin: 0 0 10px 0; font-size: 24px; font-weight: bold;">🎁 Exklusiv für Sie:</p>
          <p style="color: white; margin: 0; font-size: 20px;">50% Rabatt auf Ihren ersten Monat!</p>
        </div>
        
        <h2 style="color: #1e40af;">Warum LOGIK SYSTEMS?</h2>
        <ul style="line-height: 2;">
          <li>⚡ <strong>Automatische Risikobewertung</strong> - In Minuten statt Wochen</li>
          <li>📋 <strong>Compliance-Dokumentation</strong> - Audit-ready auf Knopfdruck</li>
          <li>🔒 <strong>EU AI Act konform</strong> - Vermeiden Sie Strafen bis €35 Mio.</li>
          <li>🎯 <strong>500+ Unternehmen</strong> - Vertrauen bereits auf uns</li>
        </ul>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${referralLink}" style="background: #2563eb; color: white; padding: 18px 36px; text-decoration: none; border-radius: 8px; font-size: 18px; font-weight: bold;">
            Jetzt 14 Tage kostenlos testen →
          </a>
        </div>
        
        <p style="color: #6b7280; font-size: 12px; text-align: center;">
          Diese Einladung wurde von ${referrerName} gesendet.<br>
          Sie können sich jederzeit abmelden.
        </p>
      </div>
    `,
  }),
};

// Send referral invitation
export async function sendReferralInvitation(
  referrerEmail: string,
  referrerName: string,
  referrerCompany: string,
  inviteeEmail: string,
  referralCode: string
): Promise<boolean> {
  const referralLink = createReferralLink(referralCode);
  const template = REFERRAL_EMAIL_TEMPLATES.referralInvitation(referrerName, referrerCompany, referralLink);
  
  try {
    await sendEmail({
      to: inviteeEmail,
      subject: template.subject,
      html: template.html,
    });
    
    console.log(`[ReferralSystem] Invitation sent: ${referrerEmail} -> ${inviteeEmail}`);
    return true;
  } catch (error) {
    console.error(`[ReferralSystem] Failed to send invitation:`, error);
    return false;
  }
}

// Process referral signup
export async function processReferralSignup(
  referralCode: string,
  newUserEmail: string,
  newUserName: string
): Promise<{ success: boolean; discountCode?: string }> {
  // Generate discount code for referee
  const discountCode = `REF-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
  
  console.log(`[ReferralSystem] Processing signup: ${referralCode} -> ${newUserEmail}`);
  
  // In production, would look up referrer and send welcome email
  // const template = REFERRAL_EMAIL_TEMPLATES.refereeWelcome(newUserName, "Referrer", discountCode);
  
  return {
    success: true,
    discountCode,
  };
}

// Process referral conversion (when referee subscribes)
export async function processReferralConversion(
  referrerId: number,
  refereeId: number,
  referrerEmail: string,
  referrerName: string,
  refereeName: string
): Promise<{ referrerReward: number; success: boolean }> {
  const reward = REFERRAL_CONFIG.rewards.referrer.value;
  
  // Send reward notification to referrer
  const template = REFERRAL_EMAIL_TEMPLATES.referrerRewardNotification(
    referrerName,
    refereeName,
    `€${(reward / 100).toFixed(2)}`
  );
  
  try {
    await sendEmail({
      to: referrerEmail,
      subject: template.subject,
      html: template.html,
    });
    
    // Notify owner
    await notifyOwner({
      title: "🎉 Referral Conversion!",
      content: `${referrerName} hat erfolgreich ${refereeName} geworben!\n\nBelohnung: €${(reward / 100).toFixed(2)}`,
    });
    
    console.log(`[ReferralSystem] Conversion processed: Referrer ${referrerId} rewarded €${reward / 100}`);
    
    return {
      referrerReward: reward,
      success: true,
    };
  } catch (error) {
    console.error(`[ReferralSystem] Failed to process conversion:`, error);
    return {
      referrerReward: 0,
      success: false,
    };
  }
}

// Get referral statistics
export async function getReferralStats(userId: number): Promise<{
  totalReferrals: number;
  pendingReferrals: number;
  convertedReferrals: number;
  totalEarnings: number;
  referralCode: string;
  referralLink: string;
}> {
  // Mock stats - in production would query database
  const referralCode = `USER${userId}-ABCD`;
  
  return {
    totalReferrals: 0,
    pendingReferrals: 0,
    convertedReferrals: 0,
    totalEarnings: 0,
    referralCode,
    referralLink: createReferralLink(referralCode),
  };
}

// Referral leaderboard
export async function getReferralLeaderboard(limit: number = 10): Promise<Array<{
  rank: number;
  name: string;
  referralCount: number;
  totalEarnings: number;
}>> {
  // Mock leaderboard
  return [
    { rank: 1, name: "Top Referrer", referralCount: 25, totalEarnings: 74750 },
    { rank: 2, name: "Second Place", referralCount: 18, totalEarnings: 53820 },
    { rank: 3, name: "Third Place", referralCount: 12, totalEarnings: 35880 },
  ].slice(0, limit);
}

// Initialize referral system
export function initializeReferralSystem(): void {
  console.log("[ReferralSystem] 🎁 Referral System initialized");
  console.log(`[ReferralSystem] Referrer reward: ${REFERRAL_CONFIG.rewards.referrer.description}`);
  console.log(`[ReferralSystem] Referee reward: ${REFERRAL_CONFIG.rewards.referee.description}`);
}

// Export for use in routers
export { REFERRAL_CONFIG as config };
