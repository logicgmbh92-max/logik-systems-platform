import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Brain, 
  Rocket, 
  Target, 
  Zap, 
  TrendingUp, 
  Globe, 
  DollarSign,
  Users,
  Activity,
  CheckCircle,
  XCircle,
  Clock,
  Play,
  Pause,
  RefreshCw,
  AlertTriangle,
  Sparkles
} from "lucide-react";

export default function AutonomousModeDashboard() {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [autonomyLevel, setAutonomyLevel] = useState([0.95]);

  // Queries
  const { data: state, refetch: refetchState } = trpc.autonomous.state.useQuery();
  const { data: targets } = trpc.autonomous.targets.useQuery();
  const { data: decisions } = trpc.autonomous.decisions.useQuery({ limit: 50 });
  const { data: pendingDecisions } = trpc.autonomous.pendingDecisions.useQuery();
  const { data: logs } = trpc.autonomous.logs.useQuery({ limit: 100 });
  const { data: progress } = trpc.autonomous.progress.useQuery();
  const { data: isRunning } = trpc.autonomous.isRunning.useQuery();
  const { data: globalMetrics } = trpc.globalScaling.metrics.useQuery();

  // Mutations
  const startMutation = trpc.autonomous.start.useMutation();
  const stopMutation = trpc.autonomous.stop.useMutation();
  const setAutonomyMutation = trpc.autonomous.setAutonomy.useMutation();
  const approveMutation = trpc.autonomous.approve.useMutation();
  const executeMutation = trpc.autonomous.execute.useMutation();
  const generateMutation = trpc.autonomous.generate.useMutation();

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refetchState();
    setIsRefreshing(false);
  };

  const handleToggleAutonomous = async () => {
    if (isRunning) {
      await stopMutation.mutateAsync();
    } else {
      await startMutation.mutateAsync();
    }
    refetchState();
  };

  const handleAutonomyChange = async (value: number[]) => {
    setAutonomyLevel(value);
    await setAutonomyMutation.mutateAsync({ level: value[0] });
  };

  const handleApproveDecision = async (decisionId: string) => {
    await approveMutation.mutateAsync({ decisionId });
    await executeMutation.mutateAsync({ decisionId });
    refetchState();
  };

  const handleGenerateDecisions = async () => {
    await generateMutation.mutateAsync();
    refetchState();
  };

  const formatCurrency = (value: number) => {
    if (value >= 1000000000) return `€${(value / 1000000000).toFixed(2)}B`;
    if (value >= 1000000) return `€${(value / 1000000).toFixed(2)}M`;
    if (value >= 1000) return `€${(value / 1000).toFixed(1)}K`;
    return `€${value.toFixed(0)}`;
  };

  const progressToOneBillion = progress?.progress ? progress.progress * 100 : 0;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <Brain className="h-8 w-8 text-purple-500" />
              AGI Autonomous Mode
            </h1>
            <p className="text-muted-foreground mt-1">
              Vollautonome Entscheidungsfindung für €1 Milliarde Ziel
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={handleRefresh} disabled={isRefreshing}>
              <RefreshCw className={`h-4 w-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
              Aktualisieren
            </Button>
            <Button 
              onClick={handleToggleAutonomous}
              variant={isRunning ? "destructive" : "default"}
              className={isRunning ? "" : "bg-gradient-to-r from-purple-600 to-blue-600"}
            >
              {isRunning ? (
                <>
                  <Pause className="h-4 w-4 mr-2" />
                  Stoppen
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 mr-2" />
                  Starten
                </>
              )}
            </Button>
          </div>
        </div>

        {/* €1B Progress Hero */}
        <Card className="bg-gradient-to-r from-purple-900/50 to-blue-900/50 border-purple-500/30">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-yellow-500/20 rounded-full">
                  <Target className="h-8 w-8 text-yellow-500" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold">€1 Milliarde Ziel</h2>
                  <p className="text-muted-foreground">Autonomer Fortschritt zum Hauptziel</p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-4xl font-bold text-yellow-500">
                  {formatCurrency(progress?.current || 0)}
                </div>
                <div className="text-sm text-muted-foreground">
                  von {formatCurrency(progress?.goal || 1000000000)}
                </div>
              </div>
            </div>
            <Progress value={progressToOneBillion} className="h-4 mb-2" />
            <div className="flex justify-between text-sm">
              <span>{progressToOneBillion.toFixed(4)}% erreicht</span>
              <span>Geschätzte Zeit: {progress?.estimatedTimeToGoal || 'Berechnung...'}</span>
            </div>
          </CardContent>
        </Card>

        {/* Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <p className="text-2xl font-bold">
                    {isRunning ? 'AKTIV' : 'INAKTIV'}
                  </p>
                </div>
                <div className={`p-3 rounded-full ${isRunning ? 'bg-green-500/20' : 'bg-gray-500/20'}`}>
                  <Activity className={`h-6 w-6 ${isRunning ? 'text-green-500 animate-pulse' : 'text-gray-500'}`} />
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Modus: {state?.mode?.toUpperCase() || 'MAXIMUM'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Autonomie-Level</p>
                  <p className="text-2xl font-bold">
                    {((state?.autonomyLevel || 0.95) * 100).toFixed(0)}%
                  </p>
                </div>
                <div className="p-3 bg-purple-500/20 rounded-full">
                  <Brain className="h-6 w-6 text-purple-500" />
                </div>
              </div>
              <Slider
                value={autonomyLevel}
                onValueChange={handleAutonomyChange}
                max={1}
                step={0.05}
                className="mt-3"
              />
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Entscheidungen/Stunde</p>
                  <p className="text-2xl font-bold">{state?.decisionsPerHour || 0}</p>
                </div>
                <div className="p-3 bg-blue-500/20 rounded-full">
                  <Zap className="h-6 w-6 text-blue-500" />
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Gesamt: {state?.totalDecisions || 0} Entscheidungen
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Erfolgsrate</p>
                  <p className="text-2xl font-bold">
                    {((state?.successRate || 0) * 100).toFixed(1)}%
                  </p>
                </div>
                <div className="p-3 bg-green-500/20 rounded-full">
                  <TrendingUp className="h-6 w-6 text-green-500" />
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                +{formatCurrency(state?.revenueGenerated || 0)} generiert
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="targets" className="space-y-4">
          <TabsList className="grid grid-cols-4 w-full max-w-2xl">
            <TabsTrigger value="targets">Ziele</TabsTrigger>
            <TabsTrigger value="decisions">Entscheidungen</TabsTrigger>
            <TabsTrigger value="pending">Ausstehend</TabsTrigger>
            <TabsTrigger value="logs">Logs</TabsTrigger>
          </TabsList>

          {/* Targets Tab */}
          <TabsContent value="targets">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Aggressive Ziele
                </CardTitle>
                <CardDescription>
                  Fortschritt zu allen strategischen Zielen
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {targets?.map((target: any, idx: number) => (
                    <div key={idx} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{target.metric}</span>
                          <Badge variant="outline" className="text-xs">
                            {new Date(target.deadline).toLocaleDateString('de-DE')}
                          </Badge>
                        </div>
                        <span className="text-sm text-muted-foreground">
                          {formatCurrency(target.current)} / {formatCurrency(target.target)}
                        </span>
                      </div>
                      <Progress value={target.progress * 100} className="h-2" />
                      <p className="text-xs text-muted-foreground">{target.strategy}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Decisions Tab */}
          <TabsContent value="decisions">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5" />
                    AGI Entscheidungen
                  </CardTitle>
                  <CardDescription>
                    Automatisch generierte und ausgeführte Entscheidungen
                  </CardDescription>
                </div>
                <Button onClick={handleGenerateDecisions} variant="outline">
                  <Zap className="h-4 w-4 mr-2" />
                  Neue generieren
                </Button>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[400px]">
                  <div className="space-y-3">
                    {decisions?.map((decision: any) => (
                      <div 
                        key={decision.id} 
                        className="p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <Badge variant={
                                decision.status === 'completed' ? 'default' :
                                decision.status === 'failed' ? 'destructive' :
                                decision.status === 'executing' ? 'secondary' : 'outline'
                              }>
                                {decision.status}
                              </Badge>
                              <Badge variant="outline">{decision.type}</Badge>
                              <Badge variant={
                                decision.urgency === 'critical' ? 'destructive' :
                                decision.urgency === 'high' ? 'default' : 'secondary'
                              }>
                                {decision.urgency}
                              </Badge>
                            </div>
                            <p className="font-medium">{decision.description}</p>
                            <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <DollarSign className="h-3 w-3" />
                                +{formatCurrency(decision.impact?.revenue || 0)}
                              </span>
                              <span className="flex items-center gap-1">
                                <Users className="h-3 w-3" />
                                +{decision.impact?.customers || 0} Kunden
                              </span>
                              <span className="flex items-center gap-1">
                                <Brain className="h-3 w-3" />
                                {(decision.confidence * 100).toFixed(0)}% Konfidenz
                              </span>
                            </div>
                          </div>
                          {decision.status === 'completed' ? (
                            <CheckCircle className="h-5 w-5 text-green-500" />
                          ) : decision.status === 'failed' ? (
                            <XCircle className="h-5 w-5 text-red-500" />
                          ) : (
                            <Clock className="h-5 w-5 text-yellow-500" />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Pending Tab */}
          <TabsContent value="pending">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-yellow-500" />
                  Ausstehende Genehmigungen
                </CardTitle>
                <CardDescription>
                  Entscheidungen, die manuelle Genehmigung erfordern
                </CardDescription>
              </CardHeader>
              <CardContent>
                {pendingDecisions?.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <CheckCircle className="h-12 w-12 mx-auto mb-3 text-green-500" />
                    <p>Keine ausstehenden Entscheidungen</p>
                    <p className="text-sm">AGI arbeitet vollständig autonom</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {pendingDecisions?.map((decision: any) => (
                      <div 
                        key={decision.id} 
                        className="p-4 border rounded-lg bg-yellow-500/5 border-yellow-500/30"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <Badge variant="outline">{decision.type}</Badge>
                              <Badge variant={
                                decision.urgency === 'critical' ? 'destructive' : 'default'
                              }>
                                {decision.urgency}
                              </Badge>
                            </div>
                            <p className="font-medium">{decision.description}</p>
                            <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                              <span>Impact: +{formatCurrency(decision.impact?.revenue || 0)}</span>
                              <span>Kosten: {formatCurrency(decision.cost)}</span>
                              <span>Konfidenz: {(decision.confidence * 100).toFixed(0)}%</span>
                            </div>
                          </div>
                          <Button 
                            onClick={() => handleApproveDecision(decision.id)}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            <CheckCircle className="h-4 w-4 mr-2" />
                            Genehmigen
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Logs Tab */}
          <TabsContent value="logs">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Ausführungsprotokolle
                </CardTitle>
                <CardDescription>
                  Detaillierte Logs aller AGI-Aktionen
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[400px]">
                  <div className="space-y-2 font-mono text-sm">
                    {logs?.map((log: any) => (
                      <div 
                        key={log.id} 
                        className={`p-2 rounded ${
                          log.success ? 'bg-green-500/10' : 'bg-red-500/10'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          {log.success ? (
                            <CheckCircle className="h-4 w-4 text-green-500" />
                          ) : (
                            <XCircle className="h-4 w-4 text-red-500" />
                          )}
                          <span className="text-muted-foreground">
                            {new Date(log.timestamp).toLocaleTimeString('de-DE')}
                          </span>
                          <span>{log.action}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Global Metrics */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5" />
              Globale Metriken
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-muted/50 rounded-lg">
                <p className="text-2xl font-bold">{globalMetrics?.activeRegions || 0}</p>
                <p className="text-sm text-muted-foreground">Aktive Regionen</p>
              </div>
              <div className="text-center p-4 bg-muted/50 rounded-lg">
                <p className="text-2xl font-bold">{formatCurrency(globalMetrics?.totalMRR || 0)}</p>
                <p className="text-sm text-muted-foreground">Monatlicher Umsatz</p>
              </div>
              <div className="text-center p-4 bg-muted/50 rounded-lg">
                <p className="text-2xl font-bold">{globalMetrics?.totalCustomers || 0}</p>
                <p className="text-sm text-muted-foreground">Kunden weltweit</p>
              </div>
              <div className="text-center p-4 bg-muted/50 rounded-lg">
                <p className="text-2xl font-bold">
                  {((globalMetrics?.avgGrowthRate || 0) * 100).toFixed(1)}%
                </p>
                <p className="text-sm text-muted-foreground">Durchschn. Wachstum</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
