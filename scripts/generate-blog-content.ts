import { db } from '../server/db';
import { blogPosts } from '../drizzle/schema';
import { invokeLLM } from '../server/_core/llm';

const topics = [
  {
    title: "EU AI Act 2024: Complete Guide for Businesses",
    category: "eu-ai-act",
    keywords: ["EU AI Act", "AI regulation", "compliance", "2024"],
    focus: "comprehensive overview of the EU AI Act, its requirements, and timeline"
  },
  {
    title: "High-Risk AI Systems: Classification and Requirements",
    category: "risk-management",
    keywords: ["high-risk AI", "classification", "requirements", "EU AI Act"],
    focus: "detailed explanation of high-risk AI system classification and compliance requirements"
  },
  {
    title: "AI Risk Assessment: Step-by-Step Guide",
    category: "risk-management",
    keywords: ["risk assessment", "AI systems", "compliance", "methodology"],
    focus: "practical guide to conducting AI risk assessments under EU AI Act"
  },
  {
    title: "Prohibited AI Practices Under EU AI Act",
    category: "compliance",
    keywords: ["prohibited AI", "unacceptable risk", "EU AI Act", "restrictions"],
    focus: "complete list and explanation of prohibited AI practices"
  },
  {
    title: "AI Transparency Requirements: What You Need to Know",
    category: "compliance",
    keywords: ["transparency", "AI disclosure", "EU AI Act", "requirements"],
    focus: "transparency obligations for AI systems under EU AI Act"
  },
  {
    title: "Conformity Assessment for AI Systems",
    category: "compliance",
    keywords: ["conformity assessment", "certification", "AI systems", "EU AI Act"],
    focus: "conformity assessment procedures and certification process"
  },
  {
    title: "AI Governance Framework: Best Practices",
    category: "guides",
    keywords: ["AI governance", "framework", "best practices", "compliance"],
    focus: "establishing effective AI governance framework for compliance"
  },
  {
    title: "Data Quality Requirements for AI Systems",
    category: "compliance",
    keywords: ["data quality", "training data", "AI systems", "requirements"],
    focus: "data quality and management requirements under EU AI Act"
  },
  {
    title: "Human Oversight in AI Systems",
    category: "compliance",
    keywords: ["human oversight", "AI systems", "EU AI Act", "requirements"],
    focus: "human oversight requirements and implementation strategies"
  },
  {
    title: "AI Documentation Requirements: Complete Checklist",
    category: "guides",
    keywords: ["documentation", "technical documentation", "AI systems", "checklist"],
    focus: "comprehensive documentation requirements for AI systems"
  },
  {
    title: "Penalties and Enforcement Under EU AI Act",
    category: "eu-ai-act",
    keywords: ["penalties", "fines", "enforcement", "EU AI Act"],
    focus: "penalty structure and enforcement mechanisms of EU AI Act"
  },
  {
    title: "AI System Lifecycle Management",
    category: "guides",
    keywords: ["lifecycle management", "AI systems", "monitoring", "updates"],
    focus: "managing AI systems throughout their lifecycle for compliance"
  },
  {
    title: "Third-Party AI Systems: Compliance Responsibilities",
    category: "compliance",
    keywords: ["third-party AI", "vendor management", "compliance", "responsibilities"],
    focus: "compliance obligations when using third-party AI systems"
  },
  {
    title: "AI Impact Assessment: When and How",
    category: "risk-management",
    keywords: ["impact assessment", "DPIA", "AI systems", "methodology"],
    focus: "conducting AI impact assessments and data protection impact assessments"
  },
  {
    title: "EU AI Act Timeline: Key Dates and Deadlines",
    category: "eu-ai-act",
    keywords: ["timeline", "deadlines", "implementation", "EU AI Act"],
    focus: "important dates and implementation timeline for EU AI Act compliance"
  }
];

async function generateBlogPost(topic: typeof topics[0], authorId: number) {
  console.log(`\n🤖 Generating article: ${topic.title}...`);
  
  const prompt = `Write a comprehensive, SEO-optimized blog article about "${topic.title}" for an EU AI Act compliance platform.

Focus: ${topic.focus}
Keywords: ${topic.keywords.join(', ')}
Category: ${topic.category}

Requirements:
- 1200-1500 words
- Professional, authoritative tone
- Include practical examples and actionable advice
- Use headings (##) and subheadings (###)
- Include bullet points for key takeaways
- SEO-optimized with natural keyword placement
- Conclude with a call-to-action

Format the article in Markdown.`;

  const response = await invokeLLM({
    messages: [
      { role: 'system', content: 'You are an expert EU AI Act compliance consultant and technical writer.' },
      { role: 'user', content: prompt }
    ]
  });

  const content = response.choices[0].message.content || '';
  
  // Generate excerpt (first 200 characters)
  const excerpt = content.substring(0, 200).replace(/[#*\n]/g, ' ').trim() + '...';
  
  // Generate slug
  const slug = topic.title.toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  
  // Generate meta description
  const metaDescription = `${excerpt.substring(0, 150)}...`;
  
  // Insert into database
  await db.insert(blogPosts).values({
    title: topic.title,
    slug,
    metaDescription,
    metaKeywords: JSON.stringify(topic.keywords),
    excerpt,
    content,
    coverImage: `/blog-covers/${slug}.jpg`,
    category: topic.category as any,
    tags: JSON.stringify(topic.keywords),
    authorId,
    authorName: 'LOGIK SYSTEMS Team',
    status: 'published',
    publishedAt: new Date(),
    viewCount: Math.floor(Math.random() * 500) + 50
  });
  
  console.log(`✅ Published: ${topic.title}`);
}

async function main() {
  console.log('🚀 Starting blog content generation...\n');
  console.log(`📝 Generating ${topics.length} articles...\n`);
  
  // Use admin user ID (1) as author
  const authorId = 1;
  
  for (const topic of topics) {
    try {
      await generateBlogPost(topic, authorId);
      // Small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 2000));
    } catch (error) {
      console.error(`❌ Error generating ${topic.title}:`, error);
    }
  }
  
  console.log('\n✅ Blog content generation complete!');
  console.log(`📊 Total articles generated: ${topics.length}`);
}

main().catch(console.error);
