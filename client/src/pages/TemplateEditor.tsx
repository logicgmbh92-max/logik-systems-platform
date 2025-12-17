import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import {
  Plus,
  Save,
  Trash2,
  Share2,
  Eye,
  Edit3,
  GripVertical,
  LayoutTemplate,
  Users,
  Lock,
  Globe,
  Loader2,
  Check,
  X,
} from "lucide-react";

// Widget types available for templates
const widgetTypes = [
  { id: "compliance-progress", name: "Compliance-Fortschritt", icon: "📊" },
  { id: "calendar-deadlines", name: "Kalender & Fristen", icon: "📅" },
  { id: "audit-status", name: "Audit-Status", icon: "📋" },
  { id: "certification-progress", name: "Zertifizierung", icon: "🏆" },
  { id: "ai-systems-overview", name: "AI-Systeme", icon: "🤖" },
  { id: "alerts-summary", name: "Alerts", icon: "🔔" },
  { id: "trend-chart", name: "Trend-Analyse", icon: "📈" },
  { id: "risk-distribution", name: "Risikoverteilung", icon: "⚠️" },
  { id: "recent-activity", name: "Aktivitäten", icon: "🕐" },
  { id: "quick-actions", name: "Schnellaktionen", icon: "⚡" },
];

interface WidgetLayout {
  i: string;
  type: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

interface CustomTemplate {
  id: number;
  name: string;
  description: string | null;
  icon: string;
  layout: WidgetLayout[];
  isPublic: boolean;
  isTeamTemplate: boolean;
  usageCount: number;
  createdAt: Date;
}

const iconOptions = ["📊", "📈", "📋", "🎯", "⚡", "🔧", "🏢", "💼", "🚀", "✨"];

export default function TemplateEditor() {
  const [selectedTemplate, setSelectedTemplate] = useState<CustomTemplate | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  
  // Form state
  const [templateName, setTemplateName] = useState("");
  const [templateDescription, setTemplateDescription] = useState("");
  const [templateIcon, setTemplateIcon] = useState("📊");
  const [isPublic, setIsPublic] = useState(false);
  const [isTeamTemplate, setIsTeamTemplate] = useState(false);
  const [selectedWidgets, setSelectedWidgets] = useState<WidgetLayout[]>([]);

  const { data: templatesData, isLoading, refetch } = trpc.dashboard.getCustomTemplates.useQuery();

  const createTemplate = trpc.dashboard.createCustomTemplate.useMutation({
    onSuccess: () => {
      toast.success("Vorlage erstellt", {
        description: "Ihre Dashboard-Vorlage wurde erfolgreich gespeichert.",
      });
      resetForm();
      refetch();
    },
    onError: (error) => {
      toast.error("Fehler", { description: error.message });
    },
  });

  const updateTemplate = trpc.dashboard.updateCustomTemplate.useMutation({
    onSuccess: () => {
      toast.success("Vorlage aktualisiert");
      setEditDialogOpen(false);
      refetch();
    },
    onError: (error) => {
      toast.error("Fehler", { description: error.message });
    },
  });

  const deleteTemplate = trpc.dashboard.deleteCustomTemplate.useMutation({
    onSuccess: () => {
      toast.success("Vorlage gelöscht");
      setSelectedTemplate(null);
      refetch();
    },
    onError: (error) => {
      toast.error("Fehler", { description: error.message });
    },
  });

  const resetForm = () => {
    setTemplateName("");
    setTemplateDescription("");
    setTemplateIcon("📊");
    setIsPublic(false);
    setIsTeamTemplate(false);
    setSelectedWidgets([]);
    setIsCreating(false);
  };

  const addWidget = (widgetType: string) => {
    const widget = widgetTypes.find((w) => w.id === widgetType);
    if (!widget) return;

    const newWidget: WidgetLayout = {
      i: `${widgetType}-${Date.now()}`,
      type: widgetType,
      x: (selectedWidgets.length * 4) % 12,
      y: Math.floor(selectedWidgets.length / 3) * 3,
      w: 4,
      h: 3,
    };

    setSelectedWidgets([...selectedWidgets, newWidget]);
  };

  const removeWidget = (widgetId: string) => {
    setSelectedWidgets(selectedWidgets.filter((w) => w.i !== widgetId));
  };

  const handleSaveTemplate = async () => {
    if (!templateName.trim()) {
      toast.error("Bitte geben Sie einen Namen ein");
      return;
    }
    if (selectedWidgets.length === 0) {
      toast.error("Bitte fügen Sie mindestens ein Widget hinzu");
      return;
    }

    await createTemplate.mutateAsync({
      name: templateName,
      description: templateDescription || undefined,
      icon: templateIcon,
      layout: selectedWidgets,
      isPublic,
      isTeamTemplate,
    });
  };

  const handleEditTemplate = (template: CustomTemplate) => {
    setSelectedTemplate(template);
    setTemplateName(template.name);
    setTemplateDescription(template.description || "");
    setTemplateIcon(template.icon);
    setIsPublic(template.isPublic);
    setIsTeamTemplate(template.isTeamTemplate);
    setSelectedWidgets(template.layout);
    setEditDialogOpen(true);
  };

  const handleUpdateTemplate = async () => {
    if (!selectedTemplate) return;

    await updateTemplate.mutateAsync({
      id: selectedTemplate.id,
      name: templateName,
      description: templateDescription || undefined,
      icon: templateIcon,
      layout: selectedWidgets,
      isPublic,
      isTeamTemplate,
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <LayoutTemplate className="w-6 h-6" />
              Template-Editor
            </h1>
            <p className="text-muted-foreground mt-1">
              Erstellen und verwalten Sie eigene Dashboard-Vorlagen
            </p>
          </div>
          <Button onClick={() => setIsCreating(true)} disabled={isCreating}>
            <Plus className="w-4 h-4 mr-2" />
            Neue Vorlage
          </Button>
        </div>

        <Tabs defaultValue={isCreating ? "create" : "templates"} className="space-y-4">
          <TabsList>
            <TabsTrigger value="templates">Meine Vorlagen</TabsTrigger>
            <TabsTrigger value="create" onClick={() => setIsCreating(true)}>
              Vorlage erstellen
            </TabsTrigger>
            <TabsTrigger value="team">Team-Vorlagen</TabsTrigger>
          </TabsList>

          {/* My Templates */}
          <TabsContent value="templates" className="space-y-4">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
              </div>
            ) : templatesData?.templates?.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <LayoutTemplate className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">
                    Sie haben noch keine eigenen Vorlagen erstellt
                  </p>
                  <Button className="mt-4" onClick={() => setIsCreating(true)}>
                    <Plus className="w-4 h-4 mr-2" />
                    Erste Vorlage erstellen
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {templatesData?.templates?.map((template: CustomTemplate) => (
                  <Card key={template.id} className="hover:shadow-md transition-shadow">
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">{template.icon}</span>
                          <CardTitle className="text-lg">{template.name}</CardTitle>
                        </div>
                        <div className="flex gap-1">
                          {template.isTeamTemplate && (
                            <Badge variant="outline" className="text-xs">
                              <Users className="w-3 h-3 mr-1" />
                              Team
                            </Badge>
                          )}
                          {template.isPublic ? (
                            <Badge variant="outline" className="text-xs">
                              <Globe className="w-3 h-3 mr-1" />
                              Öffentlich
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-xs">
                              <Lock className="w-3 h-3 mr-1" />
                              Privat
                            </Badge>
                          )}
                        </div>
                      </div>
                      <CardDescription className="line-clamp-2">
                        {template.description || "Keine Beschreibung"}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
                        <span>{template.layout.length} Widgets</span>
                        <span>{template.usageCount}x verwendet</span>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1"
                          onClick={() => handleEditTemplate(template)}
                        >
                          <Edit3 className="w-4 h-4 mr-1" />
                          Bearbeiten
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            if (confirm("Vorlage wirklich löschen?")) {
                              deleteTemplate.mutate({ id: template.id });
                            }
                          }}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Create Template */}
          <TabsContent value="create" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Template Settings */}
              <Card className="lg:col-span-1">
                <CardHeader>
                  <CardTitle>Vorlage-Einstellungen</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Name</Label>
                    <Input
                      placeholder="Meine Dashboard-Vorlage"
                      value={templateName}
                      onChange={(e) => setTemplateName(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Beschreibung</Label>
                    <Textarea
                      placeholder="Beschreiben Sie die Vorlage..."
                      value={templateDescription}
                      onChange={(e) => setTemplateDescription(e.target.value)}
                      rows={3}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Icon</Label>
                    <div className="flex flex-wrap gap-2">
                      {iconOptions.map((icon) => (
                        <Button
                          key={icon}
                          variant={templateIcon === icon ? "default" : "outline"}
                          size="sm"
                          onClick={() => setTemplateIcon(icon)}
                        >
                          {icon}
                        </Button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4 pt-4 border-t">
                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Team-Vorlage</Label>
                        <p className="text-xs text-muted-foreground">
                          Für alle Team-Mitglieder verfügbar
                        </p>
                      </div>
                      <Switch
                        checked={isTeamTemplate}
                        onCheckedChange={setIsTeamTemplate}
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Öffentlich</Label>
                        <p className="text-xs text-muted-foreground">
                          Für alle Nutzer sichtbar
                        </p>
                      </div>
                      <Switch checked={isPublic} onCheckedChange={setIsPublic} />
                    </div>
                  </div>

                  <div className="pt-4 flex gap-2">
                    <Button
                      className="flex-1"
                      onClick={handleSaveTemplate}
                      disabled={createTemplate.isPending}
                    >
                      {createTemplate.isPending ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <Save className="w-4 h-4 mr-2" />
                      )}
                      Speichern
                    </Button>
                    <Button variant="outline" onClick={resetForm}>
                      Abbrechen
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Widget Selection */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Widgets auswählen</CardTitle>
                  <CardDescription>
                    Klicken Sie auf ein Widget, um es zur Vorlage hinzuzufügen
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
                    {widgetTypes.map((widget) => (
                      <Button
                        key={widget.id}
                        variant="outline"
                        className="h-auto py-3 flex flex-col items-center gap-1"
                        onClick={() => addWidget(widget.id)}
                      >
                        <span className="text-xl">{widget.icon}</span>
                        <span className="text-xs">{widget.name}</span>
                      </Button>
                    ))}
                  </div>

                  <div className="border-t pt-4">
                    <h4 className="font-medium mb-3">
                      Ausgewählte Widgets ({selectedWidgets.length})
                    </h4>
                    {selectedWidgets.length === 0 ? (
                      <p className="text-sm text-muted-foreground text-center py-8">
                        Noch keine Widgets ausgewählt
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {selectedWidgets.map((widget, index) => {
                          const widgetInfo = widgetTypes.find(
                            (w) => w.id === widget.type
                          );
                          return (
                            <div
                              key={widget.i}
                              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                            >
                              <div className="flex items-center gap-3">
                                <GripVertical className="w-4 h-4 text-muted-foreground" />
                                <span>{widgetInfo?.icon}</span>
                                <span className="font-medium">
                                  {widgetInfo?.name}
                                </span>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => removeWidget(widget.i)}
                              >
                                <X className="w-4 h-4" />
                              </Button>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Team Templates */}
          <TabsContent value="team" className="space-y-4">
            <Card>
              <CardContent className="py-12 text-center">
                <Users className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">
                  Team-Vorlagen werden hier angezeigt, sobald sie von Team-Mitgliedern geteilt werden
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Edit Dialog */}
        <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Vorlage bearbeiten</DialogTitle>
              <DialogDescription>
                Ändern Sie die Einstellungen Ihrer Dashboard-Vorlage
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Name</Label>
                <Input
                  value={templateName}
                  onChange={(e) => setTemplateName(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label>Beschreibung</Label>
                <Textarea
                  value={templateDescription}
                  onChange={(e) => setTemplateDescription(e.target.value)}
                  rows={2}
                />
              </div>

              <div className="flex gap-4">
                <div className="flex items-center gap-2">
                  <Switch
                    checked={isTeamTemplate}
                    onCheckedChange={setIsTeamTemplate}
                  />
                  <Label>Team-Vorlage</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch checked={isPublic} onCheckedChange={setIsPublic} />
                  <Label>Öffentlich</Label>
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
                Abbrechen
              </Button>
              <Button
                onClick={handleUpdateTemplate}
                disabled={updateTemplate.isPending}
              >
                {updateTemplate.isPending ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Check className="w-4 h-4 mr-2" />
                )}
                Speichern
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
