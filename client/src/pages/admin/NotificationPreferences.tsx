import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { Bell, Mail, MessageSquare, Slack } from "lucide-react";
import { toast } from "sonner";

export default function NotificationPreferences() {
  const { user } = useAuth();
  const utils = trpc.useUtils();
  
  const { data: preferences, isLoading } = trpc.autonomousMode.getNotificationPreferences.useQuery();
  
  const [localPrefs, setLocalPrefs] = useState({
    criticalDecisions: true,
    circuitBreaker: true,
    dailyLimitWarnings: true,
    abTestWinners: true,
    strategyOptimizations: true,
    dailySummary: true,
    emailChannel: true,
    slackChannel: false,
    teamsChannel: false,
    summaryTime: "18:00",
  });
  
  const savePreferences = trpc.autonomousMode.saveNotificationPreferences.useMutation({
    onSuccess: () => {
      toast.success("Notification preferences saved successfully");
      utils.autonomousMode.getNotificationPreferences.invalidate();
    },
    onError: (error: any) => {
      toast.error(`Failed to save preferences: ${error.message}`);
    },
  });
  
  const handleSave = () => {
    savePreferences.mutate(localPrefs);
  };
  
  const handleToggle = (key: keyof typeof localPrefs) => {
    setLocalPrefs(prev => ({ ...prev, [key]: !prev[key] }));
  };
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading preferences...</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto py-8 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-4xl font-bold flex items-center gap-3">
            <Bell className="h-10 w-10" />
            Notification Preferences
          </h1>
          <p className="text-muted-foreground mt-2">
            Configure how you want to be notified about autonomous AGI operations
          </p>
        </div>
        
        {/* Alert Types */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Alert Types</CardTitle>
            <CardDescription>
              Choose which types of autonomous decisions and events you want to be notified about
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="critical-decisions" className="text-base font-medium">
                  Critical Decisions
                </Label>
                <p className="text-sm text-muted-foreground">
                  High-budget decisions (&gt;€1,000) or critical urgency actions
                </p>
              </div>
              <Switch
                id="critical-decisions"
                checked={localPrefs.criticalDecisions}
                onCheckedChange={() => handleToggle("criticalDecisions")}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="circuit-breaker" className="text-base font-medium">
                  Circuit Breaker Alerts
                </Label>
                <p className="text-sm text-muted-foreground">
                  Immediate notifications when autonomous mode is paused due to errors
                </p>
              </div>
              <Switch
                id="circuit-breaker"
                checked={localPrefs.circuitBreaker}
                onCheckedChange={() => handleToggle("circuitBreaker")}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="daily-limits" className="text-base font-medium">
                  Daily Limit Warnings
                </Label>
                <p className="text-sm text-muted-foreground">
                  Alerts when 80% of daily limits reached (emails, LinkedIn, budget)
                </p>
              </div>
              <Switch
                id="daily-limits"
                checked={localPrefs.dailyLimitWarnings}
                onCheckedChange={() => handleToggle("dailyLimitWarnings")}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="ab-winners" className="text-base font-medium">
                  A/B Test Winners
                </Label>
                <p className="text-sm text-muted-foreground">
                  Notifications when A/B tests conclude with a winning variant
                </p>
              </div>
              <Switch
                id="ab-winners"
                checked={localPrefs.abTestWinners}
                onCheckedChange={() => handleToggle("abTestWinners")}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="strategy-opt" className="text-base font-medium">
                  Strategy Optimizations
                </Label>
                <p className="text-sm text-muted-foreground">
                  Alerts when AGI optimizes or adjusts marketing/sales strategies
                </p>
              </div>
              <Switch
                id="strategy-opt"
                checked={localPrefs.strategyOptimizations}
                onCheckedChange={() => handleToggle("strategyOptimizations")}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label htmlFor="daily-summary" className="text-base font-medium">
                  Daily Summary
                </Label>
                <p className="text-sm text-muted-foreground">
                  Comprehensive daily report of all autonomous activities
                </p>
              </div>
              <Switch
                id="daily-summary"
                checked={localPrefs.dailySummary}
                onCheckedChange={() => handleToggle("dailySummary")}
              />
            </div>
            
            {localPrefs.dailySummary && (
              <div className="ml-6 flex items-center gap-4">
                <Label htmlFor="summary-time" className="text-sm">
                  Summary Time:
                </Label>
                <Select
                  value={localPrefs.summaryTime}
                  onValueChange={(value) => setLocalPrefs(prev => ({ ...prev, summaryTime: value }))}
                >
                  <SelectTrigger id="summary-time" className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="09:00">09:00</SelectItem>
                    <SelectItem value="12:00">12:00</SelectItem>
                    <SelectItem value="15:00">15:00</SelectItem>
                    <SelectItem value="18:00">18:00</SelectItem>
                    <SelectItem value="21:00">21:00</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </CardContent>
        </Card>
        
        {/* Notification Channels */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Notification Channels</CardTitle>
            <CardDescription>
              Select how you want to receive notifications
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5 flex items-center gap-3">
                <Mail className="h-5 w-5 text-muted-foreground" />
                <div>
                  <Label htmlFor="email-channel" className="text-base font-medium">
                    Email Notifications
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Receive alerts via email (uses owner notification system)
                  </p>
                </div>
              </div>
              <Switch
                id="email-channel"
                checked={localPrefs.emailChannel}
                onCheckedChange={() => handleToggle("emailChannel")}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div className="space-y-0.5 flex items-center gap-3">
                <Slack className="h-5 w-5 text-muted-foreground" />
                <div>
                  <Label htmlFor="slack-channel" className="text-base font-medium">
                    Slack Notifications
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Send alerts to Slack channel (requires webhook configuration)
                  </p>
                </div>
              </div>
              <Switch
                id="slack-channel"
                checked={localPrefs.slackChannel}
                onCheckedChange={() => handleToggle("slackChannel")}
                disabled
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div className="space-y-0.5 flex items-center gap-3">
                <MessageSquare className="h-5 w-5 text-muted-foreground" />
                <div>
                  <Label htmlFor="teams-channel" className="text-base font-medium">
                    Microsoft Teams
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Send alerts to Teams channel (requires webhook configuration)
                  </p>
                </div>
              </div>
              <Switch
                id="teams-channel"
                checked={localPrefs.teamsChannel}
                onCheckedChange={() => handleToggle("teamsChannel")}
                disabled
              />
            </div>
            
            <div className="bg-muted p-4 rounded-lg">
              <p className="text-sm text-muted-foreground">
                <strong>Note:</strong> Slack and Teams integrations are currently disabled. 
                All notifications are sent via the built-in owner alert system. 
                To enable Slack/Teams, configure webhooks in the{" "}
                <a href="/admin/webhooks" className="text-primary hover:underline">
                  Webhook Configuration
                </a>{" "}
                page.
              </p>
            </div>
          </CardContent>
        </Card>
        
        {/* Save Button */}
        <div className="flex items-center justify-end gap-4">
          <Button variant="outline" onClick={() => window.history.back()}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={savePreferences.isPending}>
            {savePreferences.isPending ? "Saving..." : "Save Preferences"}
          </Button>
        </div>
      </div>
    </div>
  );
}
