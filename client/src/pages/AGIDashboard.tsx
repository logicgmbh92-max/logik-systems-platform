/**
 * AGI Brain Monitoring Dashboard
 * 
 * Real-time monitoring and visualization of AGI components:
 * - Self-Improving Risk Classifier metrics
 * - Predictive Compliance Engine forecasts
 * - EU AI Act Monitor activity
 * - Knowledge Graph growth
 * - Learning Journal insights
 */

import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Brain,
  TrendingUp,
  AlertTriangle,
  Activity,
  Database,
  Zap,
  Target,
  LineChart,
  BookOpen,
  RefreshCw,
  Code,
  Network,
  Shield,
} from "lucide-react";

export default function AGIDashboard() {
  const [refreshInterval, setRefreshInterval] = useState(5000); // 5 seconds

  // Fetch AGI metrics
  const { data: classifierMetrics, refetch: refetchClassifier } =
    trpc.agi.getClassifierMetrics.useQuery(undefined, {
      refetchInterval: refreshInterval,
    });

  const { data: predictions, refetch: refetchPredictions } =
    trpc.agi.getHighPriorityPredictions.useQuery(undefined, {
      refetchInterval: refreshInterval,
    });

  const { data: regulatoryUpdates, refetch: refetchRegulatory } =
    trpc.agi.getRecentRegulatoryUpdates.useQuery(undefined, {
      refetchInterval: refreshInterval,
    });

  const { data: codeOptimizerStatus } =
    trpc.agi.getCodeOptimizerStatus.useQuery(undefined, {
      refetchInterval: refreshInterval,
    });

  const { data: knowledgeGraphStats } =
    trpc.agi.getKnowledgeGraphStats.useQuery(undefined, {
      refetchInterval: refreshInterval,
    });

  const { data: selfHealingStatus } =
    trpc.agi.getSelfHealingStatus.useQuery(undefined, {
      refetchInterval: refreshInterval,
    });

  const { data: learningInsights, refetch: refetchLearning } =
    trpc.agi.getRecentLearningInsights.useQuery(undefined, {
      refetchInterval: refreshInterval,
    });

  // Auto-refresh
  useEffect(() => {
    const interval = setInterval(() => {
      refetchClassifier();
      refetchPredictions();
      refetchRegulatory();
      refetchLearning();
    }, refreshInterval);

    return () => clearInterval(interval);
  }, [refreshInterval]);

  return (
    <div className="container mx-auto py-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold flex items-center gap-3">
            <Brain className="h-10 w-10 text-primary" />
            AGI BRAIN Dashboard
          </h1>
          <p className="text-muted-foreground mt-2">
            Real-time monitoring of autonomous intelligence systems
          </p>
        </div>

        <div className="flex items-center gap-2">
          <RefreshCw className="h-4 w-4 animate-spin text-primary" />
          <span className="text-sm text-muted-foreground">
            Auto-refresh: {refreshInterval / 1000}s
          </span>
        </div>
      </div>

      {/* Key Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Classifier Accuracy */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Model Accuracy</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {classifierMetrics?.model.accuracy
                ? `${(classifierMetrics.model.accuracy * 100).toFixed(1)}%`
                : "Loading..."}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Version {classifierMetrics?.model.version || "1.0.0"}
            </p>
            <Progress
              value={classifierMetrics?.model.accuracy ? classifierMetrics.model.accuracy * 100 : 0}
              className="mt-2"
            />
          </CardContent>
        </Card>

        {/* Retraining Progress */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Retraining Progress</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {classifierMetrics?.retraining.feedbackCollected || 0}/
              {classifierMetrics?.retraining.threshold || 100}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {classifierMetrics?.retraining.isRetraining
                ? "Retraining in progress..."
                : "Collecting feedback"}
            </p>
            <Progress
              value={
                classifierMetrics?.retraining.progress
                  ? classifierMetrics.retraining.progress * 100
                  : 0
              }
              className="mt-2"
            />
          </CardContent>
        </Card>

        {/* High-Priority Predictions */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Critical Predictions</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{predictions?.length || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Require immediate attention
            </p>
            <div className="mt-2 flex gap-1">
              {predictions?.slice(0, 3).map((p, i) => (
                <Badge
                  key={i}
                  variant={p.urgency === "critical" ? "destructive" : "default"}
                  className="text-xs"
                >
                  {p.urgency}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Regulatory Updates */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Regulatory Updates</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{regulatoryUpdates?.length || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Last 30 days</p>
            <div className="mt-2 flex gap-1">
              {regulatoryUpdates?.slice(0, 3).map((u, i) => (
                <Badge
                  key={i}
                  variant={
                    u.impactSeverity === "critical"
                      ? "destructive"
                      : u.impactSeverity === "high"
                      ? "default"
                      : "secondary"
                  }
                  className="text-xs"
                >
                  {u.impactSeverity}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Tabs */}
      <Tabs defaultValue="classifier" className="w-full">
        <TabsList className="grid w-full grid-cols-8">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="classifier">Risk Classifier</TabsTrigger>
          <TabsTrigger value="predictions">Predictions</TabsTrigger>
          <TabsTrigger value="regulatory">Regulatory</TabsTrigger>
          <TabsTrigger value="code-optimizer">Code Optimizer</TabsTrigger>
          <TabsTrigger value="knowledge-graph">Knowledge Graph</TabsTrigger>
          <TabsTrigger value="self-healing">Self-Healing</TabsTrigger>
          <TabsTrigger value="learning">Learning</TabsTrigger>
        </TabsList>

        {/* Risk Classifier Tab */}
        <TabsContent value="classifier" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Self-Improving Risk Classifier</CardTitle>
              <CardDescription>
                ML-based risk assessment with automatic feedback loops and retraining
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Model Performance */}
              <div>
                <h3 className="text-lg font-semibold mb-4">Model Performance</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Accuracy</p>
                    <p className="text-2xl font-bold">
                      {classifierMetrics?.model.accuracy
                        ? `${(classifierMetrics.model.accuracy * 100).toFixed(1)}%`
                        : "N/A"}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Precision</p>
                    <p className="text-2xl font-bold">
                      {classifierMetrics?.model.precision
                        ? `${(classifierMetrics.model.precision * 100).toFixed(1)}%`
                        : "N/A"}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Recall</p>
                    <p className="text-2xl font-bold">
                      {classifierMetrics?.model.recall
                        ? `${(classifierMetrics.model.recall * 100).toFixed(1)}%`
                        : "N/A"}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">F1 Score</p>
                    <p className="text-2xl font-bold">
                      {classifierMetrics?.model.f1Score
                        ? `${(classifierMetrics.model.f1Score * 100).toFixed(1)}%`
                        : "N/A"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Training Info */}
              <div>
                <h3 className="text-lg font-semibold mb-4">Training Information</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Model Version</span>
                    <span className="text-sm font-medium">
                      {classifierMetrics?.model.version || "1.0.0"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Training Date</span>
                    <span className="text-sm font-medium">
                      {classifierMetrics?.model.trainingDate
                        ? new Date(classifierMetrics.model.trainingDate).toLocaleDateString()
                        : "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Training Data Size</span>
                    <span className="text-sm font-medium">
                      {classifierMetrics?.model.trainingDataSize || 0} samples
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-muted-foreground">Status</span>
                    <Badge variant={classifierMetrics?.model.isActive ? "default" : "secondary"}>
                      {classifierMetrics?.model.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                </div>
              </div>

              {/* Retraining Status */}
              <div>
                <h3 className="text-lg font-semibold mb-4">Retraining Status</h3>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm text-muted-foreground">Feedback Collected</span>
                      <span className="text-sm font-medium">
                        {classifierMetrics?.retraining.feedbackCollected || 0}/
                        {classifierMetrics?.retraining.threshold || 100}
                      </span>
                    </div>
                    <Progress
                      value={
                        classifierMetrics?.retraining.progress
                          ? classifierMetrics.retraining.progress * 100
                          : 0
                      }
                    />
                  </div>
                  {classifierMetrics?.retraining.isRetraining && (
                    <Badge variant="default" className="w-full justify-center">
                      <RefreshCw className="h-3 w-3 mr-2 animate-spin" />
                      Retraining in Progress...
                    </Badge>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Predictions Tab */}
        <TabsContent value="predictions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Predictive Compliance Engine</CardTitle>
              <CardDescription>
                30-90 day risk forecasts with proactive recommendations
              </CardDescription>
            </CardHeader>
            <CardContent>
              {predictions && predictions.length > 0 ? (
                <div className="space-y-4">
                  {predictions.map((prediction, index) => (
                    <Card key={index}>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg">{prediction.aiSystemName}</CardTitle>
                          <Badge
                            variant={
                              prediction.urgency === "critical"
                                ? "destructive"
                                : prediction.urgency === "high"
                                ? "default"
                                : "secondary"
                            }
                          >
                            {prediction.urgency}
                          </Badge>
                        </div>
                        <CardDescription>
                          {prediction.horizon}-day forecast •{" "}
                          {(prediction.confidence * 100).toFixed(0)}% confidence
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        {/* Risk Levels */}
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <p className="text-sm text-muted-foreground">Current Risk</p>
                            <Badge variant="outline" className="mt-1">
                              {prediction.currentRiskLevel}
                            </Badge>
                          </div>
                          <div>
                            <p className="text-sm text-muted-foreground">Predicted Risk</p>
                            <Badge
                              variant={
                                prediction.predictedRiskLevel === "unacceptable" ||
                                prediction.predictedRiskLevel === "high"
                                  ? "destructive"
                                  : "default"
                              }
                              className="mt-1"
                            >
                              {prediction.predictedRiskLevel}{" "}
                              {prediction.trend === "increasing" && "↗"}
                              {prediction.trend === "decreasing" && "↘"}
                              {prediction.trend === "stable" && "→"}
                            </Badge>
                          </div>
                        </div>

                        {/* Key Factors */}
                        <div>
                          <p className="text-sm font-medium mb-2">Key Factors</p>
                          <div className="space-y-2">
                            {prediction.factors.map((factor, i) => (
                              <div key={i} className="flex items-center gap-2">
                                <div className="flex-1">
                                  <p className="text-sm font-medium">{factor.name}</p>
                                  <p className="text-xs text-muted-foreground">
                                    {factor.description}
                                  </p>
                                </div>
                                <Badge variant="outline" className="text-xs">
                                  {(factor.impact * 100).toFixed(0)}%
                                </Badge>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Recommendations */}
                        <div>
                          <p className="text-sm font-medium mb-2">Recommendations</p>
                          <ul className="space-y-1">
                            {prediction.recommendations.map((rec, i) => (
                              <li key={i} className="text-sm text-muted-foreground flex gap-2">
                                <span>•</span>
                                <span>{rec}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <TrendingUp className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No high-priority predictions at this time</p>
                  <p className="text-sm mt-2">All AI systems are trending stable</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Regulatory Monitor Tab */}
        <TabsContent value="regulatory" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>EU AI Act Monitor</CardTitle>
              <CardDescription>
                Continuous monitoring of regulatory changes and updates
              </CardDescription>
            </CardHeader>
            <CardContent>
              {regulatoryUpdates && regulatoryUpdates.length > 0 ? (
                <div className="space-y-4">
                  {regulatoryUpdates.map((update, index) => (
                    <Card key={index}>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg">{update.title}</CardTitle>
                          <Badge
                            variant={
                              update.impactSeverity === "critical"
                                ? "destructive"
                                : update.impactSeverity === "high"
                                ? "default"
                                : "secondary"
                            }
                          >
                            {update.impactSeverity}
                          </Badge>
                        </div>
                        <CardDescription>
                          {update.source} • {update.changeType.replace("_", " ")}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        <p className="text-sm">{update.description}</p>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span>
                            Detected:{" "}
                            {new Date(update.detectedAt).toLocaleDateString()}
                          </span>
                          <span>
                            Effective:{" "}
                            {new Date(update.effectiveDate).toLocaleDateString()}
                          </span>
                          {update.affectedCustomers > 0 && (
                            <span>{update.affectedCustomers} customers affected</span>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No recent regulatory updates</p>
                  <p className="text-sm mt-2">Monitoring EUR-Lex and official sources</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Learning Insights Tab */}
        <TabsContent value="learning" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Learning Journal</CardTitle>
              <CardDescription>
                Self-reflection and continuous improvement insights
              </CardDescription>
            </CardHeader>
            <CardContent>
              {learningInsights && learningInsights.length > 0 ? (
                <div className="space-y-4">
                  {learningInsights.map((insight, index) => (
                    <Card key={index}>
                      <CardHeader>
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg">{insight.event}</CardTitle>
                          <Badge
                            variant={
                              insight.impact === "positive"
                                ? "default"
                                : insight.impact === "negative"
                                ? "destructive"
                                : "secondary"
                            }
                          >
                            {insight.impact}
                          </Badge>
                        </div>
                        <CardDescription>
                          {insight.category} •{" "}
                          {new Date(insight.timestamp).toLocaleString()}
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="space-y-2">
                        <p className="text-sm">{insight.description}</p>
                        {insight.insights && (
                          <p className="text-sm text-muted-foreground italic">
                            {insight.insights}
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-muted-foreground">
                  <Zap className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No recent learning insights</p>
                  <p className="text-sm mt-2">System is learning from every interaction</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Code Optimizer Tab */}
        <TabsContent value="code-optimizer" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Code className="h-5 w-5" />
                Autonomous Code Optimizer
              </CardTitle>
              <CardDescription>
                Self-refactoring engine that analyzes and optimizes code quality
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Status</p>
                  <p className="text-lg font-semibold">
                    {codeOptimizerStatus?.isAnalyzing ? "Analyzing" : "Idle"}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Active Experiments</p>
                  <p className="text-lg font-semibold">
                    {codeOptimizerStatus?.activeExperiments || 0}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Experiments</p>
                  <p className="text-lg font-semibold">
                    {codeOptimizerStatus?.totalExperiments || 0}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Success Rate</p>
                  <p className="text-lg font-semibold">
                    {codeOptimizerStatus?.successRate
                      ? `${(codeOptimizerStatus.successRate * 100).toFixed(1)}%`
                      : "N/A"}
                  </p>
                </div>
              </div>
              <div className="text-center py-8 text-muted-foreground">
                <Code className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Code optimization experiments will appear here</p>
                <p className="text-sm mt-2">The AGI continuously analyzes and improves code quality</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Knowledge Graph Tab */}
        <TabsContent value="knowledge-graph" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Network className="h-5 w-5" />
                Knowledge Graph Engine
              </CardTitle>
              <CardDescription>
                Semantic understanding of EU AI Act regulations
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Total Nodes</p>
                  <p className="text-lg font-semibold">
                    {knowledgeGraphStats?.totalNodes || 0}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Relationships</p>
                  <p className="text-lg font-semibold">
                    {knowledgeGraphStats?.totalRelationships || 0}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Articles</p>
                  <p className="text-lg font-semibold">
                    {knowledgeGraphStats?.nodesByType?.article || 0}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Requirements</p>
                  <p className="text-lg font-semibold">
                    {knowledgeGraphStats?.nodesByType?.requirement || 0}
                  </p>
                </div>
              </div>
              <div className="text-center py-8 text-muted-foreground">
                <Network className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Knowledge graph visualization will appear here</p>
                <p className="text-sm mt-2">Semantic relationships between EU AI Act articles</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Self-Healing Tab */}
        <TabsContent value="self-healing" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Self-Healing System
              </CardTitle>
              <CardDescription>
                Autonomous error detection, diagnosis, and recovery
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Health Status</p>
                  <Badge variant={selfHealingStatus?.isHealthy ? "default" : "destructive"}>
                    {selfHealingStatus?.isHealthy ? "Healthy" : "Issues Detected"}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Active Incidents</p>
                  <p className="text-lg font-semibold">
                    {selfHealingStatus?.activeIncidents || 0}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Incidents</p>
                  <p className="text-lg font-semibold">
                    {selfHealingStatus?.totalIncidents || 0}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Resolution Rate</p>
                  <p className="text-lg font-semibold">
                    {selfHealingStatus?.resolutionRate
                      ? `${(selfHealingStatus.resolutionRate * 100).toFixed(1)}%`
                      : "N/A"}
                  </p>
                </div>
              </div>
              <div className="text-center py-8 text-muted-foreground">
                <Shield className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>System health monitoring active</p>
                <p className="text-sm mt-2">
                  {selfHealingStatus?.isMonitoring
                    ? "Continuously monitoring for anomalies"
                    : "Monitoring not started"}
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
