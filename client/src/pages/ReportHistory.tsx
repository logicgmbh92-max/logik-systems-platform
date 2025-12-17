import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import {
  History,
  Mail,
  FileText,
  CheckCircle2,
  XCircle,
  Clock,
  Send,
  Eye,
  Download,
  Search,
  Filter,
  Users,
  BarChart3,
  Calendar,
  Loader2,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

interface ReportHistoryItem {
  id: number;
  reportType: string;
  reportTitle: string;
  recipients: string[];
  recipientCount: number;
  status: string;
  sentAt: Date | null;
  deliveredCount: number;
  failedCount: number;
  openedCount: number;
  systemsIncluded: number;
  complianceScore: number | null;
  pdfUrl: string | null;
  createdAt: Date;
}

const statusConfig: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  pending: { label: "Ausstehend", color: "bg-yellow-100 text-yellow-800", icon: <Clock className="w-3 h-3" /> },
  sending: { label: "Wird gesendet", color: "bg-blue-100 text-blue-800", icon: <Send className="w-3 h-3" /> },
  sent: { label: "Gesendet", color: "bg-green-100 text-green-800", icon: <CheckCircle2 className="w-3 h-3" /> },
  failed: { label: "Fehlgeschlagen", color: "bg-red-100 text-red-800", icon: <XCircle className="w-3 h-3" /> },
  partial: { label: "Teilweise", color: "bg-orange-100 text-orange-800", icon: <AlertCircle className="w-3 h-3" /> },
};

const reportTypeLabels: Record<string, string> = {
  compliance_summary: "Compliance-Zusammenfassung",
  risk_assessment: "Risikobewertung",
  audit_report: "Audit-Bericht",
  custom: "Benutzerdefiniert",
};

export default function ReportHistory() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [selectedReport, setSelectedReport] = useState<ReportHistoryItem | null>(null);

  const { data: historyData, isLoading, refetch } = trpc.reportHistory.getHistory.useQuery({
    limit: 50,
    status: statusFilter !== "all" ? statusFilter : undefined,
    type: typeFilter !== "all" ? typeFilter : undefined,
  });

  const { data: statsData } = trpc.reportHistory.getHistoryStats.useQuery();

  const filteredHistory = historyData?.reports?.filter((report: ReportHistoryItem) =>
    report.reportTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
    report.recipients.some((r: string) => r.toLowerCase().includes(searchQuery.toLowerCase()))
  ) || [];

  const formatDate = (dateValue: Date | string | null) => {
    if (!dateValue) return "-";
    const date = dateValue instanceof Date ? dateValue : new Date(dateValue);
    return date.toLocaleString("de-DE", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <History className="w-6 h-6" />
              Report-Verlauf
            </h1>
            <p className="text-muted-foreground mt-1">
              Übersicht aller gesendeten Compliance-Reports
            </p>
          </div>
          <Button variant="outline" onClick={() => refetch()}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Aktualisieren
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Mail className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{statsData?.totalSent || 0}</p>
                  <p className="text-sm text-muted-foreground">Gesamt gesendet</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{statsData?.successRate || 0}%</p>
                  <p className="text-sm text-muted-foreground">Erfolgsrate</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Users className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{statsData?.totalRecipients || 0}</p>
                  <p className="text-sm text-muted-foreground">Empfänger erreicht</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <Eye className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{statsData?.openRate || 0}%</p>
                  <p className="text-sm text-muted-foreground">Öffnungsrate</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-wrap gap-4">
              <div className="flex-1 min-w-[200px]">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Suche nach Titel oder Empfänger..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[180px]">
                  <Filter className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Alle Status</SelectItem>
                  <SelectItem value="sent">Gesendet</SelectItem>
                  <SelectItem value="pending">Ausstehend</SelectItem>
                  <SelectItem value="failed">Fehlgeschlagen</SelectItem>
                  <SelectItem value="partial">Teilweise</SelectItem>
                </SelectContent>
              </Select>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-[200px]">
                  <FileText className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Report-Typ" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Alle Typen</SelectItem>
                  <SelectItem value="compliance_summary">Compliance-Zusammenfassung</SelectItem>
                  <SelectItem value="risk_assessment">Risikobewertung</SelectItem>
                  <SelectItem value="audit_report">Audit-Bericht</SelectItem>
                  <SelectItem value="custom">Benutzerdefiniert</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* History Table */}
        <Card>
          <CardHeader>
            <CardTitle>Gesendete Reports</CardTitle>
            <CardDescription>
              {filteredHistory.length} Reports gefunden
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
              </div>
            ) : filteredHistory.length === 0 ? (
              <div className="text-center py-12">
                <Mail className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">Noch keine Reports gesendet</p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Report</TableHead>
                    <TableHead>Typ</TableHead>
                    <TableHead>Empfänger</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Zustellung</TableHead>
                    <TableHead>Gesendet</TableHead>
                    <TableHead className="text-right">Aktionen</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredHistory.map((report: ReportHistoryItem) => {
                    const status = statusConfig[report.status] || statusConfig.pending;
                    return (
                      <TableRow key={report.id}>
                        <TableCell>
                          <div className="font-medium">{report.reportTitle}</div>
                          {report.complianceScore !== null && (
                            <div className="text-xs text-muted-foreground">
                              Score: {report.complianceScore}%
                            </div>
                          )}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {reportTypeLabels[report.reportType] || report.reportType}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Users className="w-4 h-4 text-muted-foreground" />
                            <span>{report.recipientCount}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={`${status.color} flex items-center gap-1 w-fit`}>
                            {status.icon}
                            {status.label}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <span className="text-green-600">{report.deliveredCount}</span>
                            {" / "}
                            <span className="text-red-600">{report.failedCount}</span>
                            {report.openedCount > 0 && (
                              <span className="text-muted-foreground ml-2">
                                ({report.openedCount} geöffnet)
                              </span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">{formatDate(report.sentAt)}</div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setSelectedReport(report)}
                            >
                              <Eye className="w-4 h-4" />
                            </Button>
                            {report.pdfUrl && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => window.open(report.pdfUrl!, "_blank")}
                              >
                                <Download className="w-4 h-4" />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Detail Dialog */}
        <Dialog open={!!selectedReport} onOpenChange={() => setSelectedReport(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{selectedReport?.reportTitle}</DialogTitle>
              <DialogDescription>
                Report-Details und Empfänger-Tracking
              </DialogDescription>
            </DialogHeader>
            {selectedReport && (
              <Tabs defaultValue="details" className="mt-4">
                <TabsList>
                  <TabsTrigger value="details">Details</TabsTrigger>
                  <TabsTrigger value="recipients">Empfänger</TabsTrigger>
                </TabsList>
                <TabsContent value="details" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <p className="text-sm text-muted-foreground">Report-Typ</p>
                      <p className="font-medium">
                        {reportTypeLabels[selectedReport.reportType]}
                      </p>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <p className="text-sm text-muted-foreground">Status</p>
                      <Badge className={statusConfig[selectedReport.status]?.color}>
                        {statusConfig[selectedReport.status]?.label}
                      </Badge>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <p className="text-sm text-muted-foreground">Compliance-Score</p>
                      <p className="font-medium">
                        {selectedReport.complianceScore !== null
                          ? `${selectedReport.complianceScore}%`
                          : "-"}
                      </p>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <p className="text-sm text-muted-foreground">AI-Systeme</p>
                      <p className="font-medium">{selectedReport.systemsIncluded}</p>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <p className="text-sm text-muted-foreground">Gesendet am</p>
                      <p className="font-medium">{formatDate(selectedReport.sentAt)}</p>
                    </div>
                    <div className="p-4 bg-gray-50 rounded-lg">
                      <p className="text-sm text-muted-foreground">Erstellt am</p>
                      <p className="font-medium">{formatDate(selectedReport.createdAt)}</p>
                    </div>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm text-muted-foreground mb-2">Zustellungs-Statistik</p>
                    <div className="flex gap-4">
                      <div>
                        <span className="text-green-600 font-bold">{selectedReport.deliveredCount}</span>
                        <span className="text-sm text-muted-foreground ml-1">zugestellt</span>
                      </div>
                      <div>
                        <span className="text-red-600 font-bold">{selectedReport.failedCount}</span>
                        <span className="text-sm text-muted-foreground ml-1">fehlgeschlagen</span>
                      </div>
                      <div>
                        <span className="text-blue-600 font-bold">{selectedReport.openedCount}</span>
                        <span className="text-sm text-muted-foreground ml-1">geöffnet</span>
                      </div>
                    </div>
                  </div>
                </TabsContent>
                <TabsContent value="recipients" className="space-y-2">
                  <p className="text-sm text-muted-foreground mb-2">
                    {selectedReport.recipientCount} Empfänger
                  </p>
                  <div className="max-h-[300px] overflow-y-auto space-y-2">
                    {selectedReport.recipients.map((email: string, index: number) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                      >
                        <div className="flex items-center gap-2">
                          <Mail className="w-4 h-4 text-muted-foreground" />
                          <span>{email}</span>
                        </div>
                        <CheckCircle2 className="w-4 h-4 text-green-600" />
                      </div>
                    ))}
                  </div>
                </TabsContent>
              </Tabs>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
