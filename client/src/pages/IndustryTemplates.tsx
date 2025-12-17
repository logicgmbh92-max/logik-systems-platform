import { useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Building2, Heart, Landmark, Car, Factory, ShoppingCart, Cpu, Building, GraduationCap, FileText, CheckCircle, AlertTriangle, BookOpen } from 'lucide-react';
import { trpc } from '@/lib/trpc';

const INDUSTRY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  healthcare: Heart,
  finance: Landmark,
  automotive: Car,
  manufacturing: Factory,
  retail: ShoppingCart,
  technology: Cpu,
  government: Building,
  education: GraduationCap,
};

const RISK_COLORS = {
  minimal: 'bg-green-100 text-green-800',
  limited: 'bg-yellow-100 text-yellow-800',
  high: 'bg-orange-100 text-orange-800',
  unacceptable: 'bg-red-100 text-red-800',
};

export default function IndustryTemplates() {
  const [selectedIndustry, setSelectedIndustry] = useState<string | null>(null);

  const { data: industries } = trpc.templates.industries.useQuery();
  const { data: template, isLoading } = trpc.templates.getByIndustry.useQuery(
    { industry: selectedIndustry as 'healthcare' | 'finance' | 'automotive' | 'manufacturing' | 'retail' | 'technology' | 'government' | 'education' },
    { enabled: !!selectedIndustry }
  );

  const parseJSON = (str: string | null) => {
    if (!str) return [];
    try {
      return JSON.parse(str);
    } catch {
      return [];
    }
  };

  return (
    <DashboardLayout>
      <div className="container py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Branchen-Templates</h1>
          <p className="text-muted-foreground mt-2">
            Vorkonfigurierte EU AI Act Compliance-Pakete für Ihre Branche
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Industry Selection */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Building2 className="h-5 w-5" />
                  Branche auswählen
                </CardTitle>
                <CardDescription>
                  Wählen Sie Ihre Branche für maßgeschneiderte Compliance-Anforderungen
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {industries?.map((industry) => {
                    const Icon = INDUSTRY_ICONS[industry.id] || Building2;
                    return (
                      <Button
                        key={industry.id}
                        variant={selectedIndustry === industry.id ? 'default' : 'outline'}
                        className="w-full justify-start"
                        onClick={() => setSelectedIndustry(industry.id)}
                      >
                        <Icon className="h-4 w-4 mr-2" />
                        {industry.name}
                      </Button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Template Details */}
          <div className="lg:col-span-2">
            {!selectedIndustry ? (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  <Building2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Wählen Sie eine Branche aus, um das Compliance-Paket anzuzeigen</p>
                </CardContent>
              </Card>
            ) : isLoading ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <p>Lade Template...</p>
                </CardContent>
              </Card>
            ) : template ? (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>{template.name}</CardTitle>
                        <CardDescription className="mt-2">{template.description}</CardDescription>
                      </div>
                      <Badge variant="outline">v{template.version}</Badge>
                    </div>
                  </CardHeader>
                </Card>

                <Tabs defaultValue="risks" className="space-y-4">
                  <TabsList className="grid grid-cols-4 w-full">
                    <TabsTrigger value="risks">Risikokategorien</TabsTrigger>
                    <TabsTrigger value="checklist">Checkliste</TabsTrigger>
                    <TabsTrigger value="documents">Dokumente</TabsTrigger>
                    <TabsTrigger value="practices">Best Practices</TabsTrigger>
                  </TabsList>

                  <TabsContent value="risks">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                          <AlertTriangle className="h-5 w-5" />
                          Risikokategorien
                        </CardTitle>
                        <CardDescription>
                          Typische KI-Anwendungen und ihre Risikoklassifizierung
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {parseJSON(template.riskCategories).map((category: { id: string; name: string; description: string; typicalRiskLevel: string; euAiActArticles: string[] }) => (
                            <div key={category.id} className="p-4 border rounded-lg">
                              <div className="flex items-center justify-between mb-2">
                                <h4 className="font-medium">{category.name}</h4>
                                <Badge className={RISK_COLORS[category.typicalRiskLevel as keyof typeof RISK_COLORS]}>
                                  {category.typicalRiskLevel === 'minimal' ? 'Minimal' : 
                                   category.typicalRiskLevel === 'limited' ? 'Begrenzt' : 
                                   category.typicalRiskLevel === 'high' ? 'Hoch' : 'Unzulässig'}
                                </Badge>
                              </div>
                              <p className="text-sm text-muted-foreground mb-2">{category.description}</p>
                              <div className="flex flex-wrap gap-1">
                                {category.euAiActArticles.map((article: string) => (
                                  <Badge key={article} variant="outline" className="text-xs">
                                    {article}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="checklist">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                          <CheckCircle className="h-5 w-5" />
                          Compliance-Checkliste
                        </CardTitle>
                        <CardDescription>
                          Anforderungen für die EU AI Act Konformität
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <Accordion type="single" collapsible className="w-full">
                          {parseJSON(template.complianceChecklist).map((item: { id: string; category: string; requirement: string; description: string; mandatory: boolean; articleReference: string; evidenceRequired: string[] }) => (
                            <AccordionItem key={item.id} value={item.id}>
                              <AccordionTrigger>
                                <div className="flex items-center gap-2">
                                  {item.mandatory && <Badge variant="destructive" className="text-xs">Pflicht</Badge>}
                                  <span>{item.requirement}</span>
                                </div>
                              </AccordionTrigger>
                              <AccordionContent>
                                <div className="space-y-3 pt-2">
                                  <p className="text-sm text-muted-foreground">{item.description}</p>
                                  <div className="flex items-center gap-2">
                                    <Badge variant="outline">{item.category}</Badge>
                                    <Badge variant="outline">{item.articleReference}</Badge>
                                  </div>
                                  <div>
                                    <p className="text-sm font-medium mb-1">Erforderliche Nachweise:</p>
                                    <ul className="text-sm text-muted-foreground list-disc list-inside">
                                      {item.evidenceRequired.map((evidence: string, i: number) => (
                                        <li key={i}>{evidence}</li>
                                      ))}
                                    </ul>
                                  </div>
                                </div>
                              </AccordionContent>
                            </AccordionItem>
                          ))}
                        </Accordion>
                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="documents">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                          <FileText className="h-5 w-5" />
                          Erforderliche Dokumente
                        </CardTitle>
                        <CardDescription>
                          Dokumentation für die Compliance-Nachweise
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {parseJSON(template.requiredDocuments).map((doc: { id: string; name: string; description: string; mandatory: boolean }) => (
                            <div key={doc.id} className="flex items-center justify-between p-3 border rounded-lg">
                              <div className="flex items-center gap-3">
                                <FileText className="h-5 w-5 text-muted-foreground" />
                                <div>
                                  <p className="font-medium">{doc.name}</p>
                                  <p className="text-sm text-muted-foreground">{doc.description}</p>
                                </div>
                              </div>
                              {doc.mandatory && <Badge variant="destructive">Pflicht</Badge>}
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>

                    <Card className="mt-4">
                      <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">
                          <BookOpen className="h-5 w-5" />
                          Regulatorische Referenzen
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          {parseJSON(template.regulatoryReferences).map((ref: { id: string; name: string; description: string; relevantArticles: string[] }) => (
                            <div key={ref.id} className="p-3 border rounded-lg">
                              <p className="font-medium">{ref.name}</p>
                              <p className="text-sm text-muted-foreground mb-2">{ref.description}</p>
                              <div className="flex flex-wrap gap-1">
                                {ref.relevantArticles.map((article: string) => (
                                  <Badge key={article} variant="outline" className="text-xs">
                                    {article}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>

                  <TabsContent value="practices">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Best Practices</CardTitle>
                        <CardDescription>
                          Empfohlene Vorgehensweisen für Ihre Branche
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-4">
                          {parseJSON(template.bestPractices).map((practice: { id: string; title: string; description: string; implementation: string[]; benefits: string[] }) => (
                            <div key={practice.id} className="p-4 border rounded-lg">
                              <h4 className="font-medium mb-2">{practice.title}</h4>
                              <p className="text-sm text-muted-foreground mb-3">{practice.description}</p>
                              
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <p className="text-sm font-medium mb-1">Implementierung:</p>
                                  <ul className="text-sm text-muted-foreground list-disc list-inside">
                                    {practice.implementation.map((step: string, i: number) => (
                                      <li key={i}>{step}</li>
                                    ))}
                                  </ul>
                                </div>
                                <div>
                                  <p className="text-sm font-medium mb-1">Vorteile:</p>
                                  <ul className="text-sm text-muted-foreground list-disc list-inside">
                                    {practice.benefits.map((benefit: string, i: number) => (
                                      <li key={i}>{benefit}</li>
                                    ))}
                                  </ul>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  </TabsContent>
                </Tabs>

                <Card>
                  <CardContent className="py-4">
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-muted-foreground">
                        Dieses Template auf Ihr KI-System anwenden?
                      </p>
                      <Button>Template anwenden</Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
