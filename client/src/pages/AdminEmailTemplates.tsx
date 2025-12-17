import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Mail, Eye, Send, Plus, Trash2, Check, Edit } from "lucide-react";

type EmailTemplateType =
  | "regulation_update"
  | "compliance_alert"
  | "risk_level_change"
  | "subscription_confirmation"
  | "subscription_cancelled"
  | "payment_success"
  | "payment_failed"
  | "agi_insight"
  | "welcome"
  | "onboarding_complete";

const TEMPLATE_TYPE_LABELS: Record<EmailTemplateType, string> = {
  regulation_update: "Regulierungs-Update",
  compliance_alert: "Compliance-Alarm",
  risk_level_change: "Risikostufen-Änderung",
  subscription_confirmation: "Abo-Bestätigung",
  subscription_cancelled: "Abo-Kündigung",
  payment_success: "Zahlung erfolgreich",
  payment_failed: "Zahlung fehlgeschlagen",
  agi_insight: "AGI-Einblick",
  welcome: "Willkommen",
  onboarding_complete: "Onboarding abgeschlossen",
};

const DEFAULT_VARIABLES: Record<EmailTemplateType, string[]> = {
  regulation_update: ["userName", "title", "description", "publishedDate", "severity", "affectedRiskLevels", "url"],
  compliance_alert: ["userName", "systemName", "issue", "details", "url"],
  risk_level_change: ["userName", "systemName", "oldRiskLevel", "newRiskLevel", "reasoning", "url"],
  subscription_confirmation: ["userName", "tier", "price", "billingPeriod", "startDate", "url"],
  subscription_cancelled: ["userName", "tier", "endDate", "url"],
  payment_success: ["userName", "amount", "date", "invoiceUrl"],
  payment_failed: ["userName", "amount", "reason", "retryUrl"],
  agi_insight: ["userName", "insightType", "summary", "details", "url"],
  welcome: ["userName", "email", "dashboardUrl"],
  onboarding_complete: ["userName", "systemsCount", "dashboardUrl"],
};

export default function AdminEmailTemplates() {
  const [selectedType, setSelectedType] = useState<EmailTemplateType>("regulation_update");
  const [editingTemplate, setEditingTemplate] = useState<any>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [testEmailOpen, setTestEmailOpen] = useState(false);
  const [testEmail, setTestEmail] = useState("");
  const [previewVariables, setPreviewVariables] = useState<Record<string, string>>({});

  const utils = trpc.useUtils();
  const { data: allTemplates } = trpc.admin.getEmailTemplates.useQuery();
  const { data: typeTemplates } = trpc.admin.getEmailTemplatesByType.useQuery({ type: selectedType });
  const { data: activeTemplate } = trpc.admin.getActiveEmailTemplate.useQuery({ type: selectedType });
  const { data: previewData } = trpc.admin.previewEmailTemplate.useQuery(
    {
      templateId: editingTemplate?.id || "",
      variables: previewVariables,
    },
    { enabled: previewOpen && !!editingTemplate }
  );

  const saveTemplate = trpc.admin.saveEmailTemplate.useMutation({
    onSuccess: () => {
      toast.success("Template erfolgreich gespeichert");
      utils.admin.getEmailTemplates.invalidate();
      utils.admin.getEmailTemplatesByType.invalidate();
      utils.admin.getActiveEmailTemplate.invalidate();
      setEditingTemplate(null);
    },
    onError: (error) => {
      toast.error(`Fehler beim Speichern: ${error.message}`);
    },
  });

  const activateTemplate = trpc.admin.activateEmailTemplate.useMutation({
    onSuccess: () => {
      toast.success("Template aktiviert");
      utils.admin.getEmailTemplates.invalidate();
      utils.admin.getEmailTemplatesByType.invalidate();
      utils.admin.getActiveEmailTemplate.invalidate();
    },
    onError: (error) => {
      toast.error(`Fehler beim Aktivieren: ${error.message}`);
    },
  });

  const deleteTemplate = trpc.admin.deleteEmailTemplate.useMutation({
    onSuccess: () => {
      toast.success("Template gelöscht");
      utils.admin.getEmailTemplates.invalidate();
      utils.admin.getEmailTemplatesByType.invalidate();
      utils.admin.getActiveEmailTemplate.invalidate();
    },
    onError: (error) => {
      toast.error(`Fehler beim Löschen: ${error.message}`);
    },
  });

  const testSend = trpc.admin.testSendEmailTemplate.useMutation({
    onSuccess: () => {
      toast.success(`Test-Email an ${testEmail} gesendet`);
      setTestEmailOpen(false);
      setTestEmail("");
    },
    onError: (error) => {
      toast.error(`Fehler beim Senden: ${error.message}`);
    },
  });

  const handleSaveTemplate = () => {
    if (!editingTemplate) return;

    saveTemplate.mutate({
      type: selectedType,
      name: editingTemplate.name,
      subject: editingTemplate.subject,
      htmlContent: editingTemplate.htmlContent,
      textContent: editingTemplate.textContent,
      variables: editingTemplate.variables || DEFAULT_VARIABLES[selectedType],
      isActive: editingTemplate.isActive || false,
      createdBy: "admin",
    });
  };

  const handleCreateNew = () => {
    setEditingTemplate({
      name: `${TEMPLATE_TYPE_LABELS[selectedType]} - Neu`,
      subject: "",
      htmlContent: "",
      textContent: "",
      variables: DEFAULT_VARIABLES[selectedType],
      isActive: false,
    });
  };

  const handlePreview = (template: any) => {
    setEditingTemplate(template);
    // Set default preview variables
    const defaultVars: Record<string, string> = {};
    (template.variables || DEFAULT_VARIABLES[selectedType]).forEach((varName: string) => {
      defaultVars[varName] = `[${varName}]`;
    });
    setPreviewVariables(defaultVars);
    setPreviewOpen(true);
  };

  const handleTestSend = (template: any) => {
    setEditingTemplate(template);
    // Set default test variables
    const defaultVars: Record<string, string> = {};
    (template.variables || DEFAULT_VARIABLES[selectedType]).forEach((varName: string) => {
      defaultVars[varName] = `[${varName}]`;
    });
    setPreviewVariables(defaultVars);
    setTestEmailOpen(true);
  };

  return (
    <div className="container mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Email-Template-Verwaltung</h1>
        <p className="text-muted-foreground">
          Verwalten und anpassen Sie alle Email-Benachrichtigungen der Plattform
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Template Type Selector */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Template-Typ</CardTitle>
            <CardDescription>Wählen Sie einen Email-Typ aus</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {Object.entries(TEMPLATE_TYPE_LABELS).map(([type, label]) => (
                <Button
                  key={type}
                  variant={selectedType === type ? "default" : "outline"}
                  className="w-full justify-start"
                  onClick={() => setSelectedType(type as EmailTemplateType)}
                >
                  <Mail className="mr-2 h-4 w-4" />
                  {label}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Template List & Editor */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>{TEMPLATE_TYPE_LABELS[selectedType]}</CardTitle>
                <CardDescription>
                  {typeTemplates?.length || 0} Version(en) verfügbar
                </CardDescription>
              </div>
              <Button onClick={handleCreateNew}>
                <Plus className="mr-2 h-4 w-4" />
                Neue Version
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {editingTemplate ? (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">Template-Name</Label>
                  <Input
                    id="name"
                    value={editingTemplate.name}
                    onChange={(e) =>
                      setEditingTemplate({ ...editingTemplate, name: e.target.value })
                    }
                  />
                </div>

                <div>
                  <Label htmlFor="subject">Betreff</Label>
                  <Input
                    id="subject"
                    value={editingTemplate.subject}
                    onChange={(e) =>
                      setEditingTemplate({ ...editingTemplate, subject: e.target.value })
                    }
                    placeholder="z.B. 🚨 Neue EU AI Act Regulierung: {{title}}"
                  />
                </div>

                <Tabs defaultValue="html">
                  <TabsList>
                    <TabsTrigger value="html">HTML-Inhalt</TabsTrigger>
                    <TabsTrigger value="text">Text-Inhalt</TabsTrigger>
                  </TabsList>
                  <TabsContent value="html" className="mt-4">
                    <Textarea
                      value={editingTemplate.htmlContent}
                      onChange={(e) =>
                        setEditingTemplate({ ...editingTemplate, htmlContent: e.target.value })
                      }
                      rows={15}
                      className="font-mono text-sm"
                      placeholder="HTML-Template mit Variablen wie {{userName}}, {{title}}, etc."
                    />
                  </TabsContent>
                  <TabsContent value="text" className="mt-4">
                    <Textarea
                      value={editingTemplate.textContent}
                      onChange={(e) =>
                        setEditingTemplate({ ...editingTemplate, textContent: e.target.value })
                      }
                      rows={15}
                      className="font-mono text-sm"
                      placeholder="Text-Version für Email-Clients ohne HTML-Unterstützung"
                    />
                  </TabsContent>
                </Tabs>

                <div>
                  <Label>Verfügbare Variablen</Label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {DEFAULT_VARIABLES[selectedType].map((varName) => (
                      <Badge key={varName} variant="secondary">
                        {`{{${varName}}}`}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2 pt-4">
                  <Button onClick={handleSaveTemplate} disabled={saveTemplate.isPending}>
                    {saveTemplate.isPending ? "Speichern..." : "Speichern"}
                  </Button>
                  <Button variant="outline" onClick={() => handlePreview(editingTemplate)}>
                    <Eye className="mr-2 h-4 w-4" />
                    Vorschau
                  </Button>
                  <Button variant="outline" onClick={() => setEditingTemplate(null)}>
                    Abbrechen
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                {typeTemplates && typeTemplates.length > 0 ? (
                  typeTemplates.map((template: any) => (
                    <Card key={template.id}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <h3 className="font-semibold">{template.name}</h3>
                              {template.isActive && (
                                <Badge variant="default">
                                  <Check className="mr-1 h-3 w-3" />
                                  Aktiv
                                </Badge>
                              )}
                              <Badge variant="outline">v{template.version}</Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mt-1">
                              {template.subject}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              Erstellt: {new Date(template.createdAt).toLocaleDateString("de-DE")}
                            </p>
                          </div>
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setEditingTemplate(template)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handlePreview(template)}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleTestSend(template)}
                            >
                              <Send className="h-4 w-4" />
                            </Button>
                            {!template.isActive && (
                              <Button
                                size="sm"
                                variant="default"
                                onClick={() => activateTemplate.mutate({ id: template.id })}
                              >
                                <Check className="h-4 w-4" />
                              </Button>
                            )}
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => {
                                if (confirm("Template wirklich löschen?")) {
                                  deleteTemplate.mutate({ id: template.id });
                                }
                              }}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    Keine Templates vorhanden. Erstellen Sie eine neue Version.
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Preview Dialog */}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Template-Vorschau</DialogTitle>
            <DialogDescription>
              Passen Sie die Variablen an, um die Vorschau zu aktualisieren
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              {editingTemplate?.variables?.map((varName: string) => (
                <div key={varName}>
                  <Label htmlFor={`var-${varName}`}>{varName}</Label>
                  <Input
                    id={`var-${varName}`}
                    value={previewVariables[varName] || ""}
                    onChange={(e) =>
                      setPreviewVariables({ ...previewVariables, [varName]: e.target.value })
                    }
                    placeholder={`Wert für ${varName}`}
                  />
                </div>
              ))}
            </div>

            {previewData && (
              <div className="space-y-4">
                <div>
                  <Label>Betreff</Label>
                  <div className="p-3 bg-muted rounded-md mt-1">{previewData.subject}</div>
                </div>

                <Tabs defaultValue="html">
                  <TabsList>
                    <TabsTrigger value="html">HTML-Vorschau</TabsTrigger>
                    <TabsTrigger value="text">Text-Vorschau</TabsTrigger>
                  </TabsList>
                  <TabsContent value="html" className="mt-4">
                    <div
                      className="p-4 bg-white border rounded-md"
                      dangerouslySetInnerHTML={{ __html: previewData.html }}
                    />
                  </TabsContent>
                  <TabsContent value="text" className="mt-4">
                    <pre className="p-4 bg-muted rounded-md whitespace-pre-wrap">
                      {previewData.text}
                    </pre>
                  </TabsContent>
                </Tabs>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Test Send Dialog */}
      <Dialog open={testEmailOpen} onOpenChange={setTestEmailOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Test-Email senden</DialogTitle>
            <DialogDescription>
              Senden Sie eine Test-Email mit benutzerdefinierten Variablen
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="test-email">Email-Adresse</Label>
              <Input
                id="test-email"
                type="email"
                value={testEmail}
                onChange={(e) => setTestEmail(e.target.value)}
                placeholder="test@example.com"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              {editingTemplate?.variables?.map((varName: string) => (
                <div key={varName}>
                  <Label htmlFor={`test-var-${varName}`}>{varName}</Label>
                  <Input
                    id={`test-var-${varName}`}
                    value={previewVariables[varName] || ""}
                    onChange={(e) =>
                      setPreviewVariables({ ...previewVariables, [varName]: e.target.value })
                    }
                    placeholder={`Wert für ${varName}`}
                  />
                </div>
              ))}
            </div>

            <Button
              onClick={() => {
                if (!testEmail) {
                  toast.error("Bitte Email-Adresse eingeben");
                  return;
                }
                testSend.mutate({
                  templateId: editingTemplate.id,
                  testEmail,
                  variables: previewVariables,
                });
              }}
              disabled={testSend.isPending}
              className="w-full"
            >
              <Send className="mr-2 h-4 w-4" />
              {testSend.isPending ? "Sende..." : "Test-Email senden"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
