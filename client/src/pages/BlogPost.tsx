/**
 * Blog Post Detail Page
 * 
 * Displays a single blog post with full content, related articles, and navigation.
 */

import { Link, useRoute, useLocation } from 'wouter';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Calendar, Eye, ArrowLeft, ArrowRight, Share2, BookOpen, Clock } from 'lucide-react';
import SEO from '@/components/SEO';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize from 'rehype-sanitize';
import { toast } from 'sonner';

const categories: Record<string, string> = {
  'eu-ai-act': 'EU AI Act',
  'compliance': 'Compliance',
  'risk-management': 'Risk Management',
  'case-studies': 'Case Studies',
  'guides': 'Guides',
};

const getCategoryColor = (category: string) => {
  const colors: Record<string, string> = {
    'eu-ai-act': 'bg-blue-100 text-blue-800',
    'compliance': 'bg-green-100 text-green-800',
    'risk-management': 'bg-orange-100 text-orange-800',
    'case-studies': 'bg-purple-100 text-purple-800',
    'guides': 'bg-indigo-100 text-indigo-800',
  };
  return colors[category] || 'bg-gray-100 text-gray-800';
};

// Estimate reading time based on word count
const estimateReadingTime = (content: string): number => {
  const wordsPerMinute = 200;
  const words = content.split(/\s+/).length;
  return Math.ceil(words / wordsPerMinute);
};

export default function BlogPost() {
  const [, params] = useRoute('/blog/:slug');
  const [, navigate] = useLocation();
  const slug = params?.slug || '';

  const { data: post, isLoading } = trpc.blog.getBySlug.useQuery({ slug }, {
    enabled: !!slug,
  });

  // Fetch related articles
  const { data: relatedPosts } = trpc.blog.list.useQuery({
    category: post?.category,
    limit: 4,
  }, {
    enabled: !!post?.category,
  });

  // Fetch all posts for navigation
  const { data: allPosts } = trpc.blog.list.useQuery({
    limit: 100,
  });

  const formatDate = (date: Date | string | null) => {
    if (!date) return '';
    return new Date(date).toLocaleDateString('de-DE', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const handleShare = async () => {
    const url = window.location.href;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: post?.title,
          text: post?.excerpt || post?.metaDescription || undefined,
          url,
        });
      } catch (err) {
        // User cancelled share
      }
    } else {
      // Fallback: Copy to clipboard
      await navigator.clipboard.writeText(url);
      toast.success('Link in Zwischenablage kopiert!');
    }
  };

  // Find previous and next articles
  const currentIndex = allPosts?.findIndex(p => p.slug === slug) ?? -1;
  const prevPost = currentIndex > 0 ? allPosts?.[currentIndex - 1] : null;
  const nextPost = currentIndex >= 0 && currentIndex < (allPosts?.length ?? 0) - 1 
    ? allPosts?.[currentIndex + 1] 
    : null;

  // Filter related posts to exclude current post
  const filteredRelatedPosts = relatedPosts?.filter(p => p.slug !== slug).slice(0, 3);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
          <div className="container flex h-16 items-center justify-between">
            <Link href="/">
              <a className="flex items-center gap-2">
                <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                  <span className="text-primary-foreground font-bold text-xl">L</span>
                </div>
                <span className="font-bold text-xl">LOGIK SYSTEMS</span>
              </a>
            </Link>
          </div>
        </header>

        <div className="container py-16">
          <div className="max-w-4xl mx-auto">
            <div className="animate-pulse">
              <div className="h-8 bg-muted rounded w-1/4 mb-8"></div>
              <div className="h-12 bg-muted rounded mb-4"></div>
              <div className="h-6 bg-muted rounded w-1/3 mb-8"></div>
              <div className="aspect-video bg-muted rounded mb-8"></div>
              <div className="space-y-4">
                <div className="h-4 bg-muted rounded"></div>
                <div className="h-4 bg-muted rounded"></div>
                <div className="h-4 bg-muted rounded w-5/6"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">Artikel nicht gefunden</h1>
          <p className="text-muted-foreground mb-8">
            Der gesuchte Artikel existiert nicht oder wurde entfernt.
          </p>
          <Button asChild>
            <Link href="/blog"><a>Zurück zum Blog</a></Link>
          </Button>
        </div>
      </div>
    );
  }

  const tags = post.tags ? JSON.parse(post.tags as string) : [];
  const readingTime = estimateReadingTime(post.content);

  return (
    <>
      <SEO
        title={post.title}
        description={post.metaDescription || post.excerpt || ''}
        keywords={post.metaKeywords || tags.join(', ')}
        image={post.coverImage || undefined}
      />

      <div className="min-h-screen bg-background">
        {/* Header */}
        <header className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
          <div className="container flex h-16 items-center justify-between">
            <Link href="/">
              <a className="flex items-center gap-2">
                <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                  <span className="text-primary-foreground font-bold text-xl">L</span>
                </div>
                <span className="font-bold text-xl">LOGIK SYSTEMS</span>
              </a>
            </Link>

            <nav className="flex items-center gap-6">
              <Link href="/"><a className="text-sm font-medium hover:text-primary">Home</a></Link>
              <Link href="/pricing"><a className="text-sm font-medium hover:text-primary">Pricing</a></Link>
              <Link href="/blog"><a className="text-sm font-medium text-primary">Blog</a></Link>
              <Button asChild>
                <Link href="/dashboard"><a>Get Started</a></Link>
              </Button>
            </nav>
          </div>
        </header>

        {/* Article */}
        <article className="py-16">
          <div className="container">
            <div className="max-w-4xl mx-auto">
              {/* Back Button */}
              <Link href="/blog">
                <a className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary mb-8">
                  <ArrowLeft className="w-4 h-4" />
                  <span>Zurück zum Blog</span>
                </a>
              </Link>

              {/* Category Badge */}
              <div className="mb-4">
                <Badge className={getCategoryColor(post.category)}>
                  {categories[post.category] || post.category}
                </Badge>
              </div>

              {/* Title */}
              <h1 className="text-5xl font-bold mb-6 text-foreground">
                {post.title}
              </h1>

              {/* Meta Info */}
              <div className="flex flex-wrap items-center gap-6 text-muted-foreground mb-8 pb-8 border-b border-border">
                <div className="flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  <span>{formatDate(post.publishedAt)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  <span>{readingTime} Min. Lesezeit</span>
                </div>
                <div className="flex items-center gap-2">
                  <Eye className="w-5 h-5" />
                  <span>{post.viewCount} Views</span>
                </div>
                {post.authorName && (
                  <div className="flex items-center gap-2">
                    <span>von {post.authorName}</span>
                  </div>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleShare}
                  className="ml-auto"
                >
                  <Share2 className="w-4 h-4 mr-2" />
                  Teilen
                </Button>
              </div>

              {/* Cover Image */}
              {post.coverImage && (
                <div className="mb-12 rounded-lg overflow-hidden">
                  <img
                    src={post.coverImage}
                    alt={post.title}
                    className="w-full h-auto"
                  />
                </div>
              )}

              {/* Content */}
              <div className="prose prose-lg max-w-none mb-12 prose-headings:text-foreground prose-p:text-foreground/90 prose-strong:text-foreground prose-li:text-foreground/90">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  rehypePlugins={[rehypeRaw, rehypeSanitize]}
                >
                  {post.content}
                </ReactMarkdown>
              </div>

              {/* Tags */}
              {tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-12 pb-12 border-b border-border">
                  {tags.map((tag: string) => (
                    <Badge key={tag} variant="outline">
                      #{tag}
                    </Badge>
                  ))}
                </div>
              )}

              {/* Article Navigation */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-12 pb-12 border-b border-border">
                {prevPost ? (
                  <Link href={`/blog/${prevPost.slug}`}>
                    <a className="group p-4 border rounded-lg hover:border-primary transition-colors">
                      <div className="flex items-center gap-2 text-muted-foreground text-sm mb-2">
                        <ArrowLeft className="w-4 h-4" />
                        <span>Vorheriger Artikel</span>
                      </div>
                      <p className="font-medium group-hover:text-primary transition-colors line-clamp-2">
                        {prevPost.title}
                      </p>
                    </a>
                  </Link>
                ) : (
                  <div />
                )}
                {nextPost ? (
                  <Link href={`/blog/${nextPost.slug}`}>
                    <a className="group p-4 border rounded-lg hover:border-primary transition-colors text-right">
                      <div className="flex items-center justify-end gap-2 text-muted-foreground text-sm mb-2">
                        <span>Nächster Artikel</span>
                        <ArrowRight className="w-4 h-4" />
                      </div>
                      <p className="font-medium group-hover:text-primary transition-colors line-clamp-2">
                        {nextPost.title}
                      </p>
                    </a>
                  </Link>
                ) : (
                  <div />
                )}
              </div>

              {/* Related Articles */}
              {filteredRelatedPosts && filteredRelatedPosts.length > 0 && (
                <div className="mb-12">
                  <div className="flex items-center gap-2 mb-6">
                    <BookOpen className="w-5 h-5 text-primary" />
                    <h2 className="text-2xl font-bold">Verwandte Artikel</h2>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {filteredRelatedPosts.map((relatedPost) => (
                      <Card key={relatedPost.id} className="group hover:shadow-lg transition-shadow">
                        <Link href={`/blog/${relatedPost.slug}`}>
                          <a className="block">
                            {relatedPost.coverImage && (
                              <div className="aspect-video overflow-hidden rounded-t-lg">
                                <img
                                  src={relatedPost.coverImage}
                                  alt={relatedPost.title}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                />
                              </div>
                            )}
                            <CardContent className="p-4">
                              <Badge className={`${getCategoryColor(relatedPost.category)} mb-2`}>
                                {categories[relatedPost.category] || relatedPost.category}
                              </Badge>
                              <h3 className="font-semibold group-hover:text-primary transition-colors line-clamp-2 mb-2">
                                {relatedPost.title}
                              </h3>
                              <p className="text-sm text-muted-foreground line-clamp-2">
                                {relatedPost.excerpt}
                              </p>
                            </CardContent>
                          </a>
                        </Link>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {/* CTA */}
              <div className="bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 rounded-lg p-8 text-center">
                <h3 className="text-2xl font-bold mb-4">
                  Bereit für EU AI Act Compliance?
                </h3>
                <p className="text-muted-foreground mb-6">
                  Starten Sie Ihren kostenlosen 14-Tage-Trial und automatisieren Sie Ihre Compliance.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button size="lg" asChild>
                    <Link href="/dashboard"><a>Jetzt kostenlos starten</a></Link>
                  </Button>
                  <Button size="lg" variant="outline" asChild>
                    <Link href="/contact"><a>Demo vereinbaren</a></Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </article>

        {/* Footer */}
        <footer className="border-t border-border py-8 mt-16">
          <div className="container">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <span className="text-primary-foreground font-bold">L</span>
                </div>
                <span className="font-semibold">LOGIK SYSTEMS</span>
              </div>
              <nav className="flex gap-6 text-sm text-muted-foreground">
                <Link href="/impressum"><a className="hover:text-primary">Impressum</a></Link>
                <Link href="/datenschutz"><a className="hover:text-primary">Datenschutz</a></Link>
                <Link href="/agb"><a className="hover:text-primary">AGB</a></Link>
              </nav>
              <p className="text-sm text-muted-foreground">
                © {new Date().getFullYear()} LOGIK SYSTEMS. Alle Rechte vorbehalten.
              </p>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}
