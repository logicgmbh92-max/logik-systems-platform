/**
 * Blog Listing Page
 * 
 * Displays all published blog posts with filtering by category.
 */

import { useState } from 'react';
import { Link } from 'wouter';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, Eye, ArrowRight } from 'lucide-react';
import SEO from '@/components/SEO';

const categories = [
  { value: 'all', label: 'Alle Artikel' },
  { value: 'eu-ai-act', label: 'EU AI Act' },
  { value: 'compliance', label: 'Compliance' },
  { value: 'risk-management', label: 'Risk Management' },
  { value: 'case-studies', label: 'Case Studies' },
  { value: 'guides', label: 'Guides' },
] as const;

export default function Blog() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const { data: posts, isLoading } = trpc.blog.list.useQuery({
    category: selectedCategory === 'all' ? undefined : selectedCategory as any,
    limit: 20,
  });

  const formatDate = (date: Date | string | null) => {
    if (!date) return '';
    return new Date(date).toLocaleDateString('de-DE', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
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

  return (
    <>
      <SEO
        title="Blog - EU AI Act Insights & Compliance-Tipps"
        description="Aktuelle Artikel zum EU AI Act, Compliance-Strategien, Risk Management und Best Practices für KI-Systeme."
        keywords="EU AI Act Blog, AI Compliance, Risikoklassifizierung, KI-Verordnung, Compliance-Tipps"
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

        {/* Hero */}
        <section className="py-20 bg-gradient-to-b from-primary/5 to-background">
          <div className="container">
            <div className="max-w-3xl mx-auto text-center">
              <h1 className="text-5xl font-bold mb-6 text-foreground">
                EU AI Act <span className="text-primary">Insights</span>
              </h1>
              <p className="text-xl text-muted-foreground mb-8">
                Aktuelle Artikel, Compliance-Tipps und Best Practices für die Umsetzung der EU-KI-Verordnung
              </p>
            </div>
          </div>
        </section>

        {/* Category Filter */}
        <section className="py-8 border-b border-border">
          <div className="container">
            <div className="flex flex-wrap gap-3 justify-center">
              {categories.map((cat) => (
                <Button
                  key={cat.value}
                  variant={selectedCategory === cat.value ? 'default' : 'outline'}
                  onClick={() => setSelectedCategory(cat.value)}
                >
                  {cat.label}
                </Button>
              ))}
            </div>
          </div>
        </section>

        {/* Blog Posts */}
        <section className="py-16">
          <div className="container">
            {isLoading ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {[...Array(6)].map((_, i) => (
                  <Card key={i} className="p-6 animate-pulse">
                    <div className="h-48 bg-muted rounded-lg mb-4"></div>
                    <div className="h-6 bg-muted rounded mb-3"></div>
                    <div className="h-4 bg-muted rounded mb-2"></div>
                    <div className="h-4 bg-muted rounded w-2/3"></div>
                  </Card>
                ))}
              </div>
            ) : posts && posts.length > 0 ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {posts.map((post) => (
                  <Link key={post.id} href={`/blog/${post.slug}`}>
                    <a className="group">
                      <Card className="h-full hover:shadow-lg transition-shadow overflow-hidden">
                        {post.coverImage && (
                          <div className="aspect-video overflow-hidden">
                            <img
                              src={post.coverImage}
                              alt={post.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          </div>
                        )}
                        <div className="p-6">
                          <div className="flex items-center gap-2 mb-3">
                            <Badge className={getCategoryColor(post.category)}>
                              {categories.find(c => c.value === post.category)?.label || post.category}
                            </Badge>
                          </div>

                          <h2 className="text-2xl font-bold mb-3 group-hover:text-primary transition-colors">
                            {post.title}
                          </h2>

                          {post.excerpt && (
                            <p className="text-muted-foreground mb-4 line-clamp-3">
                              {post.excerpt}
                            </p>
                          )}

                          <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                            <div className="flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              <span>{formatDate(post.publishedAt)}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Eye className="w-4 h-4" />
                              <span>{post.viewCount} Views</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 text-primary font-medium group-hover:gap-3 transition-all">
                            <span>Weiterlesen</span>
                            <ArrowRight className="w-4 h-4" />
                          </div>
                        </div>
                      </Card>
                    </a>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-16">
                <p className="text-xl text-muted-foreground">
                  Keine Artikel in dieser Kategorie gefunden.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
