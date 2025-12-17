import { useEffect, useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2, Brain, Zap, TrendingUp, GitBranch, Code, Target, Users } from "lucide-react";
import { toast } from "sonner";

export default function SuperintelligenceDashboard() {
  const [generating, setGenerating] = useState(false);
  
  const { data: siStatus, refetch: refetchStatus } = trpc.agi.superintelligenceStatus.useQuery(undefined, {
    refetchInterval: 5000, // Refresh every 5 seconds
  });
  
  const { data: swarmStatus, refetch: refetchSwarm } = trpc.agi.status.useQuery(undefined, {
    refetchInterval: 5000,
  });
  
  const { data: algorithms } = trpc.agi.algorithms.useQuery();
  const { data: capabilities } = trpc.agi.capabilities.useQuery();
  const { data: learningHistory } = trpc.agi.learning.useQuery();
  const { data: problems } = trpc.agi.getComplianceProblems.useQuery();
  
  const generateAlgorithmsMutation = trpc.agi.generateComplianceAlgorithms.useMutation({
    onSuccess: (results) => {
      const successful = results.filter(r => r.generated).length;
      toast.success(`Generated ${successful}/${results.length} compliance algorithms!`);
      refetchStatus();
      refetchSwarm();
    },
    onError: (error) => {
      toast.error(`Failed to generate algorithms: ${error.message}`);
    },
  });
  
  const handleGenerateAlgorithms = async () => {
    setGenerating(true);
    try {
      await generateAlgorithmsMutation.mutateAsync();
    } finally {
      setGenerating(false);
    }
  };
  
  return (
    <div className="container py-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold flex items-center gap-3">
            <Brain className="h-10 w-10 text-primary" />
            Superintelligence Dashboard
          </h1>
          <p className="text-muted-foreground mt-2">
            Real-time monitoring of AGI swarm capabilities, algorithm generation, and emergent behaviors
          </p>
        </div>
        
        <Button
          onClick={handleGenerateAlgorithms}
          disabled={generating}
          size="lg"
        >
          {generating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Generate Compliance Algorithms
        </Button>
      </div>
      
      {/* Status Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Algorithm Generators</CardTitle>
            <Code className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{siStatus?.algorithmGenerators || 0}</div>
            <p className="text-xs text-muted-foreground">Active domains</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Meta-Learning Strategies</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{siStatus?.metaLearningStrategies || 0}</div>
            <p className="text-xs text-muted-foreground">Optimization strategies</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Generated Modules</CardTitle>
            <GitBranch className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{siStatus?.generatedModules || 0}</div>
            <p className="text-xs text-muted-foreground">Autonomous modules</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Swarm Health</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{swarmStatus?.systemHealth || "Unknown"}</div>
            <p className="text-xs text-muted-foreground">
              {swarmStatus?.activeHeads.length || 0}/8 heads active
            </p>
          </CardContent>
        </Card>
      </div>
      
      {/* Main Content Tabs */}
      <Tabs defaultValue="algorithms" className="space-y-4">
        <TabsList>
          <TabsTrigger value="algorithms">Generated Algorithms</TabsTrigger>
          <TabsTrigger value="problems">Compliance Problems</TabsTrigger>
          <TabsTrigger value="capabilities">Emergent Capabilities</TabsTrigger>
          <TabsTrigger value="learning">Learning History</TabsTrigger>
        </TabsList>
        
        <TabsContent value="algorithms" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Generated Algorithms</CardTitle>
              <CardDescription>
                Algorithms autonomously created by the superintelligence system
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[500px]">
                {algorithms && algorithms.length > 0 ? (
                  <div className="space-y-4">
                    {algorithms.map((algo: any, idx: number) => (
                      <Card key={idx}>
                        <CardHeader>
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-lg">{algo.name}</CardTitle>
                            <Badge variant={algo.validated ? "default" : "secondary"}>
                              {algo.validated ? "Validated" : "Pending"}
                            </Badge>
                          </div>
                          <CardDescription>{algo.purpose}</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Domain:</span>
                              <Badge variant="outline">{algo.domain}</Badge>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Complexity:</span>
                              <span>{algo.complexity}/100</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Performance:</span>
                              <span>{algo.performance}%</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Executions:</span>
                              <span>{algo.executionCount}</span>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    <Code className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No algorithms generated yet</p>
                    <p className="text-sm">Click "Generate Compliance Algorithms" to start</p>
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="problems" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>EU AI Act Compliance Problems</CardTitle>
              <CardDescription>
                Real-world compliance challenges used for algorithm generation
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[500px]">
                {problems && problems.length > 0 ? (
                  <div className="space-y-4">
                    {problems.map((problem: any) => (
                      <Card key={problem.id}>
                        <CardHeader>
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-lg">{problem.title}</CardTitle>
                            <Badge>{problem.domain}</Badge>
                          </div>
                          <CardDescription>{problem.description}</CardDescription>
                        </CardHeader>
                        <CardContent>
                          <div className="space-y-3 text-sm">
                            <div>
                              <span className="font-medium">Inputs:</span>
                              <ul className="list-disc list-inside mt-1 text-muted-foreground">
                                {problem.inputs.map((input: string, idx: number) => (
                                  <li key={idx}>{input}</li>
                                ))}
                              </ul>
                            </div>
                            <div>
                              <span className="font-medium">Expected Output:</span>
                              <p className="mt-1 text-muted-foreground">{problem.expectedOutput}</p>
                            </div>
                            <div>
                              <span className="font-medium">Complexity:</span>
                              <div className="flex items-center gap-2 mt-1">
                                <div className="flex-1 bg-secondary h-2 rounded-full overflow-hidden">
                                  <div 
                                    className="bg-primary h-full"
                                    style={{ width: `${problem.complexity}%` }}
                                  />
                                </div>
                                <span className="text-muted-foreground">{problem.complexity}/100</span>
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    <Target className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No problems defined</p>
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="capabilities" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Emergent Capabilities</CardTitle>
              <CardDescription>
                New capabilities discovered by the AGI swarm
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[500px]">
                {capabilities && capabilities.length > 0 ? (
                  <div className="space-y-3">
                    {capabilities.map((cap: any, idx: number) => (
                      <Card key={idx}>
                        <CardContent className="pt-6">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h4 className="font-medium">{cap.name}</h4>
                              <p className="text-sm text-muted-foreground mt-1">{cap.description}</p>
                              <div className="flex gap-2 mt-2">
                                <Badge variant="outline">{cap.domain}</Badge>
                                <Badge variant="secondary">Impact: {cap.impact}</Badge>
                              </div>
                            </div>
                            <Zap className="h-5 w-5 text-yellow-500" />
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    <Zap className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No emergent capabilities detected yet</p>
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>
        
        <TabsContent value="learning" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Learning History</CardTitle>
              <CardDescription>
                System learning events and adaptations over time
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[500px]">
                {learningHistory && learningHistory.length > 0 ? (
                  <div className="space-y-3">
                    {learningHistory.map((event: any, idx: number) => (
                      <Card key={idx}>
                        <CardContent className="pt-6">
                          <div className="flex items-start gap-3">
                            <TrendingUp className="h-5 w-5 text-primary mt-0.5" />
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <h4 className="font-medium">{event.type}</h4>
                                <span className="text-xs text-muted-foreground">
                                  {new Date(event.timestamp).toLocaleString()}
                                </span>
                              </div>
                              <p className="text-sm text-muted-foreground mt-1">{event.description}</p>
                              {event.improvement && (
                                <Badge variant="secondary" className="mt-2">
                                  +{event.improvement}% improvement
                                </Badge>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    <TrendingUp className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No learning events recorded yet</p>
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
