import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Slider } from "@/components/ui/slider";
import { Loader2, Code, Target, TrendingUp, Sparkles } from "lucide-react";
import { toast } from "sonner";

export default function APIPlayground() {
  // Algorithm Generation State
  const [algoDomain, setAlgoDomain] = useState("compliance");
  const [algoProblem, setAlgoProblem] = useState("");
  const [algoResult, setAlgoResult] = useState<any>(null);
  
  // Multi-Objective Optimization State
  const [objectives, setObjectives] = useState([
    { name: "accuracy", weight: 0.4, target: 95, current: 70, priority: "high" as const },
    { name: "speed", weight: 0.3, target: 100, current: 60, priority: "medium" as const },
    { name: "cost", weight: 0.3, target: 80, current: 50, priority: "low" as const },
  ]);
  const [optimizationResult, setOptimizationResult] = useState<any>(null);
  
  // Evolution Prediction State
  const [capabilities, setCapabilities] = useState("risk-analysis, compliance-checking, monitoring");
  const [learningRate, setLearningRate] = useState([0.05]);
  const [evolutionResult, setEvolutionResult] = useState<any>(null);
  
  const generateAlgoMutation = trpc.agi.generateAlgorithm.useMutation({
    onSuccess: (data) => {
      setAlgoResult(data);
      toast.success("Algorithm generated successfully!");
    },
    onError: (error) => {
      toast.error(`Failed: ${error.message}`);
    },
  });
  
  const optimizeMutation = trpc.agi.optimizeObjectives.useMutation({
    onSuccess: (data) => {
      setOptimizationResult(data);
      toast.success(`Found ${data.length} Pareto-optimal solutions!`);
    },
    onError: (error) => {
      toast.error(`Failed: ${error.message}`);
    },
  });
  
  const predictEvolutionMutation = trpc.agi.predictEvolution.useMutation({
    onSuccess: (data) => {
      setEvolutionResult(data);
      toast.success("Evolution predicted successfully!");
    },
    onError: (error) => {
      toast.error(`Failed: ${error.message}`);
    },
  });
  
  const handleGenerateAlgorithm = () => {
    if (!algoProblem.trim()) {
      toast.error("Please enter a problem description");
      return;
    }
    generateAlgoMutation.mutate({ domain: algoDomain, problem: algoProblem });
  };
  
  const handleOptimize = () => {
    optimizeMutation.mutate({ objectives });
  };
  
  const handlePredictEvolution = () => {
    const capList = capabilities.split(",").map(c => c.trim()).filter(Boolean);
    if (capList.length === 0) {
      toast.error("Please enter at least one capability");
      return;
    }
    predictEvolutionMutation.mutate({
      currentCapabilities: capList,
      learningRate: learningRate[0],
    });
  };
  
  return (
    <div className="container py-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold flex items-center gap-3">
          <Sparkles className="h-10 w-10 text-primary" />
          Superintelligence API Playground
        </h1>
        <p className="text-muted-foreground mt-2">
          Interactive demos of our revolutionary AGI capabilities - try algorithm generation, multi-objective optimization, and evolution prediction
        </p>
      </div>
      
      {/* Playground Tabs */}
      <Tabs defaultValue="algorithm" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="algorithm">
            <Code className="h-4 w-4 mr-2" />
            Algorithm Generation
          </TabsTrigger>
          <TabsTrigger value="optimization">
            <Target className="h-4 w-4 mr-2" />
            Multi-Objective Optimization
          </TabsTrigger>
          <TabsTrigger value="evolution">
            <TrendingUp className="h-4 w-4 mr-2" />
            Evolution Prediction
          </TabsTrigger>
        </TabsList>
        
        {/* Algorithm Generation Tab */}
        <TabsContent value="algorithm" className="space-y-4">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Generate Algorithm</CardTitle>
                <CardDescription>
                  Describe a problem and watch our AGI create a custom algorithm
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Domain</Label>
                  <Input
                    value={algoDomain}
                    onChange={(e) => setAlgoDomain(e.target.value)}
                    placeholder="e.g., compliance, risk-analysis"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label>Problem Description</Label>
                  <Textarea
                    value={algoProblem}
                    onChange={(e) => setAlgoProblem(e.target.value)}
                    placeholder="Describe the problem you want to solve..."
                    rows={6}
                  />
                </div>
                
                <Button
                  onClick={handleGenerateAlgorithm}
                  disabled={generateAlgoMutation.isPending}
                  className="w-full"
                >
                  {generateAlgoMutation.isPending && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Generate Algorithm
                </Button>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Generated Algorithm</CardTitle>
                <CardDescription>AI-created solution to your problem</CardDescription>
              </CardHeader>
              <CardContent>
                {algoResult ? (
                  <ScrollArea className="h-[400px]">
                    <div className="space-y-4">
                      <div>
                        <Label>Algorithm ID</Label>
                        <p className="text-sm font-mono mt-1">{algoResult.id}</p>
                      </div>
                      
                      <div>
                        <Label>Domain</Label>
                        <Badge className="mt-1">{algoResult.domain}</Badge>
                      </div>
                      
                      <div>
                        <Label>Generated Code</Label>
                        <pre className="mt-2 p-4 bg-secondary rounded-lg text-xs overflow-x-auto">
                          <code>{algoResult.code}</code>
                        </pre>
                      </div>
                      
                      <div>
                        <Label>Complexity</Label>
                        <p className="text-sm mt-1">{algoResult.complexity}/100</p>
                      </div>
                      
                      <div>
                        <Label>Performance</Label>
                        <p className="text-sm mt-1">{algoResult.performance}%</p>
                      </div>
                    </div>
                  </ScrollArea>
                ) : (
                  <div className="h-[400px] flex items-center justify-center text-muted-foreground">
                    <div className="text-center">
                      <Code className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>No algorithm generated yet</p>
                      <p className="text-sm">Fill in the form and click Generate</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        {/* Multi-Objective Optimization Tab */}
        <TabsContent value="optimization" className="space-y-4">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Define Objectives</CardTitle>
                <CardDescription>
                  Set multiple competing goals and find Pareto-optimal solutions
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {objectives.map((obj, idx) => (
                  <Card key={idx}>
                    <CardContent className="pt-6 space-y-3">
                      <div className="flex items-center justify-between">
                        <Label className="capitalize">{obj.name}</Label>
                        <Badge variant="outline">{obj.priority}</Badge>
                      </div>
                      
                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <Label className="text-xs">Weight</Label>
                          <Input
                            type="number"
                            step="0.1"
                            value={obj.weight}
                            onChange={(e) => {
                              const newObjs = [...objectives];
                              newObjs[idx].weight = parseFloat(e.target.value);
                              setObjectives(newObjs);
                            }}
                          />
                        </div>
                        <div>
                          <Label className="text-xs">Target</Label>
                          <Input
                            type="number"
                            value={obj.target}
                            onChange={(e) => {
                              const newObjs = [...objectives];
                              newObjs[idx].target = parseInt(e.target.value);
                              setObjectives(newObjs);
                            }}
                          />
                        </div>
                        <div>
                          <Label className="text-xs">Current</Label>
                          <Input
                            type="number"
                            value={obj.current}
                            onChange={(e) => {
                              const newObjs = [...objectives];
                              newObjs[idx].current = parseInt(e.target.value);
                              setObjectives(newObjs);
                            }}
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
                
                <Button
                  onClick={handleOptimize}
                  disabled={optimizeMutation.isPending}
                  className="w-full"
                >
                  {optimizeMutation.isPending && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Find Optimal Solutions
                </Button>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Pareto-Optimal Solutions</CardTitle>
                <CardDescription>Best trade-offs for your objectives</CardDescription>
              </CardHeader>
              <CardContent>
                {optimizationResult ? (
                  <ScrollArea className="h-[500px]">
                    <div className="space-y-3">
                      {optimizationResult.map((sol: any, idx: number) => (
                        <Card key={idx}>
                          <CardContent className="pt-6">
                            <div className="flex items-center justify-between mb-3">
                              <h4 className="font-medium">Solution {idx + 1}</h4>
                              <Badge variant={sol.paretoOptimal ? "default" : "secondary"}>
                                {sol.paretoOptimal ? "Pareto-Optimal" : "Dominated"}
                              </Badge>
                            </div>
                            
                            <div className="space-y-2 text-sm">
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Overall Score:</span>
                                <span className="font-medium">{sol.overallScore.toFixed(2)}</span>
                              </div>
                              
                              {Object.entries(sol.values).map(([key, value]: [string, any]) => (
                                <div key={key} className="flex justify-between">
                                  <span className="text-muted-foreground capitalize">{key}:</span>
                                  <span>{value.toFixed(1)}</span>
                                </div>
                              ))}
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </ScrollArea>
                ) : (
                  <div className="h-[500px] flex items-center justify-center text-muted-foreground">
                    <div className="text-center">
                      <Target className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>No solutions yet</p>
                      <p className="text-sm">Click Find Optimal Solutions</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
        
        {/* Evolution Prediction Tab */}
        <TabsContent value="evolution" className="space-y-4">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Predict System Evolution</CardTitle>
                <CardDescription>
                  See how the AGI will evolve based on current capabilities
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Current Capabilities (comma-separated)</Label>
                  <Textarea
                    value={capabilities}
                    onChange={(e) => setCapabilities(e.target.value)}
                    placeholder="e.g., risk-analysis, compliance-checking, monitoring"
                    rows={4}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label>Learning Rate: {learningRate[0].toFixed(2)}</Label>
                  <Slider
                    value={learningRate}
                    onValueChange={setLearningRate}
                    min={0.01}
                    max={0.2}
                    step={0.01}
                  />
                  <p className="text-xs text-muted-foreground">
                    Higher learning rate = faster evolution but less stability
                  </p>
                </div>
                
                <Button
                  onClick={handlePredictEvolution}
                  disabled={predictEvolutionMutation.isPending}
                  className="w-full"
                >
                  {predictEvolutionMutation.isPending && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Predict Evolution
                </Button>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Evolution Forecast</CardTitle>
                <CardDescription>Predicted future capabilities</CardDescription>
              </CardHeader>
              <CardContent>
                {evolutionResult ? (
                  <ScrollArea className="h-[400px]">
                    <div className="space-y-4">
                      <div>
                        <Label>Timeframe</Label>
                        <p className="text-sm mt-1">{evolutionResult.timeframe}</p>
                      </div>
                      
                      <div>
                        <Label>Confidence Level</Label>
                        <div className="flex items-center gap-2 mt-1">
                          <div className="flex-1 bg-secondary h-2 rounded-full overflow-hidden">
                            <div 
                              className="bg-primary h-full"
                              style={{ width: `${evolutionResult.confidenceLevel * 100}%` }}
                            />
                          </div>
                          <span className="text-sm">{(evolutionResult.confidenceLevel * 100).toFixed(0)}%</span>
                        </div>
                      </div>
                      
                      <div>
                        <Label>Predicted Capabilities</Label>
                        <div className="flex flex-wrap gap-2 mt-2">
                          {evolutionResult.predictedCapabilities.map((cap: string, idx: number) => (
                            <Badge key={idx} variant="secondary">{cap}</Badge>
                          ))}
                        </div>
                      </div>
                      
                      <div>
                        <Label>Evolution Path</Label>
                        <div className="mt-2 space-y-2">
                          {evolutionResult.evolutionPath.map((step: any, idx: number) => (
                            <div key={idx} className="flex items-center gap-2 text-sm">
                              <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs">
                                {idx + 1}
                              </div>
                              <span>{step}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      <div>
                        <Label>Evolution Triggers</Label>
                        <ul className="list-disc list-inside mt-2 text-sm text-muted-foreground space-y-1">
                          {evolutionResult.triggers.map((trigger: string, idx: number) => (
                            <li key={idx}>{trigger}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </ScrollArea>
                ) : (
                  <div className="h-[400px] flex items-center justify-center text-muted-foreground">
                    <div className="text-center">
                      <TrendingUp className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>No prediction yet</p>
                      <p className="text-sm">Click Predict Evolution</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
