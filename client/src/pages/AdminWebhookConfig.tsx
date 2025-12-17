import { useState, useEffect } from 'react';
import { trpc } from '@/lib/trpc';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { 
  Bell, Slack, MessageSquare, CheckCircle, XCircle, 
  Send, Settings, AlertTriangle, TrendingUp, CreditCard,
  UserPlus, UserMinus, Target, RefreshCw
} from 'lucide-react';

const ALERT_TYPES = [
  { id: 'churn_high_risk', label: 'Hohes Kündigungsrisiko', icon: AlertTriangle, color: 'text-red-500' },
  { id: 'churn_medium_risk', label: 'Mittleres Kündigungsrisiko', icon: AlertTriangle, color: 'text-orange-500' },
  { id: 'upsell_opportunity', label: 'Upsell-Opportunity', icon: TrendingUp, color: 'text-green-500' },
  { id: 'payment_failed', label: 'Zahlungsfehler', icon: CreditCard, color: 'text-red-500' },
  { id: 'revenue_milestone', label: 'Revenue-Meilenstein', icon: Target, color: 'text-blue-500' },
  { id: 'new_subscription', label: 'Neue Subscription', icon: UserPlus, color: 'text-green-500' },
  { id: 'subscription_cancelled', label: 'Kündigung', icon: UserMinus, color: 'text-red-500' },
];

export default function AdminWebhookConfig() {
  const [slackEnabled, setSlackEnabled] = useState(false);
  const [slackUrl, setSlackUrl] = useState('');
  const [slackAlertTypes, setSlackAlertTypes] = useState<string[]>([]);
  
  const [teamsEnabled, setTeamsEnabled] = useState(false);
  const [teamsUrl, setTeamsUrl] = useState('');
  const [teamsAlertTypes, setTeamsAlertTypes] = useState<string[]>([]);

  const [testingSlack, setTestingSlack] = useState(false);
  const [testingTeams, setTestingTeams] = useState(false);

  // Fetch current config
  const { data: config, refetch } = trpc.webhookAlerts.getConfig.useQuery();

  // Update config mutation
  const updateConfig = trpc.webhookAlerts.updateConfig.useMutation({
    onSuccess: () => {
      toast.success('Webhook-Konfiguration gespeichert');
      refetch();
    },
    onError: (error) => {
      toast.error(`Fehler: ${error.message}`);
    },
  });

  // Test webhook mutation
  const testWebhook = trpc.webhookAlerts.testWebhook.useMutation({
    onSuccess: (result) => {
      if (result.success) {
        toast.success('Test-Nachricht erfolgreich gesendet!');
      } else {
        toast.error(`Test fehlgeschlagen: ${result.error}`);
      }
    },
    onError: (error) => {
      toast.error(`Fehler: ${error.message}`);
    },
  });

  // Load config into state
  useEffect(() => {
    if (config) {
      setSlackEnabled(config.slack.enabled);
      setSlackUrl(config.slack.webhookUrl);
      setSlackAlertTypes(config.slack.alertTypes);
      setTeamsEnabled(config.teams.enabled);
      setTeamsUrl(config.teams.webhookUrl);
      setTeamsAlertTypes(config.teams.alertTypes);
    }
  }, [config]);

  const handleSaveSlack = () => {
    updateConfig.mutate({
      slack: {
        enabled: slackEnabled,
        webhookUrl: slackUrl,
        alertTypes: slackAlertTypes,
      },
    });
  };

  const handleSaveTeams = () => {
    updateConfig.mutate({
      teams: {
        enabled: teamsEnabled,
        webhookUrl: teamsUrl,
        alertTypes: teamsAlertTypes,
      },
    });
  };

  const handleTestSlack = async () => {
    if (!slackUrl) {
      toast.error('Bitte Slack Webhook URL eingeben');
      return;
    }
    setTestingSlack(true);
    await testWebhook.mutateAsync({ platform: 'slack', webhookUrl: slackUrl });
    setTestingSlack(false);
  };

  const handleTestTeams = async () => {
    if (!teamsUrl) {
      toast.error('Bitte Teams Webhook URL eingeben');
      return;
    }
    setTestingTeams(true);
    await testWebhook.mutateAsync({ platform: 'teams', webhookUrl: teamsUrl });
    setTestingTeams(false);
  };

  const toggleSlackAlertType = (type: string) => {
    setSlackAlertTypes(prev => 
      prev.includes(type) 
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  };

  const toggleTeamsAlertType = (type: string) => {
    setTeamsAlertTypes(prev => 
      prev.includes(type) 
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Bell className="h-8 w-8 text-blue-500" />
              Webhook-Konfiguration
            </h1>
            <p className="text-muted-foreground mt-1">
              Konfigurieren Sie Slack und Microsoft Teams für Echtzeit-Alerts
            </p>
          </div>
        </div>

        {/* Status Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <Slack className="h-6 w-6 text-purple-600" />
                  </div>
                  <div>
                    <p className="font-semibold">Slack</p>
                    <p className="text-sm text-muted-foreground">
                      {slackAlertTypes.length} Alert-Typen aktiv
                    </p>
                  </div>
                </div>
                <Badge variant={slackEnabled ? 'default' : 'secondary'}>
                  {slackEnabled ? 'Aktiv' : 'Inaktiv'}
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <MessageSquare className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-semibold">Microsoft Teams</p>
                    <p className="text-sm text-muted-foreground">
                      {teamsAlertTypes.length} Alert-Typen aktiv
                    </p>
                  </div>
                </div>
                <Badge variant={teamsEnabled ? 'default' : 'secondary'}>
                  {teamsEnabled ? 'Aktiv' : 'Inaktiv'}
                </Badge>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Configuration Tabs */}
        <Tabs defaultValue="slack" className="space-y-4">
          <TabsList>
            <TabsTrigger value="slack" className="flex items-center gap-2">
              <Slack className="h-4 w-4" />
              Slack
            </TabsTrigger>
            <TabsTrigger value="teams" className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              Microsoft Teams
            </TabsTrigger>
          </TabsList>

          {/* Slack Configuration */}
          <TabsContent value="slack">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Slack className="h-5 w-5" />
                  Slack-Integration
                </CardTitle>
                <CardDescription>
                  Erhalten Sie Echtzeit-Alerts in Ihrem Slack-Workspace
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Enable Switch */}
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="slack-enabled">Slack-Alerts aktivieren</Label>
                    <p className="text-sm text-muted-foreground">
                      Aktiviert die Benachrichtigungen an Slack
                    </p>
                  </div>
                  <Switch
                    id="slack-enabled"
                    checked={slackEnabled}
                    onCheckedChange={setSlackEnabled}
                  />
                </div>

                {/* Webhook URL */}
                <div className="space-y-2">
                  <Label htmlFor="slack-url">Webhook URL</Label>
                  <div className="flex gap-2">
                    <Input
                      id="slack-url"
                      placeholder="https://hooks.slack.com/services/..."
                      value={slackUrl}
                      onChange={(e) => setSlackUrl(e.target.value)}
                      className="flex-1"
                    />
                    <Button 
                      variant="outline" 
                      onClick={handleTestSlack}
                      disabled={testingSlack || !slackUrl}
                    >
                      {testingSlack ? (
                        <RefreshCw className="h-4 w-4 animate-spin" />
                      ) : (
                        <Send className="h-4 w-4" />
                      )}
                      <span className="ml-2">Test</span>
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Erstellen Sie einen Incoming Webhook in Slack unter Apps → Incoming Webhooks
                  </p>
                </div>

                {/* Alert Types */}
                <div className="space-y-3">
                  <Label>Alert-Typen</Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {ALERT_TYPES.map((type) => (
                      <div
                        key={type.id}
                        className={`flex items-center space-x-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                          slackAlertTypes.includes(type.id)
                            ? 'bg-primary/5 border-primary'
                            : 'hover:bg-muted/50'
                        }`}
                        onClick={() => toggleSlackAlertType(type.id)}
                      >
                        <Checkbox
                          checked={slackAlertTypes.includes(type.id)}
                          onCheckedChange={() => toggleSlackAlertType(type.id)}
                        />
                        <type.icon className={`h-4 w-4 ${type.color}`} />
                        <span className="text-sm">{type.label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Save Button */}
                <Button onClick={handleSaveSlack} className="w-full">
                  <Settings className="h-4 w-4 mr-2" />
                  Slack-Konfiguration speichern
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Teams Configuration */}
          <TabsContent value="teams">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  Microsoft Teams-Integration
                </CardTitle>
                <CardDescription>
                  Erhalten Sie Echtzeit-Alerts in Ihrem Teams-Kanal
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Enable Switch */}
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="teams-enabled">Teams-Alerts aktivieren</Label>
                    <p className="text-sm text-muted-foreground">
                      Aktiviert die Benachrichtigungen an Microsoft Teams
                    </p>
                  </div>
                  <Switch
                    id="teams-enabled"
                    checked={teamsEnabled}
                    onCheckedChange={setTeamsEnabled}
                  />
                </div>

                {/* Webhook URL */}
                <div className="space-y-2">
                  <Label htmlFor="teams-url">Webhook URL</Label>
                  <div className="flex gap-2">
                    <Input
                      id="teams-url"
                      placeholder="https://outlook.office.com/webhook/..."
                      value={teamsUrl}
                      onChange={(e) => setTeamsUrl(e.target.value)}
                      className="flex-1"
                    />
                    <Button 
                      variant="outline" 
                      onClick={handleTestTeams}
                      disabled={testingTeams || !teamsUrl}
                    >
                      {testingTeams ? (
                        <RefreshCw className="h-4 w-4 animate-spin" />
                      ) : (
                        <Send className="h-4 w-4" />
                      )}
                      <span className="ml-2">Test</span>
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Erstellen Sie einen Incoming Webhook in Teams unter Kanal → Connectors → Incoming Webhook
                  </p>
                </div>

                {/* Alert Types */}
                <div className="space-y-3">
                  <Label>Alert-Typen</Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {ALERT_TYPES.map((type) => (
                      <div
                        key={type.id}
                        className={`flex items-center space-x-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                          teamsAlertTypes.includes(type.id)
                            ? 'bg-primary/5 border-primary'
                            : 'hover:bg-muted/50'
                        }`}
                        onClick={() => toggleTeamsAlertType(type.id)}
                      >
                        <Checkbox
                          checked={teamsAlertTypes.includes(type.id)}
                          onCheckedChange={() => toggleTeamsAlertType(type.id)}
                        />
                        <type.icon className={`h-4 w-4 ${type.color}`} />
                        <span className="text-sm">{type.label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Save Button */}
                <Button onClick={handleSaveTeams} className="w-full">
                  <Settings className="h-4 w-4 mr-2" />
                  Teams-Konfiguration speichern
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Setup Guide */}
        <Card>
          <CardHeader>
            <CardTitle>Einrichtungsanleitung</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold flex items-center gap-2 mb-2">
                  <Slack className="h-4 w-4" />
                  Slack Webhook erstellen
                </h4>
                <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
                  <li>Öffnen Sie Slack und gehen Sie zu Apps</li>
                  <li>Suchen Sie nach "Incoming Webhooks"</li>
                  <li>Klicken Sie auf "Add to Slack"</li>
                  <li>Wählen Sie den Ziel-Kanal</li>
                  <li>Kopieren Sie die Webhook URL</li>
                </ol>
              </div>
              <div>
                <h4 className="font-semibold flex items-center gap-2 mb-2">
                  <MessageSquare className="h-4 w-4" />
                  Teams Webhook erstellen
                </h4>
                <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
                  <li>Öffnen Sie den gewünschten Teams-Kanal</li>
                  <li>Klicken Sie auf "..." → "Connectors"</li>
                  <li>Suchen Sie "Incoming Webhook"</li>
                  <li>Klicken Sie auf "Configure"</li>
                  <li>Geben Sie einen Namen ein und kopieren Sie die URL</li>
                </ol>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
