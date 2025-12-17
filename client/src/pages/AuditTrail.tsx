import { useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { History, Download, Search, Filter, FileJson, FileText, Eye, ChevronLeft, ChevronRight } from 'lucide-react';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';

const ACTION_NAMES: Record<string, string> = {
  create: 'Erstellt',
  update: 'Aktualisiert',
  delete: 'Gelöscht',
  view: 'Angesehen',
  export: 'Exportiert',
  approve: 'Genehmigt',
  reject: 'Abgelehnt',
  submit: 'Eingereicht',
  archive: 'Archiviert',
};

const CATEGORY_NAMES: Record<string, string> = {
  system_management: 'Systemverwaltung',
  compliance: 'Compliance',
  certification: 'Zertifizierung',
  user_management: 'Benutzerverwaltung',
  settings: 'Einstellungen',
  billing: 'Abrechnung',
  api_access: 'API-Zugriff',
  document: 'Dokument',
  security: 'Sicherheit',
};

const ACTION_COLORS: Record<string, string> = {
  create: 'bg-green-100 text-green-800',
  update: 'bg-blue-100 text-blue-800',
  delete: 'bg-red-100 text-red-800',
  view: 'bg-gray-100 text-gray-800',
  export: 'bg-purple-100 text-purple-800',
  approve: 'bg-emerald-100 text-emerald-800',
  reject: 'bg-orange-100 text-orange-800',
  submit: 'bg-cyan-100 text-cyan-800',
  archive: 'bg-amber-100 text-amber-800',
};

export default function AuditTrail() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedAction, setSelectedAction] = useState<string>('');
  const [page, setPage] = useState(0);
  const [selectedEntry, setSelectedEntry] = useState<{
    id: number;
    createdAt: Date;
    userName?: string | null;
    userEmail?: string | null;
    action: string;
    category: string;
    entityType: string;
    entityId: number;
    description?: string | null;
    changedFields?: string[] | null;
    ipAddress?: string | null;
  } | null>(null);
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [exportRange, setExportRange] = useState({
    fromDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    toDate: new Date().toISOString().split('T')[0],
    format: 'json' as 'json' | 'csv',
  });

  const pageSize = 20;

  const { data: logs, isLoading } = trpc.audit.list.useQuery({
    category: selectedCategory as never || undefined,
    action: selectedAction as never || undefined,
    limit: pageSize,
    offset: page * pageSize,
  });

  const { data: stats } = trpc.audit.stats.useQuery({ days: 30 });

  const exportMutation = trpc.audit.export.useMutation({
    onSuccess: (data) => {
      if (exportRange.format === 'csv') {
        // Download CSV
        const blob = new Blob([data as string], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `audit-trail-${exportRange.fromDate}-${exportRange.toDate}.csv`;
        a.click();
        URL.revokeObjectURL(url);
      } else {
        // Download JSON
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `audit-trail-${exportRange.fromDate}-${exportRange.toDate}.json`;
        a.click();
        URL.revokeObjectURL(url);
      }
      toast.success('Export erfolgreich');
      setExportDialogOpen(false);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleExport = () => {
    exportMutation.mutate({
      fromDate: new Date(exportRange.fromDate),
      toDate: new Date(exportRange.toDate),
      format: exportRange.format,
    });
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleString('de-DE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <DashboardLayout>
      <div className="container py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">Audit-Trail</h1>
            <p className="text-muted-foreground mt-2">
              Lückenlose Dokumentation aller Änderungen für behördliche Prüfungen
            </p>
          </div>
          <Dialog open={exportDialogOpen} onOpenChange={setExportDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Download className="h-4 w-4 mr-2" />
                Exportieren
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Audit-Trail exportieren</DialogTitle>
                <DialogDescription>
                  Exportieren Sie den Audit-Trail für behördliche Prüfungen
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Von</label>
                    <Input
                      type="date"
                      value={exportRange.fromDate}
                      onChange={(e) => setExportRange({ ...exportRange, fromDate: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">Bis</label>
                    <Input
                      type="date"
                      value={exportRange.toDate}
                      onChange={(e) => setExportRange({ ...exportRange, toDate: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium">Format</label>
                  <div className="flex gap-2 mt-2">
                    <Button
                      variant={exportRange.format === 'json' ? 'default' : 'outline'}
                      onClick={() => setExportRange({ ...exportRange, format: 'json' })}
                      className="flex-1"
                    >
                      <FileJson className="h-4 w-4 mr-2" />
                      JSON
                    </Button>
                    <Button
                      variant={exportRange.format === 'csv' ? 'default' : 'outline'}
                      onClick={() => setExportRange({ ...exportRange, format: 'csv' })}
                      className="flex-1"
                    >
                      <FileText className="h-4 w-4 mr-2" />
                      CSV
                    </Button>
                  </div>
                </div>
                <Button onClick={handleExport} className="w-full" disabled={exportMutation.isPending}>
                  {exportMutation.isPending ? 'Exportiere...' : 'Export starten'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <History className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats?.totalEntries || 0}</p>
                  <p className="text-sm text-muted-foreground">Einträge (30 Tage)</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-sm">
                <p className="font-medium mb-2">Nach Aktion</p>
                <div className="flex flex-wrap gap-1">
                  {stats?.byAction && Object.entries(stats.byAction).slice(0, 3).map(([action, count]) => (
                    <Badge key={action} variant="secondary" className="text-xs">
                      {ACTION_NAMES[action]}: {count as number}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-sm">
                <p className="font-medium mb-2">Nach Kategorie</p>
                <div className="flex flex-wrap gap-1">
                  {stats?.byCategory && Object.entries(stats.byCategory).slice(0, 3).map(([cat, count]) => (
                    <Badge key={cat} variant="outline" className="text-xs">
                      {CATEGORY_NAMES[cat]}: {count as number}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="text-sm">
                <p className="font-medium mb-2">Letzte Aktivität</p>
                {stats?.recentActivity?.[0] && (
                  <p className="text-muted-foreground">
                    {ACTION_NAMES[stats.recentActivity[0].action]} • {stats.recentActivity[0].entityType}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="py-4">
            <div className="flex flex-wrap gap-4">
              <div className="flex-1 min-w-[200px]">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Suche..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Kategorie" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Alle Kategorien</SelectItem>
                  {Object.entries(CATEGORY_NAMES).map(([key, name]) => (
                    <SelectItem key={key} value={key}>{name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={selectedAction} onValueChange={setSelectedAction}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Aktion" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Alle Aktionen</SelectItem>
                  {Object.entries(ACTION_NAMES).map(([key, name]) => (
                    <SelectItem key={key} value={key}>{name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Audit Log Table */}
        <Card>
          <CardHeader>
            <CardTitle>Änderungsprotokoll</CardTitle>
            <CardDescription>Alle dokumentierten Änderungen und Aktionen</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Zeitstempel</TableHead>
                  <TableHead>Aktion</TableHead>
                  <TableHead>Kategorie</TableHead>
                  <TableHead>Entität</TableHead>
                  <TableHead>Benutzer</TableHead>
                  <TableHead className="text-right">Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8">
                      Laden...
                    </TableCell>
                  </TableRow>
                ) : logs && logs.length > 0 ? (
                  logs.map((log) => (
                    <TableRow key={log.id}>
                      <TableCell className="text-sm">
                        {formatDate(log.createdAt)}
                      </TableCell>
                      <TableCell>
                        <Badge className={ACTION_COLORS[log.action]}>
                          {ACTION_NAMES[log.action]}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm">
                        {CATEGORY_NAMES[log.category]}
                      </TableCell>
                      <TableCell className="text-sm">
                        {log.entityType} #{log.entityId}
                      </TableCell>
                      <TableCell className="text-sm">
                        {log.userName || log.userEmail}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setSelectedEntry(log)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                      <History className="h-12 w-12 mx-auto mb-4 opacity-50" />
                      <p>Keine Einträge gefunden</p>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>

            {/* Pagination */}
            <div className="flex items-center justify-between mt-4">
              <p className="text-sm text-muted-foreground">
                Seite {page + 1}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(Math.max(0, page - 1))}
                  disabled={page === 0}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(page + 1)}
                  disabled={!logs || logs.length < pageSize}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Details Dialog */}
        <Dialog open={!!selectedEntry} onOpenChange={(open) => !open && setSelectedEntry(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Audit-Eintrag Details</DialogTitle>
            </DialogHeader>
            {selectedEntry && (
              <div className="space-y-4 mt-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Zeitstempel</p>
                    <p>{formatDate(selectedEntry.createdAt)}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Benutzer</p>
                    <p>{selectedEntry.userName || selectedEntry.userEmail}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Aktion</p>
                    <Badge className={ACTION_COLORS[selectedEntry.action]}>
                      {ACTION_NAMES[selectedEntry.action]}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Kategorie</p>
                    <p>{CATEGORY_NAMES[selectedEntry.category]}</p>
                  </div>
                </div>
                {selectedEntry.description && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Beschreibung</p>
                    <p>{selectedEntry.description}</p>
                  </div>
                )}
                {selectedEntry.changedFields && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Geänderte Felder</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {selectedEntry.changedFields.map((field: string) => (
                        <Badge key={field} variant="outline">{field}</Badge>
                      ))}
                    </div>
                  </div>
                )}
                {selectedEntry.ipAddress && (
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">IP-Adresse</p>
                    <p className="font-mono text-sm">{selectedEntry.ipAddress}</p>
                  </div>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
