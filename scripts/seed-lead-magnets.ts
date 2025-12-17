/**
 * Seed Lead Magnets
 * 
 * Creates sample lead magnets for testing and demo purposes.
 */

import { db } from "../server/db";
import { leadMagnets } from "../drizzle/schema";

const sampleLeadMagnets = [
  {
    title: "EU AI Act Compliance Checklist 2024",
    slug: "eu-ai-act-compliance-checklist-2024",
    description: "A comprehensive checklist covering all requirements of the EU AI Act. Perfect for organizations starting their compliance journey.",
    type: "checklist" as const,
    category: "compliance",
    tags: JSON.stringify(["EU AI Act", "compliance", "checklist", "2024"]),
    fileUrl: "/lead-magnets/eu-ai-act-compliance-checklist-2024.pdf",
    fileKey: "lead-magnets/eu-ai-act-compliance-checklist-2024.pdf",
    fileSize: 1024 * 500, // 500KB
    coverImage: "/blog-covers/eu-ai-act-compliance-checklist-2024.jpg",
    requiresEmail: true,
    requiresCompanyInfo: false,
    status: "published" as const,
    publishedAt: new Date(),
  },
  {
    title: "High-Risk AI Systems: Complete Implementation Guide",
    slug: "high-risk-ai-systems-implementation-guide",
    description: "Step-by-step guide for implementing high-risk AI systems in compliance with EU AI Act requirements. Includes templates and examples.",
    type: "guide" as const,
    category: "risk-management",
    tags: JSON.stringify(["high-risk AI", "implementation", "guide", "EU AI Act"]),
    fileUrl: "/lead-magnets/high-risk-ai-systems-implementation-guide.pdf",
    fileKey: "lead-magnets/high-risk-ai-systems-implementation-guide.pdf",
    fileSize: 1024 * 1200, // 1.2MB
    coverImage: "/blog-covers/high-risk-ai-systems-implementation-guide.jpg",
    requiresEmail: true,
    requiresCompanyInfo: true,
    status: "published" as const,
    publishedAt: new Date(),
  },
  {
    title: "AI Governance Framework Template",
    slug: "ai-governance-framework-template",
    description: "Ready-to-use template for establishing an AI governance framework in your organization. Includes policies, procedures, and documentation templates.",
    type: "template" as const,
    category: "governance",
    tags: JSON.stringify(["AI governance", "framework", "template", "policies"]),
    fileUrl: "/lead-magnets/ai-governance-framework-template.pdf",
    fileKey: "lead-magnets/ai-governance-framework-template.pdf",
    fileSize: 1024 * 800, // 800KB
    coverImage: "/blog-covers/ai-governance-framework-template.jpg",
    requiresEmail: true,
    requiresCompanyInfo: true,
    status: "published" as const,
    publishedAt: new Date(),
  },
  {
    title: "EU AI Act: What Every Business Needs to Know",
    slug: "eu-ai-act-business-whitepaper",
    description: "Comprehensive whitepaper explaining the EU AI Act, its impact on businesses, and practical steps for compliance.",
    type: "whitepaper" as const,
    category: "eu-ai-act",
    tags: JSON.stringify(["EU AI Act", "whitepaper", "business", "compliance"]),
    fileUrl: "/lead-magnets/eu-ai-act-business-whitepaper.pdf",
    fileKey: "lead-magnets/eu-ai-act-business-whitepaper.pdf",
    fileSize: 1024 * 1500, // 1.5MB
    coverImage: "/blog-covers/eu-ai-act-business-whitepaper.jpg",
    requiresEmail: true,
    requiresCompanyInfo: false,
    status: "published" as const,
    publishedAt: new Date(),
  },
  {
    title: "AI Risk Assessment Report Template",
    slug: "ai-risk-assessment-report-template",
    description: "Professional template for conducting and documenting AI risk assessments. Includes scoring methodology and example assessments.",
    type: "template" as const,
    category: "risk-management",
    tags: JSON.stringify(["risk assessment", "template", "AI systems", "documentation"]),
    fileUrl: "/lead-magnets/ai-risk-assessment-report-template.pdf",
    fileKey: "lead-magnets/ai-risk-assessment-report-template.pdf",
    fileSize: 1024 * 600, // 600KB
    coverImage: "/blog-covers/ai-risk-assessment-report-template.jpg",
    requiresEmail: true,
    requiresCompanyInfo: true,
    status: "published" as const,
    publishedAt: new Date(),
  },
];

async function main() {
  console.log('🚀 Seeding lead magnets...\n');

  for (const magnet of sampleLeadMagnets) {
    try {
      await db.insert(leadMagnets).values(magnet);
      console.log(`✅ Created: ${magnet.title}`);
    } catch (error: any) {
      if (error.message?.includes('Duplicate entry')) {
        console.log(`⏭️  Skipped (already exists): ${magnet.title}`);
      } else {
        console.error(`❌ Error creating ${magnet.title}:`, error.message);
      }
    }
  }

  console.log('\n✅ Lead magnet seeding complete!');
  console.log(`📊 Total lead magnets: ${sampleLeadMagnets.length}`);
}

main().catch(console.error);
