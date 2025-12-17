/**
 * Growth Analytics & Optimization Engine
 * 
 * Comprehensive analytics for exponential growth tracking:
 * - Viral coefficient calculation
 * - Customer Acquisition Cost (CAC) analysis
 * - Lifetime Value (LTV) modeling
 * - Growth rate predictions
 * - Channel attribution
 * - ROI optimization
 */

// Growth Metrics Interface
export interface GrowthMetrics {
  // Core Metrics
  mrr: number; // Monthly Recurring Revenue
  arr: number; // Annual Recurring Revenue
  customers: number;
  newCustomers: number;
  churnedCustomers: number;
  
  // Growth Rates
  mrrGrowthRate: number;
  customerGrowthRate: number;
  revenueGrowthRate: number;
  
  // Unit Economics
  cac: number; // Customer Acquisition Cost
  ltv: number; // Lifetime Value
  ltvCacRatio: number;
  paybackPeriod: number; // months
  
  // Viral Metrics
  viralCoefficient: number;
  viralCycleTime: number; // days
  organicGrowthRate: number;
  
  // Retention
  monthlyChurnRate: number;
  netRevenueRetention: number;
  grossRevenueRetention: number;
}

// Channel Performance
export interface ChannelPerformance {
  channel: string;
  spend: number;
  impressions: number;
  clicks: number;
  conversions: number;
  revenue: number;
  cac: number;
  roas: number; // Return on Ad Spend
  ctr: number; // Click-Through Rate
  conversionRate: number;
  contribution: number; // % of total conversions
}

// Cohort Analysis
export interface CohortData {
  cohortMonth: string;
  initialCustomers: number;
  retentionByMonth: number[]; // % retained each month
  revenueByMonth: number[];
  ltv: number;
  averageLifespan: number; // months
}

// Growth Prediction Model
export interface GrowthPrediction {
  month: number;
  projectedMRR: number;
  projectedCustomers: number;
  projectedCAC: number;
  projectedLTV: number;
  confidenceInterval: {
    lower: number;
    upper: number;
  };
  assumptions: string[];
}

// Calculate Viral Coefficient
export function calculateViralCoefficient(
  invitesSent: number,
  invitesAccepted: number,
  customersWhoInvited: number,
  totalCustomers: number
): {
  viralCoefficient: number;
  interpretation: string;
  recommendations: string[];
} {
  // K = i * c
  // i = invites per customer
  // c = conversion rate of invites
  
  const invitesPerCustomer = customersWhoInvited > 0 
    ? invitesSent / customersWhoInvited 
    : 0;
  const inviteConversionRate = invitesSent > 0 
    ? invitesAccepted / invitesSent 
    : 0;
  const viralCoefficient = invitesPerCustomer * inviteConversionRate;
  
  let interpretation: string;
  const recommendations: string[] = [];
  
  if (viralCoefficient >= 1) {
    interpretation = "🚀 Exponentielles virales Wachstum! Jeder Kunde bringt mindestens einen neuen Kunden.";
    recommendations.push("Skalieren Sie die Infrastruktur für schnelles Wachstum");
    recommendations.push("Optimieren Sie das Onboarding für neue Nutzer");
  } else if (viralCoefficient >= 0.5) {
    interpretation = "📈 Starkes virales Potenzial. Wachstum wird durch Viralität beschleunigt.";
    recommendations.push("Verbessern Sie die Einladungs-Incentives");
    recommendations.push("Vereinfachen Sie den Sharing-Prozess");
  } else if (viralCoefficient >= 0.2) {
    interpretation = "📊 Moderates virales Wachstum. Viralität unterstützt andere Kanäle.";
    recommendations.push("Implementieren Sie ein Referral-Programm mit Belohnungen");
    recommendations.push("Fügen Sie Social-Sharing-Buttons hinzu");
  } else {
    interpretation = "📉 Geringes virales Wachstum. Fokus auf andere Akquisitionskanäle nötig.";
    recommendations.push("Analysieren Sie, warum Kunden nicht einladen");
    recommendations.push("Testen Sie verschiedene Einladungs-Mechanismen");
  }
  
  return { viralCoefficient, interpretation, recommendations };
}

// Calculate Customer Acquisition Cost
export function calculateCAC(
  marketingSpend: number,
  salesSpend: number,
  newCustomers: number,
  period: "monthly" | "quarterly" | "yearly" = "monthly"
): {
  cac: number;
  breakdown: {
    marketingCAC: number;
    salesCAC: number;
  };
  benchmark: string;
  recommendations: string[];
} {
  const totalSpend = marketingSpend + salesSpend;
  const cac = newCustomers > 0 ? totalSpend / newCustomers : 0;
  const marketingCAC = newCustomers > 0 ? marketingSpend / newCustomers : 0;
  const salesCAC = newCustomers > 0 ? salesSpend / newCustomers : 0;
  
  // B2B SaaS benchmarks
  let benchmark: string;
  const recommendations: string[] = [];
  
  if (cac < 500) {
    benchmark = "✅ Exzellent - Unter Branchendurchschnitt für B2B SaaS";
  } else if (cac < 1000) {
    benchmark = "👍 Gut - Im Rahmen für B2B SaaS";
    recommendations.push("Optimieren Sie Paid-Kampagnen für besseren ROAS");
  } else if (cac < 2000) {
    benchmark = "⚠️ Erhöht - Optimierung empfohlen";
    recommendations.push("Fokussieren Sie auf organische Kanäle");
    recommendations.push("Verbessern Sie die Conversion-Rate der Website");
  } else {
    benchmark = "🚨 Hoch - Dringende Optimierung erforderlich";
    recommendations.push("Überprüfen Sie die Zielgruppen-Targeting");
    recommendations.push("Reduzieren Sie ineffiziente Kanäle");
    recommendations.push("Investieren Sie in Content-Marketing für langfristigen ROI");
  }
  
  return {
    cac,
    breakdown: { marketingCAC, salesCAC },
    benchmark,
    recommendations,
  };
}

// Calculate Lifetime Value
export function calculateLTV(
  arpu: number, // Average Revenue Per User (monthly)
  grossMargin: number, // as decimal (e.g., 0.8 for 80%)
  monthlyChurnRate: number // as decimal (e.g., 0.05 for 5%)
): {
  ltv: number;
  averageLifespan: number;
  ltvBreakdown: {
    year1: number;
    year2: number;
    year3: number;
  };
  recommendations: string[];
} {
  // LTV = (ARPU × Gross Margin) / Churn Rate
  const ltv = monthlyChurnRate > 0 
    ? (arpu * grossMargin) / monthlyChurnRate 
    : arpu * grossMargin * 120; // Cap at 10 years if no churn
  
  const averageLifespan = monthlyChurnRate > 0 
    ? 1 / monthlyChurnRate 
    : 120;
  
  // Calculate LTV by year
  const calculateYearLTV = (months: number): number => {
    let value = 0;
    let remainingCustomers = 1;
    for (let m = 0; m < months; m++) {
      value += arpu * grossMargin * remainingCustomers;
      remainingCustomers *= (1 - monthlyChurnRate);
    }
    return value;
  };
  
  const recommendations: string[] = [];
  
  if (monthlyChurnRate > 0.05) {
    recommendations.push("Reduzieren Sie die Churn-Rate durch besseres Onboarding");
    recommendations.push("Implementieren Sie proaktives Customer Success");
  }
  
  if (arpu < 100) {
    recommendations.push("Erhöhen Sie den ARPU durch Upselling und Add-ons");
    recommendations.push("Überprüfen Sie die Pricing-Strategie");
  }
  
  return {
    ltv,
    averageLifespan,
    ltvBreakdown: {
      year1: calculateYearLTV(12),
      year2: calculateYearLTV(24),
      year3: calculateYearLTV(36),
    },
    recommendations,
  };
}

// Calculate LTV:CAC Ratio
export function calculateLTVCACRatio(
  ltv: number,
  cac: number
): {
  ratio: number;
  interpretation: string;
  healthScore: number; // 0-100
  recommendations: string[];
} {
  const ratio = cac > 0 ? ltv / cac : 0;
  
  let interpretation: string;
  let healthScore: number;
  const recommendations: string[] = [];
  
  if (ratio >= 5) {
    interpretation = "🌟 Exzellent - Starke Unit Economics, Potenzial für aggressives Wachstum";
    healthScore = 100;
    recommendations.push("Erhöhen Sie die Marketing-Investitionen");
    recommendations.push("Expandieren Sie in neue Märkte");
  } else if (ratio >= 3) {
    interpretation = "✅ Gesund - Gute Balance zwischen Akquisition und Wert";
    healthScore = 80;
    recommendations.push("Optimieren Sie beide Seiten für weiteres Wachstum");
  } else if (ratio >= 2) {
    interpretation = "⚠️ Akzeptabel - Raum für Verbesserung";
    healthScore = 60;
    recommendations.push("Fokussieren Sie auf LTV-Erhöhung durch Retention");
    recommendations.push("Optimieren Sie CAC durch effizientere Kanäle");
  } else if (ratio >= 1) {
    interpretation = "🚨 Kritisch - Kaum profitables Wachstum möglich";
    healthScore = 30;
    recommendations.push("Dringende CAC-Reduktion erforderlich");
    recommendations.push("Überprüfen Sie das Geschäftsmodell");
  } else {
    interpretation = "❌ Unhaltbar - Jeder Kunde kostet mehr als er bringt";
    healthScore = 0;
    recommendations.push("Stoppen Sie Paid-Akquisition sofort");
    recommendations.push("Fundamentale Überarbeitung der Unit Economics nötig");
  }
  
  return { ratio, interpretation, healthScore, recommendations };
}

// Predict Growth Trajectory
export function predictGrowthTrajectory(
  currentMetrics: {
    mrr: number;
    customers: number;
    monthlyGrowthRate: number;
    monthlyChurnRate: number;
    cac: number;
    arpu: number;
  },
  monthsToPredict: number = 24,
  scenarios: ("conservative" | "base" | "optimistic")[] = ["conservative", "base", "optimistic"]
): Record<string, GrowthPrediction[]> {
  const predictions: Record<string, GrowthPrediction[]> = {};
  
  const scenarioMultipliers = {
    conservative: 0.7,
    base: 1.0,
    optimistic: 1.4,
  };
  
  for (const scenario of scenarios) {
    const multiplier = scenarioMultipliers[scenario];
    const adjustedGrowthRate = currentMetrics.monthlyGrowthRate * multiplier;
    const adjustedChurnRate = currentMetrics.monthlyChurnRate / multiplier;
    
    let mrr = currentMetrics.mrr;
    let customers = currentMetrics.customers;
    let cac = currentMetrics.cac;
    
    predictions[scenario] = [];
    
    for (let month = 1; month <= monthsToPredict; month++) {
      // Apply growth and churn
      const newCustomers = Math.round(customers * adjustedGrowthRate);
      const churnedCustomers = Math.round(customers * adjustedChurnRate);
      customers = customers + newCustomers - churnedCustomers;
      
      // MRR follows customer count
      mrr = customers * currentMetrics.arpu;
      
      // CAC typically decreases with scale (economies of scale)
      cac = currentMetrics.cac * Math.pow(0.98, month);
      
      // Calculate LTV
      const ltv = (currentMetrics.arpu * 0.8) / adjustedChurnRate;
      
      // Confidence interval widens over time
      const uncertainty = 0.1 + (month * 0.02);
      
      predictions[scenario].push({
        month,
        projectedMRR: Math.round(mrr),
        projectedCustomers: Math.round(customers),
        projectedCAC: Math.round(cac),
        projectedLTV: Math.round(ltv),
        confidenceInterval: {
          lower: Math.round(mrr * (1 - uncertainty)),
          upper: Math.round(mrr * (1 + uncertainty)),
        },
        assumptions: [
          `${scenario === "conservative" ? "Konservative" : scenario === "optimistic" ? "Optimistische" : "Basis"} Wachstumsannahmen`,
          `Monatliche Wachstumsrate: ${(adjustedGrowthRate * 100).toFixed(1)}%`,
          `Monatliche Churn-Rate: ${(adjustedChurnRate * 100).toFixed(1)}%`,
        ],
      });
    }
  }
  
  return predictions;
}

// Calculate Channel Attribution
export function calculateChannelAttribution(
  channels: {
    name: string;
    spend: number;
    conversions: number;
    revenue: number;
    firstTouch: number;
    lastTouch: number;
    assisted: number;
  }[]
): ChannelPerformance[] {
  const totalConversions = channels.reduce((sum, c) => sum + c.conversions, 0);
  const totalRevenue = channels.reduce((sum, c) => sum + c.revenue, 0);
  
  return channels.map(channel => {
    const cac = channel.conversions > 0 ? channel.spend / channel.conversions : 0;
    const roas = channel.spend > 0 ? channel.revenue / channel.spend : 0;
    const ctr = 0; // Would need impressions data
    const conversionRate = 0; // Would need clicks data
    const contribution = totalConversions > 0 
      ? (channel.conversions / totalConversions) * 100 
      : 0;
    
    return {
      channel: channel.name,
      spend: channel.spend,
      impressions: 0,
      clicks: 0,
      conversions: channel.conversions,
      revenue: channel.revenue,
      cac,
      roas,
      ctr,
      conversionRate,
      contribution,
    };
  }).sort((a, b) => b.roas - a.roas);
}

// Generate Growth Dashboard Data
export function generateGrowthDashboard(metrics: GrowthMetrics): {
  summary: {
    headline: string;
    healthScore: number;
    trend: "up" | "down" | "stable";
  };
  keyMetrics: {
    name: string;
    value: string;
    change: string;
    status: "good" | "warning" | "critical";
  }[];
  recommendations: string[];
  alerts: string[];
} {
  const ltvCacAnalysis = calculateLTVCACRatio(metrics.ltv, metrics.cac);
  
  // Determine overall health
  let healthScore = 50;
  healthScore += metrics.mrrGrowthRate > 0.1 ? 20 : metrics.mrrGrowthRate > 0.05 ? 10 : 0;
  healthScore += metrics.ltvCacRatio > 3 ? 15 : metrics.ltvCacRatio > 2 ? 8 : 0;
  healthScore += metrics.monthlyChurnRate < 0.03 ? 15 : metrics.monthlyChurnRate < 0.05 ? 8 : 0;
  healthScore = Math.min(100, Math.max(0, healthScore));
  
  const trend = metrics.mrrGrowthRate > 0.05 ? "up" : metrics.mrrGrowthRate < 0 ? "down" : "stable";
  
  const headline = healthScore >= 80 
    ? "🚀 Starkes Wachstum - Alle Systeme auf Grün"
    : healthScore >= 60
    ? "📈 Gesundes Wachstum - Einige Optimierungen möglich"
    : healthScore >= 40
    ? "⚠️ Moderates Wachstum - Aufmerksamkeit erforderlich"
    : "🚨 Wachstum gefährdet - Sofortige Maßnahmen nötig";
  
  const keyMetrics = [
    {
      name: "MRR",
      value: `€${metrics.mrr.toLocaleString("de-DE")}`,
      change: `${metrics.mrrGrowthRate > 0 ? "+" : ""}${(metrics.mrrGrowthRate * 100).toFixed(1)}%`,
      status: metrics.mrrGrowthRate > 0.1 ? "good" : metrics.mrrGrowthRate > 0 ? "warning" : "critical",
    },
    {
      name: "LTV:CAC",
      value: `${metrics.ltvCacRatio.toFixed(1)}:1`,
      change: "",
      status: metrics.ltvCacRatio > 3 ? "good" : metrics.ltvCacRatio > 2 ? "warning" : "critical",
    },
    {
      name: "Churn Rate",
      value: `${(metrics.monthlyChurnRate * 100).toFixed(1)}%`,
      change: "",
      status: metrics.monthlyChurnRate < 0.03 ? "good" : metrics.monthlyChurnRate < 0.05 ? "warning" : "critical",
    },
    {
      name: "Viral Coefficient",
      value: metrics.viralCoefficient.toFixed(2),
      change: "",
      status: metrics.viralCoefficient > 0.5 ? "good" : metrics.viralCoefficient > 0.2 ? "warning" : "critical",
    },
  ] as const;
  
  const recommendations = [...ltvCacAnalysis.recommendations];
  
  if (metrics.viralCoefficient < 0.3) {
    recommendations.push("Implementieren Sie ein Referral-Programm für organisches Wachstum");
  }
  
  if (metrics.monthlyChurnRate > 0.05) {
    recommendations.push("Priorisieren Sie Customer Success zur Churn-Reduktion");
  }
  
  const alerts: string[] = [];
  
  if (metrics.mrrGrowthRate < 0) {
    alerts.push("⚠️ MRR ist rückläufig - Sofortige Analyse erforderlich");
  }
  
  if (metrics.ltvCacRatio < 2) {
    alerts.push("⚠️ LTV:CAC unter 2:1 - Unit Economics nicht nachhaltig");
  }
  
  if (metrics.monthlyChurnRate > 0.08) {
    alerts.push("🚨 Hohe Churn-Rate - Kundenbindung kritisch");
  }
  
  return {
    summary: { headline, healthScore, trend },
    keyMetrics: keyMetrics as any,
    recommendations,
    alerts,
  };
}

// Export growth report
export function generateGrowthReport(
  metrics: GrowthMetrics,
  channelPerformance: ChannelPerformance[],
  predictions: Record<string, GrowthPrediction[]>
): string {
  const dashboard = generateGrowthDashboard(metrics);
  
  return `
# LOGIK SYSTEMS Growth Report
Generated: ${new Date().toLocaleDateString("de-DE")}

## Executive Summary
${dashboard.summary.headline}
Health Score: ${dashboard.summary.healthScore}/100

## Key Metrics
| Metric | Value | Status |
|--------|-------|--------|
${dashboard.keyMetrics.map(m => `| ${m.name} | ${m.value} ${m.change} | ${m.status === "good" ? "✅" : m.status === "warning" ? "⚠️" : "🚨"} |`).join("\n")}

## Unit Economics
- **CAC**: €${metrics.cac.toLocaleString("de-DE")}
- **LTV**: €${metrics.ltv.toLocaleString("de-DE")}
- **LTV:CAC Ratio**: ${metrics.ltvCacRatio.toFixed(1)}:1
- **Payback Period**: ${metrics.paybackPeriod.toFixed(1)} Monate

## Channel Performance
| Channel | Spend | Conversions | ROAS | Contribution |
|---------|-------|-------------|------|--------------|
${channelPerformance.slice(0, 5).map(c => 
  `| ${c.channel} | €${c.spend.toLocaleString("de-DE")} | ${c.conversions} | ${c.roas.toFixed(2)}x | ${c.contribution.toFixed(1)}% |`
).join("\n")}

## Growth Projections (12 Months)
| Scenario | Month 6 MRR | Month 12 MRR |
|----------|-------------|--------------|
${Object.entries(predictions).map(([scenario, preds]) => 
  `| ${scenario} | €${preds[5]?.projectedMRR.toLocaleString("de-DE") || "N/A"} | €${preds[11]?.projectedMRR.toLocaleString("de-DE") || "N/A"} |`
).join("\n")}

## Recommendations
${dashboard.recommendations.map(r => `- ${r}`).join("\n")}

${dashboard.alerts.length > 0 ? `
## Alerts
${dashboard.alerts.map(a => `- ${a}`).join("\n")}
` : ""}

---
*Report generated by LOGIK SYSTEMS Growth Analytics Engine*
`;
}
