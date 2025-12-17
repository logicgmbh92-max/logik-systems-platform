import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { trpc } from "@/lib/trpc";
import { useTranslation } from "@/lib/i18n";
import { useState } from "react";
import { 
  ClipboardCheck, 
  FileText, 
  AlertTriangle, 
  Settings, 
  Building, 
  Activity,
  Award,
  ChevronDown,
  ChevronRight,
  RefreshCw,
  Plus
} from "lucide-react";

const categoryIcons: Record<string, React.ReactNode> = {
  documentation: <FileText className="h-5 w-5" />,
  risk_assessment: <AlertTriangle className="h-5 w-5" />,
  technical: <Settings className="h-5 w-5" />,
  organizational: <Building className="h-5 w-5" />,
  monitoring: <Activity className="h-5 w-5" />,
  certification: <Award className="h-5 w-5" />,
};

function getPriorityColor(priority: string): string {
  switch (priority) {
    case 'critical': return 'bg-red-500';
    case 'high': return 'bg-orange-500';
    case 'medium': return 'bg-yellow-500';
    case 'low': return 'bg-green-500';
    default: return 'bg-gray-500';
  }
}

export default function ComplianceChecklists() {
  const { user } = useAuth();
  const { t, language } = useTranslation();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  
  const { data: templates, isLoading } = trpc.checklists.templates.useQuery();
  const { data: categories } = trpc.checklists.categories.useQuery();

  const toggleExpand = (itemId: string) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(itemId)) {
      newExpanded.delete(itemId);
    } else {
      newExpanded.add(itemId);
    }
    setExpandedItems(newExpanded);
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </DashboardLayout>
    );
  }

  const filteredTemplates = selectedCategory 
    ? templates?.filter(t => t.category === selectedCategory)
    : templates;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <ClipboardCheck className="h-6 w-6" />
              {language === "de" ? "Compliance-Checklisten" : "Compliance Checklists"}
            </h1>
            <p className="text-muted-foreground">
              {language === "de" 
                ? "Interaktive Checklisten für jeden Compliance-Bereich"
                : "Interactive checklists for each compliance area"}
            </p>
          </div>
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            {language === "de" ? "Neue Checkliste" : "New Checklist"}
          </Button>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap gap-2">
          <Button
            variant={selectedCategory === null ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedCategory(null)}
          >
            {language === "de" ? "Alle" : "All"}
          </Button>
          {categories?.map((cat) => (
            <Button
              key={cat.id}
              variant={selectedCategory === cat.id ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedCategory(cat.id)}
              className="flex items-center gap-2"
            >
              {categoryIcons[cat.id]}
              {cat.name}
            </Button>
          ))}
        </div>

        {/* Checklist Templates */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredTemplates?.map((template) => (
            <Card key={template.id} className="overflow-hidden">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      {categoryIcons[template.category]}
                    </div>
                    <div>
                      <CardTitle className="text-lg">{template.name}</CardTitle>
                      <CardDescription>{template.description}</CardDescription>
                    </div>
                  </div>
                  {template.riskLevel && (
                    <Badge variant={template.riskLevel === 'high' ? 'destructive' : 'secondary'}>
                      {template.riskLevel === 'high' && (language === "de" ? "Hochrisiko" : "High Risk")}
                      {template.riskLevel === 'minimal' && (language === "de" ? "Minimal" : "Minimal")}
                      {template.riskLevel === 'limited' && (language === "de" ? "Begrenzt" : "Limited")}
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {template.items.slice(0, 3).map((item, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                      <Checkbox id={`${template.id}-${index}`} />
                      <div className="flex-1 min-w-0">
                        <label 
                          htmlFor={`${template.id}-${index}`}
                          className="text-sm font-medium cursor-pointer"
                        >
                          {item.title}
                        </label>
                        <div className="flex items-center gap-2 mt-1">
                          <div className={`w-2 h-2 rounded-full ${getPriorityColor(item.priority)}`} />
                          <span className="text-xs text-muted-foreground">
                            {item.priority === 'critical' && (language === "de" ? "Kritisch" : "Critical")}
                            {item.priority === 'high' && (language === "de" ? "Hoch" : "High")}
                            {item.priority === 'medium' && (language === "de" ? "Mittel" : "Medium")}
                            {item.priority === 'low' && (language === "de" ? "Niedrig" : "Low")}
                          </span>
                          {item.euAiActArticle && (
                            <Badge variant="outline" className="text-xs">
                              {item.euAiActArticle}
                            </Badge>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {template.items.length > 3 && (
                    <p className="text-sm text-muted-foreground text-center py-2">
                      +{template.items.length - 3} {language === "de" ? "weitere Punkte" : "more items"}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between mt-4 pt-4 border-t">
                  <div className="text-sm text-muted-foreground">
                    {template.items.length} {language === "de" ? "Punkte" : "items"}
                  </div>
                  <Button size="sm">
                    {language === "de" ? "Checkliste starten" : "Start Checklist"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Empty State */}
        {filteredTemplates?.length === 0 && (
          <Card>
            <CardContent className="p-12 text-center">
              <ClipboardCheck className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
              <h3 className="font-semibold mb-2">
                {language === "de" ? "Keine Checklisten gefunden" : "No Checklists Found"}
              </h3>
              <p className="text-muted-foreground">
                {language === "de" 
                  ? "Für diese Kategorie sind keine Checklisten verfügbar."
                  : "No checklists available for this category."}
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
