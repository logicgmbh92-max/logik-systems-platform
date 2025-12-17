import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import { useTranslation } from "@/lib/i18n";
import { TrendingUp, TrendingDown, Minus, BarChart3, LineChart, Target, Lightbulb, ArrowUp, ArrowDown } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";

type TimeRange = 'week' | 'month' | 'quarter' | 'year' | 'all';

function TrendIcon({ direction }: { direction: 'up' | 'down' | 'stable' }) {
  if (direction === 'up') return <TrendingUp className="h-5 w-5 text-green-500" />;
  if (direction === 'down') return <TrendingDown className="h-5 w-5 text-red-500" />;
  return <Minus className="h-5 w-5 text-gray-500" />;
}

export default function ComplianceTrend() {
  const { language } = useTranslation();
  const [timeRange, setTimeRange] = useState<TimeRange>('month');

  const { data: analysis, isLoading: analysisLoading } = trpc.complianceTrend.analysis.useQuery({ range: timeRange });
  const { data: categories } = trpc.complianceTrend.categories.useQuery();
  const { data: forecast } = trpc.complianceTrend.forecast.useQuery({ range: timeRange });
  const { data: comparison } = trpc.complianceTrend.industryComparison.useQuery({ range: timeRange });
  const { data: timeRanges } = trpc.complianceTrend.timeRanges.useQuery();

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">
              {language === "de" ? "Compliance-Trend" : "Compliance Trend"}
            </h1>
            <p className="text-muted-foreground">
              {language === "de" 
                ? "Historische Analyse und Prognose Ihres Compliance-Status" 
                : "Historical analysis and forecast of your compliance status"}
            </p>
          </div>
          <Select value={timeRange} onValueChange={(v) => setTimeRange(v as TimeRange)}>
            <SelectTrigger className="w-[180px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {timeRanges?.map((range) => (
                <SelectItem key={range.value} value={range.value}>
                  {range.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Overview Cards */}
        <div className="grid md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">
                    {language === "de" ? "Aktueller Score" : "Current Score"}
                  </p>
                  <p className="text-3xl font-bold">{analysis?.currentScore || 0}%</p>
                </div>
                {analysis && <TrendIcon direction={analysis.direction} />}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">
                    {language === "de" ? "Veränderung" : "Change"}
                  </p>
                  <p className={`text-3xl font-bold ${(analysis?.change || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {(analysis?.change || 0) >= 0 ? '+' : ''}{analysis?.change || 0}
                  </p>
                </div>
                {(analysis?.change || 0) >= 0 ? (
                  <ArrowUp className="h-5 w-5 text-green-500" />
                ) : (
                  <ArrowDown className="h-5 w-5 text-red-500" />
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div>
                <p className="text-sm text-muted-foreground">
                  {language === "de" ? "Durchschnitt" : "Average"}
                </p>
                <p className="text-3xl font-bold">{analysis?.averageScore || 0}%</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div>
                <p className="text-sm text-muted-foreground">
                  {language === "de" ? "Volatilität" : "Volatility"}
                </p>
                <p className="text-3xl font-bold">{analysis?.volatility || 0}</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="trend" className="space-y-4">
          <TabsList>
            <TabsTrigger value="trend" className="flex items-center gap-2">
              <LineChart className="h-4 w-4" />
              {language === "de" ? "Trend" : "Trend"}
            </TabsTrigger>
            <TabsTrigger value="categories" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              {language === "de" ? "Kategorien" : "Categories"}
            </TabsTrigger>
            <TabsTrigger value="forecast" className="flex items-center gap-2">
              <Target className="h-4 w-4" />
              {language === "de" ? "Prognose" : "Forecast"}
            </TabsTrigger>
            <TabsTrigger value="comparison" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              {language === "de" ? "Vergleich" : "Comparison"}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="trend">
            <Card>
              <CardHeader>
                <CardTitle>
                  {language === "de" ? "Score-Verlauf" : "Score History"}
                </CardTitle>
                <CardDescription>
                  {language === "de" 
                    ? "Entwicklung Ihres Compliance-Scores über Zeit" 
                    : "Development of your compliance score over time"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {/* Simple chart visualization */}
                <div className="h-64 flex items-end gap-1">
                  {analysis?.dataPoints.map((point, index) => (
                    <div
                      key={index}
                      className="flex-1 bg-primary/80 hover:bg-primary transition-colors rounded-t"
                      style={{ height: `${point.score}%` }}
                      title={`${point.date.toLocaleDateString('de-DE')}: ${point.score}%`}
                    />
                  ))}
                </div>
                <div className="flex justify-between mt-2 text-xs text-muted-foreground">
                  <span>{analysis?.dataPoints[0]?.date.toLocaleDateString('de-DE')}</span>
                  <span>{analysis?.dataPoints[analysis.dataPoints.length - 1]?.date.toLocaleDateString('de-DE')}</span>
                </div>

                <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t">
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">{language === "de" ? "Höchster" : "Highest"}</p>
                    <p className="text-xl font-bold text-green-600">{analysis?.highestScore}%</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">{language === "de" ? "Niedrigster" : "Lowest"}</p>
                    <p className="text-xl font-bold text-red-600">{analysis?.lowestScore}%</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-muted-foreground">{language === "de" ? "Spanne" : "Range"}</p>
                    <p className="text-xl font-bold">{(analysis?.highestScore || 0) - (analysis?.lowestScore || 0)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="categories">
            <Card>
              <CardHeader>
                <CardTitle>
                  {language === "de" ? "Kategorien-Entwicklung" : "Category Development"}
                </CardTitle>
                <CardDescription>
                  {language === "de" 
                    ? "Fortschritt in den einzelnen Compliance-Bereichen" 
                    : "Progress in individual compliance areas"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {categories?.map((cat) => (
                    <div key={cat.category} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{cat.categoryName}</span>
                          <TrendIcon direction={cat.direction} />
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`text-sm ${cat.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {cat.change >= 0 ? '+' : ''}{cat.change}
                          </span>
                          <Badge variant="outline">{cat.currentScore}%</Badge>
                        </div>
                      </div>
                      <Progress value={cat.currentScore} className="h-2" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="forecast">
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5" />
                    {language === "de" ? "Prognose" : "Forecast"}
                  </CardTitle>
                  <CardDescription>
                    {language === "de" 
                      ? "Erwarteter Score in den nächsten 30 Tagen" 
                      : "Expected score in the next 30 days"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <p className="text-5xl font-bold text-primary">{forecast?.predictedScore}%</p>
                    <p className="text-muted-foreground mt-2">
                      {language === "de" ? "Prognostizierter Score" : "Predicted Score"}
                    </p>
                    <Badge variant="secondary" className="mt-4">
                      {forecast?.confidence}% {language === "de" ? "Konfidenz" : "Confidence"}
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Lightbulb className="h-5 w-5" />
                    {language === "de" ? "Einflussfaktoren" : "Impact Factors"}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {forecast?.factors.map((factor, index) => (
                      <div key={index} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                        <div className={`w-2 h-2 rounded-full mt-2 ${
                          factor.impact === 'positive' ? 'bg-green-500' :
                          factor.impact === 'negative' ? 'bg-red-500' : 'bg-gray-500'
                        }`} />
                        <div>
                          <p className="font-medium text-sm">{factor.name}</p>
                          <p className="text-xs text-muted-foreground">{factor.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="md:col-span-2">
                <CardHeader>
                  <CardTitle>
                    {language === "de" ? "Empfehlungen" : "Recommendations"}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-4">
                    {forecast?.recommendations.map((rec, index) => (
                      <div key={index} className="flex items-start gap-3 p-4 border rounded-lg">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <span className="text-sm font-medium text-primary">{index + 1}</span>
                        </div>
                        <p className="text-sm">{rec}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="comparison">
            <Card>
              <CardHeader>
                <CardTitle>
                  {language === "de" ? "Branchen-Vergleich" : "Industry Comparison"}
                </CardTitle>
                <CardDescription>
                  {language === "de" 
                    ? "Ihr Score im Vergleich zum Branchendurchschnitt" 
                    : "Your score compared to industry average"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {comparison?.map((data, index) => (
                    <div key={index} className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium">{data.period}</span>
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs w-24 text-muted-foreground">
                            {language === "de" ? "Ihr Score" : "Your Score"}
                          </span>
                          <Progress value={data.yourScore} className="h-3 flex-1" />
                          <span className="text-xs font-medium w-12">{data.yourScore}%</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs w-24 text-muted-foreground">
                            {language === "de" ? "Durchschnitt" : "Average"}
                          </span>
                          <Progress value={data.industryAverage} className="h-3 flex-1 [&>div]:bg-gray-400" />
                          <span className="text-xs font-medium w-12">{data.industryAverage}%</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs w-24 text-muted-foreground">
                            {language === "de" ? "Top 10%" : "Top 10%"}
                          </span>
                          <Progress value={data.topPerformers} className="h-3 flex-1 [&>div]:bg-green-500" />
                          <span className="text-xs font-medium w-12">{data.topPerformers}%</span>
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
    </DashboardLayout>
  );
}
