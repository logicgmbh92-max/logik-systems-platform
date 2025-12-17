import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import {
  Settings,
  Link2,
  CheckCircle,
  XCircle,
  Loader2,
  RefreshCw,
  Shield,
  Eye,
  EyeOff,
  ExternalLink,
  AlertTriangle,
} from "lucide-react";

// Integration logos as simple colored icons
const JiraIcon = () => (
  <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-white font-bold text-sm">J</div>
);
const ConfluenceIcon = () => (
  <div className="w-8 h-8 bg-blue-500 rounded flex items-center justify-center text-white font-bold text-sm">C</div>
);
const SharePointIcon = () => (
  <div className="w-8 h-8 bg-teal-600 rounded flex items-center justify-center text-white font-bold text-sm">S</div>
);

interface IntegrationConfig {
  baseUrl: string;
  email: string;
  apiToken: string;
  projectKey?: string;
  spaceKey?: string;
  siteId?: string;
}

export default function IntegrationSettings() {
  const [activeTab, setActiveTab] = useState("jira");
  const [showTokens, setShowTokens] = useState<Record<string, boolean>>({});
  const [testing, setTesting] = useState<Record<string, boolean>>({});
  
  // Jira config
  const [jiraConfig, setJiraConfig] = useState<IntegrationConfig>({
    baseUrl: "",
    email: "",
    apiToken: "",
    projectKey: "",
  });
  
  // Confluence config
  const [confluenceConfig, setConfluenceConfig] = useState<IntegrationConfig>({
    baseUrl: "",
    email: "",
    apiToken: "",
    spaceKey: "",
  });
  
  // SharePoint config
  const [sharePointConfig, setSharePointConfig] = useState<IntegrationConfig>({
    baseUrl: "",
    email: "",
    apiToken: "",
    siteId: "",
  });

  const saveIntegration = trpc.integrations.saveCredentials.useMutation({
    onSuccess: () => {
      toast.success("Credentials gespeichert", {
        description: "Die Integration wurde erfolgreich konfiguriert.",
      });
    },
    onError: (error) => {
      toast.error("Fehler beim Speichern", {
        description: error.message,
      });
    },
  });

  const testConnection = trpc.integrations.testConnection.useMutation({
    onSuccess: (data: { success: boolean; message?: string }) => {
      if (data.success) {
        toast.success("Verbindung erfolgreich", {
          description: data.message,
        });
      } else {
        toast.error("Verbindung fehlgeschlagen", {
          description: data.message,
        });
      }
    },
    onError: (error) => {
      toast.error("Verbindungstest fehlgeschlagen", {
        description: error.message,
      });
    },
  });

  const handleTestConnection = async (type: string) => {
    setTesting({ ...testing, [type]: true });
    try {
      const config = type === "jira" ? jiraConfig : type === "confluence" ? confluenceConfig : sharePointConfig;
      await testConnection.mutateAsync({
        type: type as "jira" | "confluence" | "sharepoint",
        baseUrl: config.baseUrl,
        email: config.email,
        apiToken: config.apiToken,
      });
    } finally {
      setTesting({ ...testing, [type]: false });
    }
  };

  const handleSaveCredentials = async (type: string) => {
    const config = type === "jira" ? jiraConfig : type === "confluence" ? confluenceConfig : sharePointConfig;
    await saveIntegration.mutateAsync({
      type: type as "jira" | "confluence" | "sharepoint",
      ...config,
    });
  };

  const toggleShowToken = (type: string) => {
    setShowTokens({ ...showTokens, [type]: !showTokens[type] });
  };

  const renderIntegrationForm = (
    type: string,
    config: IntegrationConfig,
    setConfig: (config: IntegrationConfig) => void,
    Icon: React.FC,
    title: string,
    description: string,
    docUrl: string,
    extraFields?: React.ReactNode
  ) => (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Icon />
            <div>
              <CardTitle>{title}</CardTitle>
              <CardDescription>{description}</CardDescription>
            </div>
          </div>
          <a
            href={docUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-blue-600 hover:underline flex items-center gap-1"
          >
            Dokumentation <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4">
          <div className="space-y-2">
            <Label htmlFor={`${type}-baseUrl`}>Base URL</Label>
            <Input
              id={`${type}-baseUrl`}
              placeholder={type === "jira" ? "https://your-domain.atlassian.net" : type === "confluence" ? "https://your-domain.atlassian.net/wiki" : "https://your-tenant.sharepoint.com"}
              value={config.baseUrl}
              onChange={(e) => setConfig({ ...config, baseUrl: e.target.value })}
            />
            <p className="text-xs text-muted-foreground">
              {type === "jira" && "Die URL Ihrer Jira Cloud-Instanz"}
              {type === "confluence" && "Die URL Ihrer Confluence Cloud-Instanz"}
              {type === "sharepoint" && "Die URL Ihres SharePoint-Tenants"}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor={`${type}-email`}>E-Mail / Benutzername</Label>
            <Input
              id={`${type}-email`}
              type="email"
              placeholder="admin@company.com"
              value={config.email}
              onChange={(e) => setConfig({ ...config, email: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor={`${type}-apiToken`}>API Token / Secret</Label>
            <div className="relative">
              <Input
                id={`${type}-apiToken`}
                type={showTokens[type] ? "text" : "password"}
                placeholder="••••••••••••••••"
                value={config.apiToken}
                onChange={(e) => setConfig({ ...config, apiToken: e.target.value })}
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => toggleShowToken(type)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
              >
                {showTokens[type] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-xs text-muted-foreground">
              {type === "jira" && "Erstellen Sie einen API-Token unter: Atlassian Account → Security → API tokens"}
              {type === "confluence" && "Verwenden Sie denselben API-Token wie für Jira"}
              {type === "sharepoint" && "Client Secret aus Azure AD App-Registrierung"}
            </p>
          </div>

          {extraFields}
        </div>

        <div className="flex items-center justify-between pt-4 border-t">
          <Button
            variant="outline"
            onClick={() => handleTestConnection(type)}
            disabled={testing[type] || !config.baseUrl || !config.apiToken}
          >
            {testing[type] ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Teste...
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4 mr-2" />
                Verbindung testen
              </>
            )}
          </Button>
          <Button
            onClick={() => handleSaveCredentials(type)}
            disabled={saveIntegration.isPending || !config.baseUrl || !config.apiToken}
          >
            {saveIntegration.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Speichern...
              </>
            ) : (
              <>
                <Shield className="w-4 h-4 mr-2" />
                Credentials speichern
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Settings className="w-6 h-6" />
            Integration-Einstellungen
          </h1>
          <p className="text-muted-foreground mt-1">
            Konfigurieren Sie die API-Credentials für externe Systeme
          </p>
        </div>

        {/* Security Notice */}
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="flex items-start gap-3 pt-4">
            <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5" />
            <div>
              <p className="font-medium text-amber-800">Sicherheitshinweis</p>
              <p className="text-sm text-amber-700">
                API-Tokens werden verschlüsselt gespeichert. Teilen Sie diese niemals mit Dritten.
                Verwenden Sie Tokens mit minimalen Berechtigungen.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Integration Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="jira" className="flex items-center gap-2">
              <JiraIcon />
              Jira
            </TabsTrigger>
            <TabsTrigger value="confluence" className="flex items-center gap-2">
              <ConfluenceIcon />
              Confluence
            </TabsTrigger>
            <TabsTrigger value="sharepoint" className="flex items-center gap-2">
              <SharePointIcon />
              SharePoint
            </TabsTrigger>
          </TabsList>

          <TabsContent value="jira" className="mt-4">
            {renderIntegrationForm(
              "jira",
              jiraConfig,
              setJiraConfig,
              JiraIcon,
              "Jira Integration",
              "Erstellen Sie automatisch Compliance-Aufgaben in Jira",
              "https://support.atlassian.com/atlassian-account/docs/manage-api-tokens-for-your-atlassian-account/",
              <div className="space-y-2">
                <Label htmlFor="jira-projectKey">Standard-Projekt (optional)</Label>
                <Input
                  id="jira-projectKey"
                  placeholder="COMP"
                  value={jiraConfig.projectKey}
                  onChange={(e) => setJiraConfig({ ...jiraConfig, projectKey: e.target.value })}
                />
                <p className="text-xs text-muted-foreground">
                  Der Projekt-Key, in dem Issues erstellt werden sollen
                </p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="confluence" className="mt-4">
            {renderIntegrationForm(
              "confluence",
              confluenceConfig,
              setConfluenceConfig,
              ConfluenceIcon,
              "Confluence Integration",
              "Synchronisieren Sie Compliance-Dokumentation mit Confluence",
              "https://support.atlassian.com/atlassian-account/docs/manage-api-tokens-for-your-atlassian-account/",
              <div className="space-y-2">
                <Label htmlFor="confluence-spaceKey">Standard-Space (optional)</Label>
                <Input
                  id="confluence-spaceKey"
                  placeholder="COMPLIANCE"
                  value={confluenceConfig.spaceKey}
                  onChange={(e) => setConfluenceConfig({ ...confluenceConfig, spaceKey: e.target.value })}
                />
                <p className="text-xs text-muted-foreground">
                  Der Space-Key, in dem Dokumentation erstellt werden soll
                </p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="sharepoint" className="mt-4">
            {renderIntegrationForm(
              "sharepoint",
              sharePointConfig,
              setSharePointConfig,
              SharePointIcon,
              "SharePoint Integration",
              "Verwalten Sie Compliance-Dokumente in SharePoint",
              "https://docs.microsoft.com/en-us/sharepoint/dev/sp-add-ins/register-sharepoint-add-ins",
              <div className="space-y-2">
                <Label htmlFor="sharepoint-siteId">Site ID (optional)</Label>
                <Input
                  id="sharepoint-siteId"
                  placeholder="your-site-id"
                  value={sharePointConfig.siteId}
                  onChange={(e) => setSharePointConfig({ ...sharePointConfig, siteId: e.target.value })}
                />
                <p className="text-xs text-muted-foreground">
                  Die Site-ID der SharePoint-Site für Dokumente
                </p>
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Quick Status */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Link2 className="w-5 h-5" />
              Verbindungsstatus
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-2">
                  <JiraIcon />
                  <span className="font-medium">Jira</span>
                </div>
                <Badge variant="outline" className="text-gray-500">
                  <XCircle className="w-3 h-3 mr-1" />
                  Nicht konfiguriert
                </Badge>
              </div>
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-2">
                  <ConfluenceIcon />
                  <span className="font-medium">Confluence</span>
                </div>
                <Badge variant="outline" className="text-gray-500">
                  <XCircle className="w-3 h-3 mr-1" />
                  Nicht konfiguriert
                </Badge>
              </div>
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-2">
                  <SharePointIcon />
                  <span className="font-medium">SharePoint</span>
                </div>
                <Badge variant="outline" className="text-gray-500">
                  <XCircle className="w-3 h-3 mr-1" />
                  Nicht konfiguriert
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
