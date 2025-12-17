import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { 
  Mail, 
  Users, 
  TrendingUp, 
  Target, 
  BarChart3, 
  RefreshCw,
  ArrowUpRight,
  ArrowDownRight,
  Eye,
  MousePointer,
  MessageSquare,
  Trophy,
  AlertCircle,
  CheckCircle2,
  Clock,
  Zap
} from "lucide-react";

export default function OutreachDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  
  const { data: stats, isLoading: statsLoading, refetch: refetchStats } = trpc.outreach.getDashboardStats.useQuery();
  const { data: pipeline, isLoading: pipelineLoading } = trpc.outreach.getPipeline.useQuery();
  const { data: topLeads, isLoading: topLeadsLoading } = trpc.outreach.getTopLeads.useQuery({ limit: 10 });
  const { data: abResults, isLoading: abLoading } = trpc.outreach.getABTestResults.useQuery();
  const { data: needsAttention } = trpc.outreach.getLeadsNeedingAttention.useQuery();

  if (statsLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <RefreshCw className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Outreach Dashboard</h1>
          <p className="text-muted-foreground">Enterprise-Kundenakquise in Echtzeit</p>
        </div>
        <Button onClick={() => refetchStats()} variant="outline">
          <RefreshCw className="h-4 w-4 mr-2" />
          Aktualisieren
        </Button>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Pipeline-Wert"
          value={`€${stats?.pipelineValue?.toLocaleString('de-DE') || 0}`}
          subValue={`Gewichtet: €${stats?.weightedValue?.toLocaleString('de-DE') || 0}`}
          icon={<TrendingUp className="h-5 w-5" />}
          trend="up"
        />
        <MetricCard
          title="E-Mails gesendet"
          value={stats?.emailsSent || 0}
          subValue={`${stats?.openRate?.toFixed(1) || 0}% Open Rate`}
          icon={<Mail className="h-5 w-5" />}
          trend="up"
        />
        <MetricCard
          title="Antworten"
          value={stats?.repliesReceived || 0}
          subValue={`${stats?.replyRate?.toFixed(1) || 0}% Reply Rate`}
          icon={<MessageSquare className="h-5 w-5" />}
          trend={stats?.repliesReceived && stats.repliesReceived > 0 ? "up" : "neutral"}
        />
        <MetricCard
          title="Grade A Leads"
          value={stats?.gradeA || 0}
          subValue={`${stats?.criticalPriority || 0} kritische Priorität`}
          icon={<Trophy className="h-5 w-5" />}
          trend="up"
        />
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Übersicht</TabsTrigger>
          <TabsTrigger value="pipeline">Pipeline</TabsTrigger>
          <TabsTrigger value="scoring">Lead Scoring</TabsTrigger>
          <TabsTrigger value="abtesting">A/B Testing</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Needs Attention */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertCircle className="h-5 w-5 text-orange-500" />
                  Benötigt Aufmerksamkeit
                </CardTitle>
                <CardDescription>Leads die sofortige Aktion erfordern</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {needsAttention?.slice(0, 5).map((lead) => (
                    <div key={lead.leadId} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      <div>
                        <p className="font-medium">{lead.company}</p>
                        <p className="text-sm text-muted-foreground">{lead.nextAction}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={lead.priority === "critical" ? "destructive" : "secondary"}>
                          {lead.priority}
                        </Badge>
                        <span className="font-bold text-lg">{lead.grade}</span>
                      </div>
                    </div>
                  )) || (
                    <p className="text-muted-foreground text-center py-4">Keine dringenden Leads</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Outreach Metrics */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5 text-blue-500" />
                  Outreach Performance
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <MetricBar label="Open Rate" value={stats?.openRate || 0} max={100} color="blue" />
                <MetricBar label="Click Rate" value={stats?.clickRate || 0} max={100} color="green" />
                <MetricBar label="Reply Rate" value={stats?.replyRate || 0} max={100} color="purple" />
                <MetricBar label="Conversion Rate" value={stats?.conversionRate || 0} max={100} color="orange" />
              </CardContent>
            </Card>
          </div>

          {/* Lead Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Lead Score Verteilung</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-5 gap-4">
                <GradeCard grade="A" count={stats?.gradeA || 0} color="green" />
                <GradeCard grade="B" count={stats?.gradeB || 0} color="blue" />
                <GradeCard grade="C" count={stats?.gradeC || 0} color="yellow" />
                <GradeCard grade="D" count={0} color="orange" />
                <GradeCard grade="F" count={0} color="red" />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Pipeline Tab */}
        <TabsContent value="pipeline" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Sales Pipeline</CardTitle>
              <CardDescription>Leads nach Stage - Drag & Drop zum Verschieben</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2 overflow-x-auto pb-4">
                {pipeline?.map((stage) => (
                  <div key={stage.stage} className="min-w-[200px] flex-shrink-0">
                    <div className="bg-muted/50 rounded-lg p-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium text-sm">{stage.label}</span>
                        <Badge variant="outline">{stage.count}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mb-3">
                        €{stage.value.toLocaleString('de-DE')}
                      </p>
                      <div className="space-y-2">
                        {stage.leads.slice(0, 3).map((lead) => (
                          <div key={lead.id} className="bg-background p-2 rounded border text-sm">
                            <p className="font-medium truncate">{lead.company}</p>
                            <p className="text-xs text-muted-foreground">
                              €{lead.value.toLocaleString('de-DE')} • {lead.probability}%
                            </p>
                          </div>
                        ))}
                        {stage.leads.length > 3 && (
                          <p className="text-xs text-center text-muted-foreground">
                            +{stage.leads.length - 3} weitere
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Lead Scoring Tab */}
        <TabsContent value="scoring" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Top 10 Leads nach Score
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {topLeads?.map((lead, index) => (
                  <div key={lead.leadId} className="flex items-center gap-4 p-4 bg-muted/30 rounded-lg">
                    <span className="text-2xl font-bold text-muted-foreground w-8">
                      #{index + 1}
                    </span>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold">{lead.company}</span>
                        <Badge variant={
                          lead.priority === "critical" ? "destructive" :
                          lead.priority === "high" ? "default" : "secondary"
                        }>
                          {lead.priority}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{lead.nextAction}</p>
                      <div className="flex gap-4 mt-2 text-xs">
                        <span>Engagement: {lead.engagementScore}</span>
                        <span>Company: {lead.companyScore}</span>
                        <span>Timing: {lead.timingScore}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-bold">{lead.totalScore}</div>
                      <Badge variant={
                        lead.grade === "A" ? "default" :
                        lead.grade === "B" ? "secondary" : "outline"
                      } className="text-lg px-3">
                        {lead.grade}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* A/B Testing Tab */}
        <TabsContent value="abtesting" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Best Variant */}
            <Card className="border-green-500/50 bg-green-500/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-green-500" />
                  Beste Variante
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold">{abResults?.bestVariant || "Noch nicht genug Daten"}</p>
                <p className="text-muted-foreground mt-2">
                  Basierend auf Open Rate, Click Rate und Reply Rate
                </p>
              </CardContent>
            </Card>

            {/* Overall Stats */}
            <Card>
              <CardHeader>
                <CardTitle>Gesamtstatistik</CardTitle>
              </CardHeader>
              <CardContent className="grid grid-cols-3 gap-4">
                <div className="text-center">
                  <Eye className="h-6 w-6 mx-auto text-blue-500" />
                  <p className="text-2xl font-bold mt-1">{abResults?.overallOpenRate?.toFixed(1)}%</p>
                  <p className="text-xs text-muted-foreground">Open Rate</p>
                </div>
                <div className="text-center">
                  <MousePointer className="h-6 w-6 mx-auto text-green-500" />
                  <p className="text-2xl font-bold mt-1">{abResults?.overallClickRate?.toFixed(1)}%</p>
                  <p className="text-xs text-muted-foreground">Click Rate</p>
                </div>
                <div className="text-center">
                  <MessageSquare className="h-6 w-6 mx-auto text-purple-500" />
                  <p className="text-2xl font-bold mt-1">{abResults?.overallReplyRate?.toFixed(1)}%</p>
                  <p className="text-xs text-muted-foreground">Reply Rate</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Variant Comparison */}
          <Card>
            <CardHeader>
              <CardTitle>Varianten-Vergleich</CardTitle>
              <CardDescription>Performance aller E-Mail-Varianten</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {abResults?.variants?.map((variant) => (
                  <div key={variant.id} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <p className="font-semibold">{variant.name}</p>
                        <p className="text-sm text-muted-foreground">{variant.sent} E-Mails gesendet</p>
                      </div>
                      {abResults.bestVariant === variant.name && (
                        <Badge className="bg-green-500">Beste</Badge>
                      )}
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <p className="text-xs text-muted-foreground">Open Rate</p>
                        <Progress value={variant.openRate} className="h-2 mt-1" />
                        <p className="text-sm font-medium mt-1">{variant.openRate.toFixed(1)}%</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Click Rate</p>
                        <Progress value={variant.clickRate} className="h-2 mt-1" />
                        <p className="text-sm font-medium mt-1">{variant.clickRate.toFixed(1)}%</p>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Reply Rate</p>
                        <Progress value={variant.replyRate} className="h-2 mt-1" />
                        <p className="text-sm font-medium mt-1">{variant.replyRate.toFixed(1)}%</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

// Helper Components
function MetricCard({ 
  title, 
  value, 
  subValue, 
  icon, 
  trend 
}: { 
  title: string; 
  value: string | number; 
  subValue: string; 
  icon: React.ReactNode;
  trend: "up" | "down" | "neutral";
}) {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-center justify-between">
          <div className="p-2 bg-primary/10 rounded-lg">{icon}</div>
          {trend === "up" && <ArrowUpRight className="h-4 w-4 text-green-500" />}
          {trend === "down" && <ArrowDownRight className="h-4 w-4 text-red-500" />}
        </div>
        <div className="mt-3">
          <p className="text-2xl font-bold">{value}</p>
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="text-xs text-muted-foreground mt-1">{subValue}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function MetricBar({ 
  label, 
  value, 
  max, 
  color 
}: { 
  label: string; 
  value: number; 
  max: number; 
  color: string;
}) {
  const colorClasses: Record<string, string> = {
    blue: "bg-blue-500",
    green: "bg-green-500",
    purple: "bg-purple-500",
    orange: "bg-orange-500",
  };

  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span>{label}</span>
        <span className="font-medium">{value.toFixed(1)}%</span>
      </div>
      <div className="h-2 bg-muted rounded-full overflow-hidden">
        <div 
          className={`h-full ${colorClasses[color]} transition-all`}
          style={{ width: `${Math.min((value / max) * 100, 100)}%` }}
        />
      </div>
    </div>
  );
}

function GradeCard({ 
  grade, 
  count, 
  color 
}: { 
  grade: string; 
  count: number; 
  color: string;
}) {
  const colorClasses: Record<string, string> = {
    green: "bg-green-500/10 border-green-500/30 text-green-600",
    blue: "bg-blue-500/10 border-blue-500/30 text-blue-600",
    yellow: "bg-yellow-500/10 border-yellow-500/30 text-yellow-600",
    orange: "bg-orange-500/10 border-orange-500/30 text-orange-600",
    red: "bg-red-500/10 border-red-500/30 text-red-600",
  };

  return (
    <div className={`p-4 rounded-lg border text-center ${colorClasses[color]}`}>
      <p className="text-3xl font-bold">{grade}</p>
      <p className="text-2xl font-semibold mt-1">{count}</p>
      <p className="text-xs opacity-70">Leads</p>
    </div>
  );
}
