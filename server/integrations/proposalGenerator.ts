/**
 * AI-Powered Automatic Proposal Generator
 * 
 * Generates personalized proposals for interested leads using LLM:
 * - Company-specific analysis
 * - Custom pricing based on company size
 * - ROI calculations
 * - Implementation timeline
 * - PDF export ready
 */

import { invokeLLM } from "../_core/llm";
import { CRMLead, getAllLeads, updateLeadStage } from "../crm/outreachCRM";
import { notifyOwner } from "../_core/notification";
import { LeadScore, calculateLeadScore } from "../crm/leadScoring";

// ============================================
// PROPOSAL TYPES
// ============================================

export interface Proposal {
  id: string;
  leadId: string;
  company: string;
  contactName: string;
  contactEmail: string;
  
  // Proposal content
  executiveSummary: string;
  companyAnalysis: string;
  challenges: string[];
  solutions: string[];
  
  // Pricing
  recommendedPlan: "starter" | "professional" | "enterprise" | "ultimate";
  monthlyPrice: number;
  annualPrice: number;
  annualSavings: number;
  
  // ROI
  estimatedTimeSavings: number; // hours per month
  estimatedCostSavings: number; // EUR per year
  paybackPeriod: number; // months
  threeYearROI: number; // percentage
  
  // Timeline
  implementationWeeks: number;
  phases: ProposalPhase[];
  
  // Meta
  createdAt: Date;
  expiresAt: Date;
  status: "draft" | "sent" | "viewed" | "accepted" | "rejected" | "expired";
  viewedAt: Date | null;
  respondedAt: Date | null;
}

interface ProposalPhase {
  name: string;
  duration: string;
  activities: string[];
}

// In-memory proposal store
const proposals: Map<string, Proposal> = new Map();

// ============================================
// PRICING CONFIGURATION
// ============================================

const PRICING = {
  starter: {
    monthly: 299,
    annual: 3588,
    aiSystems: 10,
    users: 5,
  },
  professional: {
    monthly: 799,
    annual: 9588,
    aiSystems: 50,
    users: 20,
  },
  enterprise: {
    monthly: 2499,
    annual: 29988,
    aiSystems: 200,
    users: 100,
  },
  ultimate: {
    monthly: 7999,
    annual: 95988,
    aiSystems: "Unlimited",
    users: "Unlimited",
  },
};

// ============================================
// PROPOSAL GENERATION
// ============================================

/**
 * Determine recommended plan based on company size and AI systems
 */
function determineRecommendedPlan(lead: CRMLead): "starter" | "professional" | "enterprise" | "ultimate" {
  const aiSystems = typeof lead.aiSystems === "number" ? lead.aiSystems : parseInt(String(lead.aiSystems)) || 10;
  const companySize = lead.companySize;
  
  if (aiSystems > 100 || companySize === "1000+") {
    return "ultimate";
  } else if (aiSystems > 50 || companySize === "201-1000") {
    return "enterprise";
  } else if (aiSystems > 10 || companySize === "51-200") {
    return "professional";
  }
  return "starter";
}

/**
 * Calculate ROI metrics
 */
function calculateROI(lead: CRMLead, plan: keyof typeof PRICING): {
  timeSavings: number;
  costSavings: number;
  paybackPeriod: number;
  threeYearROI: number;
} {
  const aiSystems = typeof lead.aiSystems === "number" ? lead.aiSystems : parseInt(String(lead.aiSystems)) || 10;
  const hoursPerSystemManual = 40; // Hours to document one AI system manually
  const hoursPerSystemWithPlatform = 4; // Hours with LOGIK SYSTEMS
  
  const timeSavingsPerSystem = hoursPerSystemManual - hoursPerSystemWithPlatform;
  const totalTimeSavings = timeSavingsPerSystem * aiSystems;
  
  const hourlyRate = 150; // EUR per hour for compliance work
  const annualCostSavings = totalTimeSavings * hourlyRate;
  
  const annualCost = PRICING[plan].annual;
  const paybackPeriod = Math.ceil((annualCost / annualCostSavings) * 12);
  
  const threeYearSavings = (annualCostSavings * 3) - (annualCost * 3);
  const threeYearROI = (threeYearSavings / (annualCost * 3)) * 100;
  
  return {
    timeSavings: totalTimeSavings,
    costSavings: annualCostSavings,
    paybackPeriod: Math.max(1, paybackPeriod),
    threeYearROI: Math.round(threeYearROI),
  };
}

/**
 * Generate implementation phases
 */
function generateImplementationPhases(lead: CRMLead): ProposalPhase[] {
  const aiSystems = lead.aiSystems;
  
  return [
    {
      name: "Phase 1: Onboarding & Setup",
      duration: "Woche 1-2",
      activities: [
        "Kick-off Meeting mit Ihrem Team",
        "Plattform-Konfiguration und Branding",
        "Benutzerkonten und Zugriffsrechte einrichten",
        "Integration mit bestehenden Systemen",
      ],
    },
    {
      name: "Phase 2: KI-System-Inventar",
      duration: "Woche 2-4",
      activities: [
        `Import aller ${aiSystems} KI-Systeme`,
        "Automatische Risikoklassifizierung",
        "Gap-Analyse für jedes System",
        "Priorisierung nach Compliance-Dringlichkeit",
      ],
    },
    {
      name: "Phase 3: Dokumentation",
      duration: "Woche 4-8",
      activities: [
        "Technische Dokumentation generieren",
        "Risikobewertungen durchführen",
        "Konformitätserklärungen erstellen",
        "Audit-Trail einrichten",
      ],
    },
    {
      name: "Phase 4: Go-Live & Optimierung",
      duration: "Woche 8-10",
      activities: [
        "Finale Überprüfung aller Dokumente",
        "Team-Training und Zertifizierung",
        "Monitoring-Dashboard aktivieren",
        "Kontinuierliche Compliance-Überwachung",
      ],
    },
  ];
}

/**
 * Generate proposal using AI
 */
export async function generateProposal(leadId: string): Promise<Proposal | null> {
  const leads = getAllLeads();
  const lead = leads.find(l => l.id === leadId);
  if (!lead) {
    console.log(`[ProposalGen] ❌ Lead not found: ${leadId}`);
    return null;
  }
  
  console.log(`[ProposalGen] 🤖 Generating proposal for ${lead.company}...`);
  
  const recommendedPlan = determineRecommendedPlan(lead);
  const roi = calculateROI(lead, recommendedPlan);
  const phases = generateImplementationPhases(lead);
  
  // Generate AI content
  let executiveSummary = "";
  let companyAnalysis = "";
  let challenges: string[] = [];
  let solutions: string[] = [];
  
  try {
    // Generate executive summary with LLM
    const summaryResponse = await invokeLLM({
      messages: [
        {
          role: "system",
          content: "Du bist ein Enterprise Sales Consultant für LOGIK SYSTEMS, eine EU AI Act Compliance Plattform. Schreibe professionell und überzeugend auf Deutsch.",
        },
        {
          role: "user",
          content: `Erstelle eine Executive Summary (max 150 Wörter) für ein Angebot an:
          
Unternehmen: ${lead.company}
Branche: ${lead.industry}
KI-Systeme: ${lead.aiSystems}
Unternehmensgröße: ${lead.companySize} Mitarbeiter

Das Angebot ist für den ${recommendedPlan.toUpperCase()} Plan (€${PRICING[recommendedPlan].monthly}/Monat).
ROI: ${roi.threeYearROI}% über 3 Jahre, Payback in ${roi.paybackPeriod} Monaten.

Fokussiere auf:
1. Warum EU AI Act Compliance jetzt wichtig ist
2. Spezifische Vorteile für ${lead.company}
3. Klarer Call-to-Action`,
        },
      ],
    });
    
    const summaryContent = summaryResponse.choices[0]?.message?.content;
    executiveSummary = typeof summaryContent === "string" ? summaryContent : "";
    
    // Generate company analysis
    const analysisResponse = await invokeLLM({
      messages: [
        {
          role: "system",
          content: "Du bist ein Enterprise Sales Consultant. Analysiere Unternehmen im Kontext des EU AI Act.",
        },
        {
          role: "user",
          content: `Analysiere ${lead.company} (${lead.industry}) bezüglich EU AI Act Compliance in 100 Wörtern:
- Wahrscheinliche KI-Anwendungen in der Branche
- Spezifische Compliance-Risiken
- Wettbewerbsvorteile durch frühe Compliance`,
        },
      ],
    });
    
    const analysisContent = analysisResponse.choices[0]?.message?.content;
    companyAnalysis = typeof analysisContent === "string" ? analysisContent : "";
    
    // Generate challenges and solutions
    challenges = [
      `Klassifizierung von ${lead.aiSystems} KI-Systemen nach EU AI Act Risikoklassen`,
      "Erstellung technischer Dokumentation für High-Risk Systeme",
      "Kontinuierliche Überwachung und Aktualisierung der Compliance",
      "Vorbereitung auf Audits und Konformitätsbewertungen",
      "Schulung der Mitarbeiter zu EU AI Act Anforderungen",
    ];
    
    solutions = [
      "Automatische Risikoklassifizierung aller KI-Systeme in Minuten",
      "KI-gestützte Dokumentationsgenerierung mit 90% Zeitersparnis",
      "Echtzeit-Monitoring mit automatischen Compliance-Alerts",
      "Audit-ready Reports auf Knopfdruck",
      "Integrierte Schulungsmodule und Zertifizierungen",
    ];
    
  } catch (error) {
    console.error("[ProposalGen] LLM error:", error);
    
    // Fallback content
    executiveSummary = `${lead.company} steht vor der Herausforderung, ${lead.aiSystems} KI-Systeme EU AI Act-konform zu machen. LOGIK SYSTEMS bietet die ideale Lösung mit automatisierter Compliance, die bis zu 90% Zeit spart und einen ROI von ${roi.threeYearROI}% über 3 Jahre ermöglicht.`;
    companyAnalysis = `Als führendes Unternehmen in ${lead.industry} setzt ${lead.company} auf innovative KI-Lösungen. Der EU AI Act erfordert umfassende Compliance-Maßnahmen, die ohne Automatisierung erhebliche Ressourcen binden würden.`;
    challenges = [
      "Manuelle Klassifizierung aller KI-Systeme",
      "Aufwändige Dokumentationserstellung",
      "Fehlende Übersicht über Compliance-Status",
    ];
    solutions = [
      "Automatische Risikoklassifizierung",
      "KI-gestützte Dokumentation",
      "Echtzeit-Compliance-Dashboard",
    ];
  }
  
  // Create proposal
  const proposalId = `prop_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  const proposal: Proposal = {
    id: proposalId,
    leadId: lead.id,
    company: lead.company,
    contactName: lead.contactName || "Geschäftsführung",
    contactEmail: lead.contactEmail,
    
    executiveSummary,
    companyAnalysis,
    challenges,
    solutions,
    
    recommendedPlan,
    monthlyPrice: PRICING[recommendedPlan].monthly,
    annualPrice: PRICING[recommendedPlan].annual,
    annualSavings: PRICING[recommendedPlan].monthly * 12 - PRICING[recommendedPlan].annual,
    
    estimatedTimeSavings: roi.timeSavings,
    estimatedCostSavings: roi.costSavings,
    paybackPeriod: roi.paybackPeriod,
    threeYearROI: roi.threeYearROI,
    
    implementationWeeks: 10,
    phases,
    
    createdAt: new Date(),
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
    status: "draft",
    viewedAt: null,
    respondedAt: null,
  };
  
  proposals.set(proposalId, proposal);
  console.log(`[ProposalGen] ✅ Proposal generated: ${proposalId}`);
  
  // Update lead stage
  updateLeadStage(leadId, "proposal", `Angebot erstellt: ${proposalId}`);
  
  // Notify owner
  await notifyOwner({
    title: `📄 Angebot erstellt: ${lead.company}`,
    content: `
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📄 NEUES ANGEBOT GENERIERT
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🏢 Unternehmen: ${lead.company}
📧 Kontakt: ${lead.contactEmail}
🏭 Branche: ${lead.industry}

💰 ANGEBOT
━━━━━━━━━━━━━━━━━━
• Plan: ${recommendedPlan.toUpperCase()}
• Monatlich: €${PRICING[recommendedPlan].monthly}
• Jährlich: €${PRICING[recommendedPlan].annual}
• Ersparnis: €${proposal.annualSavings}/Jahr

📈 ROI BERECHNUNG
━━━━━━━━━━━━━━━━━━
• Zeitersparnis: ${roi.timeSavings} Stunden/Jahr
• Kostenersparnis: €${roi.costSavings.toLocaleString('de-DE')}/Jahr
• Payback: ${roi.paybackPeriod} Monate
• 3-Jahres-ROI: ${roi.threeYearROI}%

📋 EXECUTIVE SUMMARY
━━━━━━━━━━━━━━━━━━
${executiveSummary}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Proposal ID: ${proposalId}
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
    `,
  });
  
  return proposal;
}

/**
 * Get all proposals
 */
export function getAllProposals(): Proposal[] {
  return Array.from(proposals.values());
}

/**
 * Get proposal by ID
 */
export function getProposalById(id: string): Proposal | undefined {
  return proposals.get(id);
}

/**
 * Get proposals for a lead
 */
export function getProposalsForLead(leadId: string): Proposal[] {
  return Array.from(proposals.values()).filter(p => p.leadId === leadId);
}

/**
 * Update proposal status
 */
export function updateProposalStatus(
  proposalId: string,
  status: Proposal["status"]
): boolean {
  const proposal = proposals.get(proposalId);
  if (!proposal) return false;
  
  proposal.status = status;
  
  if (status === "viewed") {
    proposal.viewedAt = new Date();
  } else if (status === "accepted" || status === "rejected") {
    proposal.respondedAt = new Date();
  }
  
  return true;
}

// ============================================
// AUTOMATIC PROPOSAL SCHEDULER
// ============================================

/**
 * Check for leads that should receive proposals
 */
async function checkForProposalCandidates(): Promise<void> {
  console.log("[ProposalGen] 🔍 Checking for proposal candidates...");
  
  const leads = getAllLeads();
  const candidates = leads.filter(lead => {
    // Leads in "interested" or "meeting" stage without a proposal
    const hasProposal = getProposalsForLead(lead.id).length > 0;
    return !hasProposal && (lead.stage === "interested" || lead.stage === "meeting");
  });
  
  console.log(`[ProposalGen] 📊 Found ${candidates.length} candidates`);
  
  // Generate proposals for top candidates (limit to 3 per run)
  for (const lead of candidates.slice(0, 3)) {
    await generateProposal(lead.id);
    await new Promise(resolve => setTimeout(resolve, 5000)); // Delay between generations
  }
}

/**
 * Start automatic proposal generation scheduler
 */
export function startProposalGeneratorScheduler(): void {
  console.log("[ProposalGen] 🚀 Starting proposal generator scheduler...");
  
  // Check for candidates every 2 hours
  setInterval(() => {
    checkForProposalCandidates().catch(console.error);
  }, 2 * 60 * 60 * 1000);
  
  // Initial check after 15 minutes
  setTimeout(() => {
    checkForProposalCandidates().catch(console.error);
  }, 15 * 60 * 1000);
  
  console.log("[ProposalGen] ✅ Proposal generator started (checks every 2 hours)");
}

/**
 * Generate proposal HTML for email/PDF
 */
export function generateProposalHTML(proposalId: string): string | null {
  const proposal = proposals.get(proposalId);
  if (!proposal) return null;
  
  return `
<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="UTF-8">
  <title>Angebot für ${proposal.company} - LOGIK SYSTEMS</title>
  <style>
    body { font-family: 'Segoe UI', Arial, sans-serif; line-height: 1.6; color: #1a1a1a; max-width: 800px; margin: 0 auto; padding: 40px; }
    .header { text-align: center; border-bottom: 3px solid #2563eb; padding-bottom: 20px; margin-bottom: 30px; }
    .logo { font-size: 24px; font-weight: bold; color: #2563eb; }
    h1 { color: #1a1a1a; font-size: 28px; }
    h2 { color: #2563eb; border-bottom: 1px solid #e5e7eb; padding-bottom: 10px; }
    .highlight { background: #eff6ff; padding: 20px; border-radius: 8px; margin: 20px 0; }
    .pricing { background: #2563eb; color: white; padding: 30px; border-radius: 12px; text-align: center; }
    .pricing h3 { margin: 0; font-size: 24px; }
    .pricing .price { font-size: 48px; font-weight: bold; margin: 10px 0; }
    .roi-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; margin: 20px 0; }
    .roi-card { background: #f9fafb; padding: 20px; border-radius: 8px; text-align: center; }
    .roi-card .value { font-size: 32px; font-weight: bold; color: #2563eb; }
    .phase { background: #f9fafb; padding: 15px; border-radius: 8px; margin: 10px 0; }
    .phase h4 { margin: 0 0 10px 0; color: #2563eb; }
    ul { padding-left: 20px; }
    .cta { text-align: center; margin: 40px 0; }
    .cta-button { display: inline-block; background: #2563eb; color: white; padding: 15px 40px; border-radius: 8px; text-decoration: none; font-weight: bold; font-size: 18px; }
    .footer { text-align: center; color: #6b7280; font-size: 14px; margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e7eb; }
  </style>
</head>
<body>
  <div class="header">
    <div class="logo">LOGIK SYSTEMS</div>
    <h1>Individuelles Angebot für ${proposal.company}</h1>
    <p>Erstellt am ${proposal.createdAt.toLocaleDateString('de-DE')} | Gültig bis ${proposal.expiresAt.toLocaleDateString('de-DE')}</p>
  </div>
  
  <h2>Executive Summary</h2>
  <div class="highlight">
    <p>${proposal.executiveSummary}</p>
  </div>
  
  <h2>Unternehmensanalyse</h2>
  <p>${proposal.companyAnalysis}</p>
  
  <h2>Ihre Herausforderungen</h2>
  <ul>
    ${proposal.challenges.map(c => `<li>${c}</li>`).join('')}
  </ul>
  
  <h2>Unsere Lösungen</h2>
  <ul>
    ${proposal.solutions.map(s => `<li>${s}</li>`).join('')}
  </ul>
  
  <h2>Empfohlener Plan</h2>
  <div class="pricing">
    <h3>${proposal.recommendedPlan.toUpperCase()} PLAN</h3>
    <div class="price">€${proposal.monthlyPrice}/Monat</div>
    <p>oder €${proposal.annualPrice}/Jahr (Sie sparen €${proposal.annualSavings})</p>
  </div>
  
  <h2>Return on Investment</h2>
  <div class="roi-grid">
    <div class="roi-card">
      <div class="value">${proposal.estimatedTimeSavings}h</div>
      <div>Zeitersparnis pro Jahr</div>
    </div>
    <div class="roi-card">
      <div class="value">€${proposal.estimatedCostSavings.toLocaleString('de-DE')}</div>
      <div>Kostenersparnis pro Jahr</div>
    </div>
    <div class="roi-card">
      <div class="value">${proposal.paybackPeriod} Monate</div>
      <div>Payback-Periode</div>
    </div>
    <div class="roi-card">
      <div class="value">${proposal.threeYearROI}%</div>
      <div>3-Jahres-ROI</div>
    </div>
  </div>
  
  <h2>Implementierungsplan</h2>
  ${proposal.phases.map(phase => `
    <div class="phase">
      <h4>${phase.name} (${phase.duration})</h4>
      <ul>
        ${phase.activities.map(a => `<li>${a}</li>`).join('')}
      </ul>
    </div>
  `).join('')}
  
  <div class="cta">
    <p><strong>Bereit, Ihre EU AI Act Compliance zu automatisieren?</strong></p>
    <a href="https://logikaiact-7dvrvsuw.manus.space/pricing" class="cta-button">Jetzt starten</a>
  </div>
  
  <div class="footer">
    <p>LOGIK SYSTEMS GmbH | EU AI Act Compliance Platform</p>
    <p>Proposal ID: ${proposal.id}</p>
  </div>
</body>
</html>
  `;
}
