import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import { useTranslation } from "@/lib/i18n";
import { useState } from "react";
import { 
  TrendingUp, 
  TrendingDown, 
  Minus, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle,
  BarChart3,
  Target,
  Award,
  ArrowRight,
  RefreshCw,
  Mail,
  Building2
} from "lucide-react";

type Industry = "healthcare" | "finance" | "automotive" | "manufacturing" | "retail" | "technology" | "government" | "education" | "other";

const industryNames: Record<Industry, { de: string; en: string }> = {
  healthcare: { de: "Gesundheitswesen", en: "Healthcare" },
  finance: { de: "Finanzdienstleistungen", en: "Finance" },
  automotive: { de: "Automobilindustrie", en: "Automotive" },
  manufacturing: { de: "Fertigung", en: "Manufacturing" },
  retail: { de: "Einzelhandel", en: "Retail" },
  technology: { de: "Technologie", en: "Technology" },
  government: { de: "Öffentlicher Sektor", en: "Government" },
  education: { de: "Bildung", en: "Education" },
  other: { de: "Sonstige", en: "Other" },
};

function getScoreColor(score: number): string {
  if (score >= 85) return "#22c55e";
  if (score >= 70) return "#eab308";
  if (score >= 50) return "#f97316";
  return "#ef4444";
}

function getScoreBgColor(score: number): string {
  if (score >= 85) return "bg-green-500/10";
  if (score >= 70) return "bg-yellow-500/10";
  if (score >= 50) return "bg-orange-500/10";
  return "bg-red-500/10";
}

function getScoreTextColor(score: number): string {
  if (score >= 85) return "text-green-600";
  if (score >= 70) return "text-yellow-600";
  if (score >= 50) return "text-orange-600";
  return "text-red-600";
}

export default function ComplianceScoreDashboard() {
  const { user } = useAuth();
  const { t, language } = useTranslation();
  const [selectedIndustry, setSelectedIndustry] = useState<Industry>("technology");
  
  const { data: dashboard, isLoading: dashboardLoading, refetch: refetchDashboard } = trpc.complianceScore.dashboard.useQuery();
  const { data: systemScores, isLoading: scoresLoading } = trpc.complianceScore.systemScores.useQuery();
  const { data: comparison, isLoading: comparisonLoading } = trpc.benchmarking.compare.useQuery({ industry: selectedIndustry });
  const { data: industryBenchmark } = trpc.benchmarking.industry.useQuery({ industry: selectedIndustry });

  const sendDigestMutation = trpc.emailDigest.send.useMutation();

  const handleSendDigest = async () => {
    if (user?.email) {
      await sendDigestMutation.mutateAsync({
        email: user.email,
        frequency: "weekly",
      });
    }
  };

  if (dashboardLoading || scoresLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">
              {language === "de" ? "Compliance Score Dashboard" : "Compliance Score Dashboard"}
            </h1>
            <p className="text-muted-foreground">
              {language === "de" 
                ? "Übersicht über den Compliance-Status aller KI-Systeme"
                : "Overview of compliance status for all AI systems"}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => refetchDashboard()}>
              <RefreshCw className="h-4 w-4 mr-2" />
              {language === "de" ? "Aktualisieren" : "Refresh"}
            </Button>
            <Button onClick={handleSendDigest} disabled={sendDigestMutation.isPending}>
              <Mail className="h-4 w-4 mr-2" />
              {language === "de" ? "Digest senden" : "Send Digest"}
            </Button>
          </div>
        </div>

        {/* Main Score Card */}
        <Card className="overflow-hidden">
          <div className="grid md:grid-cols-2">
            {/* Score Display */}
            <div className="p-8 flex flex-col items-center justify-center bg-gradient-to-br from-primary/5 to-primary/10">
              <div 
                className="w-40 h-40 rounded-full flex items-center justify-center mb-4"
                style={{ 
                  background: `conic-gradient(${getScoreColor(dashboard?.averageScore || 0)} ${(dashboard?.averageScore || 0) * 3.6}deg, #e5e7eb ${(dashboard?.averageScore || 0) * 3.6}deg)`,
                }}
              >
                <div className="w-32 h-32 rounded-full bg-background flex flex-col items-center justify-center">
                  <span className="text-4xl font-bold" style={{ color: getScoreColor(dashboard?.averageScore || 0) }}>
                    {dashboard?.averageScore || 0}
                  </span>
                  <span className="text-sm text-muted-foreground">/ 100</span>
                </div>
              </div>
              <Badge 
                className={`text-lg px-4 py-1 ${getScoreBgColor(dashboard?.averageScore || 0)} ${getScoreTextColor(dashboard?.averageScore || 0)} border-0`}
              >
                {dashboard?.overallLevel === "excellent" && (language === "de" ? "Ausgezeichnet" : "Excellent")}
                {dashboard?.overallLevel === "good" && (language === "de" ? "Gut" : "Good")}
                {dashboard?.overallLevel === "warning" && (language === "de" ? "Warnung" : "Warning")}
                {dashboard?.overallLevel === "critical" && (language === "de" ? "Kritisch" : "Critical")}
              </Badge>
            </div>

            {/* Stats */}
            <div className="p-8 space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-muted/50">
                  <div className="text-3xl font-bold">{dashboard?.totalSystems || 0}</div>
                  <div className="text-sm text-muted-foreground">
                    {language === "de" ? "KI-Systeme" : "AI Systems"}
                  </div>
                </div>
                <div className="p-4 rounded-lg bg-muted/50">
                  <div className="text-3xl font-bold text-red-600">{dashboard?.criticalIssues || 0}</div>
                  <div className="text-sm text-muted-foreground">
                    {language === "de" ? "Kritische Probleme" : "Critical Issues"}
                  </div>
                </div>
                <div className="p-4 rounded-lg bg-muted/50">
                  <div className="text-3xl font-bold text-orange-600">{dashboard?.pendingActions || 0}</div>
                  <div className="text-sm text-muted-foreground">
                    {language === "de" ? "Offene Aktionen" : "Pending Actions"}
                  </div>
                </div>
                <div className="p-4 rounded-lg bg-muted/50">
                  <div className="text-3xl font-bold text-blue-600">{dashboard?.upcomingDeadlines || 0}</div>
                  <div className="text-sm text-muted-foreground">
                    {language === "de" ? "Anstehende Fristen" : "Upcoming Deadlines"}
                  </div>
                </div>
              </div>

              {/* Traffic Light Distribution */}
              <div>
                <h3 className="text-sm font-medium mb-3">
                  {language === "de" ? "Verteilung nach Status" : "Distribution by Status"}
                </h3>
                <div className="flex gap-2">
                  <div className="flex-1 h-3 rounded-full bg-green-500" style={{ flex: dashboard?.systemsByTrafficLight?.green || 0 }} />
                  <div className="flex-1 h-3 rounded-full bg-yellow-500" style={{ flex: dashboard?.systemsByTrafficLight?.yellow || 0 }} />
                  <div className="flex-1 h-3 rounded-full bg-orange-500" style={{ flex: dashboard?.systemsByTrafficLight?.orange || 0 }} />
                  <div className="flex-1 h-3 rounded-full bg-red-500" style={{ flex: dashboard?.systemsByTrafficLight?.red || 0 }} />
                </div>
                <div className="flex justify-between mt-2 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-green-500" />
                    {dashboard?.systemsByTrafficLight?.green || 0}
                  </span>
                  <span className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-yellow-500" />
                    {dashboard?.systemsByTrafficLight?.yellow || 0}
                  </span>
                  <span className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-orange-500" />
                    {dashboard?.systemsByTrafficLight?.orange || 0}
                  </span>
                  <span className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-red-500" />
                    {dashboard?.systemsByTrafficLight?.red || 0}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </Card>

        <Tabs defaultValue="systems" className="space-y-4">
          <TabsList>
            <TabsTrigger value="systems">
              <BarChart3 className="h-4 w-4 mr-2" />
              {language === "de" ? "Systeme" : "Systems"}
            </TabsTrigger>
            <TabsTrigger value="benchmark">
              <Target className="h-4 w-4 mr-2" />
              {language === "de" ? "Benchmarking" : "Benchmarking"}
            </TabsTrigger>
          </TabsList>

          {/* Systems Tab */}
          <TabsContent value="systems" className="space-y-4">
            <div className="grid gap-4">
              {systemScores?.map((system) => (
                <Card key={system.systemId}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold text-lg">{system.systemName}</h3>
                          <Badge variant="outline">{system.riskLevel}</Badge>
                        </div>
                        
                        {/* Score Breakdown */}
                        <div className="grid grid-cols-5 gap-4 mt-4">
                          {Object.entries(system.score.breakdown).map(([key, value]) => (
                            <div key={key}>
                              <div className="text-xs text-muted-foreground mb-1 capitalize">
                                {key === "documentation" && (language === "de" ? "Dokumentation" : "Documentation")}
                                {key === "riskAssessment" && (language === "de" ? "Risiko" : "Risk")}
                                {key === "certification" && (language === "de" ? "Zertifizierung" : "Certification")}
                                {key === "monitoring" && (language === "de" ? "Monitoring" : "Monitoring")}
                                {key === "incidents" && (language === "de" ? "Vorfälle" : "Incidents")}
                              </div>
                              <Progress value={value} className="h-2" />
                              <div className="text-xs mt-1" style={{ color: getScoreColor(value) }}>{value}</div>
                            </div>
                          ))}
                        </div>

                        {/* Issues */}
                        {system.issues.length > 0 && (
                          <div className="mt-4">
                            <div className="text-sm font-medium mb-2 flex items-center gap-2">
                              <AlertTriangle className="h-4 w-4 text-orange-500" />
                              {language === "de" ? "Probleme" : "Issues"}
                            </div>
                            <ul className="text-sm text-muted-foreground space-y-1">
                              {system.issues.slice(0, 3).map((issue, i) => (
                                <li key={i} className="flex items-center gap-2">
                                  <XCircle className="h-3 w-3 text-red-500" />
                                  {issue}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Recommendations */}
                        {system.recommendations.length > 0 && (
                          <div className="mt-4">
                            <div className="text-sm font-medium mb-2 flex items-center gap-2">
                              <CheckCircle2 className="h-4 w-4 text-green-500" />
                              {language === "de" ? "Empfehlungen" : "Recommendations"}
                            </div>
                            <ul className="text-sm text-muted-foreground space-y-1">
                              {system.recommendations.slice(0, 2).map((rec, i) => (
                                <li key={i} className="flex items-center gap-2">
                                  <ArrowRight className="h-3 w-3 text-blue-500" />
                                  {rec}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>

                      {/* Score Circle */}
                      <div className="ml-6 flex flex-col items-center">
                        <div 
                          className="w-20 h-20 rounded-full flex items-center justify-center"
                          style={{ 
                            background: `conic-gradient(${getScoreColor(system.score.overall)} ${system.score.overall * 3.6}deg, #e5e7eb ${system.score.overall * 3.6}deg)`,
                          }}
                        >
                          <div className="w-16 h-16 rounded-full bg-background flex items-center justify-center">
                            <span className="text-xl font-bold" style={{ color: getScoreColor(system.score.overall) }}>
                              {system.score.overall}
                            </span>
                          </div>
                        </div>
                        <Badge 
                          className={`mt-2 ${getScoreBgColor(system.score.overall)} ${getScoreTextColor(system.score.overall)} border-0`}
                        >
                          {system.score.level === "excellent" && (language === "de" ? "Ausgezeichnet" : "Excellent")}
                          {system.score.level === "good" && (language === "de" ? "Gut" : "Good")}
                          {system.score.level === "warning" && (language === "de" ? "Warnung" : "Warning")}
                          {system.score.level === "critical" && (language === "de" ? "Kritisch" : "Critical")}
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}

              {(!systemScores || systemScores.length === 0) && (
                <Card>
                  <CardContent className="p-12 text-center">
                    <BarChart3 className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="font-semibold mb-2">
                      {language === "de" ? "Keine KI-Systeme registriert" : "No AI Systems Registered"}
                    </h3>
                    <p className="text-muted-foreground">
                      {language === "de" 
                        ? "Registrieren Sie Ihre KI-Systeme, um den Compliance-Score zu berechnen."
                        : "Register your AI systems to calculate the compliance score."}
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* Benchmarking Tab */}
          <TabsContent value="benchmark" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Building2 className="h-5 w-5" />
                      {language === "de" ? "Branchenvergleich" : "Industry Comparison"}
                    </CardTitle>
                    <CardDescription>
                      {language === "de" 
                        ? "Vergleichen Sie Ihren Compliance-Score mit dem Branchendurchschnitt"
                        : "Compare your compliance score with industry average"}
                    </CardDescription>
                  </div>
                  <Select value={selectedIndustry} onValueChange={(v) => setSelectedIndustry(v as Industry)}>
                    <SelectTrigger className="w-[200px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(industryNames).map(([key, names]) => (
                        <SelectItem key={key} value={key}>
                          {language === "de" ? names.de : names.en}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent>
                {comparisonLoading ? (
                  <div className="flex items-center justify-center py-12">
                    <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
                  </div>
                ) : comparison ? (
                  <div className="space-y-6">
                    {/* Comparison Visual */}
                    <div className="grid md:grid-cols-3 gap-6">
                      <div className="text-center p-6 rounded-lg bg-muted/50">
                        <div className="text-sm text-muted-foreground mb-2">
                          {language === "de" ? "Ihr Score" : "Your Score"}
                        </div>
                        <div className="text-4xl font-bold" style={{ color: getScoreColor(comparison.userScore) }}>
                          {comparison.userScore}
                        </div>
                      </div>
                      <div className="text-center p-6 rounded-lg bg-muted/50">
                        <div className="text-sm text-muted-foreground mb-2">
                          {language === "de" ? "Branchendurchschnitt" : "Industry Average"}
                        </div>
                        <div className="text-4xl font-bold text-blue-600">
                          {comparison.industryAverage}
                        </div>
                      </div>
                      <div className="text-center p-6 rounded-lg bg-muted/50">
                        <div className="text-sm text-muted-foreground mb-2">
                          {language === "de" ? "Ihr Perzentil" : "Your Percentile"}
                        </div>
                        <div className="text-4xl font-bold text-purple-600">
                          {comparison.percentile}%
                        </div>
                      </div>
                    </div>

                    {/* Gap Indicator */}
                    <div className={`p-4 rounded-lg ${comparison.ranking === "above_average" ? "bg-green-500/10" : comparison.ranking === "below_average" ? "bg-red-500/10" : "bg-yellow-500/10"}`}>
                      <div className="flex items-center gap-3">
                        {comparison.ranking === "above_average" && <TrendingUp className="h-6 w-6 text-green-600" />}
                        {comparison.ranking === "below_average" && <TrendingDown className="h-6 w-6 text-red-600" />}
                        {comparison.ranking === "average" && <Minus className="h-6 w-6 text-yellow-600" />}
                        <p className="text-sm">{comparison.comparisonText}</p>
                      </div>
                    </div>

                    {/* Improvement Areas & Strengths */}
                    <div className="grid md:grid-cols-2 gap-6">
                      {comparison.improvementAreas.length > 0 && (
                        <div>
                          <h4 className="font-medium mb-3 flex items-center gap-2">
                            <AlertTriangle className="h-4 w-4 text-orange-500" />
                            {language === "de" ? "Verbesserungsbereiche" : "Improvement Areas"}
                          </h4>
                          <ul className="space-y-2">
                            {comparison.improvementAreas.map((area, i) => (
                              <li key={i} className="text-sm text-muted-foreground flex items-center gap-2">
                                <ArrowRight className="h-3 w-3" />
                                {area}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {comparison.strengths.length > 0 && (
                        <div>
                          <h4 className="font-medium mb-3 flex items-center gap-2">
                            <Award className="h-4 w-4 text-green-500" />
                            {language === "de" ? "Stärken" : "Strengths"}
                          </h4>
                          <ul className="space-y-2">
                            {comparison.strengths.map((strength, i) => (
                              <li key={i} className="text-sm text-muted-foreground flex items-center gap-2">
                                <CheckCircle2 className="h-3 w-3 text-green-500" />
                                {strength}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    {/* Industry Benchmark Details */}
                    {industryBenchmark && (
                      <div className="mt-6 pt-6 border-t">
                        <h4 className="font-medium mb-4">
                          {language === "de" ? "Branchenstatistiken" : "Industry Statistics"}
                        </h4>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          <div className="p-3 rounded-lg bg-muted/50">
                            <div className="text-xs text-muted-foreground">
                              {language === "de" ? "Median Score" : "Median Score"}
                            </div>
                            <div className="text-xl font-semibold">{industryBenchmark.medianScore}</div>
                          </div>
                          <div className="p-3 rounded-lg bg-muted/50">
                            <div className="text-xs text-muted-foreground">
                              {language === "de" ? "Top 5%" : "Top 5%"}
                            </div>
                            <div className="text-xl font-semibold">{industryBenchmark.topPercentileScore}</div>
                          </div>
                          <div className="p-3 rounded-lg bg-muted/50">
                            <div className="text-xs text-muted-foreground">
                              {language === "de" ? "Organisationen" : "Organizations"}
                            </div>
                            <div className="text-xl font-semibold">{industryBenchmark.totalOrganizations.toLocaleString()}</div>
                          </div>
                          <div className="p-3 rounded-lg bg-muted/50">
                            <div className="text-xs text-muted-foreground">
                              {language === "de" ? "Ausgezeichnet" : "Excellent"}
                            </div>
                            <div className="text-xl font-semibold">{industryBenchmark.scoreDistribution.excellent}%</div>
                          </div>
                        </div>

                        {/* Common Issues & Best Practices */}
                        <div className="grid md:grid-cols-2 gap-6 mt-6">
                          <div>
                            <h5 className="text-sm font-medium mb-2">
                              {language === "de" ? "Häufige Probleme in der Branche" : "Common Industry Issues"}
                            </h5>
                            <ul className="text-sm text-muted-foreground space-y-1">
                              {industryBenchmark.commonIssues.map((issue, i) => (
                                <li key={i} className="flex items-start gap-2">
                                  <XCircle className="h-3 w-3 text-red-500 mt-1 flex-shrink-0" />
                                  {issue}
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <h5 className="text-sm font-medium mb-2">
                              {language === "de" ? "Best Practices" : "Best Practices"}
                            </h5>
                            <ul className="text-sm text-muted-foreground space-y-1">
                              {industryBenchmark.bestPractices.map((practice, i) => (
                                <li key={i} className="flex items-start gap-2">
                                  <CheckCircle2 className="h-3 w-3 text-green-500 mt-1 flex-shrink-0" />
                                  {practice}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    {language === "de" 
                      ? "Registrieren Sie KI-Systeme, um den Branchenvergleich zu sehen."
                      : "Register AI systems to see industry comparison."}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
