import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Brain, Activity, Database, Code, Shield, Zap, Settings, Play, Pause, RotateCcw } from "lucide-react";

export default function AGIAdminPanel() {
  const [autonomyLevel, setAutonomyLevel] = useState<"supervised" | "semi-autonomous" | "fully-autonomous" | "superintelligence">("semi-autonomous");
  const [autoRefresh, setAutoRefresh] = useState(true);

  // Fetch AGI system status
  const { data: systemStatus, refetch: refetchStatus } = trpc.agi.getSystemStatus.useQuery(undefined, {
    refetchInterval: autoRefresh ? 5000 : false,
  });

  // Fetch learning journal
  const { data: learningJournal } = trpc.agi.getLearningJournal.useQuery({ limit: 50 }, {
    refetchInterval: autoRefresh ? 10000 : false,
  });

  // Mutations
  const triggerRetraining = trpc.agi.triggerRetraining.useMutation({
    onSuccess: () => {
      alert("✅ Retraining erfolgreich gestartet!");
      refetchStatus();
    },
  });

  const updateAutonomyLevel = trpc.agi.updateAutonomyLevel.useMutation({
    onSuccess: () => {
      alert("✅ Autonomie-Level erfolgreich aktualisiert!");
      refetchStatus();
    },
  });

  const resetAGI = trpc.agi.resetSystem.useMutation({
    onSuccess: () => {
      alert("✅ AGI-System erfolgreich zurückgesetzt!");
      refetchStatus();
    },
  });

  const handleAutonomyChange = (value: string) => {
    const level = value as "supervised" | "semi-autonomous" | "fully-autonomous" | "superintelligence";
    setAutonomyLevel(level);
    updateAutonomyLevel.mutate({ level });
  };

  return (
    <div className="container mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">🧠 AGI Orchestrierung & Monitoring</h1>
        <p className="text-muted-foreground">
          Vollständige Kontrolle über alle autonomen AGI-Systeme
        </p>
      </div>

      {/* System Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Status</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {systemStatus?.isHealthy ? (
                <Badge variant="default" className="bg-green-500">Online</Badge>
              ) : (
                <Badge variant="destructive">Offline</Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Uptime: {systemStatus?.uptime || "0h"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Autonomie-Level</CardTitle>
            <Brain className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold capitalize">
              {systemStatus?.autonomyLevel || "supervised"}
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {systemStatus?.autonomyLevel === "supervised" && "30% autonom"}
              {systemStatus?.autonomyLevel === "semi-autonomous" && "70% autonom"}
              {systemStatus?.autonomyLevel === "fully-autonomous" && "95% autonom"}
              {systemStatus?.autonomyLevel === "superintelligence" && "99% autonom"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Knowledge Graph</CardTitle>
            <Database className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{systemStatus?.knowledgeGraphSize || 0}</div>
            <p className="text-xs text-muted-foreground mt-2">
              EU AI Act Artikel
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Lernfortschritt</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{systemStatus?.learningRate || 0}%</div>
            <p className="text-xs text-muted-foreground mt-2">
              {systemStatus?.totalLearningCycles || 0} Lernzyklen
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Control Panel */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>🎛️ Kontrollzentrum</CardTitle>
          <CardDescription>Manuelle Steuerung der AGI-Systeme</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <label className="text-sm font-medium mb-2 block">Autonomie-Level</label>
              <Select value={autonomyLevel} onValueChange={handleAutonomyChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Wählen Sie ein Level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="supervised">Supervised (30% autonom)</SelectItem>
                  <SelectItem value="semi-autonomous">Semi-Autonomous (70% autonom)</SelectItem>
                  <SelectItem value="fully-autonomous">Fully Autonomous (95% autonom)</SelectItem>
                  <SelectItem value="superintelligence">Superintelligence (99% autonom)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2">
              <Button
                onClick={() => triggerRetraining.mutate()}
                disabled={triggerRetraining.isPending}
              >
                <Play className="h-4 w-4 mr-2" />
                Retraining starten
              </Button>

              <Button
                variant="outline"
                onClick={() => setAutoRefresh(!autoRefresh)}
              >
                {autoRefresh ? (
                  <>
                    <Pause className="h-4 w-4 mr-2" />
                    Auto-Refresh pausieren
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 mr-2" />
                    Auto-Refresh aktivieren
                  </>
                )}
              </Button>

              <Button
                variant="destructive"
                onClick={() => {
                  if (confirm("Sind Sie sicher, dass Sie das AGI-System zurücksetzen möchten?")) {
                    resetAGI.mutate();
                  }
                }}
                disabled={resetAGI.isPending}
              >
                <RotateCcw className="h-4 w-4 mr-2" />
                System zurücksetzen
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Detailed Tabs */}
      <Tabs defaultValue="learning-journal" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="learning-journal">Learning Journal</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="knowledge-graph">Knowledge Graph</TabsTrigger>
          <TabsTrigger value="self-healing">Self-Healing</TabsTrigger>
          <TabsTrigger value="settings">Einstellungen</TabsTrigger>
        </TabsList>

        {/* Learning Journal Tab */}
        <TabsContent value="learning-journal" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>📚 Learning Journal</CardTitle>
              <CardDescription>Alle Lernfortschritte und Erkenntnisse</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {learningJournal && learningJournal.length > 0 ? (
                  learningJournal.map((entry: any) => (
                    <div key={entry.id} className="border-l-4 border-blue-500 pl-4 py-2">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium">{entry.event}</span>
                        <span className="text-xs text-muted-foreground">
                          {new Date(entry.timestamp).toLocaleString("de-DE")}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground">{entry.description}</p>
                      {entry.insights && (
                        <p className="text-sm mt-1">
                          <strong>Insights:</strong> {entry.insights}
                        </p>
                      )}
                      {entry.actionsToken && (
                        <p className="text-sm">
                          <strong>Aktionen:</strong> {entry.actionsToken}
                        </p>
                      )}
                    </div>
                  ))
                ) : (
                  <p className="text-center text-muted-foreground py-8">
                    Noch keine Lerneinträge vorhanden
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Performance Tab */}
        <TabsContent value="performance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>📊 Performance-Metriken</CardTitle>
              <CardDescription>Echtzeit-Performance aller AGI-Komponenten</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Risk Classifier Accuracy</span>
                    <span className="text-sm font-bold">{systemStatus?.riskClassifierAccuracy || 0}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-500 h-2 rounded-full"
                      style={{ width: `${systemStatus?.riskClassifierAccuracy || 0}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Predictive Engine Accuracy</span>
                    <span className="text-sm font-bold">{systemStatus?.predictiveEngineAccuracy || 0}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-500 h-2 rounded-full"
                      style={{ width: `${systemStatus?.predictiveEngineAccuracy || 0}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Code Optimizer Efficiency</span>
                    <span className="text-sm font-bold">{systemStatus?.codeOptimizerEfficiency || 0}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-purple-500 h-2 rounded-full"
                      style={{ width: `${systemStatus?.codeOptimizerEfficiency || 0}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Self-Healing Success Rate</span>
                    <span className="text-sm font-bold">{systemStatus?.selfHealingSuccessRate || 0}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-orange-500 h-2 rounded-full"
                      style={{ width: `${systemStatus?.selfHealingSuccessRate || 0}%` }}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Knowledge Graph Tab */}
        <TabsContent value="knowledge-graph" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>🗺️ Knowledge Graph Status</CardTitle>
              <CardDescription>EU AI Act Wissensgraph-Statistiken</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div className="border rounded-lg p-4">
                  <div className="text-3xl font-bold mb-1">{systemStatus?.knowledgeGraphSize || 0}</div>
                  <div className="text-sm text-muted-foreground">Gesamt Artikel</div>
                </div>
                <div className="border rounded-lg p-4">
                  <div className="text-3xl font-bold mb-1">{systemStatus?.knowledgeGraphRelationships || 0}</div>
                  <div className="text-sm text-muted-foreground">Beziehungen</div>
                </div>
                <div className="border rounded-lg p-4">
                  <div className="text-3xl font-bold mb-1">{systemStatus?.embeddingsGenerated || 0}</div>
                  <div className="text-sm text-muted-foreground">Embeddings generiert</div>
                </div>
                <div className="border rounded-lg p-4">
                  <div className="text-3xl font-bold mb-1">{systemStatus?.semanticSearchQueries || 0}</div>
                  <div className="text-sm text-muted-foreground">Semantische Suchen</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Self-Healing Tab */}
        <TabsContent value="self-healing" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>🛡️ Self-Healing Status</CardTitle>
              <CardDescription>Automatische Fehlerkorrektur und Recovery</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Monitoring Status</span>
                  <Badge variant="default" className="bg-green-500">Aktiv</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Letzte Health Check</span>
                  <span className="text-sm text-muted-foreground">
                    {systemStatus?.lastHealthCheck
                      ? new Date(systemStatus.lastHealthCheck).toLocaleString("de-DE")
                      : "Nie"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Erkannte Anomalien (24h)</span>
                  <span className="text-sm font-bold">{systemStatus?.anomaliesDetected24h || 0}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Erfolgreiche Recoveries (24h)</span>
                  <span className="text-sm font-bold">{systemStatus?.successfulRecoveries24h || 0}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>⚙️ AGI Einstellungen</CardTitle>
              <CardDescription>Konfiguration der autonomen Systeme</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Health Check Intervall</label>
                  <Select defaultValue="60">
                    <SelectTrigger>
                      <SelectValue placeholder="Wählen Sie ein Intervall" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="30">30 Sekunden</SelectItem>
                      <SelectItem value="60">60 Sekunden</SelectItem>
                      <SelectItem value="120">2 Minuten</SelectItem>
                      <SelectItem value="300">5 Minuten</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Retraining Frequenz</label>
                  <Select defaultValue="daily">
                    <SelectTrigger>
                      <SelectValue placeholder="Wählen Sie eine Frequenz" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="hourly">Stündlich</SelectItem>
                      <SelectItem value="daily">Täglich</SelectItem>
                      <SelectItem value="weekly">Wöchentlich</SelectItem>
                      <SelectItem value="manual">Manuell</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Learning Rate</label>
                  <Select defaultValue="0.01">
                    <SelectTrigger>
                      <SelectValue placeholder="Wählen Sie eine Learning Rate" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0.001">0.001 (Langsam)</SelectItem>
                      <SelectItem value="0.01">0.01 (Normal)</SelectItem>
                      <SelectItem value="0.1">0.1 (Schnell)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button className="w-full">Einstellungen speichern</Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
