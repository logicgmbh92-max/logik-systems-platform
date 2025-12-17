import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { trpc } from "@/lib/trpc";
import { useTranslation } from "@/lib/i18n";
import { 
  Map, 
  Target, 
  Clock, 
  Zap, 
  AlertTriangle, 
  CheckCircle2, 
  ArrowRight,
  Calendar,
  RefreshCw,
  Download,
  ChevronRight
} from "lucide-react";

function getPriorityColor(priority: string): string {
  switch (priority) {
    case 'critical': return 'bg-red-500';
    case 'high': return 'bg-orange-500';
    case 'medium': return 'bg-yellow-500';
    case 'low': return 'bg-green-500';
    default: return 'bg-gray-500';
  }
}

function getPriorityBadgeVariant(priority: string): "destructive" | "default" | "secondary" | "outline" {
  switch (priority) {
    case 'critical': return 'destructive';
    case 'high': return 'default';
    default: return 'secondary';
  }
}

export default function ComplianceRoadmap() {
  const { user } = useAuth();
  const { t, language } = useTranslation();
  
  const { data: roadmap, isLoading, refetch } = trpc.roadmap.generate.useQuery({ targetScore: 85 });

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Map className="h-6 w-6" />
              {language === "de" ? "Compliance-Roadmap" : "Compliance Roadmap"}
            </h1>
            <p className="text-muted-foreground">
              {language === "de" 
                ? "Ihr personalisierter Aktionsplan zur Erreichung der Compliance-Ziele"
                : "Your personalized action plan to achieve compliance goals"}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => refetch()}>
              <RefreshCw className="h-4 w-4 mr-2" />
              {language === "de" ? "Aktualisieren" : "Refresh"}
            </Button>
            <Button variant="outline">
              <Download className="h-4 w-4 mr-2" />
              {language === "de" ? "Exportieren" : "Export"}
            </Button>
          </div>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">
                    {language === "de" ? "Aktueller Score" : "Current Score"}
                  </p>
                  <p className="text-3xl font-bold">{roadmap?.currentScore || 0}</p>
                </div>
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <Target className="h-6 w-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">
                    {language === "de" ? "Ziel-Score" : "Target Score"}
                  </p>
                  <p className="text-3xl font-bold">{roadmap?.targetScore || 85}</p>
                </div>
                <div className="h-12 w-12 rounded-full bg-green-500/10 flex items-center justify-center">
                  <CheckCircle2 className="h-6 w-6 text-green-500" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">
                    {language === "de" ? "Geschätzte Dauer" : "Estimated Duration"}
                  </p>
                  <p className="text-3xl font-bold">{roadmap?.estimatedCompletionWeeks || 0}</p>
                  <p className="text-xs text-muted-foreground">{language === "de" ? "Wochen" : "weeks"}</p>
                </div>
                <div className="h-12 w-12 rounded-full bg-blue-500/10 flex items-center justify-center">
                  <Clock className="h-6 w-6 text-blue-500" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">
                    {language === "de" ? "Aktionen" : "Actions"}
                  </p>
                  <p className="text-3xl font-bold">{roadmap?.totalActions || 0}</p>
                </div>
                <div className="h-12 w-12 rounded-full bg-purple-500/10 flex items-center justify-center">
                  <Zap className="h-6 w-6 text-purple-500" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Progress Bar */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">
                {language === "de" ? "Fortschritt zum Ziel" : "Progress to Goal"}
              </span>
              <span className="text-sm text-muted-foreground">
                {roadmap?.currentScore || 0} / {roadmap?.targetScore || 85}
              </span>
            </div>
            <Progress 
              value={((roadmap?.currentScore || 0) / (roadmap?.targetScore || 85)) * 100} 
              className="h-3"
            />
          </CardContent>
        </Card>

        <Tabs defaultValue="phases" className="space-y-4">
          <TabsList>
            <TabsTrigger value="phases">
              <Calendar className="h-4 w-4 mr-2" />
              {language === "de" ? "Phasen" : "Phases"}
            </TabsTrigger>
            <TabsTrigger value="quickwins">
              <Zap className="h-4 w-4 mr-2" />
              {language === "de" ? "Quick Wins" : "Quick Wins"}
            </TabsTrigger>
            <TabsTrigger value="critical">
              <AlertTriangle className="h-4 w-4 mr-2" />
              {language === "de" ? "Kritisch" : "Critical"}
            </TabsTrigger>
          </TabsList>

          {/* Phases Tab */}
          <TabsContent value="phases" className="space-y-4">
            {roadmap?.phases.map((phase, index) => (
              <Card key={phase.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <span className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
                          {index + 1}
                        </span>
                        {phase.name}
                      </CardTitle>
                      <CardDescription>{phase.description}</CardDescription>
                    </div>
                    <Badge variant="outline">
                      {language === "de" ? `Woche ${phase.startWeek}-${phase.endWeek}` : `Week ${phase.startWeek}-${phase.endWeek}`}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="mb-4 p-3 rounded-lg bg-muted/50">
                    <div className="flex items-center justify-between text-sm">
                      <span>{language === "de" ? "Erwartete Score-Verbesserung" : "Expected Score Improvement"}</span>
                      <span className="font-semibold text-green-600">+{phase.targetScoreImprovement} Punkte</span>
                    </div>
                  </div>
                  
                  <Accordion type="single" collapsible className="w-full">
                    {phase.actions.map((action) => (
                      <AccordionItem key={action.id} value={action.id}>
                        <AccordionTrigger className="hover:no-underline">
                          <div className="flex items-center gap-3 text-left">
                            <div className={`w-2 h-2 rounded-full ${getPriorityColor(action.priority)}`} />
                            <span className="font-medium">{action.title}</span>
                            {action.systemName && (
                              <Badge variant="outline" className="text-xs">
                                {action.systemName}
                              </Badge>
                            )}
                          </div>
                        </AccordionTrigger>
                        <AccordionContent>
                          <div className="pl-5 space-y-4">
                            <p className="text-muted-foreground">{action.description}</p>
                            
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                              <div>
                                <p className="text-xs text-muted-foreground">{language === "de" ? "Priorität" : "Priority"}</p>
                                <Badge variant={getPriorityBadgeVariant(action.priority)}>
                                  {action.priority === 'critical' && (language === "de" ? "Kritisch" : "Critical")}
                                  {action.priority === 'high' && (language === "de" ? "Hoch" : "High")}
                                  {action.priority === 'medium' && (language === "de" ? "Mittel" : "Medium")}
                                  {action.priority === 'low' && (language === "de" ? "Niedrig" : "Low")}
                                </Badge>
                              </div>
                              <div>
                                <p className="text-xs text-muted-foreground">{language === "de" ? "Aufwand" : "Effort"}</p>
                                <p className="text-sm font-medium">
                                  {action.estimatedEffort === 'low' && (language === "de" ? "Gering" : "Low")}
                                  {action.estimatedEffort === 'medium' && (language === "de" ? "Mittel" : "Medium")}
                                  {action.estimatedEffort === 'high' && (language === "de" ? "Hoch" : "High")}
                                </p>
                              </div>
                              <div>
                                <p className="text-xs text-muted-foreground">{language === "de" ? "Dauer" : "Duration"}</p>
                                <p className="text-sm font-medium">{action.estimatedDays} {language === "de" ? "Tage" : "days"}</p>
                              </div>
                              <div>
                                <p className="text-xs text-muted-foreground">{language === "de" ? "Score-Impact" : "Score Impact"}</p>
                                <p className="text-sm font-medium text-green-600">+{action.impactScore}</p>
                              </div>
                            </div>

                            {action.prerequisites.length > 0 && (
                              <div>
                                <p className="text-xs text-muted-foreground mb-1">{language === "de" ? "Voraussetzungen" : "Prerequisites"}</p>
                                <div className="flex flex-wrap gap-1">
                                  {action.prerequisites.map((prereq, i) => (
                                    <Badge key={i} variant="outline" className="text-xs">{prereq}</Badge>
                                  ))}
                                </div>
                              </div>
                            )}

                            {action.resources.length > 0 && (
                              <div>
                                <p className="text-xs text-muted-foreground mb-1">{language === "de" ? "Ressourcen" : "Resources"}</p>
                                <ul className="text-sm space-y-1">
                                  {action.resources.map((resource, i) => (
                                    <li key={i} className="flex items-center gap-2 text-muted-foreground">
                                      <ChevronRight className="h-3 w-3" />
                                      {resource}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}

                            <Button size="sm">
                              {language === "de" ? "Aktion starten" : "Start Action"}
                              <ArrowRight className="h-4 w-4 ml-2" />
                            </Button>
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </CardContent>
              </Card>
            ))}

            {(!roadmap?.phases || roadmap.phases.length === 0) && (
              <Card>
                <CardContent className="p-12 text-center">
                  <CheckCircle2 className="h-12 w-12 mx-auto text-green-500 mb-4" />
                  <h3 className="font-semibold mb-2">
                    {language === "de" ? "Keine Aktionen erforderlich" : "No Actions Required"}
                  </h3>
                  <p className="text-muted-foreground">
                    {language === "de" 
                      ? "Ihr Compliance-Score ist bereits optimal. Weiter so!"
                      : "Your compliance score is already optimal. Keep it up!"}
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Quick Wins Tab */}
          <TabsContent value="quickwins" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-yellow-500" />
                  {language === "de" ? "Quick Wins" : "Quick Wins"}
                </CardTitle>
                <CardDescription>
                  {language === "de" 
                    ? "Schnelle Verbesserungen mit geringem Aufwand und hohem Impact"
                    : "Quick improvements with low effort and high impact"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {roadmap?.quickWins.map((action) => (
                    <div key={action.id} className="flex items-center justify-between p-4 rounded-lg border">
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-full bg-yellow-500/10 flex items-center justify-center">
                          <Zap className="h-5 w-5 text-yellow-500" />
                        </div>
                        <div>
                          <h4 className="font-medium">{action.title}</h4>
                          <p className="text-sm text-muted-foreground">{action.estimatedDays} {language === "de" ? "Tage" : "days"}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <Badge variant="outline" className="text-green-600">
                          +{action.impactScore} {language === "de" ? "Punkte" : "points"}
                        </Badge>
                        <Button size="sm">
                          {language === "de" ? "Starten" : "Start"}
                        </Button>
                      </div>
                    </div>
                  ))}

                  {(!roadmap?.quickWins || roadmap.quickWins.length === 0) && (
                    <div className="text-center py-8 text-muted-foreground">
                      {language === "de" 
                        ? "Keine Quick Wins verfügbar"
                        : "No quick wins available"}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Critical Tab */}
          <TabsContent value="critical" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-red-500" />
                  {language === "de" ? "Kritische Aktionen" : "Critical Actions"}
                </CardTitle>
                <CardDescription>
                  {language === "de" 
                    ? "Diese Aktionen sollten sofort durchgeführt werden"
                    : "These actions should be performed immediately"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {roadmap?.criticalActions.map((action) => (
                    <div key={action.id} className="p-4 rounded-lg border border-red-200 bg-red-50 dark:bg-red-950/20 dark:border-red-900">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-4">
                          <div className="h-10 w-10 rounded-full bg-red-500/10 flex items-center justify-center flex-shrink-0">
                            <AlertTriangle className="h-5 w-5 text-red-500" />
                          </div>
                          <div>
                            <h4 className="font-medium">{action.title}</h4>
                            <p className="text-sm text-muted-foreground mt-1">{action.description}</p>
                            {action.systemName && (
                              <Badge variant="outline" className="mt-2 text-xs">
                                {action.systemName}
                              </Badge>
                            )}
                          </div>
                        </div>
                        <Button variant="destructive" size="sm">
                          {language === "de" ? "Jetzt beheben" : "Fix Now"}
                        </Button>
                      </div>
                    </div>
                  ))}

                  {(!roadmap?.criticalActions || roadmap.criticalActions.length === 0) && (
                    <div className="text-center py-8">
                      <CheckCircle2 className="h-12 w-12 mx-auto text-green-500 mb-4" />
                      <h3 className="font-semibold mb-2">
                        {language === "de" ? "Keine kritischen Aktionen" : "No Critical Actions"}
                      </h3>
                      <p className="text-muted-foreground">
                        {language === "de" 
                          ? "Alle kritischen Compliance-Anforderungen sind erfüllt."
                          : "All critical compliance requirements are met."}
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
