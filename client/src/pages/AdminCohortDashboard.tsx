import { useState } from 'react';
import { trpc } from '@/lib/trpc';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { 
  Users, TrendingUp, TrendingDown, Calendar, 
  RefreshCw, Target, DollarSign, Award
} from 'lucide-react';

export default function AdminCohortDashboard() {
  const { data: cohortData, isLoading, refetch } = trpc.cohort.getAnalysis.useQuery(undefined, {
    staleTime: 300000,
  });

  const { data: summary } = trpc.cohort.getSummary.useQuery(undefined, {
    staleTime: 300000,
  });

  const { data: retentionCurve } = trpc.cohort.getRetentionCurve.useQuery(undefined, {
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

  const formatPercent = (value: number) => `${value.toFixed(1)}%`;
  const formatCurrency = (value: number) => `€${value.toLocaleString('de-DE')}`;

  // Prepare retention curve chart data
  const curveChartData = retentionCurve?.months.map((month, i) => ({
    month,
    avg: retentionCurve.avgRetention[i] || 0,
    best: retentionCurve.bestCohort[i] || 0,
    worst: retentionCurve.worstCohort[i] || 0,
  })) || [];

  // Get color for retention heatmap cell
  const getRetentionColor = (retention: number) => {
    if (retention >= 90) return 'bg-green-500 text-white';
    if (retention >= 80) return 'bg-green-400 text-white';
    if (retention >= 70) return 'bg-green-300 text-green-900';
    if (retention >= 60) return 'bg-yellow-300 text-yellow-900';
    if (retention >= 50) return 'bg-orange-300 text-orange-900';
    if (retention >= 40) return 'bg-orange-400 text-white';
    if (retention >= 30) return 'bg-red-400 text-white';
    return 'bg-red-500 text-white';
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Users className="h-8 w-8 text-blue-500" />
              Cohort-Analyse
            </h1>
            <p className="text-muted-foreground mt-1">
              Kundengruppen nach Akquisitionsmonat analysieren
            </p>
          </div>
          <Button onClick={() => refetch()} variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Aktualisieren
          </Button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Ø Retention (Monat 1)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {formatPercent(summary?.avgRetentionMonth1 || 0)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Erste Monatsretention
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Ø Retention (Monat 3)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                {formatPercent(summary?.avgRetentionMonth3 || 0)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Quartalsretention
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Ø Retention (Monat 6)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">
                {formatPercent(summary?.avgRetentionMonth6 || 0)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Halbjahresretention
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Ø LTV
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {formatCurrency(summary?.avgLtv || 0)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Durchschnittlicher Kundenwert
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Best/Worst Cohorts */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="border-green-200 bg-green-50/50">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Award className="h-6 w-6 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Beste Kohorte</p>
                  <p className="font-semibold text-lg">
                    {summary?.bestCohort.month || '-'}
                  </p>
                  <Badge variant="default" className="bg-green-500">
                    {formatPercent(summary?.bestCohort.retention || 0)} Retention
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-red-200 bg-red-50/50">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-red-100 rounded-lg">
                  <TrendingDown className="h-6 w-6 text-red-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Schwächste Kohorte</p>
                  <p className="font-semibold text-lg">
                    {summary?.worstCohort.month || '-'}
                  </p>
                  <Badge variant="destructive">
                    {formatPercent(summary?.worstCohort.retention || 0)} Retention
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Retention Curve Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Retention-Kurve
            </CardTitle>
            <CardDescription>
              Durchschnittliche Retention über Zeit im Vergleich zur besten/schlechtesten Kohorte
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={curveChartData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis 
                    tick={{ fontSize: 12 }} 
                    domain={[0, 100]}
                    tickFormatter={(v) => `${v}%`}
                  />
                  <Tooltip 
                    formatter={(value: number) => [`${value.toFixed(1)}%`, '']}
                  />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="avg" 
                    stroke="#3b82f6" 
                    strokeWidth={3}
                    name="Durchschnitt"
                    dot={{ fill: '#3b82f6' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="best" 
                    stroke="#10b981" 
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    name="Beste Kohorte"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="worst" 
                    stroke="#ef4444" 
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    name="Schwächste Kohorte"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Cohort Heatmap */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Retention-Heatmap
            </CardTitle>
            <CardDescription>
              Retention-Rate nach Akquisitionsmonat und Kundenalter
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr>
                    <th className="text-left p-2 font-medium">Kohorte</th>
                    <th className="text-center p-2 font-medium">Kunden</th>
                    {cohortData?.months.map((month, i) => (
                      <th key={i} className="text-center p-2 font-medium min-w-[60px]">
                        {month}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {cohortData?.cohorts.map((cohort) => (
                    <tr key={cohort.cohortMonth} className="border-t">
                      <td className="p-2 font-medium">{cohort.cohortMonth}</td>
                      <td className="p-2 text-center">{cohort.totalCustomers}</td>
                      {cohort.retentionByMonth.map((retention, i) => (
                        <td key={i} className="p-1">
                          <div 
                            className={`text-center py-1 px-2 rounded text-xs font-medium ${getRetentionColor(retention)}`}
                          >
                            {retention.toFixed(0)}%
                          </div>
                        </td>
                      ))}
                      {/* Fill empty cells */}
                      {Array.from({ length: (cohortData?.months.length || 0) - cohort.retentionByMonth.length }).map((_, i) => (
                        <td key={`empty-${i}`} className="p-1">
                          <div className="text-center py-1 px-2 rounded text-xs bg-muted text-muted-foreground">
                            -
                          </div>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Legend */}
            <div className="flex items-center gap-4 mt-4 text-xs">
              <span className="text-muted-foreground">Retention:</span>
              <div className="flex items-center gap-1">
                <div className="w-4 h-4 rounded bg-green-500" />
                <span>90%+</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-4 h-4 rounded bg-green-300" />
                <span>70-89%</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-4 h-4 rounded bg-yellow-300" />
                <span>50-69%</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-4 h-4 rounded bg-red-400" />
                <span>&lt;50%</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Revenue by Cohort */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <DollarSign className="h-5 w-5" />
              Revenue nach Kohorte
            </CardTitle>
            <CardDescription>
              Gesamtumsatz pro Akquisitionskohorte
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart 
                  data={cohortData?.cohorts.map(c => ({
                    month: c.cohortMonth,
                    revenue: c.revenueByMonth.reduce((a, b) => a + b, 0),
                    customers: c.totalCustomers,
                  })) || []}
                >
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis 
                    dataKey="month" 
                    tick={{ fontSize: 12 }}
                    tickFormatter={(v) => v.slice(5)} // Show only MM
                  />
                  <YAxis 
                    tick={{ fontSize: 12 }}
                    tickFormatter={(v) => `€${(v / 1000).toFixed(0)}k`}
                  />
                  <Tooltip 
                    formatter={(value: number, name: string) => [
                      name === 'revenue' ? formatCurrency(value) : value,
                      name === 'revenue' ? 'Umsatz' : 'Kunden'
                    ]}
                    labelFormatter={(label) => `Kohorte: ${label}`}
                  />
                  <Legend />
                  <Bar 
                    dataKey="revenue" 
                    fill="#3b82f6" 
                    name="Umsatz"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
