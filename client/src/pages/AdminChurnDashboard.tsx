import { useState } from 'react';
import { trpc } from '@/lib/trpc';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from '@/components/ui/table';
import { Progress } from '@/components/ui/progress';
import { 
  AlertTriangle, Users, DollarSign, TrendingDown, 
  Mail, RefreshCw, Shield, Activity 
} from 'lucide-react';
import { toast } from 'sonner';

export default function AdminChurnDashboard() {

  const [selectedUser, setSelectedUser] = useState<number | null>(null);

  const { data: summary, isLoading: summaryLoading, refetch: refetchSummary } = trpc.churn.getSummary.useQuery(
    undefined,
    { refetchInterval: 60000 }
  );

  const { data: riskScores, isLoading: scoresLoading, refetch: refetchScores } = trpc.churn.getRiskScores.useQuery(
    undefined,
    { refetchInterval: 60000 }
  );

  const { data: campaigns } = trpc.churn.getCampaigns.useQuery();

  const triggerCampaignMutation = trpc.churn.triggerCampaign.useMutation({
    onSuccess: () => {
      toast.success('Retention-Kampagne wurde erfolgreich gestartet.');
      refetchScores();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleRefresh = () => {
    refetchSummary();
    refetchScores();
  };

  const handleTriggerCampaign = (userId: number, campaignId: string) => {
    triggerCampaignMutation.mutate({ userId, campaignId });
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
    }).format(value);
  };

  const getRiskBadge = (level: string) => {
    switch (level) {
      case 'high':
        return <Badge variant="destructive">Hoch</Badge>;
      case 'medium':
        return <Badge variant="default" className="bg-yellow-500">Mittel</Badge>;
      case 'low':
        return <Badge variant="secondary">Niedrig</Badge>;
      default:
        return <Badge variant="outline">{level}</Badge>;
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Churn Prevention</h1>
            <p className="text-muted-foreground">
              Automatische Erkennung von Kündigungsrisiken und Retention-Kampagnen
            </p>
          </div>
          <Button onClick={handleRefresh} variant="outline" size="sm">
            <RefreshCw className="h-4 w-4 mr-2" />
            Aktualisieren
          </Button>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Gefährdete Kunden</CardTitle>
              <AlertTriangle className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-500">
                {summaryLoading ? '...' : summary?.totalAtRisk || 0}
              </div>
              <p className="text-xs text-muted-foreground">
                High: {summary?.highRisk || 0} | Medium: {summary?.mediumRisk || 0}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">MRR at Risk</CardTitle>
              <DollarSign className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-500">
                {summaryLoading ? '...' : formatCurrency(summary?.mrrAtRisk || 0)}
              </div>
              <p className="text-xs text-muted-foreground">
                Potenzieller Umsatzverlust
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Ø Risiko-Score</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {summaryLoading ? '...' : summary?.avgRiskScore || 0}
              </div>
              <Progress value={summary?.avgRiskScore || 0} className="mt-2" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Sichere Kunden</CardTitle>
              <Shield className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-500">
                {summaryLoading ? '...' : summary?.lowRisk || 0}
              </div>
              <p className="text-xs text-muted-foreground">
                Niedriges Kündigungsrisiko
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="at-risk" className="space-y-4">
          <TabsList>
            <TabsTrigger value="at-risk">Gefährdete Kunden</TabsTrigger>
            <TabsTrigger value="all">Alle Kunden</TabsTrigger>
            <TabsTrigger value="campaigns">Kampagnen</TabsTrigger>
          </TabsList>

          {/* At-Risk Customers */}
          <TabsContent value="at-risk">
            <Card>
              <CardHeader>
                <CardTitle>Kunden mit hohem Kündigungsrisiko</CardTitle>
                <CardDescription>
                  Sofortige Maßnahmen empfohlen
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Kunde</TableHead>
                      <TableHead>Plan</TableHead>
                      <TableHead>Risiko-Score</TableHead>
                      <TableHead>MRR</TableHead>
                      <TableHead>Letzte Aktivität</TableHead>
                      <TableHead>Empfehlung</TableHead>
                      <TableHead>Aktion</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {scoresLoading ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center">Laden...</TableCell>
                      </TableRow>
                    ) : (riskScores || []).filter(s => s.riskLevel !== 'low').length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center text-muted-foreground">
                          Keine gefährdeten Kunden gefunden
                        </TableCell>
                      </TableRow>
                    ) : (
                      (riskScores || [])
                        .filter(s => s.riskLevel !== 'low')
                        .map((score) => (
                          <TableRow key={score.userId}>
                            <TableCell>
                              <div>
                                <p className="font-medium">{score.userName}</p>
                                <p className="text-sm text-muted-foreground">{score.email}</p>
                              </div>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline" className="capitalize">{score.tier}</Badge>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                {getRiskBadge(score.riskLevel)}
                                <span className="font-mono">{score.score}</span>
                              </div>
                            </TableCell>
                            <TableCell>{formatCurrency(score.mrr)}</TableCell>
                            <TableCell>
                              {score.lastActivity 
                                ? new Date(score.lastActivity).toLocaleDateString('de-DE')
                                : 'Nie'}
                            </TableCell>
                            <TableCell className="max-w-[200px]">
                              <p className="text-sm truncate">{score.recommendedAction}</p>
                            </TableCell>
                            <TableCell>
                              <Button
                                size="sm"
                                onClick={() => handleTriggerCampaign(score.userId, 'high-risk-immediate')}
                                disabled={triggerCampaignMutation.isPending}
                              >
                                <Mail className="h-4 w-4 mr-1" />
                                Kampagne
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* All Customers */}
          <TabsContent value="all">
            <Card>
              <CardHeader>
                <CardTitle>Alle Kunden-Risikobewertungen</CardTitle>
                <CardDescription>
                  Vollständige Übersicht aller aktiven Abonnements
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Kunde</TableHead>
                      <TableHead>Plan</TableHead>
                      <TableHead>Risiko</TableHead>
                      <TableHead>Score</TableHead>
                      <TableHead>Inaktivität</TableHead>
                      <TableHead>Zahlungsfehler</TableHead>
                      <TableHead>Features</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {scoresLoading ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center">Laden...</TableCell>
                      </TableRow>
                    ) : (riskScores || []).length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center text-muted-foreground">
                          Keine Daten verfügbar
                        </TableCell>
                      </TableRow>
                    ) : (
                      (riskScores || []).map((score) => (
                        <TableRow key={score.userId}>
                          <TableCell>
                            <div>
                              <p className="font-medium">{score.userName}</p>
                              <p className="text-sm text-muted-foreground">{score.email}</p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline" className="capitalize">{score.tier}</Badge>
                          </TableCell>
                          <TableCell>{getRiskBadge(score.riskLevel)}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Progress value={score.score} className="w-16" />
                              <span className="font-mono text-sm">{score.score}</span>
                            </div>
                          </TableCell>
                          <TableCell>{score.factors.inactivityDays} Tage</TableCell>
                          <TableCell>{score.factors.paymentFailures}</TableCell>
                          <TableCell>{score.factors.featureUsage} genutzt</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Campaigns */}
          <TabsContent value="campaigns">
            <Card>
              <CardHeader>
                <CardTitle>Retention-Kampagnen</CardTitle>
                <CardDescription>
                  Automatische E-Mail-Sequenzen für gefährdete Kunden
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {(campaigns || []).map((campaign) => (
                    <div 
                      key={campaign.id} 
                      className="flex items-center justify-between p-4 border rounded-lg"
                    >
                      <div>
                        <h4 className="font-medium">{campaign.name}</h4>
                        <p className="text-sm text-muted-foreground">
                          Trigger: {campaign.trigger}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {campaign.emailSequence.length} E-Mails in Sequenz
                        </p>
                        {campaign.discountOffer && (
                          <Badge variant="secondary" className="mt-2">
                            {campaign.discountOffer.percentage}% Rabatt
                          </Badge>
                        )}
                      </div>
                      <Badge variant={campaign.active ? 'default' : 'outline'}>
                        {campaign.active ? 'Aktiv' : 'Inaktiv'}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
