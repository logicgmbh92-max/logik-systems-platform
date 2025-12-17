import { useState } from 'react';
import { trpc } from '@/lib/trpc';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  LineChart, Line, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  ReferenceLine
} from 'recharts';
import { 
  TrendingUp, TrendingDown, Target, Calendar, 
  Lightbulb, RefreshCw, ArrowUpRight, Sparkles
} from 'lucide-react';

export default function AdminForecastDashboard() {
  const [selectedScenario, setSelectedScenario] = useState<'conservative' | 'moderate' | 'aggressive'>('moderate');

  const { data: forecast, isLoading, refetch } = trpc.forecast.getFull.useQuery(undefined, {
    staleTime: 300000,
  });

  const { data: scenarios } = trpc.forecast.getScenarios.useQuery(undefined, {
    staleTime: 300000,
  });

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </DashboardLayout>
    );
  }

  // Combine historical and forecast data for chart
  const chartData = [
    ...(forecast?.historicalData || []).map(d => ({
      date: d.date,
      mrr: d.mrr,
      type: 'historical',
    })),
    ...(forecast?.forecasts.twelveMonth || []).map(d => ({
      date: d.date,
      mrr: d.predicted,
      lower: d.lower,
      upper: d.upper,
      type: 'forecast',
    })),
  ];

  const formatCurrency = (value: number) => `€${value.toLocaleString('de-DE')}`;
  const formatPercent = (value: number) => `${(value * 100).toFixed(1)}%`;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Sparkles className="h-8 w-8 text-purple-500" />
              Revenue Forecasting
            </h1>
            <p className="text-muted-foreground mt-1">
              ML-basierte Umsatzprognose für 3-12 Monate
            </p>
          </div>
          <Button onClick={() => refetch()} variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Aktualisieren
          </Button>
        </div>

        {/* Current Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Aktueller MRR
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatCurrency(forecast?.currentMrr || 0)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                ARR: {formatCurrency(forecast?.currentArr || 0)}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Prognose 3 Monate
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                {formatCurrency(forecast?.forecasts.threeMonth[2]?.predicted || 0)}
              </div>
              <div className="flex items-center gap-1 mt-1">
                <ArrowUpRight className="h-3 w-3 text-green-500" />
                <span className="text-xs text-green-600">
                  +{formatPercent(((forecast?.forecasts.threeMonth[2]?.predicted || 0) / (forecast?.currentMrr || 1)) - 1)}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Prognose 6 Monate
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">
                {formatCurrency(forecast?.forecasts.sixMonth[5]?.predicted || 0)}
              </div>
              <div className="flex items-center gap-1 mt-1">
                <ArrowUpRight className="h-3 w-3 text-green-500" />
                <span className="text-xs text-green-600">
                  +{formatPercent(((forecast?.forecasts.sixMonth[5]?.predicted || 0) / (forecast?.currentMrr || 1)) - 1)}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Prognose 12 Monate
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {formatCurrency(forecast?.forecasts.twelveMonth[11]?.predicted || 0)}
              </div>
              <div className="flex items-center gap-1 mt-1">
                <ArrowUpRight className="h-3 w-3 text-green-500" />
                <span className="text-xs text-green-600">
                  +{formatPercent(((forecast?.forecasts.twelveMonth[11]?.predicted || 0) / (forecast?.currentMrr || 1)) - 1)}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              MRR-Entwicklung & Prognose
            </CardTitle>
            <CardDescription>
              Historische Daten und ML-basierte Vorhersage mit Konfidenzintervall
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorMrr" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorConfidence" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis 
                    dataKey="date" 
                    tick={{ fontSize: 12 }}
                    tickFormatter={(value) => {
                      const [year, month] = value.split('-');
                      return `${month}/${year.slice(2)}`;
                    }}
                  />
                  <YAxis 
                    tick={{ fontSize: 12 }}
                    tickFormatter={(value) => `€${(value / 1000).toFixed(0)}k`}
                  />
                  <Tooltip 
                    formatter={(value: number, name: string) => [
                      formatCurrency(value),
                      name === 'mrr' ? 'MRR' : name
                    ]}
                    labelFormatter={(label) => `Monat: ${label}`}
                  />
                  <Legend />
                  
                  {/* Confidence interval */}
                  <Area
                    type="monotone"
                    dataKey="upper"
                    stroke="none"
                    fill="url(#colorConfidence)"
                    name="Obere Grenze"
                  />
                  <Area
                    type="monotone"
                    dataKey="lower"
                    stroke="none"
                    fill="#fff"
                    name="Untere Grenze"
                  />
                  
                  {/* Main MRR line */}
                  <Area
                    type="monotone"
                    dataKey="mrr"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    fill="url(#colorMrr)"
                    name="MRR"
                  />
                  
                  {/* Reference line for current date */}
                  <ReferenceLine 
                    x={new Date().toISOString().slice(0, 7)} 
                    stroke="#ef4444" 
                    strokeDasharray="5 5"
                    label={{ value: 'Heute', fill: '#ef4444', fontSize: 12 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Scenarios */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Wachstumsszenarien
            </CardTitle>
            <CardDescription>
              Vergleich verschiedener Wachstumsannahmen für 12 Monate
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {scenarios?.scenarios.map((scenario) => (
                <Card 
                  key={scenario.name}
                  className={`cursor-pointer transition-all ${
                    selectedScenario === scenario.name.toLowerCase() 
                      ? 'ring-2 ring-primary' 
                      : 'hover:shadow-md'
                  }`}
                  onClick={() => setSelectedScenario(scenario.name.toLowerCase() as any)}
                >
                  <CardHeader className="pb-2">
                    <CardTitle className="text-lg flex items-center justify-between">
                      {scenario.name}
                      <Badge variant={
                        scenario.name === 'Konservativ' ? 'secondary' :
                        scenario.name === 'Moderat' ? 'default' : 'destructive'
                      }>
                        {formatPercent(scenario.growthRate)}/Mo
                      </Badge>
                    </CardTitle>
                    <CardDescription className="text-xs">
                      {scenario.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">End-MRR:</span>
                      <span className="font-semibold">{formatCurrency(scenario.endMrr)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">End-ARR:</span>
                      <span className="font-semibold">{formatCurrency(scenario.endArr)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Gesamt-Revenue:</span>
                      <span className="font-semibold text-green-600">{formatCurrency(scenario.totalRevenue)}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Churn-Rate:</span>
                      <span>{formatPercent(scenario.churnRate)}/Mo</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Insights */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lightbulb className="h-5 w-5 text-yellow-500" />
              KI-Insights
            </CardTitle>
            <CardDescription>
              Automatisch generierte Erkenntnisse aus Ihren Daten
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {forecast?.insights.map((insight, index) => (
                <div 
                  key={index}
                  className="p-4 bg-muted/50 rounded-lg"
                >
                  <p className="text-sm">{insight}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Ø Wachstumsrate
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xl font-bold flex items-center gap-2">
                {formatPercent(forecast?.metrics.avgGrowthRate || 0)}
                <TrendingUp className="h-4 w-4 text-green-500" />
              </div>
              <p className="text-xs text-muted-foreground">pro Monat</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Ø Churn-Rate
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xl font-bold flex items-center gap-2">
                {formatPercent(forecast?.metrics.avgChurnRate || 0)}
                <TrendingDown className="h-4 w-4 text-red-500" />
              </div>
              <p className="text-xs text-muted-foreground">pro Monat</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Saisonalitätsfaktor
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xl font-bold">
                {(forecast?.metrics.seasonalityFactor || 1).toFixed(2)}x
              </div>
              <p className="text-xs text-muted-foreground">Varianz-Multiplikator</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Konfidenz
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-xl font-bold text-blue-600">
                {formatPercent(forecast?.metrics.confidenceLevel || 0.85)}
              </div>
              <p className="text-xs text-muted-foreground">Prognose-Sicherheit</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
