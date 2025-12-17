import { useState } from 'react';
import { trpc } from '@/lib/trpc';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle2, XCircle, Loader2, Key, Database, BarChart3, Search, MessageSquare } from 'lucide-react';
import { toast } from 'sonner';

interface Credential {
  name: string;
  key: string;
  value: string;
  description: string;
  placeholder: string;
  icon: any;
  testEndpoint?: string;
}

const credentialGroups = {
  'search-console': {
    title: 'Google Search Console',
    description: 'Connect to Google Search Console API for SEO data',
    icon: Search,
    credentials: [
      {
        name: 'API Key',
        key: 'GOOGLE_SEARCH_CONSOLE_API_KEY',
        value: '',
        description: 'Your Google Cloud API key with Search Console API enabled',
        placeholder: 'AIzaSy...',
        icon: Key,
      },
      {
        name: 'Property URL',
        key: 'GOOGLE_SEARCH_CONSOLE_PROPERTY',
        value: '',
        description: 'Your verified Search Console property (e.g., https://www.logik-systems.com)',
        placeholder: 'https://www.logik-systems.com',
        icon: Search,
      },
    ],
  },
  'crm': {
    title: 'CRM Integration',
    description: 'Connect to HubSpot or Pipedrive for customer data',
    icon: Database,
    credentials: [
      {
        name: 'CRM Type',
        key: 'CRM_TYPE',
        value: '',
        description: 'Choose your CRM system (hubspot or pipedrive)',
        placeholder: 'hubspot',
        icon: Database,
      },
      {
        name: 'API Key',
        key: 'CRM_API_KEY',
        value: '',
        description: 'Your CRM API key or access token',
        placeholder: 'pat-na1-...',
        icon: Key,
      },
    ],
  },
  'analytics': {
    title: 'Analytics Integration',
    description: 'Connect to Google Analytics 4 for traffic data',
    icon: BarChart3,
    credentials: [
      {
        name: 'Property ID',
        key: 'GA4_PROPERTY_ID',
        value: '',
        description: 'Your GA4 property ID (e.g., 123456789)',
        placeholder: '123456789',
        icon: BarChart3,
      },
      {
        name: 'Service Account JSON',
        key: 'GA4_SERVICE_ACCOUNT_JSON',
        value: '',
        description: 'Your GA4 service account credentials (JSON format)',
        placeholder: '{"type":"service_account",...}',
        icon: Key,
      },
    ],
  },
};

export function APICredentialsSettings() {
  const [activeTab, setActiveTab] = useState('search-console');
  const [credentials, setCredentials] = useState<Record<string, Record<string, string>>>({
    'search-console': {},
    'crm': {},
    'analytics': {},
  });
  const [testing, setTesting] = useState<Record<string, boolean>>({});
  const [testResults, setTestResults] = useState<Record<string, { success: boolean; message: string }>>({});

  const saveCredentialsMutation = trpc.apiCredentials.saveCredentials.useMutation({
    onSuccess: (data) => {
      toast.success(`${data.group} credentials saved successfully`);
    },
    onError: (error) => {
      toast.error(`Failed to save credentials: ${error.message}`);
    },
  });

  const testCredentialsMutation = trpc.apiCredentials.testCredentials.useMutation({
    onSuccess: (data: any, variables: any) => {
      setTestResults(prev => ({
        ...prev,
        [variables.group]: { success: data.success, message: data.message },
      }));
      setTesting(prev => ({ ...prev, [variables.group]: false }));
      
      if (data.success) {
        toast.success(`${variables.group} connection successful!`);
      } else {
        toast.error(`${variables.group} connection failed: ${data.message}`);
      }
    },
    onError: (error: any, variables: any) => {
      setTestResults(prev => ({
        ...prev,
        [variables.group]: { success: false, message: error.message },
      }));
      setTesting(prev => ({ ...prev, [variables.group]: false }));
      toast.error(`Test failed: ${error.message}`);
    },
  });

  const handleInputChange = (group: string, key: string, value: string) => {
    setCredentials(prev => ({
      ...prev,
      [group]: {
        ...prev[group],
        [key]: value,
      },
    }));
  };

  const handleSave = (group: string) => {
    const groupCredentials = credentials[group];
    saveCredentialsMutation.mutate({ group, credentials: groupCredentials });
  };

  const handleTest = (group: string) => {
    const groupCredentials = credentials[group];
    setTesting(prev => ({ ...prev, [group]: true }));
    testCredentialsMutation.mutate({ group, credentials: groupCredentials });
  };

  return (
    <div className="container mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">API Credentials Configuration</h1>
        <p className="text-muted-foreground">
          Configure API credentials for real data source integrations. All credentials are encrypted and stored securely.
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          {Object.entries(credentialGroups).map(([key, group]) => {
            const Icon = group.icon;
            return (
              <TabsTrigger key={key} value={key} className="flex items-center gap-2">
                <Icon className="h-4 w-4" />
                {group.title}
              </TabsTrigger>
            );
          })}
        </TabsList>

        {Object.entries(credentialGroups).map(([groupKey, group]) => (
          <TabsContent key={groupKey} value={groupKey}>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <group.icon className="h-5 w-5" />
                  {group.title}
                </CardTitle>
                <CardDescription>{group.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {group.credentials.map((credential) => (
                  <div key={credential.key} className="space-y-2">
                    <Label htmlFor={credential.key} className="flex items-center gap-2">
                      <credential.icon className="h-4 w-4" />
                      {credential.name}
                    </Label>
                    <Input
                      id={credential.key}
                      type={credential.key.includes('JSON') ? 'textarea' : 'text'}
                      placeholder={credential.placeholder}
                      value={credentials[groupKey]?.[credential.key] || ''}
                      onChange={(e) => handleInputChange(groupKey, credential.key, e.target.value)}
                      className={credential.key.includes('JSON') ? 'font-mono text-sm' : ''}
                    />
                    <p className="text-sm text-muted-foreground">{credential.description}</p>
                  </div>
                ))}

                {testResults[groupKey] && (
                  <Alert variant={testResults[groupKey].success ? 'default' : 'destructive'}>
                    {testResults[groupKey].success ? (
                      <CheckCircle2 className="h-4 w-4" />
                    ) : (
                      <XCircle className="h-4 w-4" />
                    )}
                    <AlertDescription>{testResults[groupKey].message}</AlertDescription>
                  </Alert>
                )}

                <div className="flex gap-2 pt-4">
                  <Button
                    onClick={() => handleSave(groupKey)}
                    disabled={saveCredentialsMutation.isPending}
                  >
                    {saveCredentialsMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Saving...
                      </>
                    ) : (
                      'Save Credentials'
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => handleTest(groupKey)}
                    disabled={testing[groupKey]}
                  >
                    {testing[groupKey] ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Testing...
                      </>
                    ) : (
                      'Test Connection'
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Setup Guide</CardTitle>
          <CardDescription>How to obtain API credentials for each service</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2">Google Search Console</h3>
            <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
              <li>Go to Google Cloud Console and create a new project</li>
              <li>Enable the Search Console API</li>
              <li>Create an API key in Credentials section</li>
              <li>Verify your website property in Search Console</li>
            </ol>
          </div>
          <div>
            <h3 className="font-semibold mb-2">CRM Integration (HubSpot/Pipedrive)</h3>
            <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
              <li>Log in to your CRM account</li>
              <li>Navigate to Settings → Integrations → API</li>
              <li>Generate a new API key or access token</li>
              <li>Copy the token and paste it here</li>
            </ol>
          </div>
          <div>
            <h3 className="font-semibold mb-2">Google Analytics 4</h3>
            <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
              <li>Go to Google Cloud Console</li>
              <li>Create a service account with Analytics Viewer role</li>
              <li>Download the JSON key file</li>
              <li>Copy the entire JSON content and paste it here</li>
            </ol>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
