/**
 * Content Multiplication Engine
 * 
 * Autonomous content generation system that:
 * - Monitors compliance updates and generates blog posts
 * - Creates social media posts from blog content
 * - Generates email sequences from blog topics
 * - Auto-publishes to LinkedIn/Twitter
 * - Tracks engagement and optimizes content
 */

import { invokeLLM } from "../_core/llm";

interface ComplianceUpdate {
  id: string;
  title: string;
  summary: string;
  source: string;
  date: Date;
  category: string;
}

interface BlogPost {
  id: string;
  title: string;
  content: string;
  excerpt: string;
  seoKeywords: string[];
  category: string;
  sourceUpdateId: string;
  status: "draft" | "published";
  publishedAt?: Date;
  createdAt: Date;
}

interface SocialPost {
  id: string;
  platform: "linkedin" | "twitter" | "facebook";
  content: string;
  hashtags: string[];
  sourceBlogId: string;
  status: "draft" | "scheduled" | "published";
  scheduledFor?: Date;
  publishedAt?: Date;
  engagement: {
    likes: number;
    shares: number;
    comments: number;
    clicks: number;
  };
  createdAt: Date;
}

interface EmailSequence {
  id: string;
  name: string;
  sourceBlogId: string;
  emails: Array<{
    subject: string;
    body: string;
    dayOffset: number; // Days after subscription
  }>;
  status: "draft" | "active";
  createdAt: Date;
}

// In-memory storage (replace with database in production)
let blogPosts: BlogPost[] = [];
let socialPosts: SocialPost[] = [];
let emailSequences: EmailSequence[] = [];

/**
 * Generate blog post from compliance update using LLM
 */
export async function generateBlogPost(
  update: ComplianceUpdate
): Promise<BlogPost | null> {
  const prompt = `You are an expert content writer specializing in EU AI Act compliance.

Generate a comprehensive, SEO-optimized blog post based on this compliance update:

Title: ${update.title}
Summary: ${update.summary}
Source: ${update.source}
Category: ${update.category}

Requirements:
1. Write a 1000-1500 word blog post
2. Use clear, professional language
3. Explain technical concepts in accessible terms
4. Include actionable insights for businesses
5. Emphasize how LOGIK SYSTEMS helps with compliance
6. Use engaging storytelling and real-world examples
7. Include a strong CTA at the end
8. Generate 5-7 SEO keywords
9. Create a compelling 150-character excerpt

Return JSON with this structure:
{
  "title": "Engaging blog post title",
  "content": "Full blog post content in markdown",
  "excerpt": "150-character excerpt",
  "seoKeywords": ["keyword1", "keyword2", ...]
}`;

  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: "You are a content marketing expert. Return only valid JSON with no additional text.",
        },
        { role: "user", content: prompt },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "blog_post",
          strict: true,
          schema: {
            type: "object",
            properties: {
              title: { type: "string" },
              content: { type: "string" },
              excerpt: { type: "string" },
              seoKeywords: {
                type: "array",
                items: { type: "string" },
              },
            },
            required: ["title", "content", "excerpt", "seoKeywords"],
            additionalProperties: false,
          },
        },
      },
    });

    const content = response.choices[0].message.content;
    const result = JSON.parse(typeof content === "string" ? content : JSON.stringify(content));

    const blogPost: BlogPost = {
      id: `blog_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      title: result.title,
      content: result.content,
      excerpt: result.excerpt,
      seoKeywords: result.seoKeywords,
      category: update.category,
      sourceUpdateId: update.id,
      status: "draft",
      createdAt: new Date(),
    };

    blogPosts.push(blogPost);
    console.log(`[ContentMultiplication] ✅ Generated blog post: ${blogPost.title}`);

    return blogPost;
  } catch (error) {
    console.error("[ContentMultiplication] Failed to generate blog post:", error);
    return null;
  }
}

/**
 * Generate social media posts from blog post
 */
export async function generateSocialPosts(
  blogPost: BlogPost
): Promise<SocialPost[]> {
  const prompt = `You are a social media marketing expert.

Generate engaging social media posts for LinkedIn, Twitter, and Facebook based on this blog post:

Title: ${blogPost.title}
Excerpt: ${blogPost.excerpt}
Keywords: ${blogPost.seoKeywords.join(", ")}

Requirements:
1. LinkedIn: Professional, 200-300 characters, 3-5 hashtags
2. Twitter: Concise, 200-280 characters, 2-3 hashtags
3. Facebook: Conversational, 150-250 characters, 2-4 hashtags
4. Include a CTA to read the full blog post
5. Use engaging hooks and questions
6. Emphasize value and urgency

Return JSON array:
[
  {
    "platform": "linkedin",
    "content": "Post content",
    "hashtags": ["hashtag1", "hashtag2"]
  },
  {
    "platform": "twitter",
    "content": "Post content",
    "hashtags": ["hashtag1", "hashtag2"]
  },
  {
    "platform": "facebook",
    "content": "Post content",
    "hashtags": ["hashtag1", "hashtag2"]
  }
]`;

  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: "You are a social media expert. Return only valid JSON arrays with no additional text.",
        },
        { role: "user", content: prompt },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "social_posts",
          strict: true,
          schema: {
            type: "object",
            properties: {
              posts: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    platform: {
                      type: "string",
                      enum: ["linkedin", "twitter", "facebook"],
                    },
                    content: { type: "string" },
                    hashtags: {
                      type: "array",
                      items: { type: "string" },
                    },
                  },
                  required: ["platform", "content", "hashtags"],
                  additionalProperties: false,
                },
              },
            },
            required: ["posts"],
            additionalProperties: false,
          },
        },
      },
    });

    const content = response.choices[0].message.content;
    const result = JSON.parse(typeof content === "string" ? content : JSON.stringify(content));

    const posts: SocialPost[] = result.posts.map((p: any) => ({
      id: `social_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      platform: p.platform,
      content: p.content,
      hashtags: p.hashtags,
      sourceBlogId: blogPost.id,
      status: "draft",
      engagement: { likes: 0, shares: 0, comments: 0, clicks: 0 },
      createdAt: new Date(),
    }));

    socialPosts.push(...posts);
    console.log(`[ContentMultiplication] ✅ Generated ${posts.length} social posts`);

    return posts;
  } catch (error) {
    console.error("[ContentMultiplication] Failed to generate social posts:", error);
    return [];
  }
}

/**
 * Generate email sequence from blog post
 */
export async function generateEmailSequence(
  blogPost: BlogPost
): Promise<EmailSequence | null> {
  const prompt = `You are an email marketing expert.

Generate a 3-email nurture sequence based on this blog post:

Title: ${blogPost.title}
Excerpt: ${blogPost.excerpt}

Requirements:
1. Email 1 (Day 0): Introduction to the topic, link to blog post
2. Email 2 (Day 3): Deep dive into one key insight, case study
3. Email 3 (Day 7): CTA to book a demo or start free trial
4. Each email: 150-250 words, compelling subject line
5. Use personalization tokens: {{firstName}}, {{companyName}}
6. Include clear CTAs

Return JSON:
{
  "name": "Sequence name",
  "emails": [
    {
      "subject": "Subject line",
      "body": "Email body in markdown",
      "dayOffset": 0
    },
    ...
  ]
}`;

  try {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: "You are an email marketing expert. Return only valid JSON with no additional text.",
        },
        { role: "user", content: prompt },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "email_sequence",
          strict: true,
          schema: {
            type: "object",
            properties: {
              name: { type: "string" },
              emails: {
                type: "array",
                items: {
                  type: "object",
                  properties: {
                    subject: { type: "string" },
                    body: { type: "string" },
                    dayOffset: { type: "integer" },
                  },
                  required: ["subject", "body", "dayOffset"],
                  additionalProperties: false,
                },
              },
            },
            required: ["name", "emails"],
            additionalProperties: false,
          },
        },
      },
    });

    const content = response.choices[0].message.content;
    const result = JSON.parse(typeof content === "string" ? content : JSON.stringify(content));

    const sequence: EmailSequence = {
      id: `seq_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: result.name,
      sourceBlogId: blogPost.id,
      emails: result.emails,
      status: "draft",
      createdAt: new Date(),
    };

    emailSequences.push(sequence);
    console.log(`[ContentMultiplication] ✅ Generated email sequence: ${sequence.name}`);

    return sequence;
  } catch (error) {
    console.error("[ContentMultiplication] Failed to generate email sequence:", error);
    return null;
  }
}

/**
 * Publish blog post
 */
export function publishBlogPost(blogPostId: string): boolean {
  const post = blogPosts.find((p) => p.id === blogPostId);
  if (!post) return false;

  post.status = "published";
  post.publishedAt = new Date();

  console.log(`[ContentMultiplication] 🚀 Published blog post: ${post.title}`);
  return true;
}

/**
 * Schedule social post
 */
export function scheduleSocialPost(
  postId: string,
  scheduledFor: Date
): boolean {
  const post = socialPosts.find((p) => p.id === postId);
  if (!post) return false;

  post.status = "scheduled";
  post.scheduledFor = scheduledFor;

  console.log(
    `[ContentMultiplication] 📅 Scheduled ${post.platform} post for ${scheduledFor.toISOString()}`
  );
  return true;
}

/**
 * Publish social post (simulate API call)
 */
export async function publishSocialPost(postId: string): Promise<boolean> {
  const post = socialPosts.find((p) => p.id === postId);
  if (!post) return false;

  // In production, call actual social media APIs
  // For now, just mark as published
  post.status = "published";
  post.publishedAt = new Date();

  console.log(`[ContentMultiplication] 🚀 Published to ${post.platform}: ${post.content.substring(0, 50)}...`);
  return true;
}

/**
 * Activate email sequence
 */
export function activateEmailSequence(sequenceId: string): boolean {
  const sequence = emailSequences.find((s) => s.id === sequenceId);
  if (!sequence) return false;

  sequence.status = "active";

  console.log(`[ContentMultiplication] ✅ Activated email sequence: ${sequence.name}`);
  return true;
}

/**
 * Main content multiplication cycle
 */
export async function runContentMultiplicationCycle(
  complianceUpdates: ComplianceUpdate[]
): Promise<{
  blogPostsGenerated: number;
  socialPostsGenerated: number;
  emailSequencesGenerated: number;
  published: number;
}> {
  console.log("[ContentMultiplication] 🔄 Starting content multiplication cycle...");

  const stats = {
    blogPostsGenerated: 0,
    socialPostsGenerated: 0,
    emailSequencesGenerated: 0,
    published: 0,
  };

  // Process up to 3 updates per cycle
  for (const update of complianceUpdates.slice(0, 3)) {
    // 1. Generate blog post
    const blogPost = await generateBlogPost(update);
    if (!blogPost) continue;
    stats.blogPostsGenerated++;

    // 2. Generate social posts
    const socialPosts = await generateSocialPosts(blogPost);
    stats.socialPostsGenerated += socialPosts.length;

    // 3. Generate email sequence
    const emailSequence = await generateEmailSequence(blogPost);
    if (emailSequence) {
      stats.emailSequencesGenerated++;
    }

    // 4. Auto-publish blog post
    if (publishBlogPost(blogPost.id)) {
      stats.published++;
    }

    // 5. Schedule social posts (stagger over next 7 days)
    for (let i = 0; i < socialPosts.length; i++) {
      const scheduledFor = new Date();
      scheduledFor.setDate(scheduledFor.getDate() + i + 1);
      scheduleSocialPost(socialPosts[i].id, scheduledFor);
    }

    // 6. Activate email sequence
    if (emailSequence) {
      activateEmailSequence(emailSequence.id);
    }
  }

  console.log("[ContentMultiplication] ✅ Content multiplication cycle complete:", stats);
  return stats;
}

/**
 * Get content statistics
 */
export function getContentStats() {
  return {
    totalBlogPosts: blogPosts.length,
    publishedBlogPosts: blogPosts.filter((p) => p.status === "published").length,
    draftBlogPosts: blogPosts.filter((p) => p.status === "draft").length,
    totalSocialPosts: socialPosts.length,
    publishedSocialPosts: socialPosts.filter((p) => p.status === "published").length,
    scheduledSocialPosts: socialPosts.filter((p) => p.status === "scheduled").length,
    totalEmailSequences: emailSequences.length,
    activeEmailSequences: emailSequences.filter((s) => s.status === "active").length,
  };
}

/**
 * Get all blog posts
 */
export function getAllBlogPosts() {
  return blogPosts;
}

/**
 * Get all social posts
 */
export function getAllSocialPosts() {
  return socialPosts;
}

/**
 * Get all email sequences
 */
export function getAllEmailSequences() {
  return emailSequences;
}
