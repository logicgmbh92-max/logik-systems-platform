import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { Brain, Activity, Zap, TrendingUp, AlertTriangle, CheckCircle2, RefreshCw, MessageSquare } from "lucide-react";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { useLocation } from "wouter";

export default function AGIDashboard() {
  const [, setLocation] = useLocation();
  const [selectedHead, setSelectedHead] = useState<string>("compliance");
  const [query, setQuery] = useState("");
  const [queryResult, setQueryResult] = useState<any>(null);

  const { data: status, isLoading: statusLoading, refetch: refetchStatus } = trpc.agi.status.useQuery();
  const { data: capabilities } = trpc.agi.capabilities.useQuery();
  const { data: learning } = trpc.agi.learning.useQuery();
  const { data: algorithms } = trpc.agi.algorithms.useQuery();

  const queryMutation = trpc.agi.query.useMutation({
    onSuccess: (data) => {
      setQueryResult(data);
      toast.success("AGI response received");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const healMutation = trpc.agi.heal.useMutation({
    onSuccess: () => {
      toast.success("Self-healing triggered successfully");
      refetchStatus();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleQuery = () => {
    if (!query.trim()) {
      toast.error("Please enter a query");
      return;
    }

    queryMutation.mutate({
      head: selectedHead as any,
      query,
      context: {},
    });
  };

  if (statusLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container py-8 space-y-8">
          <Skeleton className="h-12 w-64" />
          <div className="grid md:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold">L</div>
            <span className="font-bold text-xl">LOGIK SYSTEMS</span>
          </div>
          <nav className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => setLocation("/dashboard")}>
              Dashboard
            </Button>
            <Button variant="default" onClick={() => setLocation("/dashboard/agi")}>
              AGI Swarm
            </Button>
          </nav>
        </div>
      </header>

      <div className="container py-8 space-y-8">
        {/* Header Section */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <Brain className="h-10 w-10 text-primary" />
              AGI Swarm Intelligence
            </h1>
            <p className="text-muted-foreground">8-headed autonomous general intelligence system with emergent capabilities</p>
          </div>
          <Button onClick={() => healMutation.mutate()} disabled={healMutation.isPending}>
            <RefreshCw className="h-4 w-4 mr-2" />
            Trigger Self-Healing
          </Button>
        </div>

        {/* Status Cards */}
        <div className="grid md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Active Heads</CardTitle>
              <Brain className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{status?.activeHeads.length || 0} / 8</div>
              <p className="text-xs text-muted-foreground">Swarm intelligence nodes</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">System Health</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{status?.systemHealth || "Unknown"}</div>
              <p className="text-xs text-muted-foreground">Overall swarm status</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Emergent Capabilities</CardTitle>
              <Zap className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{status?.emergentCapabilities || 0}</div>
              <p className="text-xs text-muted-foreground">Self-discovered features</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Learning Events</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{status?.learningEvents || 0}</div>
              <p className="text-xs text-muted-foreground">Continuous learning</p>
            </CardContent>
          </Card>
        </div>

        {/* Active Heads */}
        <Card>
          <CardHeader>
            <CardTitle>Active Intelligence Heads</CardTitle>
            <CardDescription>8 specialized AGI heads with 1000 IQ each</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-4 gap-4">
              {[
                { name: "Compliance", role: "compliance", desc: "EU AI Act expert", icon: "🎓" },
                { name: "Risk Analysis", role: "risk-analysis", desc: "Risk classification", icon: "⚠️" },
                { name: "Monitoring", role: "monitoring", desc: "Real-time tracking", icon: "👁️" },
                { name: "Documentation", role: "documentation", desc: "Audit reports", icon: "📄" },
                { name: "Learning", role: "learning", desc: "Continuous adaptation", icon: "🧠" },
                { name: "Orchestration", role: "orchestration", desc: "Swarm coordination", icon: "🎯" },
                { name: "Healing", role: "healing", desc: "Self-repair", icon: "💚" },
                { name: "Evolution", role: "evolution", desc: "Feature emergence", icon: "🌱" },
              ].map((head) => {
                const isActive = status?.activeHeads.includes(head.role as any);
                return (
                  <Card key={head.role} className={`${isActive ? "border-primary" : "opacity-50"}`}>
                    <CardHeader className="pb-3">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{head.icon}</span>
                        <div>
                          <CardTitle className="text-sm">{head.name}</CardTitle>
                          <CardDescription className="text-xs">{head.desc}</CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <Badge variant={isActive ? "default" : "secondary"} className="w-full justify-center">
                        {isActive ? "Active" : "Initializing"}
                      </Badge>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Query Interface */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5" />
              Query AGI Head
            </CardTitle>
            <CardDescription>Ask questions to any of the 8 intelligence heads</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Select AGI Head</Label>
              <Select value={selectedHead} onValueChange={setSelectedHead}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="compliance">🎓 Compliance (EU AI Act Expert)</SelectItem>
                  <SelectItem value="risk-analysis">⚠️ Risk Analysis</SelectItem>
                  <SelectItem value="monitoring">👁️ Monitoring</SelectItem>
                  <SelectItem value="documentation">📄 Documentation</SelectItem>
                  <SelectItem value="learning">🧠 Learning</SelectItem>
                  <SelectItem value="orchestration">🎯 Orchestration</SelectItem>
                  <SelectItem value="healing">💚 Healing</SelectItem>
                  <SelectItem value="evolution">🌱 Evolution</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Your Question</Label>
              <Textarea placeholder="Ask the AGI head a question..." value={query} onChange={(e) => setQuery(e.target.value)} rows={3} />
            </div>

            <Button onClick={handleQuery} disabled={queryMutation.isPending} className="w-full">
              {queryMutation.isPending ? "Processing..." : "Send Query to AGI"}
            </Button>

            {queryResult && (
              <Card className="bg-muted/50">
                <CardHeader>
                  <CardTitle className="text-sm flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-500" />
                    AGI Response
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <p className="text-sm font-medium mb-1">Answer:</p>
                    <p className="text-sm">{queryResult.answer}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium mb-1">Confidence:</p>
                    <Badge variant="default">{(queryResult.confidence * 100).toFixed(1)}%</Badge>
                  </div>
                  {queryResult.xaiTrace && (
                    <div>
                      <p className="text-sm font-medium mb-1">XAI Reasoning:</p>
                      <ul className="text-xs space-y-1 list-disc list-inside">
                        {queryResult.xaiTrace.reasoning.map((reason: string, i: number) => (
                          <li key={i}>{reason}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </CardContent>
        </Card>

        {/* Emergent Capabilities */}
        {capabilities && capabilities.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-primary" />
                Emergent Capabilities
              </CardTitle>
              <CardDescription>Self-discovered features by the AGI swarm</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {capabilities.slice(0, 5).map((capability: any) => (
                  <Card key={capability.id} className="bg-muted/30">
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-sm">{capability.name}</CardTitle>
                        <Badge variant={capability.status === "deployed" ? "default" : "secondary"}>{capability.status}</Badge>
                      </div>
                      <CardDescription className="text-xs">{capability.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <p className="text-xs text-muted-foreground">
                        Discovered by: <span className="font-medium">{capability.discoveredBy}</span> | Confidence: {(capability.confidence * 100).toFixed(0)}%
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Generated Algorithms */}
        {algorithms && algorithms.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle>Generated Algorithms</CardTitle>
              <CardDescription>Auto-generated by AGI algorithm generators</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {algorithms.slice(0, 5).map((algo: any) => (
                  <div key={algo.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="text-sm font-medium">{algo.name}</p>
                      <p className="text-xs text-muted-foreground">{algo.description}</p>
                    </div>
                    <Badge variant="outline">Performance: {(algo.performance * 100).toFixed(0)}%</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
