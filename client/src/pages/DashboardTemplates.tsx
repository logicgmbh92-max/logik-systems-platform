import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import {
  LayoutTemplate,
  Check,
  Star,
  Building2,
  Heart,
  Factory,
  ShoppingCart,
  Laptop,
  Landmark,
  Rocket,
  Loader2,
  Eye,
} from "lucide-react";
import { TemplatePreview } from "@/components/TemplatePreview";

// Template data (matches server-side)
interface DashboardTemplate {
  id: string;
  name: string;
  nameDE: string;
  description: string;
  descriptionDE: string;
  industry: string;
  icon: string;
  recommended: boolean;
  widgetCount: number;
}

const templates: DashboardTemplate[] = [
  {
    id: "finance",
    name: "Finance & Banking",
    nameDE: "Finanzsektor & Banken",
    description: "Optimized for financial institutions with focus on risk management and regulatory compliance",
    descriptionDE: "Optimiert für Finanzinstitute mit Fokus auf Risikomanagement und regulatorische Compliance",
    industry: "finance",
    icon: "💰",
    recommended: true,
    widgetCount: 7,
  },
  {
    id: "healthcare",
    name: "Healthcare",
    nameDE: "Gesundheitswesen",
    description: "Designed for healthcare providers with emphasis on patient data protection and medical AI compliance",
    descriptionDE: "Entwickelt für Gesundheitsdienstleister mit Schwerpunkt auf Patientendatenschutz und medizinische KI-Compliance",
    industry: "healthcare",
    icon: "🏥",
    recommended: true,
    widgetCount: 7,
  },
  {
    id: "manufacturing",
    name: "Manufacturing & Industry",
    nameDE: "Produktion & Industrie",
    description: "Tailored for manufacturing companies with focus on industrial AI systems and safety compliance",
    descriptionDE: "Maßgeschneidert für Fertigungsunternehmen mit Fokus auf industrielle KI-Systeme und Sicherheits-Compliance",
    industry: "manufacturing",
    icon: "🏭",
    recommended: true,
    widgetCount: 7,
  },
  {
    id: "ecommerce",
    name: "E-Commerce & Retail",
    nameDE: "E-Commerce & Einzelhandel",
    description: "Optimized for online retailers with focus on recommendation systems and customer data AI",
    descriptionDE: "Optimiert für Online-Händler mit Fokus auf Empfehlungssysteme und Kundendaten-KI",
    industry: "ecommerce",
    icon: "🛒",
    recommended: true,
    widgetCount: 7,
  },
  {
    id: "technology",
    name: "Technology & SaaS",
    nameDE: "Technologie & SaaS",
    description: "Built for tech companies with multiple AI products and rapid development cycles",
    descriptionDE: "Entwickelt für Tech-Unternehmen mit mehreren KI-Produkten und schnellen Entwicklungszyklen",
    industry: "technology",
    icon: "💻",
    recommended: false,
    widgetCount: 7,
  },
  {
    id: "government",
    name: "Government & Public Sector",
    nameDE: "Regierung & Öffentlicher Sektor",
    description: "Designed for government agencies with strict compliance requirements and transparency needs",
    descriptionDE: "Entwickelt für Regierungsbehörden mit strengen Compliance-Anforderungen und Transparenzbedürfnissen",
    industry: "government",
    icon: "🏛️",
    recommended: false,
    widgetCount: 7,
  },
  {
    id: "startup",
    name: "Startup / Minimal",
    nameDE: "Startup / Minimal",
    description: "Streamlined dashboard for startups with few AI systems and limited compliance resources",
    descriptionDE: "Vereinfachtes Dashboard für Startups mit wenigen KI-Systemen und begrenzten Compliance-Ressourcen",
    industry: "startup",
    icon: "🚀",
    recommended: false,
    widgetCount: 4,
  },
];

const industryIcons: Record<string, React.ReactNode> = {
  finance: <Building2 className="w-5 h-5" />,
  healthcare: <Heart className="w-5 h-5" />,
  manufacturing: <Factory className="w-5 h-5" />,
  ecommerce: <ShoppingCart className="w-5 h-5" />,
  technology: <Laptop className="w-5 h-5" />,
  government: <Landmark className="w-5 h-5" />,
  startup: <Rocket className="w-5 h-5" />,
};

export default function DashboardTemplates() {
  const [selectedTemplate, setSelectedTemplate] = useState<DashboardTemplate | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [applyingTemplate, setApplyingTemplate] = useState<string | null>(null);

  const applyTemplate = trpc.dashboard.applyTemplate.useMutation({
    onSuccess: () => {
      toast.success("Vorlage angewendet", {
        description: "Ihr Dashboard wurde mit der neuen Vorlage aktualisiert.",
      });
      setSelectedTemplate(null);
    },
    onError: (error) => {
      toast.error("Fehler beim Anwenden", {
        description: error.message,
      });
    },
    onSettled: () => {
      setApplyingTemplate(null);
    },
  });

  const handleApplyTemplate = async (template: DashboardTemplate) => {
    setApplyingTemplate(template.id);
    await applyTemplate.mutateAsync({ templateId: template.id });
    setPreviewOpen(false);
    setConfirmOpen(false);
  };

  const openPreview = (template: DashboardTemplate) => {
    setSelectedTemplate(template);
    setPreviewOpen(true);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <LayoutTemplate className="w-6 h-6" />
            Dashboard-Vorlagen
          </h1>
          <p className="text-muted-foreground mt-1">
            Wählen Sie eine branchenspezifische Vorlage für Ihr Dashboard
          </p>
        </div>

        {/* Recommended Templates */}
        <div>
          <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Star className="w-5 h-5 text-yellow-500" />
            Empfohlene Vorlagen
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {templates.filter(t => t.recommended).map((template) => (
              <Card 
                key={template.id} 
                className="hover:shadow-lg transition-shadow cursor-pointer border-2 hover:border-blue-500"
                onClick={() => setSelectedTemplate(template)}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <span className="text-3xl">{template.icon}</span>
                    <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                      <Star className="w-3 h-3 mr-1" />
                      Empfohlen
                    </Badge>
                  </div>
                  <CardTitle className="text-lg mt-2">{template.nameDE}</CardTitle>
                  <CardDescription className="text-sm">
                    {template.descriptionDE}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">
                      {template.widgetCount} Widgets
                    </span>
                    <Button size="sm" variant="outline">
                      Auswählen
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* All Templates */}
        <div>
          <h2 className="text-lg font-semibold mb-4">Alle Vorlagen</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {templates.map((template) => (
              <Card 
                key={template.id} 
                className="hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => setSelectedTemplate(template)}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center text-2xl">
                      {template.icon}
                    </div>
                    <div>
                      <CardTitle className="text-base">{template.nameDE}</CardTitle>
                      <div className="flex items-center gap-2 mt-1">
                        {industryIcons[template.industry]}
                        <span className="text-xs text-muted-foreground capitalize">
                          {template.industry}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-3">
                    {template.descriptionDE}
                  </p>
                  <div className="flex items-center justify-between">
                    <Badge variant="outline">{template.widgetCount} Widgets</Badge>
                    <div className="flex gap-2">
                      <Button 
                        size="sm" 
                        variant="ghost"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedTemplate(template);
                          setPreviewOpen(true);
                        }}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button 
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleApplyTemplate(template);
                        }}
                        disabled={applyingTemplate === template.id}
                      >
                        {applyingTemplate === template.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Check className="w-4 h-4" />
                        )}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Template Selection Dialog */}
        <Dialog open={!!selectedTemplate && !previewOpen} onOpenChange={() => setSelectedTemplate(null)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <span className="text-2xl">{selectedTemplate?.icon}</span>
                {selectedTemplate?.nameDE}
              </DialogTitle>
              <DialogDescription>
                {selectedTemplate?.descriptionDE}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="p-4 bg-gray-50 rounded-lg">
                <h4 className="font-medium mb-2">Diese Vorlage enthält:</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• {selectedTemplate?.widgetCount} vorkonfigurierte Widgets</li>
                  <li>• Branchenspezifisches Layout</li>
                  <li>• Optimierte Anordnung für Ihre Bedürfnisse</li>
                </ul>
              </div>
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                <p className="text-sm text-amber-800">
                  <strong>Hinweis:</strong> Das Anwenden dieser Vorlage ersetzt Ihr aktuelles Dashboard-Layout. 
                  Sie können es jederzeit anpassen oder eine andere Vorlage wählen.
                </p>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setSelectedTemplate(null)}>
                Abbrechen
              </Button>
              <Button 
                onClick={() => selectedTemplate && handleApplyTemplate(selectedTemplate)}
                disabled={applyingTemplate !== null}
              >
                {applyingTemplate ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Wird angewendet...
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4 mr-2" />
                    Vorlage anwenden
                  </>
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Template Preview Dialog */}
        <TemplatePreview
          open={previewOpen}
          onOpenChange={setPreviewOpen}
          template={selectedTemplate}
          onApply={() => selectedTemplate && handleApplyTemplate(selectedTemplate)}
          isApplying={applyingTemplate === selectedTemplate?.id}
        />
      </div>
    </DashboardLayout>
  );
}
