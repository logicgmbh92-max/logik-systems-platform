import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import {
  Target,
  TrendingUp,
  DollarSign,
  CheckCircle,
  XCircle,
  Building2,
  Globe,
  Users,
  Swords,
  FileText,
  Download,
  Eye,
  Shield,
  Zap,
  Award
} from "lucide-react";

export default function AdminCompetitorDashboard() {
  const [selectedCompetitor, setSelectedCompetitor] = useState<string | null>(null);
  
  const { data: competitors } = trpc.competitors.list.useQuery();
  const { data: ourProfile } = trpc.competitors.ourProfile.useQuery();
  const { data: battleCards } = trpc.competitors.battleCards.useQuery();
  const { data: featureComparison } = trpc.competitors.featureComparison.useQuery();
  const { data: pricingComparison } = trpc.competitors.pricingComparison.useQuery();
  const { data: analysis } = trpc.competitors.analysis.useQuery();
  
  const generateReportMutation = trpc.competitors.generateReport.useMutation();

  const selectedBattleCard = battleCards?.find(b => b.competitorId === selectedCompetitor);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Competitor Intelligence</h1>
          <p className="text-muted-foreground mt-1">
            Strategische Wettbewerbsanalyse und Battle Cards für das Sales-Team
          </p>
        </div>
        <Button 
          onClick={() => generateReportMutation.mutate()}
          disabled={generateReportMutation.isPending}
        >
          <Download className="h-4 w-4 mr-2" />
          Report generieren
        </Button>
      </div>

      {/* Competitive Position */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-green-500/10 to-green-600/5 border-green-500/20">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Marktposition</p>
                <p className="text-2xl font-bold text-green-600">
                  {analysis?.overallPosition === 'leader' ? 'Marktführer' : 'Herausforderer'}
                </p>
              </div>
              <Award className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Wettbewerber</p>
                <p className="text-2xl font-bold">{competitors?.length || 0}</p>
              </div>
              <Building2 className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Battle Cards</p>
                <p className="text-2xl font-bold">{battleCards?.length || 0}</p>
              </div>
              <Swords className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Vorteile</p>
                <p className="text-2xl font-bold text-green-600">
                  {analysis?.competitiveAdvantages?.length || 0}
                </p>
              </div>
              <Shield className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="competitors" className="space-y-4">
        <TabsList>
          <TabsTrigger value="competitors">Wettbewerber</TabsTrigger>
          <TabsTrigger value="battlecards">Battle Cards</TabsTrigger>
          <TabsTrigger value="features">Feature-Vergleich</TabsTrigger>
          <TabsTrigger value="pricing">Preisvergleich</TabsTrigger>
          <TabsTrigger value="advantages">Unsere Vorteile</TabsTrigger>
        </TabsList>

        <TabsContent value="competitors" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {competitors?.map((competitor) => (
              <Card key={competitor.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <Building2 className="h-5 w-5" />
                        {competitor.name}
                      </CardTitle>
                      <CardDescription className="mt-1">{competitor.description}</CardDescription>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setSelectedCompetitor(competitor.id)}
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      Battle Card
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Gegründet</p>
                      <p className="font-medium">{competitor.founded}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Hauptsitz</p>
                      <p className="font-medium">{competitor.headquarters}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Mitarbeiter</p>
                      <p className="font-medium">{competitor.employeeCount}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Funding</p>
                      <p className="font-medium">{competitor.funding}</p>
                    </div>
                  </div>
                  
                  <div className="mt-4">
                    <p className="text-sm text-muted-foreground mb-2">Preise (jährlich)</p>
                    <div className="flex flex-wrap gap-2">
                      {competitor.pricing.map((tier, idx) => (
                        <Badge key={idx} variant="outline">
                          {tier.tier}: €{tier.price.toLocaleString()}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-2">
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Stärken</p>
                      <ul className="text-xs space-y-1">
                        {competitor.strengths.slice(0, 3).map((s, i) => (
                          <li key={i} className="flex items-start gap-1">
                            <CheckCircle className="h-3 w-3 text-green-500 mt-0.5 shrink-0" />
                            <span>{s}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Schwächen</p>
                      <ul className="text-xs space-y-1">
                        {competitor.weaknesses.slice(0, 3).map((w, i) => (
                          <li key={i} className="flex items-start gap-1">
                            <XCircle className="h-3 w-3 text-red-500 mt-0.5 shrink-0" />
                            <span>{w}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="battlecards">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Competitor Selection */}
            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle>Wettbewerber auswählen</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {battleCards?.map((card) => (
                    <Button
                      key={card.competitorId}
                      variant={selectedCompetitor === card.competitorId ? "default" : "outline"}
                      className="w-full justify-start"
                      onClick={() => setSelectedCompetitor(card.competitorId)}
                    >
                      <Swords className="h-4 w-4 mr-2" />
                      {card.competitorName}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Battle Card Details */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Swords className="h-5 w-5" />
                  Battle Card: {selectedBattleCard?.competitorName || 'Wählen Sie einen Wettbewerber'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {selectedBattleCard ? (
                  <ScrollArea className="h-[500px] pr-4">
                    <div className="space-y-6">
                      {/* Positioning */}
                      <div>
                        <h4 className="font-semibold mb-2 flex items-center gap-2">
                          <Target className="h-4 w-4" />
                          Positionierung
                        </h4>
                        <p className="text-sm bg-muted p-3 rounded-lg">
                          {selectedBattleCard.positioning}
                        </p>
                      </div>

                      {/* Key Differentiators */}
                      <div>
                        <h4 className="font-semibold mb-2 flex items-center gap-2">
                          <Zap className="h-4 w-4" />
                          Schlüssel-Differenzierungen
                        </h4>
                        <ul className="space-y-2">
                          {selectedBattleCard.keyDifferentiators.map((diff, idx) => (
                            <li key={idx} className="flex items-start gap-2 text-sm">
                              <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                              <span>{diff}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Objection Handling */}
                      <div>
                        <h4 className="font-semibold mb-2 flex items-center gap-2">
                          <Shield className="h-4 w-4" />
                          Einwandbehandlung
                        </h4>
                        <div className="space-y-3">
                          {selectedBattleCard.objectionHandling.map((obj, idx) => (
                            <div key={idx} className="border rounded-lg p-3">
                              <p className="text-sm font-medium text-red-600 mb-1">
                                "{obj.objection}"
                              </p>
                              <p className="text-sm text-green-700">
                                → {obj.response}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Winning Strategies */}
                      <div>
                        <h4 className="font-semibold mb-2 flex items-center gap-2">
                          <Award className="h-4 w-4" />
                          Gewinnstrategien
                        </h4>
                        <ul className="space-y-2">
                          {selectedBattleCard.winningStrategies.map((strategy, idx) => (
                            <li key={idx} className="flex items-start gap-2 text-sm">
                              <TrendingUp className="h-4 w-4 text-blue-500 mt-0.5 shrink-0" />
                              <span>{strategy}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Pricing Comparison */}
                      <div>
                        <h4 className="font-semibold mb-2 flex items-center gap-2">
                          <DollarSign className="h-4 w-4" />
                          Preisvergleich
                        </h4>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div className="bg-red-50 dark:bg-red-950 p-3 rounded-lg">
                            <p className="text-muted-foreground">Ihr Preis</p>
                            <p className="font-bold text-red-600">{selectedBattleCard.pricingComparison.theirPrice}</p>
                          </div>
                          <div className="bg-green-50 dark:bg-green-950 p-3 rounded-lg">
                            <p className="text-muted-foreground">Unser Preis</p>
                            <p className="font-bold text-green-600">{selectedBattleCard.pricingComparison.ourPrice}</p>
                          </div>
                        </div>
                        <p className="text-sm mt-2 text-muted-foreground">
                          {selectedBattleCard.pricingComparison.valueProposition}
                        </p>
                      </div>

                      {/* Target Customer */}
                      <div>
                        <h4 className="font-semibold mb-2 flex items-center gap-2">
                          <Users className="h-4 w-4" />
                          Zielkunden
                        </h4>
                        <p className="text-sm bg-muted p-3 rounded-lg">
                          {selectedBattleCard.targetCustomerProfile}
                        </p>
                      </div>
                    </div>
                  </ScrollArea>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    Wählen Sie einen Wettbewerber aus, um die Battle Card anzuzeigen
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="features">
          <Card>
            <CardHeader>
              <CardTitle>Feature-Vergleich</CardTitle>
              <CardDescription>
                Vergleich der wichtigsten Features zwischen LOGIK SYSTEMS und Wettbewerbern
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-2">Feature</th>
                      <th className="text-center py-3 px-2 bg-green-50 dark:bg-green-950">LOGIK SYSTEMS</th>
                      {competitors?.map(c => (
                        <th key={c.id} className="text-center py-3 px-2">{c.name}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {featureComparison?.map((feature, idx) => (
                      <tr key={idx} className="border-b">
                        <td className="py-3 px-2">
                          <div>
                            <p className="font-medium">{feature.feature}</p>
                            <p className="text-xs text-muted-foreground">{feature.category}</p>
                          </div>
                        </td>
                        <td className="text-center py-3 px-2 bg-green-50 dark:bg-green-950">
                          {feature.logikSystems ? (
                            <CheckCircle className="h-5 w-5 text-green-500 mx-auto" />
                          ) : (
                            <XCircle className="h-5 w-5 text-red-500 mx-auto" />
                          )}
                        </td>
                        {feature.competitors.map((comp, cIdx) => (
                          <td key={cIdx} className="text-center py-3 px-2">
                            {comp.hasFeature ? (
                              <div className="flex flex-col items-center">
                                <CheckCircle className="h-5 w-5 text-green-500" />
                                {comp.notes && (
                                  <span className="text-xs text-muted-foreground mt-1">{comp.notes}</span>
                                )}
                              </div>
                            ) : (
                              <XCircle className="h-5 w-5 text-red-500 mx-auto" />
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pricing">
          <Card>
            <CardHeader>
              <CardTitle>Preisvergleich (Jährlich in EUR)</CardTitle>
              <CardDescription>
                Vergleich der Preisstrukturen zwischen LOGIK SYSTEMS und Wettbewerbern
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {pricingComparison?.map((tier, idx) => (
                  <div key={idx}>
                    <h4 className="font-semibold mb-3">{tier.tier}</h4>
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                      <Card className="bg-green-50 dark:bg-green-950 border-green-500">
                        <CardContent className="pt-4">
                          <p className="text-sm text-muted-foreground">LOGIK SYSTEMS</p>
                          <p className="text-2xl font-bold text-green-600">
                            €{tier.logikSystems.price.toLocaleString()}
                          </p>
                          <div className="mt-2 text-xs">
                            {tier.logikSystems.features.slice(0, 3).map((f, i) => (
                              <p key={i} className="flex items-center gap-1">
                                <CheckCircle className="h-3 w-3 text-green-500" />
                                {f}
                              </p>
                            ))}
                          </div>
                        </CardContent>
                      </Card>
                      {tier.competitors.map((comp, cIdx) => (
                        <Card key={cIdx}>
                          <CardContent className="pt-4">
                            <p className="text-sm text-muted-foreground">{comp.name}</p>
                            <p className="text-2xl font-bold">
                              €{comp.price.toLocaleString()}
                            </p>
                            <div className="mt-2 text-xs">
                              {comp.features.slice(0, 3).map((f, i) => (
                                <p key={i} className="flex items-center gap-1">
                                  <CheckCircle className="h-3 w-3" />
                                  {f}
                                </p>
                              ))}
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="advantages">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-600">
                  <CheckCircle className="h-5 w-5" />
                  Unsere Wettbewerbsvorteile
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {analysis?.competitiveAdvantages?.map((adv, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Shield className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
                      <span>{adv}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-yellow-600">
                  <TrendingUp className="h-5 w-5" />
                  Verbesserungspotenzial
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {analysis?.areasForImprovement?.map((area, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <Target className="h-5 w-5 text-yellow-500 mt-0.5 shrink-0" />
                      <span>{area}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-blue-600">
                  <Zap className="h-5 w-5" />
                  Strategische Empfehlungen
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {analysis?.recommendations?.map((rec, idx) => (
                    <div key={idx} className="flex items-start gap-2 p-3 bg-muted rounded-lg">
                      <Badge variant="outline" className="shrink-0">{idx + 1}</Badge>
                      <span className="text-sm">{rec}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
