import { useState } from 'react';
import { trpc } from '@/lib/trpc';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { toast } from 'sonner';
import { 
  FlaskConical, Play, Pause, Trophy, TrendingUp, 
  RefreshCw, Plus, Trash2, Target, Percent, Mail
} from 'lucide-react';

export default function AdminABTestDashboard() {
  const [isCreating, setIsCreating] = useState(false);
  const [newTestName, setNewTestName] = useState('');
  const [newTestType, setNewTestType] = useState<'subject_line' | 'discount'>('subject_line');

  const { data: tests, isLoading, refetch } = trpc.abTest.getAll.useQuery(undefined, {
    staleTime: 30000,
  });

  const { data: summary } = trpc.abTest.getSummary.useQuery(undefined, {
    staleTime: 30000,
  });

  const createQuickTest = trpc.abTest.createQuick.useMutation({
    onSuccess: () => {
      toast.success('A/B-Test erstellt');
      setIsCreating(false);
      setNewTestName('');
      refetch();
    },
    onError: (error) => {
      toast.error(`Fehler: ${error.message}`);
    },
  });

  const startTest = trpc.abTest.start.useMutation({
    onSuccess: () => {
      toast.success('Test gestartet');
      refetch();
    },
  });

  const pauseTest = trpc.abTest.pause.useMutation({
    onSuccess: () => {
      toast.success('Test pausiert');
      refetch();
    },
  });

  const deleteTest = trpc.abTest.delete.useMutation({
    onSuccess: () => {
      toast.success('Test gelöscht');
      refetch();
    },
  });

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </DashboardLayout>
    );
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'draft':
        return <Badge variant="secondary">Entwurf</Badge>;
      case 'running':
        return <Badge className="bg-green-500">Läuft</Badge>;
      case 'paused':
        return <Badge variant="outline">Pausiert</Badge>;
      case 'completed':
        return <Badge className="bg-blue-500">Abgeschlossen</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <FlaskConical className="h-8 w-8 text-purple-500" />
              A/B-Testing
            </h1>
            <p className="text-muted-foreground mt-1">
              Optimieren Sie Win-Back-Kampagnen durch datengetriebene Tests
            </p>
          </div>
          <Dialog open={isCreating} onOpenChange={setIsCreating}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Neuer Test
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Neuen A/B-Test erstellen</DialogTitle>
                <DialogDescription>
                  Wählen Sie einen Testtyp und Namen
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label>Testname</Label>
                  <Input
                    placeholder="z.B. Win-Back Betreffzeilen Q4"
                    value={newTestName}
                    onChange={(e) => setNewTestName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Testtyp</Label>
                  <Select value={newTestType} onValueChange={(v: 'subject_line' | 'discount') => setNewTestType(v)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="subject_line">
                        <div className="flex items-center gap-2">
                          <Mail className="h-4 w-4" />
                          Betreffzeilen
                        </div>
                      </SelectItem>
                      <SelectItem value="discount">
                        <div className="flex items-center gap-2">
                          <Percent className="h-4 w-4" />
                          Rabattstufen
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button 
                  className="w-full" 
                  onClick={() => createQuickTest.mutate({ type: newTestType, name: newTestName })}
                  disabled={!newTestName || createQuickTest.isPending}
                >
                  {createQuickTest.isPending ? (
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Plus className="h-4 w-4 mr-2" />
                  )}
                  Test erstellen
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Aktive Tests
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{summary?.activeTests || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">
                von {summary?.totalTests || 0} gesamt
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Abgeschlossene Tests
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {summary?.completedTests || 0}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                mit Gewinner ermittelt
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Ø Conversion-Lift
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                +{summary?.avgLift || 0}%
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                durch Optimierung
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                Revenue-Lift
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-600">
                €{((summary?.totalRevenueLift || 0) / 100).toLocaleString('de-DE')}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                zusätzlicher Umsatz
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Best Performing Info */}
        {summary?.bestPerformingVariant && (
          <Card className="border-yellow-200 bg-yellow-50/50">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-yellow-100 rounded-lg">
                  <Trophy className="h-6 w-6 text-yellow-600" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Best Performer aller Zeiten</p>
                  <p className="font-semibold text-lg">{summary.bestPerformingVariant}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Tests List */}
        <Card>
          <CardHeader>
            <CardTitle>Alle Tests</CardTitle>
            <CardDescription>
              Verwalten Sie Ihre A/B-Tests
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {tests?.map((test) => (
                <div key={test.id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold">{test.name}</h3>
                        {getStatusBadge(test.status)}
                        {test.winningVariantId && (
                          <Badge className="bg-yellow-500">
                            <Trophy className="h-3 w-3 mr-1" />
                            Gewinner
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">{test.description}</p>
                    </div>
                    <div className="flex gap-2">
                      {test.status === 'draft' && (
                        <Button size="sm" onClick={() => startTest.mutate({ testId: test.id })}>
                          <Play className="h-4 w-4 mr-1" />
                          Starten
                        </Button>
                      )}
                      {test.status === 'running' && (
                        <Button size="sm" variant="outline" onClick={() => pauseTest.mutate({ testId: test.id })}>
                          <Pause className="h-4 w-4 mr-1" />
                          Pausieren
                        </Button>
                      )}
                      {test.status === 'paused' && (
                        <Button size="sm" onClick={() => startTest.mutate({ testId: test.id })}>
                          <Play className="h-4 w-4 mr-1" />
                          Fortsetzen
                        </Button>
                      )}
                      <Button 
                        size="sm" 
                        variant="destructive"
                        onClick={() => deleteTest.mutate({ testId: test.id })}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Variants Performance */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {test.variants.map((variant, i) => {
                      const metrics = test.metrics.find(m => m.variantId === variant.id);
                      const isWinner = test.winningVariantId === variant.id;
                      
                      return (
                        <div 
                          key={variant.id} 
                          className={`p-3 rounded-lg border ${isWinner ? 'border-yellow-400 bg-yellow-50' : 'bg-muted/30'}`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-medium text-sm">{variant.name}</span>
                            {isWinner && <Trophy className="h-4 w-4 text-yellow-500" />}
                          </div>
                          <div className="space-y-1 text-xs">
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Gesendet:</span>
                              <span>{metrics?.sent || 0}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Open Rate:</span>
                              <span>{(metrics?.openRate || 0).toFixed(1)}%</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Click Rate:</span>
                              <span>{(metrics?.clickRate || 0).toFixed(1)}%</span>
                            </div>
                            <div className="flex justify-between font-medium">
                              <span>Conversion:</span>
                              <span className="text-green-600">{(metrics?.conversionRate || 0).toFixed(1)}%</span>
                            </div>
                          </div>
                          <Progress 
                            value={metrics?.conversionRate || 0} 
                            className="mt-2 h-1"
                          />
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}

              {(!tests || tests.length === 0) && (
                <div className="text-center py-8 text-muted-foreground">
                  <FlaskConical className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Noch keine A/B-Tests erstellt.</p>
                  <p className="text-sm">Klicken Sie auf "Neuer Test" um zu beginnen.</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
