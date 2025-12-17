import { useState } from 'react';
import { trpc } from '@/lib/trpc';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { toast } from 'sonner';
import { 
  UserPlus, Mail, DollarSign, Clock, 
  RefreshCw, Play, Target, TrendingUp,
  CheckCircle, XCircle, Send, Gift
} from 'lucide-react';

export default function AdminWinBackDashboard() {
  const [isStarting, setIsStarting] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const { data: stats, isLoading, refetch } = trpc.winBack.getStats.useQuery(undefined, {
    staleTime: 60000,
  });

  const { data: campaigns } = trpc.winBack.getCampaigns.useQuery(undefined, {
    staleTime: 60000,
  });

  const { data: churned } = trpc.winBack.getChurnedCustomers.useQuery(undefined, {
    staleTime: 60000,
  });

  const autoStartMutation = trpc.winBack.autoStart.useMutation({
    onSuccess: (result) => {
      toast.success(`${result.started} neue Kampagnen gestartet`);
      refetch();
    },
    onError: (error) => {
      toast.error(`Fehler: ${error.message}`);
    },
  });

  const processMutation = trpc.winBack.process.useMutation({
    onSuccess: (result) => {
      toast.success(`${result.emailsSent} E-Mails gesendet`);
      refetch();
    },
    onError: (error) => {
      toast.error(`Fehler: ${error.message}`);
    },
  });

  const handleAutoStart = async () => {
    setIsStarting(true);
    await autoStartMutation.mutateAsync();
    setIsStarting(false);
  };

  const handleProcess = async () => {
    setIsProcessing(true);
    await processMutation.mutateAsync();
    setIsProcessing(false);
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </DashboardLayout>
    );
  }

  const formatCurrency = (value: number) => `€${(value / 100).toLocaleString('de-DE')}`;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge variant="secondary">Ausstehend</Badge>;
      case 'email1_sent':
        return <Badge variant="outline">E-Mail 1 gesendet</Badge>;
      case 'email2_sent':
        return <Badge className="bg-yellow-500">E-Mail 2 gesendet</Badge>;
      case 'email3_sent':
        return <Badge className="bg-orange-500">E-Mail 3 gesendet</Badge>;
      case 'converted':
        return <Badge className="bg-green-500">Konvertiert</Badge>;
      case 'expired':
        return <Badge variant="destructive">Abgelaufen</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  // Prepare funnel data
  const funnelData = [
    { stage: 'Churned', count: stats?.totalCampaigns || 0 },
    { stage: 'E-Mail 1', count: campaigns?.filter(c => c.email1SentAt).length || 0 },
    { stage: 'E-Mail 2', count: campaigns?.filter(c => c.email2SentAt).length || 0 },
    { stage: 'E-Mail 3', count: campaigns?.filter(c => c.email3SentAt).length || 0 },
    { stage: 'Konvertiert', count: stats?.conversions || 0 },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <UserPlus className="h-8 w-8 text-green-500" />
              Win-Back Kampagnen
            </h1>
            <p className="text-muted-foreground mt-1">
              Automatische Reaktivierung gekündigter Kunden
            </p>
          </div>
          <div className="flex gap-2">
            <Button onClick={handleAutoStart} disabled={isStarting} variant="outline">
              {isStarting ? (
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Play className="h-4 w-4 mr-2" />
              )}
              Auto-Start
            </Button>
            <Button onClick={handleProcess} disabled={isProcessing}>
              {isProcessing ? (
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Send className="h-4 w-4 mr-2" />
              )}
              E-Mails senden
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Aktive Kampagnen
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.activeCampaigns || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">
                von {stats?.totalCampaigns || 0} gesamt
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Konversionsrate
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {(stats?.conversionRate || 0).toFixed(1)}%
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {stats?.conversions || 0} Konversionen
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Wiedergewonnener Umsatz
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                {formatCurrency(stats?.revenueRecovered || 0)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                geschätzter 6-Monats-Wert
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Ø Zeit bis Konversion
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats?.avgTimeToConvert || 0} Tage
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {stats?.emailsSent || 0} E-Mails gesendet
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Email Sequence Info */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="h-5 w-5" />
              E-Mail-Sequenz
            </CardTitle>
            <CardDescription>
              3-stufige Win-Back-Kampagne mit steigenden Rabatten
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 border rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                    <span className="text-blue-600 font-bold">1</span>
                  </div>
                  <div>
                    <p className="font-semibold">Tag 1</p>
                    <p className="text-xs text-muted-foreground">Wir vermissen Sie</p>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">
                  Persönliche Nachricht ohne Rabatt - Feedback erfragen
                </p>
              </div>

              <div className="p-4 border rounded-lg border-yellow-200 bg-yellow-50/50">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-full bg-yellow-100 flex items-center justify-center">
                    <span className="text-yellow-600 font-bold">2</span>
                  </div>
                  <div>
                    <p className="font-semibold">Tag 7</p>
                    <p className="text-xs text-muted-foreground">20% Rabatt</p>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">
                  Exklusives Angebot mit persönlichem Rabattcode
                </p>
              </div>

              <div className="p-4 border rounded-lg border-green-200 bg-green-50/50">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                    <Gift className="h-4 w-4 text-green-600" />
                  </div>
                  <div>
                    <p className="font-semibold">Tag 14</p>
                    <p className="text-xs text-muted-foreground">30% + 1 Monat gratis</p>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">
                  Bestes Angebot mit Dringlichkeit - letzte Chance
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Funnel Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Konversions-Funnel
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={funnelData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis type="number" />
                  <YAxis dataKey="stage" type="category" width={100} />
                  <Tooltip />
                  <Bar 
                    dataKey="count" 
                    fill="#3b82f6" 
                    radius={[0, 4, 4, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Active Campaigns Table */}
        <Card>
          <CardHeader>
            <CardTitle>Aktive Kampagnen</CardTitle>
            <CardDescription>
              Laufende Win-Back-Sequenzen
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-2">Kunde</th>
                    <th className="text-left p-2">Plan</th>
                    <th className="text-left p-2">Status</th>
                    <th className="text-left p-2">Rabatt</th>
                    <th className="text-left p-2">Gestartet</th>
                  </tr>
                </thead>
                <tbody>
                  {campaigns?.slice(0, 10).map((campaign) => (
                    <tr key={campaign.id} className="border-b hover:bg-muted/50">
                      <td className="p-2">
                        <div>
                          <p className="font-medium">{campaign.customerName}</p>
                          <p className="text-xs text-muted-foreground">{campaign.customerEmail}</p>
                        </div>
                      </td>
                      <td className="p-2">
                        <Badge variant="outline" className="capitalize">
                          {campaign.previousTier}
                        </Badge>
                      </td>
                      <td className="p-2">
                        {getStatusBadge(campaign.status)}
                      </td>
                      <td className="p-2">
                        {campaign.discountPercent > 0 ? (
                          <span className="text-green-600 font-medium">
                            {campaign.discountPercent}%
                          </span>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </td>
                      <td className="p-2 text-muted-foreground">
                        {new Date(campaign.createdAt).toLocaleDateString('de-DE')}
                      </td>
                    </tr>
                  ))}
                  {(!campaigns || campaigns.length === 0) && (
                    <tr>
                      <td colSpan={5} className="p-4 text-center text-muted-foreground">
                        Keine aktiven Kampagnen. Klicken Sie auf "Auto-Start" um neue Kampagnen zu starten.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Churned Customers */}
        <Card>
          <CardHeader>
            <CardTitle>Kürzlich gekündigte Kunden</CardTitle>
            <CardDescription>
              Kunden ohne aktive Win-Back-Kampagne
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-2">Kunde</th>
                    <th className="text-left p-2">Plan</th>
                    <th className="text-left p-2">Monate aktiv</th>
                    <th className="text-left p-2">Gesamtumsatz</th>
                    <th className="text-left p-2">Gekündigt am</th>
                  </tr>
                </thead>
                <tbody>
                  {churned?.slice(0, 5).map((customer) => (
                    <tr key={customer.userId} className="border-b hover:bg-muted/50">
                      <td className="p-2">
                        <div>
                          <p className="font-medium">{customer.name}</p>
                          <p className="text-xs text-muted-foreground">{customer.email}</p>
                        </div>
                      </td>
                      <td className="p-2">
                        <Badge variant="outline" className="capitalize">
                          {customer.previousTier}
                        </Badge>
                      </td>
                      <td className="p-2">{customer.monthsActive}</td>
                      <td className="p-2">{formatCurrency(customer.totalSpent)}</td>
                      <td className="p-2 text-muted-foreground">
                        {new Date(customer.cancelledAt).toLocaleDateString('de-DE')}
                      </td>
                    </tr>
                  ))}
                  {(!churned || churned.length === 0) && (
                    <tr>
                      <td colSpan={5} className="p-4 text-center text-muted-foreground">
                        Keine kürzlich gekündigten Kunden gefunden.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
