/**
 * Marketing Automation Dashboard
 * 
 * Comprehensive view of autonomous marketing operations:
 * - Growth metrics and predictions
 * - Content calendar
 * - Campaign performance
 * - Lead scoring overview
 * - Channel attribution
 */

import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import {
  TrendingUp,
  Users,
  DollarSign,
  Target,
  Zap,
  Calendar,
  Mail,
  Linkedin,
  Twitter,
  FileText,
  BarChart3,
  ArrowUp,
  ArrowDown,
  Minus,
  Sparkles,
  Brain,
  Rocket,
} from "lucide-react";

// Mock data for demonstration
const growthMetrics = {
  mrr: 45000,
  mrrGrowth: 0.18,
  customers: 127,
  customerGrowth: 0.15,
  cac: 850,
  ltv: 4200,
  ltvCacRatio: 4.9,
  viralCoefficient: 0.45,
  churnRate: 0.028,
  healthScore: 85,
};

const channelPerformance = [
  { name: "Organic Search", spend: 0, conversions: 45, roas: Infinity, contribution: 35 },
  { name: "LinkedIn Ads", spend: 5000, conversions: 28, roas: 3.2, contribution: 22 },
  { name: "Content Marketing", spend: 2000, conversions: 25, roas: 4.5, contribution: 20 },
  { name: "Email", spend: 500, conversions: 18, roas: 8.1, contribution: 14 },
  { name: "Referral", spend: 0, conversions: 11, roas: Infinity, contribution: 9 },
];

const contentCalendar = [
  { date: "2024-12-16", title: "EU AI Act 2025: Der ultimative Guide", type: "blog", status: "scheduled" },
  { date: "2024-12-17", title: "5 Tipps für KI-Compliance", type: "linkedin", status: "draft" },
  { date: "2024-12-18", title: "Hochrisiko-KI Checkliste", type: "blog", status: "idea" },
  { date: "2024-12-19", title: "Newsletter: Compliance Updates", type: "email", status: "scheduled" },
  { date: "2024-12-20", title: "KI-Governance Best Practices", type: "twitter", status: "draft" },
];

const leadScoreDistribution = {
  hot: 12,
  warm: 28,
  qualified: 45,
  new: 42,
};

export default function MarketingDashboard() {
  const { user } = useAuth();

  if (!user || user.role !== "admin") {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-96">
          <p className="text-muted-foreground">Zugriff verweigert. Admin-Rechte erforderlich.</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <Brain className="h-8 w-8 text-purple-500" />
              Marketing Automation
            </h1>
            <p className="text-muted-foreground mt-1">
              Autonomes Marketing-System für exponentielles Wachstum
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
              <Sparkles className="h-3 w-3 mr-1" />
              AI-Powered
            </Badge>
            <Button>
              <Rocket className="h-4 w-4 mr-2" />
              Kampagne starten
            </Button>
          </div>
        </div>

        {/* Health Score Banner */}
        <Card className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white">
          <CardContent className="py-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">Growth Health Score</h2>
                <p className="text-purple-100 mt-1">
                  Alle Systeme arbeiten optimal für exponentielles Wachstum
                </p>
              </div>
              <div className="text-right">
                <div className="text-5xl font-bold">{growthMetrics.healthScore}</div>
                <div className="text-purple-200">/100</div>
              </div>
            </div>
            <Progress value={growthMetrics.healthScore} className="mt-4 h-2 bg-purple-400" />
          </CardContent>
        </Card>

        {/* Key Metrics */}
        <div className="grid md:grid-cols-4 gap-4">
          <MetricCard
            title="MRR"
            value={`€${growthMetrics.mrr.toLocaleString("de-DE")}`}
            change={growthMetrics.mrrGrowth}
            icon={DollarSign}
            color="green"
          />
          <MetricCard
            title="Kunden"
            value={growthMetrics.customers.toString()}
            change={growthMetrics.customerGrowth}
            icon={Users}
            color="blue"
          />
          <MetricCard
            title="LTV:CAC"
            value={`${growthMetrics.ltvCacRatio.toFixed(1)}:1`}
            subtitle="Ziel: >3:1"
            icon={Target}
            color="purple"
          />
          <MetricCard
            title="Viral Coefficient"
            value={growthMetrics.viralCoefficient.toFixed(2)}
            subtitle="Ziel: >1.0"
            icon={Zap}
            color="orange"
          />
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="overview" className="space-y-4">
          <TabsList>
            <TabsTrigger value="overview">Übersicht</TabsTrigger>
            <TabsTrigger value="content">Content</TabsTrigger>
            <TabsTrigger value="channels">Kanäle</TabsTrigger>
            <TabsTrigger value="leads">Leads</TabsTrigger>
            <TabsTrigger value="predictions">Prognosen</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Unit Economics */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    Unit Economics
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">CAC</span>
                      <span className="font-semibold">€{growthMetrics.cac}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">LTV</span>
                      <span className="font-semibold">€{growthMetrics.ltv.toLocaleString("de-DE")}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Payback Period</span>
                      <span className="font-semibold">{(growthMetrics.cac / (growthMetrics.ltv / 24)).toFixed(1)} Monate</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Churn Rate</span>
                      <span className="font-semibold">{(growthMetrics.churnRate * 100).toFixed(1)}%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Automation Status */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5" />
                    Automation Status
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <AutomationItem name="Content-Generierung" status="active" lastRun="vor 2h" />
                    <AutomationItem name="Social Media Posting" status="active" lastRun="vor 30min" />
                    <AutomationItem name="E-Mail Drip Campaigns" status="active" lastRun="laufend" />
                    <AutomationItem name="Lead Scoring" status="active" lastRun="Echtzeit" />
                    <AutomationItem name="A/B Testing" status="active" lastRun="3 Tests aktiv" />
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="content" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Calendar className="h-5 w-5" />
                      Content Kalender
                    </CardTitle>
                    <CardDescription>Geplante Inhalte für diese Woche</CardDescription>
                  </div>
                  <Button variant="outline">
                    <FileText className="h-4 w-4 mr-2" />
                    Content generieren
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {contentCalendar.map((item, index) => (
                    <div key={index} className="flex items-center justify-between p-3 rounded-lg border">
                      <div className="flex items-center gap-3">
                        <ContentTypeIcon type={item.type} />
                        <div>
                          <p className="font-medium">{item.title}</p>
                          <p className="text-sm text-muted-foreground">{item.date}</p>
                        </div>
                      </div>
                      <Badge variant={
                        item.status === "scheduled" ? "default" :
                        item.status === "draft" ? "secondary" : "outline"
                      }>
                        {item.status === "scheduled" ? "Geplant" :
                         item.status === "draft" ? "Entwurf" : "Idee"}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="channels" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Channel Performance</CardTitle>
                <CardDescription>Sortiert nach ROAS</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {channelPerformance.map((channel, index) => (
                    <div key={index} className="flex items-center justify-between p-4 rounded-lg border">
                      <div className="flex items-center gap-4">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                          {index + 1}
                        </div>
                        <div>
                          <p className="font-medium">{channel.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {channel.conversions} Conversions
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">
                          {channel.roas === Infinity ? "∞" : `${channel.roas.toFixed(1)}x`} ROAS
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {channel.contribution}% Anteil
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="leads" className="space-y-4">
            <div className="grid md:grid-cols-4 gap-4">
              <LeadScoreCard label="Hot" count={leadScoreDistribution.hot} color="red" />
              <LeadScoreCard label="Warm" count={leadScoreDistribution.warm} color="orange" />
              <LeadScoreCard label="Qualified" count={leadScoreDistribution.qualified} color="yellow" />
              <LeadScoreCard label="New" count={leadScoreDistribution.new} color="gray" />
            </div>
            
            <Card>
              <CardHeader>
                <CardTitle>Lead Scoring Algorithmus</CardTitle>
                <CardDescription>Automatische Bewertung basierend auf:</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <h4 className="font-medium">Scoring-Faktoren</h4>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      <li>• Unternehmensgröße (0-30 Punkte)</li>
                      <li>• Branche (0-25 Punkte)</li>
                      <li>• Anliegen-Typ (0-30 Punkte)</li>
                      <li>• KI-Systeme Anzahl (0-15 Punkte)</li>
                      <li>• Engagement (0-20 Punkte)</li>
                    </ul>
                  </div>
                  <div className="space-y-2">
                    <h4 className="font-medium">Score-Kategorien</h4>
                    <ul className="text-sm space-y-1">
                      <li><Badge className="bg-red-500">Hot</Badge> 80+ Punkte</li>
                      <li><Badge className="bg-orange-500">Warm</Badge> 60-79 Punkte</li>
                      <li><Badge className="bg-yellow-500 text-black">Qualified</Badge> 40-59 Punkte</li>
                      <li><Badge className="bg-gray-500">New</Badge> &lt;40 Punkte</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="predictions" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Wachstumsprognose (12 Monate)
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-3 gap-6">
                  <PredictionCard
                    scenario="Konservativ"
                    month6="€65.000"
                    month12="€95.000"
                    growth="111%"
                    color="gray"
                  />
                  <PredictionCard
                    scenario="Basis"
                    month6="€85.000"
                    month12="€145.000"
                    growth="222%"
                    color="blue"
                    highlighted
                  />
                  <PredictionCard
                    scenario="Optimistisch"
                    month6="€120.000"
                    month12="€250.000"
                    growth="456%"
                    color="green"
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Exponentielles Wachstum Enabler</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <GrowthEnabler
                    name="Viral Coefficient optimieren"
                    current={0.45}
                    target={1.0}
                    impact="Jeder Kunde bringt einen neuen Kunden"
                  />
                  <GrowthEnabler
                    name="CAC reduzieren"
                    current={850}
                    target={500}
                    impact="Mehr Kunden bei gleichem Budget"
                    unit="€"
                  />
                  <GrowthEnabler
                    name="Churn Rate senken"
                    current={2.8}
                    target={1.5}
                    impact="Höhere LTV und stabileres Wachstum"
                    unit="%"
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}

// Helper Components
function MetricCard({ title, value, change, subtitle, icon: Icon, color }: {
  title: string;
  value: string;
  change?: number;
  subtitle?: string;
  icon: any;
  color: string;
}) {
  const colorClasses = {
    green: "bg-green-50 text-green-600",
    blue: "bg-blue-50 text-blue-600",
    purple: "bg-purple-50 text-purple-600",
    orange: "bg-orange-50 text-orange-600",
  };
  
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-center justify-between">
          <div className={`p-2 rounded-lg ${colorClasses[color as keyof typeof colorClasses]}`}>
            <Icon className="h-5 w-5" />
          </div>
          {change !== undefined && (
            <Badge variant={change > 0 ? "default" : change < 0 ? "destructive" : "secondary"}>
              {change > 0 ? <ArrowUp className="h-3 w-3 mr-1" /> : 
               change < 0 ? <ArrowDown className="h-3 w-3 mr-1" /> : 
               <Minus className="h-3 w-3 mr-1" />}
              {Math.abs(change * 100).toFixed(0)}%
            </Badge>
          )}
        </div>
        <div className="mt-3">
          <p className="text-2xl font-bold">{value}</p>
          <p className="text-sm text-muted-foreground">{subtitle || title}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function AutomationItem({ name, status, lastRun }: { name: string; status: string; lastRun: string }) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className={`w-2 h-2 rounded-full ${status === "active" ? "bg-green-500" : "bg-gray-400"}`} />
        <span>{name}</span>
      </div>
      <span className="text-sm text-muted-foreground">{lastRun}</span>
    </div>
  );
}

function ContentTypeIcon({ type }: { type: string }) {
  const icons = {
    blog: FileText,
    linkedin: Linkedin,
    twitter: Twitter,
    email: Mail,
  };
  const Icon = icons[type as keyof typeof icons] || FileText;
  return <Icon className="h-5 w-5 text-muted-foreground" />;
}

function LeadScoreCard({ label, count, color }: { label: string; count: number; color: string }) {
  const colorClasses = {
    red: "bg-red-500",
    orange: "bg-orange-500",
    yellow: "bg-yellow-500",
    gray: "bg-gray-500",
  };
  
  return (
    <Card>
      <CardContent className="pt-6 text-center">
        <Badge className={colorClasses[color as keyof typeof colorClasses]}>{label}</Badge>
        <p className="text-3xl font-bold mt-2">{count}</p>
        <p className="text-sm text-muted-foreground">Leads</p>
      </CardContent>
    </Card>
  );
}

function PredictionCard({ scenario, month6, month12, growth, color, highlighted }: {
  scenario: string;
  month6: string;
  month12: string;
  growth: string;
  color: string;
  highlighted?: boolean;
}) {
  return (
    <div className={`p-4 rounded-lg border-2 ${highlighted ? "border-blue-500 bg-blue-50" : "border-gray-200"}`}>
      <h4 className="font-semibold">{scenario}</h4>
      <div className="mt-3 space-y-2">
        <div className="flex justify-between">
          <span className="text-sm text-muted-foreground">Monat 6:</span>
          <span className="font-medium">{month6}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-sm text-muted-foreground">Monat 12:</span>
          <span className="font-medium">{month12}</span>
        </div>
        <div className="pt-2 border-t">
          <Badge variant={highlighted ? "default" : "secondary"}>+{growth}</Badge>
        </div>
      </div>
    </div>
  );
}

function GrowthEnabler({ name, current, target, impact, unit = "" }: {
  name: string;
  current: number;
  target: number;
  impact: string;
  unit?: string;
}) {
  const progress = (current / target) * 100;
  
  return (
    <div className="space-y-2">
      <div className="flex justify-between">
        <span className="font-medium">{name}</span>
        <span className="text-sm text-muted-foreground">
          {unit}{current} → {unit}{target}
        </span>
      </div>
      <Progress value={Math.min(100, progress)} />
      <p className="text-sm text-muted-foreground">{impact}</p>
    </div>
  );
}
