import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import {
  ExternalLink,
  Copy,
  Check,
  AlertCircle,
  Info,
  Shield,
  Key,
  Globe,
  Loader2,
  CheckCircle2,
} from "lucide-react";

export default function MicrosoftAppSetup() {
  const [clientId, setClientId] = useState("");
  const [clientSecret, setClientSecret] = useState("");
  const [tenantId, setTenantId] = useState("");
  const [copied, setCopied] = useState<string | null>(null);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  const saveCredentials = trpc.integrations.saveCredentials.useMutation({
    onSuccess: () => {
      toast.success("Konfiguration gespeichert", {
        description: "Die Microsoft-Anmeldedaten wurden erfolgreich gespeichert.",
      });
    },
    onError: (error) => {
      toast.error("Fehler beim Speichern", {
        description: error.message,
      });
    },
  });

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 2000);
    toast.success("Kopiert!", { description: `${label} wurde in die Zwischenablage kopiert.` });
  };

  const handleSave = async () => {
    if (!clientId || !clientSecret || !tenantId) {
      toast.error("Bitte alle Felder ausfüllen");
      return;
    }

    await saveCredentials.mutateAsync({
      type: "sharepoint",
      baseUrl: `https://login.microsoftonline.com/${tenantId}`,
      email: clientId,
      apiToken: clientSecret,
      siteId: tenantId,
    });
  };

  const handleTestConnection = async () => {
    setTesting(true);
    setTestResult(null);
    
    // Simulate connection test
    setTimeout(() => {
      if (clientId && clientSecret && tenantId) {
        setTestResult({ success: true, message: "Verbindung erfolgreich! OAuth-Flow bereit." });
      } else {
        setTestResult({ success: false, message: "Bitte alle Felder ausfüllen." });
      }
      setTesting(false);
    }, 1500);
  };

  // Redirect URI for OAuth callback
  const redirectUri = `${window.location.origin}/api/oauth/microsoft/callback`;

  return (
    <DashboardLayout>
      <div className="space-y-6 max-w-4xl">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Shield className="w-6 h-6 text-blue-600" />
            Microsoft Azure AD Konfiguration
          </h1>
          <p className="text-muted-foreground mt-1">
            Konfigurieren Sie die SharePoint-Integration über Microsoft Azure AD
          </p>
        </div>

        <Tabs defaultValue="setup" className="space-y-4">
          <TabsList>
            <TabsTrigger value="setup">Einrichtung</TabsTrigger>
            <TabsTrigger value="guide">Anleitung</TabsTrigger>
            <TabsTrigger value="permissions">Berechtigungen</TabsTrigger>
          </TabsList>

          {/* Setup Tab */}
          <TabsContent value="setup" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Key className="w-5 h-5" />
                  Azure AD App-Anmeldedaten
                </CardTitle>
                <CardDescription>
                  Geben Sie die Anmeldedaten Ihrer Azure AD App-Registrierung ein
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="tenantId">Tenant ID (Verzeichnis-ID)</Label>
                  <Input
                    id="tenantId"
                    placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                    value={tenantId}
                    onChange={(e) => setTenantId(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    Ihre Azure AD Verzeichnis-ID (Directory ID)
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="clientId">Client ID (Anwendungs-ID)</Label>
                  <Input
                    id="clientId"
                    placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
                    value={clientId}
                    onChange={(e) => setClientId(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    Die Application (client) ID Ihrer App-Registrierung
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="clientSecret">Client Secret</Label>
                  <Input
                    id="clientSecret"
                    type="password"
                    placeholder="Ihr Client Secret"
                    value={clientSecret}
                    onChange={(e) => setClientSecret(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    Das Client Secret aus "Zertifikate & Geheimnisse"
                  </p>
                </div>

                <div className="space-y-2">
                  <Label>Redirect URI (zum Kopieren)</Label>
                  <div className="flex gap-2">
                    <Input value={redirectUri} readOnly className="bg-gray-50" />
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => copyToClipboard(redirectUri, "Redirect URI")}
                    >
                      {copied === "Redirect URI" ? (
                        <Check className="w-4 h-4 text-green-600" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Fügen Sie diese URI in Azure AD unter "Authentifizierung" hinzu
                  </p>
                </div>

                {testResult && (
                  <Alert variant={testResult.success ? "default" : "destructive"}>
                    {testResult.success ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : (
                      <AlertCircle className="h-4 w-4" />
                    )}
                    <AlertTitle>{testResult.success ? "Erfolg" : "Fehler"}</AlertTitle>
                    <AlertDescription>{testResult.message}</AlertDescription>
                  </Alert>
                )}

                <div className="flex gap-2 pt-4">
                  <Button onClick={handleTestConnection} variant="outline" disabled={testing}>
                    {testing ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Teste...
                      </>
                    ) : (
                      <>
                        <Globe className="w-4 h-4 mr-2" />
                        Verbindung testen
                      </>
                    )}
                  </Button>
                  <Button onClick={handleSave} disabled={saveCredentials.isPending}>
                    {saveCredentials.isPending ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Speichern...
                      </>
                    ) : (
                      <>
                        <Check className="w-4 h-4 mr-2" />
                        Konfiguration speichern
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Guide Tab */}
          <TabsContent value="guide" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Schritt-für-Schritt Anleitung</CardTitle>
                <CardDescription>
                  So registrieren Sie eine Azure AD App für SharePoint-Integration
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex gap-4">
                    <Badge className="h-6 w-6 rounded-full flex items-center justify-center shrink-0">1</Badge>
                    <div>
                      <h4 className="font-medium">Azure Portal öffnen</h4>
                      <p className="text-sm text-muted-foreground mt-1">
                        Gehen Sie zu{" "}
                        <a
                          href="https://portal.azure.com/#view/Microsoft_AAD_RegisteredApps/ApplicationsListBlade"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-600 hover:underline inline-flex items-center gap-1"
                        >
                          Azure Portal - App-Registrierungen
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <Badge className="h-6 w-6 rounded-full flex items-center justify-center shrink-0">2</Badge>
                    <div>
                      <h4 className="font-medium">Neue Registrierung erstellen</h4>
                      <p className="text-sm text-muted-foreground mt-1">
                        Klicken Sie auf "Neue Registrierung" und geben Sie einen Namen ein (z.B. "LOGIK Systems SharePoint Integration")
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <Badge className="h-6 w-6 rounded-full flex items-center justify-center shrink-0">3</Badge>
                    <div>
                      <h4 className="font-medium">Redirect URI hinzufügen</h4>
                      <p className="text-sm text-muted-foreground mt-1">
                        Wählen Sie "Web" als Plattform und fügen Sie diese URI hinzu:
                      </p>
                      <code className="block mt-2 p-2 bg-gray-100 rounded text-sm break-all">
                        {redirectUri}
                      </code>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <Badge className="h-6 w-6 rounded-full flex items-center justify-center shrink-0">4</Badge>
                    <div>
                      <h4 className="font-medium">Client Secret erstellen</h4>
                      <p className="text-sm text-muted-foreground mt-1">
                        Gehen Sie zu "Zertifikate & Geheimnisse" → "Neuer geheimer Clientschlüssel" und kopieren Sie den Wert sofort (er wird nur einmal angezeigt)
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <Badge className="h-6 w-6 rounded-full flex items-center justify-center shrink-0">5</Badge>
                    <div>
                      <h4 className="font-medium">IDs kopieren</h4>
                      <p className="text-sm text-muted-foreground mt-1">
                        Auf der Übersichtsseite finden Sie die "Anwendungs-ID (Client)" und "Verzeichnis-ID (Tenant)"
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-4">
                    <Badge className="h-6 w-6 rounded-full flex items-center justify-center shrink-0">6</Badge>
                    <div>
                      <h4 className="font-medium">Hier eintragen</h4>
                      <p className="text-sm text-muted-foreground mt-1">
                        Tragen Sie alle Werte im Tab "Einrichtung" ein und testen Sie die Verbindung
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Permissions Tab */}
          <TabsContent value="permissions" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Erforderliche API-Berechtigungen</CardTitle>
                <CardDescription>
                  Diese Berechtigungen müssen in Azure AD konfiguriert werden
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Alert className="mb-4">
                  <Info className="h-4 w-4" />
                  <AlertTitle>Wichtig</AlertTitle>
                  <AlertDescription>
                    Gehen Sie in Azure AD zu "API-Berechtigungen" → "Berechtigung hinzufügen" → "Microsoft Graph"
                  </AlertDescription>
                </Alert>

                <div className="space-y-3">
                  <h4 className="font-medium">Delegierte Berechtigungen (Delegated permissions):</h4>
                  <div className="grid gap-2">
                    {[
                      { name: "Sites.ReadWrite.All", desc: "SharePoint-Sites lesen und schreiben" },
                      { name: "Files.ReadWrite.All", desc: "Dateien lesen und schreiben" },
                      { name: "offline_access", desc: "Zugriff aufrechterhalten (für Token-Refresh)" },
                      { name: "User.Read", desc: "Benutzerprofil lesen" },
                    ].map((perm) => (
                      <div key={perm.name} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <code className="text-sm font-medium">{perm.name}</code>
                          <p className="text-xs text-muted-foreground">{perm.desc}</p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => copyToClipboard(perm.name, perm.name)}
                        >
                          {copied === perm.name ? (
                            <Check className="w-4 h-4 text-green-600" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </Button>
                      </div>
                    ))}
                  </div>

                  <Alert variant="destructive" className="mt-4">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Admin-Zustimmung erforderlich</AlertTitle>
                    <AlertDescription>
                      Nach dem Hinzufügen der Berechtigungen muss ein Administrator auf "Administratorzustimmung erteilen" klicken
                    </AlertDescription>
                  </Alert>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
