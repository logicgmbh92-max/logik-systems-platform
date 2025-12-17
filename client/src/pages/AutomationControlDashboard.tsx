/**
 * Automation Control Dashboard
 * 
 * Central command center for autonomous growth automation
 */

import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import {
  Play,
  Pause,
  Zap,
  TrendingUp,
  Mail,
  Flame,
  Globe,
  DollarSign,
  Clock,
  Activity,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";

export function AutomationControlDashboard() {
  const [intervalMinutes, setIntervalMinutes] = useState(15);
  const [aggressiveMode, setAggressiveMode] = useState(false);

  // Fetch automation data
  const { data: statusData, refetch: refetchStatus } =
    trpc.agi.getAutomationStatus.useQuery(undefined, {
      refetchInterval: 10000, // Refresh every 10 seconds
    });

  const { data: nurturingStats } = trpc.growth.getNurturingStats.useQuery();

  // Mutations
  const startMutation = trpc.agi.startAutomation.useMutation({
    onSuccess: () => {
      toast.success("Automation started!");
      refetchStatus();
    },
  });

  const stopMutation = trpc.agi.stopAutomation.useMutation({
    onSuccess: () => {
      toast.success("Automation stopped!");
      refetchStatus();
    },
  });

  const activate1BMutation = trpc.agi.activate1BMode.useMutation({
    onSuccess: (data) => {
      toast.success(data.message);
      refetchStatus();
    },
  });

  const status = statusData;
  const isRunning = status?.isRunning || false;
  const config = status?.config;
  const metrics = status?.metrics;

  const handleStart = () => {
    startMutation.mutate({ intervalMinutes, aggressiveMode });
  };

  const handleStop = () => {
    stopMutation.mutate();
  };

  const handleActivate1B = () => {
    if (confirm("Activate €1B ARR mode? This will maximize automation aggression.")) {
      activate1BMutation.mutate();
    }
  };

  return (
    <div className="container mx-auto py-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold mb-2">Automation Control Center</h1>
          <p className="text-muted-foreground">
            Autonomous growth engine for exponential user acquisition
          </p>
        </div>
        <div className="flex items-center gap-2">
          {isRunning ? (
            <Badge className="bg-green-600 text-white gap-1">
              <Activity className="h-3 w-3 animate-pulse" />
              RUNNING
            </Badge>
          ) : (
            <Badge variant="secondary" className="gap-1">
              <Pause className="h-3 w-3" />
              STOPPED
            </Badge>
          )}
          {config?.aggressiveMode && (
            <Badge className="bg-orange-600 text-white gap-1">
              <Zap className="h-3 w-3" />
              AGGRESSIVE MODE
            </Badge>
          )}
        </div>
      </div>

      {/* Control Panel */}
      <Card className="border-2">
        <CardHeader>
          <CardTitle>Automation Controls</CardTitle>
          <CardDescription>Start, stop, and configure autonomous growth systems</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Status */}
          <div className="grid gap-4 md:grid-cols-3">
            <div className="p-4 rounded-lg bg-muted">
              <div className="text-sm text-muted-foreground mb-1">Status</div>
              <div className="text-2xl font-bold">
                {isRunning ? "Active" : "Inactive"}
              </div>
            </div>
            <div className="p-4 rounded-lg bg-muted">
              <div className="text-sm text-muted-foreground mb-1">Interval</div>
              <div className="text-2xl font-bold">{config?.intervalMinutes || 0}min</div>
            </div>
            <div className="p-4 rounded-lg bg-muted">
              <div className="text-sm text-muted-foreground mb-1">Next Run</div>
              <div className="text-2xl font-bold">
                {status?.nextRunIn !== null ? `${status?.nextRunIn}min` : "N/A"}
              </div>
            </div>
          </div>

          {/* Configuration */}
          <div className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="interval">Interval (minutes)</Label>
                <Input
                  id="interval"
                  type="number"
                  value={intervalMinutes}
                  onChange={(e) => setIntervalMinutes(Number(e.target.value))}
                  min={1}
                  max={1440}
                  disabled={isRunning}
                />
              </div>
              <div className="flex items-center space-x-2 pt-8">
                <Switch
                  id="aggressive"
                  checked={aggressiveMode}
                  onCheckedChange={setAggressiveMode}
                  disabled={isRunning}
                />
                <Label htmlFor="aggressive">Aggressive Mode</Label>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-2">
            {!isRunning ? (
              <Button
                onClick={handleStart}
                className="gap-2"
                disabled={startMutation.isPending}
              >
                <Play className="h-4 w-4" />
                Start Automation
              </Button>
            ) : (
              <Button
                onClick={handleStop}
                variant="destructive"
                className="gap-2"
                disabled={stopMutation.isPending}
              >
                <Pause className="h-4 w-4" />
                Stop Automation
              </Button>
            )}

            <Button
              onClick={handleActivate1B}
              variant="outline"
              className="gap-2 border-orange-500 text-orange-600 hover:bg-orange-50"
              disabled={activate1BMutation.isPending}
            >
              <Zap className="h-4 w-4" />
              Activate €1B Mode
            </Button>
          </div>

          {config?.aggressiveMode && (
            <div className="p-4 rounded-lg bg-orange-50 dark:bg-orange-950 border border-orange-200 dark:border-orange-800">
              <div className="flex items-start gap-2">
                <AlertCircle className="h-5 w-5 text-orange-600 mt-0.5" />
                <div>
                  <div className="font-semibold text-orange-900 dark:text-orange-100">
                    Aggressive Mode Active
                  </div>
                  <div className="text-sm text-orange-700 dark:text-orange-300">
                    Maximum automation velocity. All growth systems operating at peak capacity.
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Metrics Overview */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Runs</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics?.totalRuns || 0}</div>
            <p className="text-xs text-muted-foreground">
              Last: {metrics?.lastRunAt ? new Date(metrics.lastRunAt).toLocaleTimeString() : "Never"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Leads Processed</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics?.leadsProcessed || 0}</div>
            <p className="text-xs text-muted-foreground">Automated nurturing</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Emails Sent</CardTitle>
            <Mail className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics?.emailsSent || 0}</div>
            <p className="text-xs text-muted-foreground">AI-personalized</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Hot Leads</CardTitle>
            <Flame className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {metrics?.hotLeadsDetected || 0}
            </div>
            <p className="text-xs text-muted-foreground">High-intent detected</p>
          </CardContent>
        </Card>
      </div>

      {/* Nurturing Stats */}
      <Card>
        <CardHeader>
          <CardTitle>Email Nurturing Statistics</CardTitle>
          <CardDescription>Automated email sequence performance</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4 mb-6">
            <div className="text-center p-4 rounded-lg bg-blue-50 dark:bg-blue-950">
              <div className="text-3xl font-bold text-blue-600">
                {nurturingStats?.totalScheduled || 0}
              </div>
              <div className="text-sm text-muted-foreground">Total Scheduled</div>
            </div>
            <div className="text-center p-4 rounded-lg bg-green-50 dark:bg-green-950">
              <div className="text-3xl font-bold text-green-600">
                {nurturingStats?.totalSent || 0}
              </div>
              <div className="text-sm text-muted-foreground">Sent</div>
            </div>
            <div className="text-center p-4 rounded-lg bg-yellow-50 dark:bg-yellow-950">
              <div className="text-3xl font-bold text-yellow-600">
                {nurturingStats?.totalPending || 0}
              </div>
              <div className="text-sm text-muted-foreground">Pending</div>
            </div>
            <div className="text-center p-4 rounded-lg bg-purple-50 dark:bg-purple-950">
              <div className="text-3xl font-bold text-purple-600">
                {nurturingStats?.openRate.toFixed(1) || 0}%
              </div>
              <div className="text-sm text-muted-foreground">Open Rate</div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="font-semibold mb-2">Sequence Performance</div>
            {nurturingStats?.sequenceStats.map((seq) => (
              <div
                key={seq.sequenceId}
                className="flex items-center justify-between p-3 rounded-lg border"
              >
                <div>
                  <div className="font-medium">{seq.name}</div>
                  <div className="text-sm text-muted-foreground">
                    {seq.sent}/{seq.scheduled} sent
                  </div>
                </div>
                <div className="flex gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Opens:</span>{" "}
                    <span className="font-semibold">{seq.opened}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Clicks:</span>{" "}
                    <span className="font-semibold">{seq.clicked}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* System Features */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-blue-500" />
              Geo-Targeting
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Regional Configs</span>
                <span className="font-semibold">15+ Countries</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">PPP Pricing</span>
                <Badge variant="secondary">Active</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Languages</span>
                <span className="font-semibold">6 Supported</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Flame className="h-5 w-5 text-orange-500" />
              Lead Intelligence
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">AI Scoring</span>
                <Badge variant="secondary">Active</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Auto Qualification</span>
                <Badge variant="secondary">Active</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Hot Lead Detection</span>
                <Badge variant="secondary">Active</Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-green-500" />
              Viral Growth
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Viral Coefficient</span>
                <span className="font-semibold">
                  {metrics?.viralCoefficient.toFixed(2) || "0.00"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Referral System</span>
                <Badge variant="secondary">Active</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Target K</span>
                <span className="font-semibold">1.5</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
