import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import {
  Bell,
  Search,
  Calendar,
  ExternalLink,
  AlertTriangle,
  Info,
  CheckCircle2,
  Clock,
  Sparkles,
  RefreshCw,
  Filter,
  Newspaper,
  Scale,
  FileText,
  Globe,
} from "lucide-react";

interface RegulatoryUpdate {
  id: number;
  title: string;
  summary: string;
  source: string;
  sourceUrl: string;
  category: "legislation" | "guidance" | "enforcement" | "news";
  impact: "high" | "medium" | "low";
  publishedAt: Date;
  region: string;
}

const CATEGORY_ICONS = {
  legislation: Scale,
  guidance: FileText,
  enforcement: AlertTriangle,
  news: Newspaper,
};

const IMPACT_COLORS = {
  high: "bg-red-500",
  medium: "bg-yellow-500",
  low: "bg-green-500",
};

export default function RegulationMonitoring() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  // Fetch regulatory updates from AGI
  const { data: updates, isLoading, refetch } = trpc.agi.getRecentRegulatoryUpdates.useQuery(
    { days: 30 },
    { enabled: true }
  );

  // Mock data for demonstration
  const mockUpdates: RegulatoryUpdate[] = [
    {
      id: 1,
      title: "EU AI Act: New Guidelines for High-Risk AI Systems Published",
      summary: "The European Commission has released detailed guidelines for implementing high-risk AI system requirements under the EU AI Act. Key areas covered include conformity assessment procedures, quality management systems, and technical documentation requirements.",
      source: "European Commission",
      sourceUrl: "https://ec.europa.eu",
      category: "guidance",
      impact: "high",
      publishedAt: new Date(Date.now() - 2 * 86400000),
      region: "EU",
    },
    {
      id: 2,
      title: "First EU AI Act Enforcement Action Against Social Scoring System",
      summary: "National authorities have initiated the first enforcement action under the EU AI Act against a company allegedly operating a prohibited social scoring system.",
      source: "EU AI Office",
      sourceUrl: "https://digital-strategy.ec.europa.eu",
      category: "enforcement",
      impact: "high",
      publishedAt: new Date(Date.now() - 5 * 86400000),
      region: "EU",
    },
    {
      id: 3,
      title: "Updated Technical Standards for AI System Documentation",
      summary: "CEN-CENELEC has published updated technical standards for AI system documentation, providing detailed templates and requirements for compliance.",
      source: "CEN-CENELEC",
      sourceUrl: "https://www.cencenelec.eu",
      category: "legislation",
      impact: "medium",
      publishedAt: new Date(Date.now() - 7 * 86400000),
      region: "EU",
    },
    {
      id: 4,
      title: "AI Act Implementation: Member States Progress Report",
      summary: "A comprehensive report on how EU member states are preparing for full AI Act implementation, including national authority designations and sandbox initiatives.",
      source: "European Parliament",
      sourceUrl: "https://www.europarl.europa.eu",
      category: "news",
      impact: "low",
      publishedAt: new Date(Date.now() - 10 * 86400000),
      region: "EU",
    },
  ];

  const displayUpdates = mockUpdates.filter((update) => {
    const matchesSearch = update.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      update.summary.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "all" || update.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const getCategoryIcon = (category: string) => {
    const Icon = CATEGORY_ICONS[category as keyof typeof CATEGORY_ICONS] || Info;
    return <Icon className="h-4 w-4" />;
  };

  return (
    <DashboardLayout>
      <div className="p-8">
        {/* Header */}
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <Globe className="h-8 w-8 text-primary" />
              Regulation Monitoring
            </h1>
            <p className="text-muted-foreground mt-2">
              Stay updated with the latest EU AI Act developments and regulatory changes
            </p>
          </div>
          <Button variant="outline" onClick={() => refetch()}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>

        {/* Quick Stats */}
        <div className="grid md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-lg bg-red-500/10 flex items-center justify-center">
                  <AlertTriangle className="h-6 w-6 text-red-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {mockUpdates.filter((u) => u.impact === "high").length}
                  </p>
                  <p className="text-sm text-muted-foreground">High Impact</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-lg bg-blue-500/10 flex items-center justify-center">
                  <Scale className="h-6 w-6 text-blue-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {mockUpdates.filter((u) => u.category === "legislation").length}
                  </p>
                  <p className="text-sm text-muted-foreground">Legislation</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-lg bg-green-500/10 flex items-center justify-center">
                  <FileText className="h-6 w-6 text-green-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {mockUpdates.filter((u) => u.category === "guidance").length}
                  </p>
                  <p className="text-sm text-muted-foreground">Guidance</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 rounded-lg bg-purple-500/10 flex items-center justify-center">
                  <Sparkles className="h-6 w-6 text-purple-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">24/7</p>
                  <p className="text-sm text-muted-foreground">AGI Monitoring</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Key Dates Timeline */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              EU AI Act Key Dates
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between overflow-x-auto pb-4">
              {[
                { date: "Aug 1, 2024", event: "Entry into Force", status: "completed" },
                { date: "Feb 2, 2025", event: "Prohibitions Apply", status: "completed" },
                { date: "Aug 2, 2025", event: "GPAI Requirements", status: "upcoming" },
                { date: "Aug 2, 2026", event: "High-Risk Full Application", status: "future" },
                { date: "Aug 2, 2027", event: "Annex I Systems", status: "future" },
              ].map((milestone, idx) => (
                <div key={idx} className="flex flex-col items-center min-w-[140px]">
                  <div
                    className={`h-4 w-4 rounded-full ${
                      milestone.status === "completed"
                        ? "bg-green-500"
                        : milestone.status === "upcoming"
                        ? "bg-yellow-500"
                        : "bg-muted"
                    }`}
                  />
                  <div className="h-8 w-0.5 bg-muted" />
                  <p className="text-sm font-medium text-center">{milestone.date}</p>
                  <p className="text-xs text-muted-foreground text-center">{milestone.event}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Search and Filters */}
        <div className="flex gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search regulatory updates..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
            <TabsList>
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="legislation">Legislation</TabsTrigger>
              <TabsTrigger value="guidance">Guidance</TabsTrigger>
              <TabsTrigger value="enforcement">Enforcement</TabsTrigger>
              <TabsTrigger value="news">News</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Updates List */}
        <div className="space-y-4">
          {displayUpdates.map((update) => (
            <Card key={update.id} className="hover:border-primary/50 transition-colors">
              <CardContent className="pt-6">
                <div className="flex gap-4">
                  <div
                    className={`h-10 w-10 rounded-lg flex items-center justify-center flex-shrink-0 ${
                      update.category === "enforcement"
                        ? "bg-red-500/10 text-red-500"
                        : update.category === "legislation"
                        ? "bg-blue-500/10 text-blue-500"
                        : update.category === "guidance"
                        ? "bg-green-500/10 text-green-500"
                        : "bg-purple-500/10 text-purple-500"
                    }`}
                  >
                    {getCategoryIcon(update.category)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h3 className="font-semibold text-lg">{update.title}</h3>
                        <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                          <span>{update.source}</span>
                          <span>•</span>
                          <span>{update.publishedAt.toLocaleDateString()}</span>
                          <span>•</span>
                          <Badge variant="outline">{update.region}</Badge>
                        </div>
                      </div>
                      <Badge
                        className={`${IMPACT_COLORS[update.impact]} text-white capitalize`}
                      >
                        {update.impact} Impact
                      </Badge>
                    </div>
                    <p className="text-muted-foreground mt-3">{update.summary}</p>
                    <div className="flex items-center gap-4 mt-4">
                      <Button variant="outline" size="sm" asChild>
                        <a href={update.sourceUrl} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="h-4 w-4 mr-2" />
                          View Source
                        </a>
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Sparkles className="h-4 w-4 mr-2" />
                        AGI Analysis
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Notification Settings */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Notification Preferences
            </CardTitle>
            <CardDescription>
              Configure how you want to be notified about regulatory changes
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4">
              {[
                { label: "High Impact Updates", description: "Critical changes requiring immediate action", enabled: true },
                { label: "New Guidance", description: "Official guidance and interpretations", enabled: true },
                { label: "Enforcement Actions", description: "Regulatory enforcement news", enabled: false },
              ].map((pref, idx) => (
                <div key={idx} className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <p className="font-medium">{pref.label}</p>
                    <p className="text-sm text-muted-foreground">{pref.description}</p>
                  </div>
                  <div
                    className={`h-6 w-11 rounded-full transition-colors cursor-pointer ${
                      pref.enabled ? "bg-primary" : "bg-muted"
                    }`}
                  >
                    <div
                      className={`h-5 w-5 rounded-full bg-white shadow transition-transform mt-0.5 ${
                        pref.enabled ? "translate-x-5 ml-0.5" : "translate-x-0.5"
                      }`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
