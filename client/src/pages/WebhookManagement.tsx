import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { 
  Webhook, 
  Plus, 
  Trash2, 
  RefreshCw, 
  CheckCircle, 
  XCircle, 
  Clock,
  Copy,
  Eye,
  EyeOff,
  AlertTriangle,
  Activity,
  Send,
  Loader2
} from "lucide-react";

const WEBHOOK_EVENTS = [
  { id: "compliance.alert", label: "Compliance Alerts", description: "When compliance status changes" },
  { id: "regulation.update", label: "Regulation Updates", description: "New EU AI Act changes detected" },
  { id: "risk.assessment", label: "Risk Assessment Complete", description: "When risk assessment finishes" },
  { id: "report.generated", label: "Report Generated", description: "When a compliance report is ready" },
  { id: "system.registered", label: "AI System Registered", description: "When a new AI system is added" },
  { id: "deadline.approaching", label: "Deadline Approaching", description: "Compliance deadline reminders" },
];

export default function WebhookManagement() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newWebhook, setNewWebhook] = useState({
    name: "",
    url: "",
    events: [] as string[],
  });
  const [showSecrets, setShowSecrets] = useState<Record<number, boolean>>({});
  const [testDialogOpen, setTestDialogOpen] = useState(false);
  const [testingWebhook, setTestingWebhook] = useState<number | null>(null);
  const [testResult, setTestResult] = useState<{ success: boolean; statusCode: number; responseTime: number; response: string } | null>(null);
  const [isTesting, setIsTesting] = useState(false);

  // Mock data for demonstration
  const [webhooks, setWebhooks] = useState<Array<{
    id: number;
    name: string;
    url: string;
    secret: string;
    events: string[];
    status: "active" | "paused" | "failed";
    lastTriggeredAt: Date | null;
    lastResponseCode: number | null;
    failureCount: number;
  }>>([
    {
      id: 1,
      name: "Production Alerts",
      url: "https://api.example.com/webhooks/logik",
      secret: "whsec_abc123xyz789",
      events: ["compliance.alert", "regulation.update"],
      status: "active",
      lastTriggeredAt: new Date(Date.now() - 3600000),
      lastResponseCode: 200,
      failureCount: 0,
    },
    {
      id: 2,
      name: "Slack Integration",
      url: "https://hooks.slack.com/services/xxx/yyy/zzz",
      secret: "whsec_def456uvw012",
      events: ["risk.assessment", "report.generated"],
      status: "active",
      lastTriggeredAt: new Date(Date.now() - 86400000),
      lastResponseCode: 200,
      failureCount: 0,
    },
  ]);

  const handleCreateWebhook = () => {
    if (!newWebhook.name || !newWebhook.url || newWebhook.events.length === 0) {
      toast.error("Please fill in all required fields");
      return;
    }

    const webhook = {
      id: webhooks.length + 1,
      ...newWebhook,
      secret: `whsec_${Math.random().toString(36).substring(2, 15)}`,
      status: "active" as const,
      lastTriggeredAt: null,
      lastResponseCode: null,
      failureCount: 0,
    };

    setWebhooks([...webhooks, webhook]);
    setNewWebhook({ name: "", url: "", events: [] });
    setIsCreateOpen(false);
    toast.success("Webhook created successfully!");
  };

  const handleDeleteWebhook = (id: number) => {
    setWebhooks(webhooks.filter(w => w.id !== id));
    toast.success("Webhook deleted");
  };

  const handleToggleStatus = (id: number) => {
    setWebhooks(webhooks.map(w => 
      w.id === id 
        ? { ...w, status: (w.status === "active" ? "paused" : "active") as "active" | "paused" | "failed" }
        : w
    ));
  };

  const handleTestWebhook = (id: number) => {
    setTestingWebhook(id);
    setTestResult(null);
    setTestDialogOpen(true);
  };

  const executeWebhookTest = async () => {
    setIsTesting(true);
    // Simulate webhook test
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const success = Math.random() > 0.1; // 90% success rate for demo
    setTestResult({
      success,
      statusCode: success ? 200 : 500,
      responseTime: Math.floor(Math.random() * 300) + 50,
      response: success 
        ? JSON.stringify({ received: true, message: "Webhook processed successfully" }, null, 2)
        : JSON.stringify({ error: "Internal server error" }, null, 2)
    });
    setIsTesting(false);
    
    if (success) {
      toast.success("Test webhook delivered successfully!");
    } else {
      toast.error("Test webhook failed - check your endpoint");
    }
  };

  const getTestPayload = () => {
    const webhook = webhooks.find(w => w.id === testingWebhook);
    return JSON.stringify({
      id: `evt_test_${Date.now()}`,
      type: webhook?.events[0] || "test.event",
      created: Math.floor(Date.now() / 1000),
      livemode: false,
      data: {
        object: {
          id: "sys_demo123",
          name: "Test AI System",
          risk_level: "high",
          compliance_status: "compliant",
          updated_at: new Date().toISOString()
        }
      },
      request: {
        id: `req_test_${Date.now()}`,
        idempotency_key: null
      }
    }, null, 2);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard!");
  };

  const toggleEventSelection = (eventId: string) => {
    setNewWebhook(prev => ({
      ...prev,
      events: prev.events.includes(eventId)
        ? prev.events.filter(e => e !== eventId)
        : [...prev.events, eventId]
    }));
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <Webhook className="h-8 w-8 text-primary" />
              Webhooks
            </h1>
            <p className="text-muted-foreground mt-2">
              Receive real-time notifications when events occur in your account
            </p>
          </div>
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Webhook
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Create Webhook</DialogTitle>
                <DialogDescription>
                  Configure a new webhook endpoint to receive notifications
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    placeholder="e.g., Production Alerts"
                    value={newWebhook.name}
                    onChange={(e) => setNewWebhook({ ...newWebhook, name: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="url">Endpoint URL</Label>
                  <Input
                    id="url"
                    placeholder="https://your-server.com/webhook"
                    value={newWebhook.url}
                    onChange={(e) => setNewWebhook({ ...newWebhook, url: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Events to Subscribe</Label>
                  <div className="grid gap-2 max-h-48 overflow-y-auto border rounded-lg p-3">
                    {WEBHOOK_EVENTS.map((event) => (
                      <div key={event.id} className="flex items-start space-x-3">
                        <Checkbox
                          id={event.id}
                          checked={newWebhook.events.includes(event.id)}
                          onCheckedChange={() => toggleEventSelection(event.id)}
                        />
                        <div className="grid gap-0.5 leading-none">
                          <label
                            htmlFor={event.id}
                            className="text-sm font-medium cursor-pointer"
                          >
                            {event.label}
                          </label>
                          <p className="text-xs text-muted-foreground">
                            {event.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsCreateOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreateWebhook}>
                  Create Webhook
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{webhooks.filter(w => w.status === "active").length}</p>
                  <p className="text-sm text-muted-foreground">Active Webhooks</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Activity className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">247</p>
                  <p className="text-sm text-muted-foreground">Deliveries (24h)</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">99.8%</p>
                  <p className="text-sm text-muted-foreground">Success Rate</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-yellow-100 rounded-lg">
                  <AlertTriangle className="h-5 w-5 text-yellow-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">0</p>
                  <p className="text-sm text-muted-foreground">Failed (24h)</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Webhooks List */}
        <Card>
          <CardHeader>
            <CardTitle>Your Webhooks</CardTitle>
            <CardDescription>
              Manage your webhook endpoints and subscribed events
            </CardDescription>
          </CardHeader>
          <CardContent>
            {webhooks.length === 0 ? (
              <div className="text-center py-12">
                <Webhook className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No webhooks configured</h3>
                <p className="text-muted-foreground mb-4">
                  Create your first webhook to start receiving real-time notifications
                </p>
                <Button onClick={() => setIsCreateOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Webhook
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {webhooks.map((webhook) => (
                  <div key={webhook.id} className="border rounded-lg p-4 space-y-4">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">{webhook.name}</h3>
                          <Badge variant={webhook.status === "active" ? "default" : "secondary"}>
                            {webhook.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground font-mono break-all">
                          {webhook.url}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={webhook.status === "active"}
                          onCheckedChange={() => handleToggleStatus(webhook.id)}
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {webhook.events.map((event) => (
                        <Badge key={event} variant="outline">
                          {WEBHOOK_EVENTS.find(e => e.id === event)?.label || event}
                        </Badge>
                      ))}
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t">
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <span className="font-medium">Secret:</span>
                          <code className="bg-muted px-2 py-0.5 rounded text-xs">
                            {showSecrets[webhook.id] ? webhook.secret : "••••••••••••"}
                          </code>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0"
                            onClick={() => setShowSecrets({ ...showSecrets, [webhook.id]: !showSecrets[webhook.id] })}
                          >
                            {showSecrets[webhook.id] ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0"
                            onClick={() => copyToClipboard(webhook.secret)}
                          >
                            <Copy className="h-3 w-3" />
                          </Button>
                        </div>
                        {webhook.lastTriggeredAt && (
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            Last triggered: {new Date(webhook.lastTriggeredAt).toLocaleString()}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleTestWebhook(webhook.id)}
                        >
                          <RefreshCw className="h-4 w-4 mr-1" />
                          Test
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-destructive hover:text-destructive"
                          onClick={() => handleDeleteWebhook(webhook.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Webhook Payload Example */}
        <Card>
          <CardHeader>
            <CardTitle>Webhook Payload Format</CardTitle>
            <CardDescription>
              Example of the JSON payload sent to your endpoint
            </CardDescription>
          </CardHeader>
          <CardContent>
            <pre className="bg-zinc-950 text-zinc-100 p-4 rounded-lg overflow-x-auto text-sm">
              <code>{`{
  "id": "evt_abc123xyz",
  "type": "compliance.alert",
  "created": 1702656000,
  "data": {
    "aiSystemId": 1,
    "aiSystemName": "Customer Service Bot",
    "alertType": "compliance_status_change",
    "previousStatus": "pending",
    "newStatus": "compliant",
    "message": "AI system is now fully compliant with EU AI Act"
  },
  "signature": "sha256=..."
}`}</code>
            </pre>
            <div className="mt-4 p-4 bg-muted rounded-lg">
              <h4 className="font-semibold mb-2">Verifying Webhook Signatures</h4>
              <p className="text-sm text-muted-foreground">
                Each webhook request includes a <code className="bg-background px-1 rounded">X-Logik-Signature</code> header.
                Verify this signature using your webhook secret to ensure the request is authentic.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Test Webhook Dialog */}
        <Dialog open={testDialogOpen} onOpenChange={setTestDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Send className="h-5 w-5" />
                Test Webhook
              </DialogTitle>
              <DialogDescription>
                Send a test event to your webhook endpoint
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <Label className="text-sm font-medium">Endpoint</Label>
                <p className="text-sm text-muted-foreground font-mono mt-1">
                  {webhooks.find(w => w.id === testingWebhook)?.url}
                </p>
              </div>
              <div>
                <Label className="text-sm font-medium">Test Payload</Label>
                <pre className="bg-zinc-950 text-zinc-100 p-4 rounded-lg overflow-x-auto text-xs mt-2 max-h-64">
                  <code>{getTestPayload()}</code>
                </pre>
              </div>
              {testResult && (
                <div className={`p-4 rounded-lg ${testResult.success ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
                  <div className="flex items-center gap-2 mb-2">
                    {testResult.success ? (
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    ) : (
                      <XCircle className="h-5 w-5 text-red-600" />
                    )}
                    <span className={`font-semibold ${testResult.success ? 'text-green-700' : 'text-red-700'}`}>
                      {testResult.success ? 'Success' : 'Failed'}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Status Code:</span>
                      <span className="ml-2 font-mono">{testResult.statusCode}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Response Time:</span>
                      <span className="ml-2 font-mono">{testResult.responseTime}ms</span>
                    </div>
                  </div>
                  <div className="mt-2">
                    <span className="text-sm text-muted-foreground">Response:</span>
                    <pre className="bg-background p-2 rounded text-xs mt-1 overflow-x-auto">
                      <code>{testResult.response}</code>
                    </pre>
                  </div>
                </div>
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setTestDialogOpen(false)}>
                Close
              </Button>
              <Button onClick={executeWebhookTest} disabled={isTesting}>
                {isTesting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-2" />
                    Send Test Event
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
