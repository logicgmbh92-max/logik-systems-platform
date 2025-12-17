import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertTriangle, CheckCircle2, XCircle, Power, PowerOff, AlertOctagon, TrendingUp, TrendingDown, Minus, RefreshCw, Eye } from "lucide-react";
import { toast } from "sonner";
import { DecisionDetailModal } from "@/components/DecisionDetailModal";

export default function AutonomousControlDashboard() {
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [selectedDecision, setSelectedDecision] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Queries
  const { data: status, refetch: refetchStatus } = trpc.autonomousMode.getStatus.useQuery(undefined, {
    refetchInterval: autoRefresh ? 5000 : false, // Refresh every 5 seconds
  });

  const { data: pendingDecisions, refetch: refetchPending } = trpc.autonomousMode.getPendingDecisions.useQuery(undefined, {
    refetchInterval: autoRefresh ? 5000 : false,
  });

  const { data: executedDecisions, refetch: refetchExecuted } = trpc.autonomousMode.getExecutedDecisions.useQuery(
    { limit: 20 },
    { refetchInterval: autoRefresh ? 10000 : false }
  );

  const { data: learningMetrics } = trpc.autonomousMode.getLearningMetrics.useQuery(undefined, {
    refetchInterval: autoRefresh ? 30000 : false,
  });

  const { data: strategyPerformance } = trpc.autonomousMode.getStrategyPerformance.useQuery(undefined, {
    refetchInterval: autoRefresh ? 30000 : false,
  });

  const { data: systemHealth } = trpc.autonomousMode.getSystemHealth.useQuery(undefined, {
    refetchInterval: autoRefresh ? 5000 : false,
  });

  // Mutations
  const activateMutation = trpc.autonomousMode.activate.useMutation({
    onSuccess: () => {
      toast.success("✅ Autonomous Mode Activated", { description: "System is now running autonomously" });
      refetchStatus();
    },
    onError: (error) => {
      toast.error("❌ Activation Failed", { description: error.message });
    },
  });

  const deactivateMutation = trpc.autonomousMode.deactivate.useMutation({
    onSuccess: () => {
      toast.success("🛑 Autonomous Mode Deactivated", { description: "System requires manual approval" });
      refetchStatus();
    },
    onError: (error) => {
      toast.error("❌ Deactivation Failed", { description: error.message });
    },
  });

  const emergencyStopMutation = trpc.autonomousMode.emergencyStop.useMutation({
    onSuccess: () => {
      toast.error("🚨 Emergency Stop Activated", { description: "All autonomous operations halted" });
      refetchStatus();
    },
  });

  const approveDecisionMutation = trpc.autonomousMode.approveDecision.useMutation({
    onSuccess: () => {
      toast.success("✅ Decision Approved", { description: "Decision executed successfully" });
      refetchPending();
      refetchExecuted();
    },
    onError: (error) => {
      toast.error("❌ Approval Failed", { description: error.message });
    },
  });

  const rejectDecisionMutation = trpc.autonomousMode.rejectDecision.useMutation({
    onSuccess: () => {
      toast.success("❌ Decision Rejected", { description: "Decision has been rejected" });
      refetchPending();
    },
    onError: (error) => {
      toast.error("❌ Rejection Failed", { description: error.message });
    },
  });

  const handleViewDecision = (decision: any) => {
    setSelectedDecision(decision);
    setIsModalOpen(true);
  };

  const handleApprove = async (decisionId: string, note?: string) => {
    await approveDecisionMutation.mutateAsync({ decisionId });
    refetchPending();
    refetchExecuted();
  };

  const handleReject = async (decisionId: string, reason?: string) => {
    await rejectDecisionMutation.mutateAsync({ decisionId, reason: reason || "Manually rejected by admin" });
    refetchPending();
  };

  const handleEmergencyStop = () => {
    if (confirm("⚠️ Are you sure you want to trigger EMERGENCY STOP? This will halt ALL autonomous operations immediately.")) {
      emergencyStopMutation.mutate();
    }
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case "healthy":
        return "text-green-600";
      case "warning":
        return "text-yellow-600";
      case "critical":
        return "text-red-600";
      default:
        return "text-gray-600";
    }
  };

  const getRecommendationColor = (rec?: string) => {
    switch (rec) {
      case "scale":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
      case "optimize":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
      case "pause":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
      case "stop":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">🤖 Autonomous Control Dashboard</h1>
          <p className="text-muted-foreground">Monitor and control AGI autonomous operations</p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setAutoRefresh(!autoRefresh)}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${autoRefresh ? "animate-spin" : ""}`} />
            {autoRefresh ? "Auto-Refresh ON" : "Auto-Refresh OFF"}
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={handleEmergencyStop}
            disabled={emergencyStopMutation.isPending}
          >
            <AlertOctagon className="h-4 w-4 mr-2" />
            Emergency Stop
          </Button>
        </div>
      </div>

      {/* System Health Alert */}
      {systemHealth && systemHealth.status !== "healthy" && (
        <Alert variant={systemHealth.status === "critical" ? "destructive" : "default"}>
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>System Health: {systemHealth.status.toUpperCase()}</AlertTitle>
          <AlertDescription>
            <ul className="list-disc list-inside mt-2">
              {systemHealth.warnings.map((warning, i) => (
                <li key={i}>{warning}</li>
              ))}
            </ul>
          </AlertDescription>
        </Alert>
      )}

      {/* Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Autonomous Mode Status */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Autonomous Mode</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                {status?.isActive ? (
                  <Badge className="bg-green-600">ACTIVE</Badge>
                ) : (
                  <Badge variant="secondary">INACTIVE</Badge>
                )}
                <p className="text-2xl font-bold mt-2">{status?.config.autonomyLevel}%</p>
                <p className="text-xs text-muted-foreground">Autonomy Level</p>
              </div>
              {status?.isActive ? (
                <Power className="h-8 w-8 text-green-600" />
              ) : (
                <PowerOff className="h-8 w-8 text-gray-400" />
              )}
            </div>
            <div className="mt-4">
              {status?.isActive ? (
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  onClick={() => deactivateMutation.mutate()}
                  disabled={deactivateMutation.isPending}
                >
                  Deactivate
                </Button>
              ) : (
                <Button
                  size="sm"
                  className="w-full"
                  onClick={() => activateMutation.mutate()}
                  disabled={activateMutation.isPending}
                >
                  Activate
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Decisions Executed */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Decisions Executed</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold">{status?.stats.decisionsExecuted || 0}</p>
                <p className="text-xs text-muted-foreground">Total decisions</p>
              </div>
              <CheckCircle2 className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        {/* Budget Spent */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Budget Spent</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold">€{status?.stats.budgetSpent.toLocaleString() || 0}</p>
                <p className="text-xs text-muted-foreground">
                  of €{status?.config.safetyLimits.maxDailyBudget.toLocaleString()} daily limit
                </p>
                <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full"
                    style={{
                      width: `${Math.min(
                        ((status?.stats.budgetSpent || 0) / (status?.config.safetyLimits.maxDailyBudget || 1)) * 100,
                        100
                      )}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* System Health */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">System Health</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-2xl font-bold ${getStatusColor(systemHealth?.status)}`}>
                  {systemHealth?.healthScore || 0}
                </p>
                <p className="text-xs text-muted-foreground">Health Score</p>
                {status?.stats.circuitBreakerTriggered && (
                  <Badge variant="destructive" className="mt-2">Circuit Breaker ON</Badge>
                )}
              </div>
              {systemHealth?.status === "healthy" ? (
                <CheckCircle2 className="h-8 w-8 text-green-600" />
              ) : systemHealth?.status === "warning" ? (
                <AlertTriangle className="h-8 w-8 text-yellow-600" />
              ) : (
                <XCircle className="h-8 w-8 text-red-600" />
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="decisions" className="space-y-4">
        <TabsList>
          <TabsTrigger value="decisions">
            Decisions ({pendingDecisions?.length || 0} pending)
          </TabsTrigger>
          <TabsTrigger value="learning">Learning & Performance</TabsTrigger>
          <TabsTrigger value="stats">Statistics</TabsTrigger>
        </TabsList>

        {/* Pending Decisions Tab */}
        <TabsContent value="decisions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Pending Decisions</CardTitle>
              <CardDescription>
                Decisions awaiting approval or automatic execution
              </CardDescription>
            </CardHeader>
            <CardContent>
              {pendingDecisions && pendingDecisions.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Type</TableHead>
                      <TableHead>Title</TableHead>
                      <TableHead>Confidence</TableHead>
                      <TableHead>Expected Impact</TableHead>
                      <TableHead>Cost</TableHead>
                      <TableHead>Urgency</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {pendingDecisions.map((decision) => (
                      <TableRow key={decision.id}>
                        <TableCell className="font-mono text-xs">{decision.type}</TableCell>
                        <TableCell className="font-medium">{decision.title}</TableCell>
                        <TableCell>
                          <Badge variant={decision.confidence >= 80 ? "default" : "secondary"}>
                            {decision.confidence}%
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs">
                          {decision.expectedImpact.revenue && `€${decision.expectedImpact.revenue.toLocaleString()}`}
                          {decision.expectedImpact.customers && ` / ${decision.expectedImpact.customers} customers`}
                        </TableCell>
                        <TableCell>€{decision.estimatedCost.toLocaleString()}</TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              decision.urgency === "critical" || decision.urgency === "high"
                                ? "destructive"
                                : "secondary"
                            }
                          >
                            {decision.urgency}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleViewDecision(decision)}
                            >
                              <Eye className="h-4 w-4 mr-1" />
                              Details
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => handleApprove(decision.id)}
                              disabled={approveDecisionMutation.isPending}
                            >
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleReject(decision.id)}
                              disabled={rejectDecisionMutation.isPending}
                            >
                              Reject
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <p className="text-center text-muted-foreground py-8">No pending decisions</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Executed Decisions</CardTitle>
              <CardDescription>Last 20 decisions executed by the system</CardDescription>
            </CardHeader>
            <CardContent>
              {executedDecisions && executedDecisions.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Type</TableHead>
                      <TableHead>Title</TableHead>
                      <TableHead>Confidence</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Executed At</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {executedDecisions.map((decision) => (
                      <TableRow key={decision.id}>
                        <TableCell className="font-mono text-xs">{decision.type}</TableCell>
                        <TableCell className="font-medium">{decision.title}</TableCell>
                        <TableCell>{decision.confidence}%</TableCell>
                        <TableCell>
                          {decision.result?.success ? (
                            <Badge className="bg-green-600">Success</Badge>
                          ) : (
                            <Badge variant="destructive">Failed</Badge>
                          )}
                        </TableCell>
                        <TableCell className="text-xs">
                          {decision.executedAt
                            ? new Date(decision.executedAt).toLocaleString()
                            : "-"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <p className="text-center text-muted-foreground py-8">No executed decisions yet</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Learning & Performance Tab */}
        <TabsContent value="learning" className="space-y-4">
          {learningMetrics && (
            <Card>
              <CardHeader>
                <CardTitle>Learning Metrics</CardTitle>
                <CardDescription>System performance and learning progress</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Success Rate</p>
                    <p className="text-2xl font-bold">{learningMetrics.successRate.toFixed(1)}%</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Avg Confidence</p>
                    <p className="text-2xl font-bold">{learningMetrics.averageConfidence.toFixed(1)}%</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Avg Revenue Impact</p>
                    <p className="text-2xl font-bold">€{learningMetrics.averageImpact.revenue.toFixed(0)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Total Decisions</p>
                    <p className="text-2xl font-bold">{learningMetrics.totalDecisions}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Strategy Performance</CardTitle>
              <CardDescription>Performance analysis of different decision strategies</CardDescription>
            </CardHeader>
            <CardContent>
              {strategyPerformance && strategyPerformance.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Strategy</TableHead>
                      <TableHead>Executions</TableHead>
                      <TableHead>Success Rate</TableHead>
                      <TableHead>Trend</TableHead>
                      <TableHead>Recommendation</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {strategyPerformance.map((strategy) => (
                      <TableRow key={strategy.strategy}>
                        <TableCell className="font-medium">{strategy.strategy}</TableCell>
                        <TableCell>{strategy.executions}</TableCell>
                        <TableCell>
                          <Badge variant={strategy.successRate >= 80 ? "default" : "secondary"}>
                            {strategy.successRate.toFixed(1)}%
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {strategy.trend === "improving" && <TrendingUp className="h-4 w-4 text-green-600" />}
                          {strategy.trend === "declining" && <TrendingDown className="h-4 w-4 text-red-600" />}
                          {strategy.trend === "stable" && <Minus className="h-4 w-4 text-gray-600" />}
                        </TableCell>
                        <TableCell>
                          <Badge className={getRecommendationColor(strategy.recommendation)}>
                            {strategy.recommendation.toUpperCase()}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <p className="text-center text-muted-foreground py-8">No strategy data yet</p>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Statistics Tab */}
        <TabsContent value="stats" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Daily Limits</CardTitle>
                <CardDescription>Usage vs. configured safety limits</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Emails Sent</span>
                    <span>
                      {status?.stats.emailsSent || 0} / {status?.config.safetyLimits.maxEmailsPerDay}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full"
                      style={{
                        width: `${Math.min(
                          ((status?.stats.emailsSent || 0) / (status?.config.safetyLimits.maxEmailsPerDay || 1)) * 100,
                          100
                        )}%`,
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>LinkedIn Connections</span>
                    <span>
                      {status?.stats.linkedInConnections || 0} / {status?.config.safetyLimits.maxLinkedInConnectionsPerDay}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full"
                      style={{
                        width: `${Math.min(
                          ((status?.stats.linkedInConnections || 0) /
                            (status?.config.safetyLimits.maxLinkedInConnectionsPerDay || 1)) *
                            100,
                          100
                        )}%`,
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span>Budget Spent</span>
                    <span>
                      €{status?.stats.budgetSpent.toLocaleString() || 0} / €
                      {status?.config.safetyLimits.maxDailyBudget.toLocaleString()}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-600 h-2 rounded-full"
                      style={{
                        width: `${Math.min(
                          ((status?.stats.budgetSpent || 0) / (status?.config.safetyLimits.maxDailyBudget || 1)) * 100,
                          100
                        )}%`,
                      }}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Scheduler Intervals</CardTitle>
                <CardDescription>Current autonomous mode intervals</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Social Media:</span>
                    <span className="font-mono">{(status?.config.schedulerIntervals.socialMedia || 0) / 1000}s</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Campaigns:</span>
                    <span className="font-mono">{(status?.config.schedulerIntervals.campaigns || 0) / 1000}s</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Lead Scoring:</span>
                    <span className="font-mono">{(status?.config.schedulerIntervals.leadScoring || 0) / 1000}s</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Follow-up:</span>
                    <span className="font-mono">{(status?.config.schedulerIntervals.followUp || 0) / 1000}s</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Outreach:</span>
                    <span className="font-mono">{(status?.config.schedulerIntervals.outreach || 0) / 1000}s</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Proposals:</span>
                    <span className="font-mono">{(status?.config.schedulerIntervals.proposals || 0) / 1000}s</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Decision Detail Modal */}
      <DecisionDetailModal
        decision={selectedDecision}
        open={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setSelectedDecision(null);
        }}
        onApprove={handleApprove}
        onReject={handleReject}
      />
    </div>
  );
}
