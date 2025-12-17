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
  TrendingUp, DollarSign, Users, Target, 
  Mail, RefreshCw, ArrowUpRight, Zap 
} from 'lucide-react';
import { toast } from 'sonner';

export default function AdminUpsellDashboard() {


  const { data: summary, isLoading: summaryLoading, refetch: refetchSummary } = trpc.upsell.getSummary.useQuery(
    undefined,
    { refetchInterval: 60000 }
  );

  const { data: recommendations, isLoading: recsLoading, refetch: refetchRecs } = trpc.upsell.getRecommendations.useQuery(
    undefined,
    { refetchInterval: 60000 }
  );

  const { data: campaigns } = trpc.upsell.getCampaigns.useQuery();

  const sendEmailMutation = trpc.upsell.sendEmail.useMutation({
    onSuccess: () => {
      toast.success('Upsell-E-Mail wurde erfolgreich versendet.');
      refetchRecs();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleRefresh = () => {
    refetchSummary();
    refetchRecs();
  };

  const handleSendEmail = (userId: number, currentTier: string, recommendedTier: string) => {
    const campaign = (campaigns || []).find(
      c => c.fromTier === currentTier && c.toTier === recommendedTier
    );
    if (campaign) {
      sendEmailMutation.mutate({ userId, campaignId: campaign.id });
    } else {
      toast.error('Keine passende Kampagne für dieses Upgrade gefunden.');
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
    }).format(value);
  };

  const getUrgencyBadge = (urgency: string) => {
    switch (urgency) {
      case 'high':
        return <Badge variant="destructive">Hoch</Badge>;
      case 'medium':
        return <Badge variant="default" className="bg-yellow-500">Mittel</Badge>;
      case 'low':
        return <Badge variant="secondary">Niedrig</Badge>;
      default:
        return <Badge variant="outline">{urgency}</Badge>;
    }
  };

  const getTierBadge = (tier: string) => {
    const colors: Record<string, string> = {
      starter: 'bg-gray-500',
      professional: 'bg-blue-500',
      enterprise: 'bg-purple-500',
      ultimate: 'bg-amber-500',
    };
    return (
      <Badge className={`${colors[tier] || 'bg-gray-500'} capitalize`}>
        {tier}
      </Badge>
    );
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Upselling Automation</h1>
            <p className="text-muted-foreground">
              Automatische Upgrade-Vorschläge basierend auf Nutzungsverhalten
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
              <CardTitle className="text-sm font-medium">Upgrade-Opportunities</CardTitle>
              <Target className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-500">
                {summaryLoading ? '...' : summary?.totalOpportunities || 0}
              </div>
              <p className="text-xs text-muted-foreground">
                High: {summary?.highUrgency || 0} | Medium: {summary?.mediumUrgency || 0}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Gesamtpotenzial</CardTitle>
              <DollarSign className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-500">
                {summaryLoading ? '...' : formatCurrency(summary?.totalPotentialValue || 0)}
              </div>
              <p className="text-xs text-muted-foreground">
                Jährlicher Mehrwert
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Ø Potenzial/Kunde</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {summaryLoading ? '...' : formatCurrency(summary?.avgPotentialValue || 0)}
              </div>
              <p className="text-xs text-muted-foreground">
                Pro Upgrade-Opportunity
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Dringende Upgrades</CardTitle>
              <Zap className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-500">
                {summaryLoading ? '...' : summary?.highUrgency || 0}
              </div>
              <p className="text-xs text-muted-foreground">
                Limit erreicht oder überschritten
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="recommendations" className="space-y-4">
          <TabsList>
            <TabsTrigger value="recommendations">Empfehlungen</TabsTrigger>
            <TabsTrigger value="campaigns">Kampagnen</TabsTrigger>
          </TabsList>

          {/* Recommendations */}
          <TabsContent value="recommendations">
            <Card>
              <CardHeader>
                <CardTitle>Upgrade-Empfehlungen</CardTitle>
                <CardDescription>
                  Kunden mit identifiziertem Upgrade-Potenzial
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Kunde</TableHead>
                      <TableHead>Aktuell</TableHead>
                      <TableHead>Empfohlen</TableHead>
                      <TableHead>Dringlichkeit</TableHead>
                      <TableHead>Potenzial</TableHead>
                      <TableHead>Gründe</TableHead>
                      <TableHead>Aktion</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {recsLoading ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center">Laden...</TableCell>
                      </TableRow>
                    ) : (recommendations || []).length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center text-muted-foreground">
                          Keine Upgrade-Empfehlungen gefunden
                        </TableCell>
                      </TableRow>
                    ) : (
                      (recommendations || []).map((rec) => (
                        <TableRow key={rec.userId}>
                          <TableCell>
                            <div>
                              <p className="font-medium">{rec.userName}</p>
                              <p className="text-sm text-muted-foreground">{rec.email}</p>
                            </div>
                          </TableCell>
                          <TableCell>{getTierBadge(rec.currentTier)}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <ArrowUpRight className="h-4 w-4 text-green-500" />
                              {getTierBadge(rec.recommendedTier)}
                            </div>
                          </TableCell>
                          <TableCell>{getUrgencyBadge(rec.urgency)}</TableCell>
                          <TableCell className="font-medium text-green-600">
                            {formatCurrency(rec.potentialValue)}/Jahr
                          </TableCell>
                          <TableCell className="max-w-[250px]">
                            <ul className="text-sm space-y-1">
                              {rec.reasons.slice(0, 2).map((reason, i) => (
                                <li key={i} className="truncate">• {reason}</li>
                              ))}
                            </ul>
                          </TableCell>
                          <TableCell>
                            <Button
                              size="sm"
                              onClick={() => handleSendEmail(rec.userId, rec.currentTier, rec.recommendedTier)}
                              disabled={sendEmailMutation.isPending}
                            >
                              <Mail className="h-4 w-4 mr-1" />
                              E-Mail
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

          {/* Campaigns */}
          <TabsContent value="campaigns">
            <Card>
              <CardHeader>
                <CardTitle>Upsell-Kampagnen</CardTitle>
                <CardDescription>
                  Automatische E-Mail-Kampagnen für Upgrade-Angebote
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {(campaigns || []).map((campaign) => (
                    <div 
                      key={campaign.id} 
                      className="flex items-center justify-between p-4 border rounded-lg"
                    >
                      <div className="space-y-2">
                        <h4 className="font-medium">{campaign.name}</h4>
                        <div className="flex items-center gap-2">
                          {getTierBadge(campaign.fromTier)}
                          <ArrowUpRight className="h-4 w-4" />
                          {getTierBadge(campaign.toTier)}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Trigger: {campaign.trigger}
                        </p>
                        {campaign.discount && (
                          <Badge variant="secondary" className="bg-green-100 text-green-800">
                            {campaign.discount}% Rabatt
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

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Starter → Professional</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {(recommendations || []).filter(r => r.currentTier === 'starter').length}
              </div>
              <p className="text-sm text-muted-foreground">Potenzielle Upgrades</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Professional → Enterprise</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {(recommendations || []).filter(r => r.currentTier === 'professional').length}
              </div>
              <p className="text-sm text-muted-foreground">Potenzielle Upgrades</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Enterprise → Ultimate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {(recommendations || []).filter(r => r.currentTier === 'enterprise').length}
              </div>
              <p className="text-sm text-muted-foreground">Potenzielle Upgrades</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
