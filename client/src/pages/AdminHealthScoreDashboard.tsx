import { useState } from 'react';
import { trpc } from '@/lib/trpc';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { 
  Heart, TrendingUp, TrendingDown, Minus, AlertTriangle,
  RefreshCw, Users, DollarSign, Activity, Sparkles
} from 'lucide-react';

const HEALTH_COLORS = {
  excellent: '#22c55e',
  good: '#84cc16',
  fair: '#eab308',
  poor: '#f97316',
  critical: '#ef4444',
};

export default function AdminHealthScoreDashboard() {
  const { data: summary, isLoading } = trpc.healthScore.getSummary.useQuery(undefined, {
    staleTime: 60000,
  });

  const { data: allScores } = trpc.healthScore.getAll.useQuery(undefined, {
    staleTime: 60000,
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

  const getHealthBadge = (level: string) => {
    const colors: Record<string, string> = {
      excellent: 'bg-green-500',
      good: 'bg-lime-500',
      fair: 'bg-yellow-500',
      poor: 'bg-orange-500',
      critical: 'bg-red-500',
    };
    const labels: Record<string, string> = {
      excellent: 'Exzellent',
      good: 'Gut',
      fair: 'Mittel',
      poor: 'Schlecht',
      critical: 'Kritisch',
    };
    return <Badge className={colors[level]}>{labels[level]}</Badge>;
  };

  const getTrendIcon = (trend: string) => {
    if (trend === 'improving') return <TrendingUp className="h-4 w-4 text-green-500" />;
    if (trend === 'declining') return <TrendingDown className="h-4 w-4 text-red-500" />;
    return <Minus className="h-4 w-4 text-gray-500" />;
  };

  const pieData = [
    { name: 'Exzellent', value: summary?.excellent || 0, color: HEALTH_COLORS.excellent },
    { name: 'Gut', value: summary?.good || 0, color: HEALTH_COLORS.good },
    { name: 'Mittel', value: summary?.fair || 0, color: HEALTH_COLORS.fair },
    { name: 'Schlecht', value: summary?.poor || 0, color: HEALTH_COLORS.poor },
    { name: 'Kritisch', value: summary?.critical || 0, color: HEALTH_COLORS.critical },
  ];

  const trendData = [
    { name: 'Verbessernd', value: summary?.improving || 0 },
    { name: 'Stabil', value: summary?.stable || 0 },
    { name: 'Rückläufig', value: summary?.declining || 0 },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Heart className="h-8 w-8 text-red-500" />
            Customer Health Score
          </h1>
          <p className="text-muted-foreground mt-1">
            Kombinierter Score aus Engagement, Nutzung und Zahlungsverhalten
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Ø Health Score
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                <div className="text-3xl font-bold">{summary?.avgHealthScore || 0}</div>
                <div className="text-sm text-muted-foreground">/100</div>
              </div>
              <Progress value={summary?.avgHealthScore || 0} className="mt-2" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Gesunde Kunden
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {(summary?.excellent || 0) + (summary?.good || 0)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Exzellent + Gut
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Risiko-Kunden
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {(summary?.poor || 0) + (summary?.critical || 0)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Schlecht + Kritisch
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Gefährdeter Umsatz
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">
                €{((summary?.atRiskRevenue || 0) / 100).toLocaleString('de-DE')}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                MRR bei Risiko-Kunden
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Health Distribution Pie Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Health-Verteilung</CardTitle>
              <CardDescription>Kunden nach Health-Level</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={2}
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${value}`}
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Trend Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Trend-Entwicklung</CardTitle>
              <CardDescription>Wie entwickeln sich die Kunden?</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Customer List */}
        <Card>
          <CardHeader>
            <CardTitle>Alle Kunden nach Health Score</CardTitle>
            <CardDescription>
              Sortiert nach Score (niedrigste zuerst für schnelle Intervention)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="all">
              <TabsList>
                <TabsTrigger value="all">Alle</TabsTrigger>
                <TabsTrigger value="critical" className="text-red-600">Kritisch</TabsTrigger>
                <TabsTrigger value="poor" className="text-orange-600">Schlecht</TabsTrigger>
                <TabsTrigger value="excellent" className="text-green-600">Exzellent</TabsTrigger>
              </TabsList>

              <TabsContent value="all" className="mt-4">
                <CustomerTable customers={allScores || []} />
              </TabsContent>
              <TabsContent value="critical" className="mt-4">
                <CustomerTable customers={allScores?.filter(s => s.healthLevel === 'critical') || []} />
              </TabsContent>
              <TabsContent value="poor" className="mt-4">
                <CustomerTable customers={allScores?.filter(s => s.healthLevel === 'poor') || []} />
              </TabsContent>
              <TabsContent value="excellent" className="mt-4">
                <CustomerTable customers={allScores?.filter(s => s.healthLevel === 'excellent') || []} />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

function CustomerTable({ customers }: { customers: any[] }) {
  const getHealthBadge = (level: string) => {
    const colors: Record<string, string> = {
      excellent: 'bg-green-500',
      good: 'bg-lime-500',
      fair: 'bg-yellow-500',
      poor: 'bg-orange-500',
      critical: 'bg-red-500',
    };
    const labels: Record<string, string> = {
      excellent: 'Exzellent',
      good: 'Gut',
      fair: 'Mittel',
      poor: 'Schlecht',
      critical: 'Kritisch',
    };
    return <Badge className={colors[level]}>{labels[level]}</Badge>;
  };

  const getTrendIcon = (trend: string) => {
    if (trend === 'improving') return <TrendingUp className="h-4 w-4 text-green-500" />;
    if (trend === 'declining') return <TrendingDown className="h-4 w-4 text-red-500" />;
    return <Minus className="h-4 w-4 text-gray-500" />;
  };

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b">
            <th className="text-left p-2">Kunde</th>
            <th className="text-left p-2">Plan</th>
            <th className="text-left p-2">Score</th>
            <th className="text-left p-2">Engagement</th>
            <th className="text-left p-2">Nutzung</th>
            <th className="text-left p-2">Zahlung</th>
            <th className="text-left p-2">Status</th>
            <th className="text-left p-2">Trend</th>
          </tr>
        </thead>
        <tbody>
          {customers.slice(0, 20).map((customer) => (
            <tr key={customer.userId} className="border-b hover:bg-muted/50">
              <td className="p-2">
                <div>
                  <p className="font-medium">{customer.name}</p>
                  <p className="text-xs text-muted-foreground">{customer.email}</p>
                </div>
              </td>
              <td className="p-2">
                <Badge variant="outline" className="capitalize">
                  {customer.tier}
                </Badge>
              </td>
              <td className="p-2">
                <div className="flex items-center gap-2">
                  <span className="font-bold">{customer.scores.overall}</span>
                  <Progress value={customer.scores.overall} className="w-16 h-2" />
                </div>
              </td>
              <td className="p-2">
                <div className="flex items-center gap-1">
                  <Activity className="h-3 w-3 text-muted-foreground" />
                  <span>{customer.scores.engagement}</span>
                </div>
              </td>
              <td className="p-2">
                <div className="flex items-center gap-1">
                  <Sparkles className="h-3 w-3 text-muted-foreground" />
                  <span>{customer.scores.usage}</span>
                </div>
              </td>
              <td className="p-2">
                <div className="flex items-center gap-1">
                  <DollarSign className="h-3 w-3 text-muted-foreground" />
                  <span>{customer.scores.payment}</span>
                </div>
              </td>
              <td className="p-2">
                {getHealthBadge(customer.healthLevel)}
              </td>
              <td className="p-2">
                {getTrendIcon(customer.trend)}
              </td>
            </tr>
          ))}
          {customers.length === 0 && (
            <tr>
              <td colSpan={8} className="p-4 text-center text-muted-foreground">
                Keine Kunden in dieser Kategorie
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
