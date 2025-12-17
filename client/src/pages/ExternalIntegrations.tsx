import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import {
  Plus,
  Trash2,
  RefreshCw,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2,
  ExternalLink,
  Settings,
} from "lucide-react";

// Integration icons and metadata
const integrationMeta = {
  jira: {
    name: "Jira",
    description: "Issue-Tracking und Projektmanagement",
    color: "bg-blue-500",
    icon: "🎫",
    fields: ["baseUrl", "apiKey", "projectKey"],
    helpUrl: "https://support.atlassian.com/atlassian-account/docs/manage-api-tokens-for-your-atlassian-account/",
  },
  confluence: {
    name: "Confluence",
    description: "Dokumentation und Wissensdatenbank",
    color: "bg-blue-600",
    icon: "📚",
    fields: ["baseUrl", "apiKey", "spaceKey"],
    helpUrl: "https://support.atlassian.com/atlassian-account/docs/manage-api-tokens-for-your-atlassian-account/",
  },
  sharepoint: {
    name: "SharePoint",
    description: "Dateiverwaltung und Zusammenarbeit",
    color: "bg-teal-500",
    icon: "📁",
    fields: ["baseUrl", "apiKey", "siteId"],
    helpUrl: "https://docs.microsoft.com/en-us/sharepoint/dev/sp-add-ins/authorization-code-oauth-flow-for-sharepoint-add-ins",
  },
  slack: {
    name: "Slack",
    description: "Team-Kommunikation und Benachrichtigungen",
    color: "bg-purple-500",
    icon: "💬",
    fields: ["baseUrl", "apiKey"],
    helpUrl: "https://api.slack.com/authentication/token-types",
  },
  teams: {
    name: "Microsoft Teams",
    description: "Team-Kommunikation und Zusammenarbeit",
    color: "bg-indigo-500",
    icon: "👥",
    fields: ["baseUrl", "apiKey"],
    helpUrl: "https://docs.microsoft.com/en-us/microsoftteams/platform/webhooks-and-connectors/how-to/add-incoming-webhook",
  },
};

type IntegrationType = keyof typeof integrationMeta;

interface NewIntegrationForm {
  integrationType: IntegrationType;
  baseUrl: string;
  apiKey: string;
  projectKey: string;
  spaceKey: string;
  siteId: string;
}

export default function ExternalIntegrations() {
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [selectedType, setSelectedType] = useState<IntegrationType | null>(null);
  const [newIntegration, setNewIntegration] = useState<NewIntegrationForm>({
    integrationType: "jira",
    baseUrl: "",
    apiKey: "",
    projectKey: "",
    spaceKey: "",
    siteId: "",
  });

  const utils = trpc.useUtils();
  const { data: integrations, isLoading } = trpc.dashboard.getIntegrations.useQuery();

  const createMutation = trpc.dashboard.createIntegration.useMutation({
    onSuccess: () => {
      toast.success("Integration hinzugefügt!");
      setCreateDialogOpen(false);
      setSelectedType(null);
      utils.dashboard.getIntegrations.invalidate();
      setNewIntegration({
        integrationType: "jira",
        baseUrl: "",
        apiKey: "",
        projectKey: "",
        spaceKey: "",
        siteId: "",
      });
    },
    onError: (error) => {
      toast.error(`Fehler: ${error.message}`);
    },
  });

  const updateMutation = trpc.dashboard.updateIntegration.useMutation({
    onSuccess: () => {
      toast.success("Integration aktualisiert!");
      utils.dashboard.getIntegrations.invalidate();
    },
  });

  const deleteMutation = trpc.dashboard.deleteIntegration.useMutation({
    onSuccess: () => {
      toast.success("Integration entfernt!");
      utils.dashboard.getIntegrations.invalidate();
    },
  });

  const testMutation = trpc.dashboard.testIntegration.useMutation({
    onSuccess: (result) => {
      if (result.success) {
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }
      utils.dashboard.getIntegrations.invalidate();
    },
    onError: (error) => {
      toast.error(`Test fehlgeschlagen: ${error.message}`);
    },
  });

  const handleCreate = () => {
    if (!selectedType) return;

    createMutation.mutate({
      integrationType: selectedType,
      baseUrl: newIntegration.baseUrl || undefined,
      apiKey: newIntegration.apiKey || undefined,
      projectKey: newIntegration.projectKey || undefined,
      spaceKey: newIntegration.spaceKey || undefined,
      siteId: newIntegration.siteId || undefined,
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "connected":
        return (
          <Badge className="bg-green-100 text-green-800">
            <CheckCircle className="w-3 h-3 mr-1" />
            Verbunden
          </Badge>
        );
      case "error":
        return (
          <Badge variant="destructive">
            <XCircle className="w-3 h-3 mr-1" />
            Fehler
          </Badge>
        );
      case "pending":
        return (
          <Badge variant="secondary">
            <AlertCircle className="w-3 h-3 mr-1" />
            Ausstehend
          </Badge>
        );
      default:
        return (
          <Badge variant="outline">
            <AlertCircle className="w-3 h-3 mr-1" />
            Getrennt
          </Badge>
        );
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 p-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Externe Integrationen</h1>
            <p className="text-muted-foreground">
              Verbinden Sie LOGIK SYSTEMS mit Ihren bestehenden Tools
            </p>
          </div>
          <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Integration hinzufügen
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Neue Integration hinzufügen</DialogTitle>
                <DialogDescription>
                  Wählen Sie einen Dienst aus und konfigurieren Sie die Verbindung
                </DialogDescription>
              </DialogHeader>

              {!selectedType ? (
                <div className="grid grid-cols-2 gap-4 py-4">
                  {Object.entries(integrationMeta).map(([type, meta]) => (
                    <button
                      key={type}
                      onClick={() => {
                        setSelectedType(type as IntegrationType);
                        setNewIntegration({ ...newIntegration, integrationType: type as IntegrationType });
                      }}
                      className="flex items-center gap-3 p-4 border rounded-lg hover:bg-accent transition-colors text-left"
                    >
                      <div className={`p-3 rounded-lg ${meta.color} text-white text-2xl`}>
                        {meta.icon}
                      </div>
                      <div>
                        <div className="font-medium">{meta.name}</div>
                        <div className="text-sm text-muted-foreground">{meta.description}</div>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="grid gap-4 py-4">
                  <div className="flex items-center gap-3 p-4 bg-muted rounded-lg">
                    <div className={`p-3 rounded-lg ${integrationMeta[selectedType].color} text-white text-2xl`}>
                      {integrationMeta[selectedType].icon}
                    </div>
                    <div>
                      <div className="font-medium">{integrationMeta[selectedType].name}</div>
                      <div className="text-sm text-muted-foreground">{integrationMeta[selectedType].description}</div>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="ml-auto"
                      onClick={() => setSelectedType(null)}
                    >
                      Ändern
                    </Button>
                  </div>

                  <div className="grid gap-4">
                    <div className="grid gap-2">
                      <Label htmlFor="baseUrl">Base URL</Label>
                      <Input
                        id="baseUrl"
                        placeholder={`https://your-instance.${selectedType === "sharepoint" ? "sharepoint.com" : "atlassian.net"}`}
                        value={newIntegration.baseUrl}
                        onChange={(e) => setNewIntegration({ ...newIntegration, baseUrl: e.target.value })}
                      />
                    </div>

                    <div className="grid gap-2">
                      <Label htmlFor="apiKey">API Key / Token</Label>
                      <Input
                        id="apiKey"
                        type="password"
                        placeholder="Ihr API-Schlüssel"
                        value={newIntegration.apiKey}
                        onChange={(e) => setNewIntegration({ ...newIntegration, apiKey: e.target.value })}
                      />
                      <a
                        href={integrationMeta[selectedType].helpUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-primary hover:underline flex items-center gap-1"
                      >
                        Wie erhalte ich einen API-Key?
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>

                    {selectedType === "jira" && (
                      <div className="grid gap-2">
                        <Label htmlFor="projectKey">Projekt-Schlüssel</Label>
                        <Input
                          id="projectKey"
                          placeholder="z.B. COMP"
                          value={newIntegration.projectKey}
                          onChange={(e) => setNewIntegration({ ...newIntegration, projectKey: e.target.value })}
                        />
                      </div>
                    )}

                    {selectedType === "confluence" && (
                      <div className="grid gap-2">
                        <Label htmlFor="spaceKey">Space-Schlüssel</Label>
                        <Input
                          id="spaceKey"
                          placeholder="z.B. COMPLIANCE"
                          value={newIntegration.spaceKey}
                          onChange={(e) => setNewIntegration({ ...newIntegration, spaceKey: e.target.value })}
                        />
                      </div>
                    )}

                    {selectedType === "sharepoint" && (
                      <div className="grid gap-2">
                        <Label htmlFor="siteId">Site ID</Label>
                        <Input
                          id="siteId"
                          placeholder="Ihre SharePoint Site ID"
                          value={newIntegration.siteId}
                          onChange={(e) => setNewIntegration({ ...newIntegration, siteId: e.target.value })}
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}

              <DialogFooter>
                <Button variant="outline" onClick={() => { setCreateDialogOpen(false); setSelectedType(null); }}>
                  Abbrechen
                </Button>
                {selectedType && (
                  <Button onClick={handleCreate} disabled={createMutation.isPending}>
                    {createMutation.isPending ? (
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    ) : (
                      <Plus className="w-4 h-4 mr-2" />
                    )}
                    Hinzufügen
                  </Button>
                )}
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Info Card */}
        <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <Settings className="w-8 h-8 text-blue-600 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-blue-900">Nahtlose Integration</h3>
                <p className="text-sm text-blue-700 mt-1">
                  Verbinden Sie LOGIK SYSTEMS mit Jira für Issue-Tracking, Confluence für Dokumentation
                  oder SharePoint für Dateiverwaltung. Compliance-Aufgaben werden automatisch synchronisiert.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Available Integrations */}
        <div>
          <h2 className="text-lg font-semibold mb-4">Verfügbare Integrationen</h2>
          <div className="grid md:grid-cols-3 gap-4">
            {Object.entries(integrationMeta).map(([type, meta]) => {
              const existing = integrations?.find((i) => i.integrationType === type);
              return (
                <Card key={type} className={existing ? "border-green-200" : ""}>
                  <CardContent className="pt-6">
                    <div className="flex items-start gap-4">
                      <div className={`p-3 rounded-lg ${meta.color} text-white text-2xl`}>
                        {meta.icon}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h3 className="font-semibold">{meta.name}</h3>
                          {existing && getStatusBadge(existing.status)}
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">{meta.description}</p>
                        {existing ? (
                          <div className="flex items-center gap-2 mt-3">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => testMutation.mutate({ id: existing.id })}
                              disabled={testMutation.isPending}
                            >
                              {testMutation.isPending ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <RefreshCw className="w-4 h-4" />
                              )}
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-red-600"
                              onClick={() => deleteMutation.mutate({ id: existing.id })}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            className="mt-3"
                            onClick={() => {
                              setSelectedType(type as IntegrationType);
                              setNewIntegration({ ...newIntegration, integrationType: type as IntegrationType });
                              setCreateDialogOpen(true);
                            }}
                          >
                            <Plus className="w-4 h-4 mr-1" />
                            Verbinden
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Connected Integrations */}
        {integrations && integrations.length > 0 && (
          <div>
            <h2 className="text-lg font-semibold mb-4">Verbundene Integrationen</h2>
            <div className="grid gap-4">
              {integrations.map((integration) => {
                const meta = integrationMeta[integration.integrationType as IntegrationType];
                return (
                  <Card key={integration.id}>
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className={`p-3 rounded-lg ${meta.color} text-white text-2xl`}>
                            {meta.icon}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h3 className="font-semibold">{meta.name}</h3>
                              {getStatusBadge(integration.status)}
                            </div>
                            <p className="text-sm text-muted-foreground">{integration.baseUrl || "Keine URL konfiguriert"}</p>
                            {integration.lastSyncAt && (
                              <p className="text-xs text-muted-foreground mt-1">
                                Letzte Synchronisation: {new Date(integration.lastSyncAt).toLocaleString("de-DE")}
                              </p>
                            )}
                            {integration.lastError && (
                              <p className="text-xs text-red-600 mt-1">{integration.lastError}</p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-muted-foreground">Auto-Sync</span>
                            <Switch
                              checked={integration.syncEnabled}
                              onCheckedChange={(v) => updateMutation.mutate({ id: integration.id, syncEnabled: v })}
                            />
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => testMutation.mutate({ id: integration.id })}
                            disabled={testMutation.isPending}
                          >
                            <RefreshCw className={`w-4 h-4 ${testMutation.isPending ? "animate-spin" : ""}`} />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-red-600"
                            onClick={() => deleteMutation.mutate({ id: integration.id })}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
