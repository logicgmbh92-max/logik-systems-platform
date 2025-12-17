import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { 
  Code, 
  Copy, 
  Key, 
  Lock, 
  Server, 
  Zap,
  FileText,
  Shield,
  Activity,
  Brain,
  CheckCircle,
  ExternalLink
} from "lucide-react";

const API_BASE_URL = "https://api.logik-systems.com/v1";

const API_ENDPOINTS = [
  {
    category: "AI Systems",
    icon: Brain,
    endpoints: [
      {
        method: "GET",
        path: "/ai-systems",
        description: "List all registered AI systems",
        auth: true,
        example: `curl -X GET "${API_BASE_URL}/ai-systems" \\
  -H "Authorization: Bearer YOUR_API_KEY"`,
        response: `{
  "data": [
    {
      "id": 1,
      "name": "Customer Service Bot",
      "riskLevel": "limited",
      "complianceStatus": "compliant",
      "createdAt": "2025-01-15T10:30:00Z"
    }
  ],
  "total": 1,
  "page": 1
}`
      },
      {
        method: "POST",
        path: "/ai-systems",
        description: "Register a new AI system",
        auth: true,
        example: `curl -X POST "${API_BASE_URL}/ai-systems" \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "name": "Recommendation Engine",
    "description": "Product recommendation AI",
    "category": "recommendation",
    "purpose": "Personalize user experience"
  }'`,
        response: `{
  "id": 2,
  "name": "Recommendation Engine",
  "riskLevel": "minimal",
  "complianceStatus": "pending",
  "createdAt": "2025-01-15T14:22:00Z"
}`
      },
      {
        method: "GET",
        path: "/ai-systems/:id",
        description: "Get details of a specific AI system",
        auth: true,
        example: `curl -X GET "${API_BASE_URL}/ai-systems/1" \\
  -H "Authorization: Bearer YOUR_API_KEY"`,
        response: `{
  "id": 1,
  "name": "Customer Service Bot",
  "description": "AI chatbot for customer support",
  "riskLevel": "limited",
  "complianceStatus": "compliant",
  "requirements": [
    "Transparency obligation",
    "User notification"
  ],
  "lastAssessment": "2025-01-10T08:00:00Z"
}`
      }
    ]
  },
  {
    category: "Risk Assessment",
    icon: Shield,
    endpoints: [
      {
        method: "POST",
        path: "/risk-assessment",
        description: "Perform automated risk classification",
        auth: true,
        example: `curl -X POST "${API_BASE_URL}/risk-assessment" \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "aiSystemId": 1,
    "assessmentType": "full"
  }'`,
        response: `{
  "assessmentId": "ra_abc123",
  "riskLevel": "high",
  "confidence": 0.92,
  "requirements": [
    "Conformity assessment",
    "Technical documentation",
    "Human oversight measures"
  ],
  "recommendations": [
    "Implement bias testing",
    "Document training data"
  ],
  "euAiActArticles": ["Article 6", "Article 9", "Article 14"]
}`
      }
    ]
  },
  {
    category: "Compliance Reports",
    icon: FileText,
    endpoints: [
      {
        method: "POST",
        path: "/reports/generate",
        description: "Generate a compliance report",
        auth: true,
        example: `curl -X POST "${API_BASE_URL}/reports/generate" \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "aiSystemId": 1,
    "reportType": "audit-ready",
    "format": "pdf"
  }'`,
        response: `{
  "reportId": "rpt_xyz789",
  "status": "generating",
  "estimatedTime": 30,
  "downloadUrl": null
}`
      },
      {
        method: "GET",
        path: "/reports/:id",
        description: "Get report status and download URL",
        auth: true,
        example: `curl -X GET "${API_BASE_URL}/reports/rpt_xyz789" \\
  -H "Authorization: Bearer YOUR_API_KEY"`,
        response: `{
  "reportId": "rpt_xyz789",
  "status": "completed",
  "downloadUrl": "https://storage.logik-systems.com/reports/rpt_xyz789.pdf",
  "expiresAt": "2025-01-16T14:22:00Z"
}`
      }
    ]
  },
  {
    category: "Monitoring",
    icon: Activity,
    endpoints: [
      {
        method: "GET",
        path: "/monitoring/alerts",
        description: "Get compliance alerts and notifications",
        auth: true,
        example: `curl -X GET "${API_BASE_URL}/monitoring/alerts" \\
  -H "Authorization: Bearer YOUR_API_KEY"`,
        response: `{
  "alerts": [
    {
      "id": "alert_001",
      "type": "regulation_update",
      "severity": "high",
      "title": "New EU AI Act guidance published",
      "message": "European Commission released new guidance...",
      "createdAt": "2025-01-15T09:00:00Z"
    }
  ]
}`
      },
      {
        method: "POST",
        path: "/webhooks",
        description: "Register a webhook for real-time alerts",
        auth: true,
        example: `curl -X POST "${API_BASE_URL}/webhooks" \\
  -H "Authorization: Bearer YOUR_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "url": "https://your-server.com/webhook",
    "events": ["compliance.alert", "regulation.update"]
  }'`,
        response: `{
  "webhookId": "wh_abc123",
  "url": "https://your-server.com/webhook",
  "events": ["compliance.alert", "regulation.update"],
  "secret": "whsec_xxxxxxxxxxxxx",
  "status": "active"
}`
      }
    ]
  }
];

const CODE_EXAMPLES = {
  python: `import requests

API_KEY = "your_api_key_here"
BASE_URL = "https://api.logik-systems.com/v1"

headers = {
    "Authorization": f"Bearer {API_KEY}",
    "Content-Type": "application/json"
}

# List all AI systems
response = requests.get(f"{BASE_URL}/ai-systems", headers=headers)
systems = response.json()

# Perform risk assessment
assessment = requests.post(
    f"{BASE_URL}/risk-assessment",
    headers=headers,
    json={
        "aiSystemId": 1,
        "assessmentType": "full"
    }
)
print(assessment.json())`,

  javascript: `const API_KEY = 'your_api_key_here';
const BASE_URL = 'https://api.logik-systems.com/v1';

const headers = {
  'Authorization': \`Bearer \${API_KEY}\`,
  'Content-Type': 'application/json'
};

// List all AI systems
const systems = await fetch(\`\${BASE_URL}/ai-systems\`, { headers })
  .then(res => res.json());

// Perform risk assessment
const assessment = await fetch(\`\${BASE_URL}/risk-assessment\`, {
  method: 'POST',
  headers,
  body: JSON.stringify({
    aiSystemId: 1,
    assessmentType: 'full'
  })
}).then(res => res.json());

console.log(assessment);`,

  curl: `# Set your API key
export LOGIK_API_KEY="your_api_key_here"

# List all AI systems
curl -X GET "https://api.logik-systems.com/v1/ai-systems" \\
  -H "Authorization: Bearer $LOGIK_API_KEY"

# Perform risk assessment
curl -X POST "https://api.logik-systems.com/v1/risk-assessment" \\
  -H "Authorization: Bearer $LOGIK_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"aiSystemId": 1, "assessmentType": "full"}'`
};

export default function APIDocumentation() {
  const [selectedLanguage, setSelectedLanguage] = useState<"python" | "javascript" | "curl">("python");
  const [apiKey, setApiKey] = useState("");

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard!");
  };

  const generateApiKey = () => {
    const key = `lk_live_${Array.from({ length: 32 }, () => 
      "abcdefghijklmnopqrstuvwxyz0123456789"[Math.floor(Math.random() * 36)]
    ).join("")}`;
    setApiKey(key);
    toast.success("API key generated! Save it securely - it won't be shown again.");
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Code className="h-8 w-8 text-primary" />
            API Documentation
          </h1>
          <p className="text-muted-foreground mt-2">
            Integrate LOGIK SYSTEMS into your applications with our REST API
          </p>
        </div>

        {/* Quick Start */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-yellow-500" />
              Quick Start
            </CardTitle>
            <CardDescription>
              Get started with the LOGIK SYSTEMS API in minutes
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid md:grid-cols-3 gap-4">
              <div className="flex items-start gap-3 p-4 bg-muted/50 rounded-lg">
                <div className="bg-primary text-primary-foreground rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">1</div>
                <div>
                  <h4 className="font-semibold">Generate API Key</h4>
                  <p className="text-sm text-muted-foreground">Create a secure API key for authentication</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 bg-muted/50 rounded-lg">
                <div className="bg-primary text-primary-foreground rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">2</div>
                <div>
                  <h4 className="font-semibold">Make Your First Request</h4>
                  <p className="text-sm text-muted-foreground">Use the examples below to test the API</p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-4 bg-muted/50 rounded-lg">
                <div className="bg-primary text-primary-foreground rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">3</div>
                <div>
                  <h4 className="font-semibold">Integrate</h4>
                  <p className="text-sm text-muted-foreground">Build compliance automation into your workflow</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* API Key Management */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Key className="h-5 w-5" />
              API Key
            </CardTitle>
            <CardDescription>
              Your API key is used to authenticate requests
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input 
                type="password" 
                value={apiKey || "••••••••••••••••••••••••••••••••"} 
                readOnly 
                className="font-mono"
              />
              <Button variant="outline" onClick={() => copyToClipboard(apiKey || "")}>
                <Copy className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex gap-2">
              <Button onClick={generateApiKey}>
                <Key className="h-4 w-4 mr-2" />
                Generate New API Key
              </Button>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Lock className="h-4 w-4" />
              Keep your API key secure. Never share it publicly or commit it to version control.
            </div>
          </CardContent>
        </Card>

        {/* Code Examples */}
        <Card>
          <CardHeader>
            <CardTitle>Code Examples</CardTitle>
            <CardDescription>
              Quick start examples in popular languages
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={selectedLanguage} onValueChange={(v) => setSelectedLanguage(v as any)}>
              <TabsList>
                <TabsTrigger value="python">Python</TabsTrigger>
                <TabsTrigger value="javascript">JavaScript</TabsTrigger>
                <TabsTrigger value="curl">cURL</TabsTrigger>
              </TabsList>
              <TabsContent value={selectedLanguage} className="mt-4">
                <div className="relative">
                  <pre className="bg-zinc-950 text-zinc-100 p-4 rounded-lg overflow-x-auto text-sm">
                    <code>{CODE_EXAMPLES[selectedLanguage]}</code>
                  </pre>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="absolute top-2 right-2"
                    onClick={() => copyToClipboard(CODE_EXAMPLES[selectedLanguage])}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* API Endpoints */}
        <div className="space-y-6">
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Server className="h-6 w-6" />
            API Endpoints
          </h2>

          {API_ENDPOINTS.map((category) => (
            <Card key={category.category}>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <category.icon className="h-5 w-5 text-primary" />
                  {category.category}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {category.endpoints.map((endpoint, idx) => (
                  <div key={idx} className="border rounded-lg p-4 space-y-4">
                    <div className="flex items-center gap-3">
                      <Badge variant={endpoint.method === "GET" ? "secondary" : "default"}>
                        {endpoint.method}
                      </Badge>
                      <code className="text-sm font-mono bg-muted px-2 py-1 rounded">
                        {endpoint.path}
                      </code>
                      {endpoint.auth && (
                        <Badge variant="outline" className="text-xs">
                          <Lock className="h-3 w-3 mr-1" />
                          Auth Required
                        </Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground">{endpoint.description}</p>
                    
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <h4 className="text-sm font-semibold mb-2">Request</h4>
                        <div className="relative">
                          <pre className="bg-zinc-950 text-zinc-100 p-3 rounded-lg overflow-x-auto text-xs">
                            <code>{endpoint.example}</code>
                          </pre>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="absolute top-1 right-1 h-6 w-6 p-0"
                            onClick={() => copyToClipboard(endpoint.example)}
                          >
                            <Copy className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold mb-2">Response</h4>
                        <pre className="bg-zinc-950 text-zinc-100 p-3 rounded-lg overflow-x-auto text-xs">
                          <code>{endpoint.response}</code>
                        </pre>
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Rate Limits */}
        <Card>
          <CardHeader>
            <CardTitle>Rate Limits</CardTitle>
            <CardDescription>
              API rate limits by subscription tier
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4">Plan</th>
                    <th className="text-left py-3 px-4">Requests/min</th>
                    <th className="text-left py-3 px-4">Requests/day</th>
                    <th className="text-left py-3 px-4">Concurrent</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b">
                    <td className="py-3 px-4 font-medium">Starter</td>
                    <td className="py-3 px-4">60</td>
                    <td className="py-3 px-4">1,000</td>
                    <td className="py-3 px-4">5</td>
                  </tr>
                  <tr className="border-b">
                    <td className="py-3 px-4 font-medium">Professional</td>
                    <td className="py-3 px-4">300</td>
                    <td className="py-3 px-4">10,000</td>
                    <td className="py-3 px-4">20</td>
                  </tr>
                  <tr className="border-b">
                    <td className="py-3 px-4 font-medium">Enterprise</td>
                    <td className="py-3 px-4">1,000</td>
                    <td className="py-3 px-4">100,000</td>
                    <td className="py-3 px-4">50</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-medium">Ultimate</td>
                    <td className="py-3 px-4">Unlimited</td>
                    <td className="py-3 px-4">Unlimited</td>
                    <td className="py-3 px-4">Unlimited</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Support */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              Need Help?
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-4">
              <Button variant="outline" asChild>
                <a href="mailto:api-support@logik-systems.com">
                  Contact API Support
                </a>
              </Button>
              <Button variant="outline" asChild>
                <a href="https://github.com/logik-systems/api-examples" target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Example Projects
                </a>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
