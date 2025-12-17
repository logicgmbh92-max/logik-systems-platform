import { useState } from 'react';
import { trpc } from '@/lib/trpc';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, 
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Area, AreaChart 
} from 'recharts';
import { 
  TrendingUp, TrendingDown, DollarSign, Users, Target, 
  AlertTriangle, ArrowUpRight, ArrowDownRight, RefreshCw 
} from 'lucide-react';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function AdminRevenueDashboard() {
  const [refreshKey, setRefreshKey] = useState(0);

  const { data: metrics, isLoading: metricsLoading, refetch: refetchMetrics } = trpc.revenue.getMetrics.useQuery(
    undefined,
    { refetchInterval: 30000 }
  );

  const { data: trends, isLoading: trendsLoading } = trpc.revenue.getTrends.useQuery(
    { months: 6 },
    { refetchInterval: 60000 }
  );

  const { data: forecast, isLoading: forecastLoading } = trpc.revenue.getForecast.useQuery(
    { months: 12 },
    { refetchInterval: 300000 }
  );

  const { data: tierBreakdown, isLoading: tierLoading } = trpc.revenue.getByTier.useQuery(
    undefined,
    { refetchInterval: 60000 }
  );

  const { data: pipeline, isLoading: pipelineLoading } = trpc.revenue.getPipeline.useQuery(
    undefined,
    { refetchInterval: 30000 }
  );

  const handleRefresh = () => {
    refetchMetrics();
    setRefreshKey(prev => prev + 1);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatPercent = (value: number) => {
    return `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Revenue Dashboard</h1>
            <p className="text-muted-foreground">
              Echtzeit-Übersicht über MRR, ARR, Pipeline und Wachstum
            </p>
          </div>
          <Button onClick={handleRefresh} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Aktualisieren
          </Button>
        </div>

        {/* Key Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* MRR Card */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">MRR</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {metricsLoading ? '...' : formatCurrency(metrics?.mrr || 0)}
              </div>
              <div className="flex items-center text-xs text-muted-foreground">
                {metrics?.monthlyGrowthRate && metrics.monthlyGrowthRate >= 0 ? (
                  <ArrowUpRight className="h-3 w-3 text-green-500 mr-1" />
                ) : (
                  <ArrowDownRight className="h-3 w-3 text-red-500 mr-1" />
                )}
                <span className={metrics?.monthlyGrowthRate && metrics.monthlyGrowthRate >= 0 ? 'text-green-500' : 'text-red-500'}>
                  {formatPercent(metrics?.monthlyGrowthRate || 0)}
                </span>
                <span className="ml-1">vs. letzter Monat</span>
              </div>
            </CardContent>
          </Card>

          {/* ARR Card */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">ARR</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {metricsLoading ? '...' : formatCurrency(metrics?.arr || 0)}
              </div>
              <p className="text-xs text-muted-foreground">
                Jährlicher wiederkehrender Umsatz
              </p>
            </CardContent>
          </Card>

          {/* Pipeline Card */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Pipeline (gewichtet)</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {pipelineLoading ? '...' : formatCurrency(pipeline?.weighted || 0)}
              </div>
              <p className="text-xs text-muted-foreground">
                Gesamt: {formatCurrency(pipeline?.total || 0)}
              </p>
            </CardContent>
          </Card>

          {/* Churn Rate Card */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Churn Rate</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {metricsLoading ? '...' : `${metrics?.churnRate || 0}%`}
              </div>
              <p className="text-xs text-muted-foreground">
                30-Tage rollierend
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Secondary Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Aktive Abonnements</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metrics?.activeSubscriptions || 0}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">ARPU</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(metrics?.avgRevenuePerUser || 0)}</div>
              <p className="text-xs text-muted-foreground">Durchschnittlicher Umsatz pro Nutzer</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Customer LTV</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatCurrency(metrics?.lifetimeValue || 0)}</div>
              <p className="text-xs text-muted-foreground">Geschätzter Lifetime Value</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts Section */}
        <Tabs defaultValue="trends" className="space-y-4">
          <TabsList>
            <TabsTrigger value="trends">MRR Trend</TabsTrigger>
            <TabsTrigger value="forecast">Prognose</TabsTrigger>
            <TabsTrigger value="tiers">Plan-Verteilung</TabsTrigger>
            <TabsTrigger value="pipeline">Pipeline</TabsTrigger>
          </TabsList>

          {/* MRR Trends */}
          <TabsContent value="trends">
            <Card>
              <CardHeader>
                <CardTitle>MRR Entwicklung (6 Monate)</CardTitle>
                <CardDescription>
                  Monatliche Entwicklung des wiederkehrenden Umsatzes
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[400px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trends || []}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis tickFormatter={(value) => `€${(value / 1000).toFixed(0)}k`} />
                      <Tooltip 
                        formatter={(value: number) => formatCurrency(value)}
                        labelFormatter={(label) => `Monat: ${label}`}
                      />
                      <Legend />
                      <Area 
                        type="monotone" 
                        dataKey="mrr" 
                        name="MRR" 
                        stroke="#3b82f6" 
                        fill="#3b82f6" 
                        fillOpacity={0.3}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="newMrr" 
                        name="Neuer MRR" 
                        stroke="#10b981" 
                        fill="#10b981" 
                        fillOpacity={0.3}
                      />
                      <Area 
                        type="monotone" 
                        dataKey="churnedMrr" 
                        name="Churned MRR" 
                        stroke="#ef4444" 
                        fill="#ef4444" 
                        fillOpacity={0.3}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Forecast */}
          <TabsContent value="forecast">
            <Card>
              <CardHeader>
                <CardTitle>12-Monats-Prognose</CardTitle>
                <CardDescription>
                  Projektion basierend auf aktuellem Wachstum und Churn
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[400px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={forecast || []}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis tickFormatter={(value) => `€${(value / 1000).toFixed(0)}k`} />
                      <Tooltip 
                        formatter={(value: number) => formatCurrency(value)}
                        labelFormatter={(label) => `Monat: ${label}`}
                      />
                      <Legend />
                      <Line 
                        type="monotone" 
                        dataKey="projected" 
                        name="Projektion" 
                        stroke="#3b82f6" 
                        strokeWidth={2}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="optimistic" 
                        name="Optimistisch" 
                        stroke="#10b981" 
                        strokeDasharray="5 5"
                      />
                      <Line 
                        type="monotone" 
                        dataKey="conservative" 
                        name="Konservativ" 
                        stroke="#f59e0b" 
                        strokeDasharray="5 5"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tier Distribution */}
          <TabsContent value="tiers">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>MRR nach Plan</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-[300px]">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={tierBreakdown || []}
                          dataKey="mrr"
                          nameKey="tier"
                          cx="50%"
                          cy="50%"
                          outerRadius={100}
                          label={({ tier, percentage }) => `${tier}: ${percentage}%`}
                        >
                          {(tierBreakdown || []).map((_, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(value: number) => formatCurrency(value)} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Plan-Details</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {(tierBreakdown || []).map((tier, index) => (
                      <div key={tier.tier} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div 
                            className="w-3 h-3 rounded-full" 
                            style={{ backgroundColor: COLORS[index % COLORS.length] }}
                          />
                          <div>
                            <p className="font-medium capitalize">{tier.tier}</p>
                            <p className="text-sm text-muted-foreground">
                              {tier.count} Abonnements
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">{formatCurrency(tier.mrr)}</p>
                          <p className="text-sm text-muted-foreground">{tier.percentage}%</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Pipeline */}
          <TabsContent value="pipeline">
            <Card>
              <CardHeader>
                <CardTitle>Sales Pipeline</CardTitle>
                <CardDescription>
                  Pipeline-Wert nach Stage mit Abschlusswahrscheinlichkeit
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[400px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={pipeline?.byStage || []} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis type="number" tickFormatter={(value) => `€${(value / 1000).toFixed(0)}k`} />
                      <YAxis dataKey="stage" type="category" width={100} />
                      <Tooltip 
                        formatter={(value: number, name: string) => [
                          formatCurrency(value),
                          name === 'value' ? 'Gesamtwert' : 'Gewichteter Wert'
                        ]}
                      />
                      <Legend />
                      <Bar dataKey="value" name="Gesamtwert" fill="#3b82f6" />
                      <Bar dataKey="weightedValue" name="Gewichteter Wert" fill="#10b981" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* Pipeline Summary */}
                <div className="mt-6 grid grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-muted rounded-lg">
                    <p className="text-sm text-muted-foreground">Leads in Pipeline</p>
                    <p className="text-2xl font-bold">
                      {(pipeline?.byStage || []).reduce((sum, s) => sum + s.count, 0)}
                    </p>
                  </div>
                  <div className="text-center p-4 bg-muted rounded-lg">
                    <p className="text-sm text-muted-foreground">Gesamtwert</p>
                    <p className="text-2xl font-bold">{formatCurrency(pipeline?.total || 0)}</p>
                  </div>
                  <div className="text-center p-4 bg-muted rounded-lg">
                    <p className="text-sm text-muted-foreground">Gewichteter Wert</p>
                    <p className="text-2xl font-bold">{formatCurrency(pipeline?.weighted || 0)}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
