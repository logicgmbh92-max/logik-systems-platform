/**
 * Pipeline Monitoring Dashboard
 * 
 * Echtzeit-Überwachung von XAI-Pipeline-Executions
 */

import { useState, useEffect } from 'react';
import { trpc } from '@/lib/trpc';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Activity, Clock, CheckCircle2, XCircle, AlertTriangle, TrendingUp } from 'lucide-react';

export default function PipelineMonitoring() {
  const [selectedExecution, setSelectedExecution] = useState<string | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);

  // Fetch pipelines
  const { data: pipelines } = trpc.xaiPipeline.listPipelines.useQuery();

  // Fetch module health
  const { data: moduleHealth } = trpc.xaiPipeline.moduleHealth.useQuery(undefined, {
    refetchInterval: autoRefresh ? 5000 : false,
  });

  // Fetch pipeline stats
  const { data: stats } = trpc.xaiPipeline.getPipelineStats.useQuery(
    { pipelineId: 'compliance-analysis' },
    { enabled: !!pipelines }
  );

  // Fetch selected execution details
  const { data: execution } = trpc.xaiPipeline.getExecution.useQuery(
    { executionId: selectedExecution! },
    { enabled: !!selectedExecution }
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-500';
      case 'running':
        return 'bg-blue-500';
      case 'failed':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle2 className="h-4 w-4" />;
      case 'running':
        return <Activity className="h-4 w-4 animate-pulse" />;
      case 'failed':
        return <XCircle className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  return (
    <div className="container mx-auto py-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Pipeline Monitoring</h1>
          <p className="text-muted-foreground">
            Echtzeit-Überwachung von XAI-Datenpipeline-Executions
          </p>
        </div>
        <Button
          variant={autoRefresh ? 'default' : 'outline'}
          onClick={() => setAutoRefresh(!autoRefresh)}
        >
          <Activity className="mr-2 h-4 w-4" />
          {autoRefresh ? 'Auto-Refresh AN' : 'Auto-Refresh AUS'}
        </Button>
      </div>

      {/* Overview Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Registered Pipelines</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pipelines?.length || 0}</div>
            <p className="text-xs text-muted-foreground">
              {moduleHealth ? Object.keys(moduleHealth).length : 0} Module aktiv
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Executions</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalExecutions || 0}</div>
            <p className="text-xs text-muted-foreground">
              {stats?.successfulExecutions || 0} erfolgreich
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats?.totalExecutions
                ? Math.round((stats.successfulExecutions / stats.totalExecutions) * 100)
                : 0}
              %
            </div>
            <p className="text-xs text-muted-foreground">
              {stats?.failedExecutions || 0} fehlgeschlagen
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Duration</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats?.averageDuration ? Math.round(stats.averageDuration) : 0}ms
            </div>
            <p className="text-xs text-muted-foreground">Durchschnittliche Ausführungszeit</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="modules" className="space-y-4">
        <TabsList>
          <TabsTrigger value="modules">Module Health</TabsTrigger>
          <TabsTrigger value="pipelines">Pipelines</TabsTrigger>
          <TabsTrigger value="execution">Execution Details</TabsTrigger>
        </TabsList>

        <TabsContent value="modules" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Module Health Status</CardTitle>
              <CardDescription>Status aller registrierten Pipeline-Module</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {moduleHealth &&
                  Object.entries(moduleHealth).map(([moduleId, health]) => (
                    <div
                      key={moduleId}
                      className="flex items-center justify-between p-4 border rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        {health.healthy ? (
                          <CheckCircle2 className="h-5 w-5 text-green-500" />
                        ) : (
                          <XCircle className="h-5 w-5 text-red-500" />
                        )}
                        <div>
                          <p className="font-medium">{moduleId}</p>
                          {health.message && (
                            <p className="text-sm text-muted-foreground">{health.message}</p>
                          )}
                        </div>
                      </div>
                      <Badge variant={health.healthy ? 'default' : 'destructive'}>
                        {health.healthy ? 'Healthy' : 'Unhealthy'}
                      </Badge>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pipelines" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Registered Pipelines</CardTitle>
              <CardDescription>Alle verfügbaren Datenpipelines</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {pipelines?.map((pipeline) => (
                  <div key={pipeline.id} className="p-4 border rounded-lg space-y-2">
                    <div className="flex items-center justify-between">
                      <h3 className="font-semibold">{pipeline.name}</h3>
                      <Badge>{pipeline.modules.length} Module</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{pipeline.description}</p>
                    <div className="flex flex-wrap gap-2">
                      {pipeline.modules.map((moduleId) => (
                        <Badge key={moduleId} variant="outline">
                          {moduleId}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="execution" className="space-y-4">
          {execution ? (
            <>
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>Execution {execution.id}</CardTitle>
                      <CardDescription>Pipeline: {execution.pipelineId}</CardDescription>
                    </div>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(execution.status)}
                      <Badge className={getStatusColor(execution.status)}>
                        {execution.status}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <p className="text-sm font-medium">Start Time</p>
                      <p className="text-sm text-muted-foreground">
                        {new Date(execution.startTime).toLocaleString()}
                      </p>
                    </div>
                    {execution.endTime && (
                      <div>
                        <p className="text-sm font-medium">Duration</p>
                        <p className="text-sm text-muted-foreground">
                          {execution.endTime - execution.startTime}ms
                        </p>
                      </div>
                    )}
                  </div>

                  {execution.error && (
                    <div className="p-4 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg">
                      <div className="flex items-start gap-2">
                        <AlertTriangle className="h-5 w-5 text-red-500 mt-0.5" />
                        <div>
                          <p className="font-medium text-red-900 dark:text-red-100">
                            Error in module: {execution.error.moduleId}
                          </p>
                          <p className="text-sm text-red-700 dark:text-red-300">
                            {execution.error.message}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Execution Trace</CardTitle>
                  <CardDescription>Detaillierte Ausführungsschritte</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {execution.trace.map((trace, index) => (
                      <div key={index} className="p-4 border rounded-lg space-y-3">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium">{trace.moduleName}</h4>
                          <Badge variant="outline">{trace.duration}ms</Badge>
                        </div>

                        {trace.explanation && (
                          <div className="space-y-2">
                            <p className="text-sm font-medium">XAI Explanation:</p>
                            <p className="text-sm text-muted-foreground">
                              {trace.explanation.decision}
                            </p>
                            <div className="flex items-center gap-2">
                              <span className="text-sm">Confidence:</span>
                              <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                <div
                                  className="bg-blue-500 h-2 rounded-full"
                                  style={{ width: `${trace.explanation.confidence * 100}%` }}
                                />
                              </div>
                              <span className="text-sm font-medium">
                                {Math.round(trace.explanation.confidence * 100)}%
                              </span>
                            </div>

                            <div className="space-y-1">
                              {trace.explanation.factors.map((factor, idx) => (
                                <div key={idx} className="text-sm">
                                  <span className="font-medium">{factor.factor}:</span>{' '}
                                  <span className="text-muted-foreground">
                                    {factor.description}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </>
          ) : (
            <Card>
              <CardContent className="py-8 text-center text-muted-foreground">
                Keine Execution ausgewählt. Führen Sie eine Pipeline aus, um Details zu sehen.
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
