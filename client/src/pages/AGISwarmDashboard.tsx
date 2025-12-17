import { useEffect, useState } from 'react';
import { trpc } from '@/lib/trpc';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Loader2, TrendingUp, TrendingDown, Activity, DollarSign, Brain, AlertCircle } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export function AGISwarmDashboard() {
  const [refreshKey, setRefreshKey] = useState(0);

  // Fetch data with auto-refresh every 30 seconds
  const { data: marketMetrics, isLoading: loadingMarket } = trpc.agiSwarm.getMarketMetrics.useQuery(undefined, {
    refetchInterval: 30000,
  });

  const { data: schedulerStatus, isLoading: loadingScheduler } = trpc.agiSwarm.getSchedulerStatus.useQuery(undefined, {
    refetchInterval: 30000,
  });

  const { data: revenueHistory, isLoading: loadingRevenue } = trpc.agiSwarm.getRevenueHistory.useQuery(
    { days: 30 },
    { refetchInterval: 30000 }
  );

  const { data: agiDecisions, isLoading: loadingDecisions } = trpc.agiSwarm.getAGIDecisions.useQuery(
    { limit: 10 },
    { refetchInterval: 30000 }
  );

  const isLoading = loadingMarket || loadingScheduler || loadingRevenue || loadingDecisions;

  // Manual refresh
  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-slate-900">AGI Swarm Dashboard</h1>
            <p className="text-slate-600 mt-2">Real-time monitoring of autonomous AI agents</p>
          </div>
          <Button onClick={handleRefresh} disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Loading...
              </>
            ) : (
              <>
                <Activity className="mr-2 h-4 w-4" />
                Refresh
              </>
            )}
          </Button>
        </div>

        {/* Market Metrics Section */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp className="h-6 w-6 text-blue-600" />
              Market Metrics
            </h2>
            <Badge variant="outline" className="text-sm">
              {marketMetrics?.countries || 0} Countries
            </Badge>
          </div>

          {loadingMarket ? (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-blue-50 rounded-lg p-4">
                <div className="text-sm text-blue-600 font-medium mb-1">Total Market Size</div>
                <div className="text-3xl font-bold text-blue-900">
                  €{((marketMetrics?.totalMarketSize || 0) / 1000000).toFixed(1)}M
                </div>
                <div className="text-xs text-blue-600 mt-1">Annual Addressable Market</div>
              </div>

              <div className="bg-green-50 rounded-lg p-4">
                <div className="text-sm text-green-600 font-medium mb-1">Penetration Rate</div>
                <div className="text-3xl font-bold text-green-900">
                  {(marketMetrics?.penetrationRate || 0).toFixed(2)}%
                </div>
                <div className="text-xs text-green-600 mt-1">Current Market Share</div>
              </div>

              <div className="bg-purple-50 rounded-lg p-4">
                <div className="text-sm text-purple-600 font-medium mb-1">Growth Rate</div>
                <div className="text-3xl font-bold text-purple-900 flex items-center gap-2">
                  {(marketMetrics?.growthRate || 0).toFixed(1)}%
                  {(marketMetrics?.growthRate || 0) > 0 ? (
                    <TrendingUp className="h-5 w-5 text-green-600" />
                  ) : (
                    <TrendingDown className="h-5 w-5 text-red-600" />
                  )}
                </div>
                <div className="text-xs text-purple-600 mt-1">Year over Year</div>
              </div>
            </div>
          )}
        </Card>

        {/* Scheduler Status Section */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <Activity className="h-6 w-6 text-green-600" />
              Scheduler Status
            </h2>
            <Badge variant="outline" className="text-sm">
              {schedulerStatus?.filter(s => s.status === 'running').length || 0} Active
            </Badge>
          </div>

          {loadingScheduler ? (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="h-8 w-8 animate-spin text-green-600" />
            </div>
          ) : (
            <div className="space-y-3">
              {schedulerStatus?.map((scheduler: any) => (
                <div
                  key={scheduler.id}
                  className="flex items-center justify-between p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  <div className="flex items-center gap-4 flex-1">
                    <div
                      className={`w-3 h-3 rounded-full ${
                        scheduler.status === 'running'
                          ? 'bg-green-500 animate-pulse'
                          : scheduler.status === 'paused'
                          ? 'bg-yellow-500'
                          : 'bg-red-500'
                      }`}
                    />
                    <div className="flex-1">
                      <div className="font-semibold text-slate-900">{scheduler.name}</div>
                      <div className="text-sm text-slate-600">{scheduler.category}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-6">
                    <div className="text-right">
                      <div className="text-sm text-slate-600">Last Run</div>
                      <div className="text-sm font-medium text-slate-900">
                        {scheduler.lastRun ? new Date(scheduler.lastRun).toLocaleTimeString() : 'Never'}
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-sm text-slate-600">Next Run</div>
                      <div className="text-sm font-medium text-slate-900">
                        {scheduler.nextRun ? new Date(scheduler.nextRun).toLocaleTimeString() : 'N/A'}
                      </div>
                    </div>

                    <Badge
                      variant={
                        scheduler.status === 'running'
                          ? 'default'
                          : scheduler.status === 'paused'
                          ? 'secondary'
                          : 'destructive'
                      }
                    >
                      {scheduler.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Revenue History Section */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <DollarSign className="h-6 w-6 text-emerald-600" />
              Revenue History (30 Days)
            </h2>
            <Badge variant="outline" className="text-sm">
              €{((revenueHistory?.reduce((sum: number, r: any) => sum + r.amount, 0) || 0) / 1000).toFixed(1)}K Total
            </Badge>
          </div>

          {loadingRevenue ? (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="h-8 w-8 animate-spin text-emerald-600" />
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={revenueHistory}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="date"
                  tickFormatter={(date) => new Date(date).toLocaleDateString('de-DE', { month: 'short', day: 'numeric' })}
                />
                <YAxis tickFormatter={(value) => `€${(value / 1000).toFixed(0)}K`} />
                <Tooltip
                  formatter={(value: number) => [`€${value.toFixed(2)}`, 'Revenue']}
                  labelFormatter={(date) => new Date(date).toLocaleDateString('de-DE')}
                />
                <Legend />
                <Line type="monotone" dataKey="amount" stroke="#10b981" strokeWidth={2} name="Daily Revenue" />
              </LineChart>
            </ResponsiveContainer>
          )}
        </Card>

        {/* AGI Decisions Section */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
              <Brain className="h-6 w-6 text-violet-600" />
              Recent AGI Decisions
            </h2>
            <Badge variant="outline" className="text-sm">
              {agiDecisions?.length || 0} Decisions
            </Badge>
          </div>

          {loadingDecisions ? (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="h-8 w-8 animate-spin text-violet-600" />
            </div>
          ) : (
            <div className="space-y-3">
              {agiDecisions?.map((decision: any) => (
                <div
                  key={decision.id}
                  className="p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <div className="font-semibold text-slate-900">{decision.decisionType}</div>
                      <div className="text-sm text-slate-600 mt-1">{decision.reasoning}</div>
                    </div>
                    <Badge
                      variant={
                        decision.outcome === 'success'
                          ? 'default'
                          : decision.outcome === 'pending'
                          ? 'secondary'
                          : 'destructive'
                      }
                    >
                      {decision.outcome}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-4 text-xs text-slate-500 mt-3">
                    <div className="flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      Impact: {decision.impactScore}/10
                    </div>
                    <div>Confidence: {(decision.confidenceScore * 100).toFixed(0)}%</div>
                    <div>Executed: {new Date(decision.executedAt).toLocaleString('de-DE')}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Footer */}
        <div className="text-center text-sm text-slate-500 py-4">
          Dashboard updates automatically every 30 seconds • Last refresh: {new Date().toLocaleTimeString()}
        </div>
      </div>
    </div>
  );
}
