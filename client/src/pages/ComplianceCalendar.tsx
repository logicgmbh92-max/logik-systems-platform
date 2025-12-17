import { useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Calendar, Clock, AlertTriangle, CheckCircle, Plus, Bell, Repeat, Trash2 } from 'lucide-react';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';

const DEADLINE_TYPES: Record<string, string> = {
  certification_renewal: 'Zertifizierungserneuerung',
  audit_due: 'Audit fällig',
  documentation_update: 'Dokumentationsaktualisierung',
  risk_assessment_review: 'Risikobewertungs-Review',
  incident_report: 'Vorfallbericht',
  regulatory_deadline: 'Regulatorische Frist',
  custom: 'Benutzerdefiniert',
};

const PRIORITY_COLORS: Record<string, string> = {
  low: 'bg-gray-100 text-gray-800',
  medium: 'bg-blue-100 text-blue-800',
  high: 'bg-orange-100 text-orange-800',
  critical: 'bg-red-100 text-red-800',
};

export default function ComplianceCalendar() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newDeadline, setNewDeadline] = useState({
    title: '',
    description: '',
    deadlineType: 'custom' as const,
    dueDate: '',
    reminderDays: 7,
    isRecurring: false,
    recurringInterval: undefined as 'monthly' | 'quarterly' | 'semi_annual' | 'annual' | undefined,
    priority: 'medium' as const,
  });

  const utils = trpc.useUtils();
  const { data: summary } = trpc.calendar.summary.useQuery();
  const { data: upcoming } = trpc.calendar.upcoming.useQuery({ days: 30 });
  const { data: overdue } = trpc.calendar.overdue.useQuery();

  const createMutation = trpc.calendar.create.useMutation({
    onSuccess: () => {
      toast.success('Frist erstellt');
      setIsCreateOpen(false);
      setNewDeadline({
        title: '',
        description: '',
        deadlineType: 'custom',
        dueDate: '',
        reminderDays: 7,
        isRecurring: false,
        recurringInterval: undefined,
        priority: 'medium',
      });
      utils.calendar.invalidate();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const completeMutation = trpc.calendar.complete.useMutation({
    onSuccess: () => {
      toast.success('Frist als erledigt markiert');
      utils.calendar.invalidate();
    },
  });

  const deleteMutation = trpc.calendar.delete.useMutation({
    onSuccess: () => {
      toast.success('Frist gelöscht');
      utils.calendar.invalidate();
    },
  });

  const handleCreate = () => {
    if (!newDeadline.title || !newDeadline.dueDate) {
      toast.error('Bitte Titel und Fälligkeitsdatum eingeben');
      return;
    }
    createMutation.mutate({
      ...newDeadline,
      dueDate: new Date(newDeadline.dueDate),
    });
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('de-DE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const getDaysUntil = (date: Date) => {
    const now = new Date();
    const due = new Date(date);
    const diff = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return diff;
  };

  return (
    <DashboardLayout>
      <div className="container py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">Compliance-Kalender</h1>
            <p className="text-muted-foreground mt-2">
              Verwalten Sie Fristen, Deadlines und automatische Erinnerungen
            </p>
          </div>
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Neue Frist
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Neue Frist erstellen</DialogTitle>
                <DialogDescription>
                  Erstellen Sie eine neue Compliance-Frist mit automatischer Erinnerung
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div>
                  <Label>Titel</Label>
                  <Input
                    value={newDeadline.title}
                    onChange={(e) => setNewDeadline({ ...newDeadline, title: e.target.value })}
                    placeholder="z.B. Jährliche Risikobewertung"
                  />
                </div>
                <div>
                  <Label>Beschreibung</Label>
                  <Textarea
                    value={newDeadline.description}
                    onChange={(e) => setNewDeadline({ ...newDeadline, description: e.target.value })}
                    placeholder="Optionale Details..."
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Typ</Label>
                    <Select
                      value={newDeadline.deadlineType}
                      onValueChange={(v) => setNewDeadline({ ...newDeadline, deadlineType: v as typeof newDeadline.deadlineType })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(DEADLINE_TYPES).map(([key, name]) => (
                          <SelectItem key={key} value={key}>{name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Priorität</Label>
                    <Select
                      value={newDeadline.priority}
                      onValueChange={(v) => setNewDeadline({ ...newDeadline, priority: v as typeof newDeadline.priority })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Niedrig</SelectItem>
                        <SelectItem value="medium">Mittel</SelectItem>
                        <SelectItem value="high">Hoch</SelectItem>
                        <SelectItem value="critical">Kritisch</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Fälligkeitsdatum</Label>
                    <Input
                      type="date"
                      value={newDeadline.dueDate}
                      onChange={(e) => setNewDeadline({ ...newDeadline, dueDate: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label>Erinnerung (Tage vorher)</Label>
                    <Input
                      type="number"
                      value={newDeadline.reminderDays}
                      onChange={(e) => setNewDeadline({ ...newDeadline, reminderDays: parseInt(e.target.value) })}
                    />
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newDeadline.isRecurring}
                      onChange={(e) => setNewDeadline({ ...newDeadline, isRecurring: e.target.checked })}
                      className="rounded"
                    />
                    <span className="text-sm">Wiederkehrend</span>
                  </label>
                  {newDeadline.isRecurring && (
                    <Select
                      value={newDeadline.recurringInterval}
                      onValueChange={(v) => setNewDeadline({ ...newDeadline, recurringInterval: v as typeof newDeadline.recurringInterval })}
                    >
                      <SelectTrigger className="w-[150px]">
                        <SelectValue placeholder="Intervall" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="monthly">Monatlich</SelectItem>
                        <SelectItem value="quarterly">Vierteljährlich</SelectItem>
                        <SelectItem value="semi_annual">Halbjährlich</SelectItem>
                        <SelectItem value="annual">Jährlich</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                </div>
                <Button onClick={handleCreate} className="w-full" disabled={createMutation.isPending}>
                  {createMutation.isPending ? 'Erstelle...' : 'Frist erstellen'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Calendar className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{summary?.upcomingCount || 0}</p>
                  <p className="text-sm text-muted-foreground">Anstehend (30 Tage)</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-red-100 rounded-lg">
                  <AlertTriangle className="h-5 w-5 text-red-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{summary?.overdueCount || 0}</p>
                  <p className="text-sm text-muted-foreground">Überfällig</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{summary?.completedCount || 0}</p>
                  <p className="text-sm text-muted-foreground">Erledigt</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Clock className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm font-medium">
                    {summary?.nextDeadline ? formatDate(summary.nextDeadline.dueDate) : '-'}
                  </p>
                  <p className="text-sm text-muted-foreground">Nächste Frist</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Overdue Deadlines */}
        {overdue && overdue.length > 0 && (
          <Card className="mb-6 border-red-200 bg-red-50">
            <CardHeader>
              <CardTitle className="text-red-700 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Überfällige Fristen
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {overdue.map(({ deadline }) => (
                  <div key={deadline.id} className="flex items-center justify-between p-3 bg-white rounded-lg border border-red-200">
                    <div>
                      <p className="font-medium">{deadline.title}</p>
                      <p className="text-sm text-red-600">
                        Fällig seit {Math.abs(getDaysUntil(deadline.dueDate))} Tagen
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => completeMutation.mutate({ deadlineId: deadline.id })}
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Erledigt
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Upcoming Deadlines */}
        <Card>
          <CardHeader>
            <CardTitle>Anstehende Fristen</CardTitle>
            <CardDescription>Fristen in den nächsten 30 Tagen</CardDescription>
          </CardHeader>
          <CardContent>
            {upcoming && upcoming.length > 0 ? (
              <div className="space-y-3">
                {upcoming.map(({ deadline, aiSystem }) => {
                  const daysUntil = getDaysUntil(deadline.dueDate);
                  return (
                    <div key={deadline.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                      <div className="flex items-start gap-4">
                        <div className="p-2 bg-muted rounded-lg">
                          <Calendar className="h-5 w-5" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-medium">{deadline.title}</p>
                            {deadline.isRecurring && (
                              <Repeat className="h-4 w-4 text-muted-foreground" />
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {DEADLINE_TYPES[deadline.deadlineType]}
                            {aiSystem && ` • ${aiSystem.name}`}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge className={PRIORITY_COLORS[deadline.priority]}>
                              {deadline.priority === 'low' && 'Niedrig'}
                              {deadline.priority === 'medium' && 'Mittel'}
                              {deadline.priority === 'high' && 'Hoch'}
                              {deadline.priority === 'critical' && 'Kritisch'}
                            </Badge>
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <Bell className="h-3 w-3" />
                              {deadline.reminderDays} Tage vorher
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="font-medium">{formatDate(deadline.dueDate)}</p>
                          <p className={`text-sm ${daysUntil <= 3 ? 'text-red-600' : daysUntil <= 7 ? 'text-orange-600' : 'text-muted-foreground'}`}>
                            {daysUntil === 0 ? 'Heute' : daysUntil === 1 ? 'Morgen' : `In ${daysUntil} Tagen`}
                          </p>
                        </div>
                        <div className="flex gap-1">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => completeMutation.mutate({ deadlineId: deadline.id })}
                          >
                            <CheckCircle className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => deleteMutation.mutate({ deadlineId: deadline.id })}
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>Keine anstehenden Fristen</p>
                <p className="text-sm">Erstellen Sie eine neue Frist, um loszulegen</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
