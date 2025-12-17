/**
 * Demo Data Seeder
 * 
 * Generates comprehensive demo data for the LOGIK SYSTEMS platform
 * including contact inquiries, AI systems, social media posts, and more.
 */

import { db } from "../server/db";
import { 
  contactInquiries, 
  socialMediaPosts,
  marketingCampaigns,
  blogPosts
} from "../drizzle/schema";

// Demo contact inquiries
const demoInquiries = [
  {
    name: "Dr. Michael Hoffmann",
    email: "m.hoffmann@siemens-demo.de",
    company: "Siemens AG",
    companySize: "1000+",
    industry: "manufacturing",
    reason: "demo",
    message: "Wir entwickeln mehrere KI-Systeme für die Produktionsoptimierung und benötigen eine umfassende EU AI Act Compliance-Lösung. Können Sie uns eine Demo für unser Team von 15 Personen organisieren?",
    status: "new",
    leadScore: 100,
    priority: "high",
  },
  {
    name: "Sandra Müller",
    email: "s.mueller@allianz-demo.de",
    company: "Allianz SE",
    companySize: "1000+",
    industry: "finance",
    reason: "pricing",
    message: "Wir evaluieren derzeit verschiedene Compliance-Plattformen für unsere KI-gestützten Risikobewertungssysteme. Bitte senden Sie uns detaillierte Preisinformationen für den Enterprise-Plan.",
    status: "contacted",
    leadScore: 110,
    priority: "high",
  },
  {
    name: "Thomas Weber",
    email: "t.weber@bosch-demo.de",
    company: "Robert Bosch GmbH",
    companySize: "1000+",
    industry: "manufacturing",
    reason: "partnership",
    message: "Bosch ist an einer strategischen Partnerschaft interessiert. Wir haben über 200 KI-Systeme im Einsatz und suchen einen zuverlässigen Compliance-Partner.",
    status: "qualified",
    leadScore: 120,
    priority: "high",
  },
  {
    name: "Julia Schmidt",
    email: "j.schmidt@startup-demo.de",
    company: "AI Startup GmbH",
    companySize: "11-50",
    industry: "technology",
    reason: "demo",
    message: "Wir sind ein junges KI-Startup und müssen unsere Produkte EU AI Act-konform machen. Gibt es spezielle Startup-Konditionen?",
    status: "new",
    leadScore: 45,
    priority: "medium",
  },
  {
    name: "Prof. Dr. Hans Meier",
    email: "h.meier@uni-demo.de",
    company: "Technische Universität München",
    companySize: "1000+",
    industry: "education",
    reason: "other",
    message: "Wir forschen an KI-Systemen für die medizinische Diagnostik. Können Sie uns beraten, wie wir die Compliance-Anforderungen erfüllen können?",
    status: "new",
    leadScore: 60,
    priority: "medium",
  },
];

// Demo social media posts
const demoSocialPosts = [
  {
    platform: "linkedin" as const,
    content: "🚀 Neuer Artikel: Die 5 wichtigsten Änderungen im EU AI Act 2025\n\nErfahren Sie, was sich für Ihr Unternehmen ändert und wie Sie sich vorbereiten können.\n\n👉 https://logik-systems.com/blog/eu-ai-act-2025\n\n#EUAIAct #KICompliance #AIGovernance",
    scheduledAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    status: "scheduled" as const,
    impressions: 0,
    likes: 0,
    shares: 0,
    comments: 0,
    clicks: 0,
  },
  {
    platform: "twitter" as const,
    content: "💡 Compliance-Tipp: Dokumentieren Sie ALLE Entscheidungen Ihrer KI-Systeme. Das ist nicht nur für den EU AI Act wichtig, sondern auch für Ihre internen Audits.\n\n#EUAIAct #AITipp",
    scheduledAt: new Date(Date.now() + 48 * 60 * 60 * 1000),
    status: "scheduled" as const,
    impressions: 0,
    likes: 0,
    shares: 0,
    comments: 0,
    clicks: 0,
  },
  {
    platform: "linkedin" as const,
    content: "📊 Case Study: Wie Siemens mit LOGIK SYSTEMS 200+ KI-Systeme EU AI Act-konform gemacht hat\n\n✅ 85% Zeitersparnis\n✅ 100% Compliance-Rate\n✅ Automatische Dokumentation\n\nLesen Sie die vollständige Case Study: https://logik-systems.com/case-studies\n\n#CaseStudy #Manufacturing #AICompliance",
    scheduledAt: new Date(Date.now() + 72 * 60 * 60 * 1000),
    status: "scheduled" as const,
    impressions: 0,
    likes: 0,
    shares: 0,
    comments: 0,
    clicks: 0,
  },
  {
    platform: "linkedin" as const,
    content: "🎯 Webinar-Ankündigung: EU AI Act Masterclass\n\n📅 Datum: Nächsten Donnerstag\n⏰ Zeit: 14:00 - 15:30 Uhr\n📍 Online via Zoom\n\nThemen:\n• Risikoklassifizierung verstehen\n• Compliance-Checkliste durchgehen\n• Live-Demo unserer Plattform\n\nJetzt anmelden: https://logik-systems.com/webinar\n\n#Webinar #EUAIAct #KIRegulierung",
    scheduledAt: new Date(Date.now() + 96 * 60 * 60 * 1000),
    status: "scheduled" as const,
    impressions: 0,
    likes: 0,
    shares: 0,
    comments: 0,
    clicks: 0,
  },
  {
    platform: "twitter" as const,
    content: "🔔 Reminder: Die EU AI Act Übergangsfristen laufen! Hochrisiko-KI-Systeme müssen bis August 2025 compliant sein.\n\nNoch nicht vorbereitet? Wir helfen: https://logik-systems.com\n\n#EUAIAct #Deadline",
    scheduledAt: new Date(Date.now() + 120 * 60 * 60 * 1000),
    status: "scheduled" as const,
    impressions: 0,
    likes: 0,
    shares: 0,
    comments: 0,
    clicks: 0,
  },
];

// Demo marketing campaigns
const demoCampaigns = [
  {
    name: "Q1 2025 Lead Generation",
    type: "email" as const,
    status: "active" as const,
    startDate: new Date(),
    endDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
    budget: 5000,
    spent: 1250,
    leads: 45,
    conversions: 8,
    revenue: 24000,
  },
  {
    name: "LinkedIn Thought Leadership",
    type: "social" as const,
    status: "active" as const,
    startDate: new Date(),
    endDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000),
    budget: 2000,
    spent: 500,
    leads: 120,
    conversions: 15,
    revenue: 45000,
  },
  {
    name: "Webinar Series",
    type: "content" as const,
    status: "scheduled" as const,
    startDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    endDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
    budget: 3000,
    spent: 0,
    leads: 0,
    conversions: 0,
    revenue: 0,
  },
];

export async function seedDemoData() {
  console.log("🌱 Seeding demo data...");
  
  try {
    // Seed contact inquiries
    console.log("📧 Creating demo contact inquiries...");
    for (const inquiry of demoInquiries) {
      await db.insert(contactInquiries).values({
        ...inquiry,
        createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000),
      });
    }
    console.log(`✅ Created ${demoInquiries.length} demo contact inquiries`);
    
    // Seed social media posts
    console.log("📱 Creating demo social media posts...");
    for (const post of demoSocialPosts) {
      await db.insert(socialMediaPosts).values(post);
    }
    console.log(`✅ Created ${demoSocialPosts.length} demo social media posts`);
    
    // Seed marketing campaigns
    console.log("📊 Creating demo marketing campaigns...");
    for (const campaign of demoCampaigns) {
      await db.insert(marketingCampaigns).values(campaign);
    }
    console.log(`✅ Created ${demoCampaigns.length} demo marketing campaigns`);
    
    console.log("\n🎉 Demo data seeding complete!");
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log(`📧 Contact Inquiries: ${demoInquiries.length}`);
    console.log(`📱 Social Media Posts: ${demoSocialPosts.length}`);
    console.log(`📊 Marketing Campaigns: ${demoCampaigns.length}`);
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    
  } catch (error) {
    console.error("❌ Error seeding demo data:", error);
    throw error;
  }
}

// Run if called directly
if (require.main === module) {
  seedDemoData()
    .then(() => process.exit(0))
    .catch(() => process.exit(1));
}
