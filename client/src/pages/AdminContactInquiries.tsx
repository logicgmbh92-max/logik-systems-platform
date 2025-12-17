/**
 * Admin Contact Inquiries Page
 * 
 * Comprehensive management for contact form submissions with:
 * - Real-time statistics and conversion tracking
 * - Advanced filtering (status, reason, date, industry)
 * - Bulk actions for status updates
 * - Team member assignment with notes
 * - CSV/Excel export functionality
 * - Communication history and activity log
 */

import { useState, useMemo } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import {
  Search,
  Filter,
  Mail,
  Phone,
  Building2,
  Calendar,
  User,
  MessageSquare,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  TrendingUp,
  Users,
  Inbox,
  ArrowRight,
  Download,
  FileSpreadsheet,
  UserPlus,
  Percent,
  Target,
  BarChart3,
  RefreshCw,
  Star,
  ExternalLink,
} from "lucide-react";

// Status configuration
const statusConfig = {
  new: { label: "Neu", color: "bg-blue-100 text-blue-800 border-blue-200", icon: Inbox },
  contacted: { label: "Kontaktiert", color: "bg-yellow-100 text-yellow-800 border-yellow-200", icon: Phone },
  qualified: { label: "Qualifiziert", color: "bg-purple-100 text-purple-800 border-purple-200", icon: CheckCircle },
  converted: { label: "Konvertiert", color: "bg-green-100 text-green-800 border-green-200", icon: TrendingUp },
  closed: { label: "Geschlossen", color: "bg-gray-100 text-gray-800 border-gray-200", icon: XCircle },
};

// Reason labels
const reasonLabels: Record<string, string> = {
  demo: "Demo-Termin",
  enterprise: "Enterprise-Anfrage",
  partnership: "Partnerschaft",
  support: "Support",
  press: "Presse",
  other: "Sonstiges",
};

// Industry labels
const industryLabels: Record<string, string> = {
  finance: "Finanzwesen",
  healthcare: "Gesundheitswesen",
  automotive: "Automotive",
  manufacturing: "Fertigung",
  technology: "Technologie",
  retail: "Einzelhandel",
  government: "Öffentlicher Sektor",
  education: "Bildung",
  other: "Sonstiges",
};

// Company size labels
const companySizeLabels: Record<string, string> = {
  "1-10": "1-10 Mitarbeiter",
  "11-50": "11-50 Mitarbeiter",
  "51-200": "51-200 Mitarbeiter",
  "201-500": "201-500 Mitarbeiter",
  "501-1000": "501-1.000 Mitarbeiter",
  "1000+": "1.000+ Mitarbeiter",
};

export default function AdminContactInquiries() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [reasonFilter, setReasonFilter] = useState<string>("all");
  const [industryFilter, setIndustryFilter] = useState<string>("all");
  const [dateFilter, setDateFilter] = useState<string>("all");
  const [selectedInquiry, setSelectedInquiry] = useState<any>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const [isBulkOpen, setIsBulkOpen] = useState(false);
  const [notes, setNotes] = useState("");
  const [assignmentNotes, setAssignmentNotes] = useState("");
  const [selectedAssignee, setSelectedAssignee] = useState<string>("");
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [bulkStatus, setBulkStatus] = useState<string>("");

  // Fetch inquiries
  const { data: inquiries, isLoading, refetch } = trpc.contact.list.useQuery({
    status: statusFilter !== "all" ? statusFilter as any : undefined,
  });

  // Fetch stats
  const { data: stats } = trpc.contact.stats.useQuery();

  // Fetch team members for assignment
  const { data: teamMembers } = trpc.admin.users.useQuery();

  // Update status mutation
  const updateStatusMutation = trpc.contact.updateStatus.useMutation({
    onSuccess: () => {
      toast.success("Status erfolgreich aktualisiert");
      refetch();
      setIsDetailOpen(false);
      setNotes("");
    },
    onError: (error) => {
      toast.error(error.message || "Fehler beim Aktualisieren");
    },
  });

  // Assign mutation
  const assignMutation = trpc.contact.assign.useMutation({
    onSuccess: () => {
      toast.success("Anfrage erfolgreich zugewiesen");
      refetch();
      setIsAssignOpen(false);
      setAssignmentNotes("");
      setSelectedAssignee("");
    },
    onError: (error) => {
      toast.error(error.message || "Fehler bei der Zuweisung");
    },
  });

  // Filter inquiries
  const filteredInquiries = useMemo(() => {
    if (!inquiries) return [];
    
    return inquiries.filter((inquiry) => {
      // Search filter
      if (searchTerm) {
        const searchLower = searchTerm.toLowerCase();
        const matchesSearch = 
          inquiry.firstName.toLowerCase().includes(searchLower) ||
          inquiry.lastName.toLowerCase().includes(searchLower) ||
          inquiry.email.toLowerCase().includes(searchLower) ||
          inquiry.company.toLowerCase().includes(searchLower);
        if (!matchesSearch) return false;
      }

      // Reason filter
      if (reasonFilter !== "all" && inquiry.reason !== reasonFilter) return false;

      // Industry filter
      if (industryFilter !== "all" && inquiry.industry !== industryFilter) return false;

      // Date filter
      if (dateFilter !== "all") {
        const inquiryDate = new Date(inquiry.createdAt);
        const now = new Date();
        switch (dateFilter) {
          case "today":
            if (inquiryDate.toDateString() !== now.toDateString()) return false;
            break;
          case "week":
            const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            if (inquiryDate < weekAgo) return false;
            break;
          case "month":
            const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
            if (inquiryDate < monthAgo) return false;
            break;
        }
      }

      return true;
    });
  }, [inquiries, searchTerm, reasonFilter, industryFilter, dateFilter]);

  const handleStatusChange = (id: number, newStatus: string) => {
    updateStatusMutation.mutate({
      id,
      status: newStatus as any,
      notes: notes || undefined,
    });
  };

  const handleAssign = () => {
    if (!selectedInquiry || !selectedAssignee) return;
    assignMutation.mutate({
      id: selectedInquiry.id,
      assignedTo: parseInt(selectedAssignee),
      notes: assignmentNotes || undefined,
    });
  };

  const handleBulkStatusUpdate = () => {
    if (selectedIds.length === 0 || !bulkStatus) return;
    
    // Update each selected inquiry
    Promise.all(
      selectedIds.map((id) =>
        updateStatusMutation.mutateAsync({ id, status: bulkStatus as any })
      )
    ).then(() => {
      toast.success(`${selectedIds.length} Anfragen aktualisiert`);
      setSelectedIds([]);
      setBulkStatus("");
      setIsBulkOpen(false);
      refetch();
    });
  };

  const handleExportCSV = () => {
    if (!filteredInquiries || filteredInquiries.length === 0) {
      toast.error("Keine Daten zum Exportieren");
      return;
    }

    const headers = [
      "ID", "Vorname", "Nachname", "E-Mail", "Telefon", "Unternehmen", 
      "Position", "Größe", "Branche", "Anliegen", "Status", "Nachricht", "Erstellt"
    ];

    const rows = filteredInquiries.map((i) => [
      i.id,
      i.firstName,
      i.lastName,
      i.email,
      i.phone || "",
      i.company,
      i.jobTitle || "",
      i.companySize || "",
      industryLabels[i.industry || ""] || i.industry || "",
      reasonLabels[i.reason] || i.reason,
      statusConfig[i.status as keyof typeof statusConfig]?.label || i.status,
      `"${(i.message || "").replace(/"/g, '""')}"`,
      new Date(i.createdAt).toISOString(),
    ]);

    const csv = [headers.join(";"), ...rows.map((r) => r.join(";"))].join("\n");
    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `kontaktanfragen_${new Date().toISOString().split("T")[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success("Export erfolgreich");
  };

  const formatDate = (date: Date | string | null) => {
    if (!date) return "-";
    return new Date(date).toLocaleDateString("de-DE", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredInquiries.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredInquiries.map((i) => i.id));
    }
  };

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Kontaktanfragen</h1>
            <p className="text-muted-foreground mt-1">
              Verwalten Sie eingehende Kontaktanfragen und Demo-Buchungen
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => refetch()}>
              <RefreshCw className="w-4 h-4 mr-2" />
              Aktualisieren
            </Button>
            <Button variant="outline" onClick={handleExportCSV}>
              <Download className="w-4 h-4 mr-2" />
              CSV Export
            </Button>
          </div>
        </div>

        {/* Stats Cards - Enhanced */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
          <Card className="col-span-2">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Gesamt</p>
                  <p className="text-3xl font-bold">{stats?.total || 0}</p>
                </div>
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <Users className="w-6 h-6 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Inbox className="w-5 h-5 text-blue-500" />
                <div>
                  <p className="text-2xl font-bold">{stats?.byStatus?.new || 0}</p>
                  <p className="text-xs text-muted-foreground">Neu</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Phone className="w-5 h-5 text-yellow-500" />
                <div>
                  <p className="text-2xl font-bold">{stats?.byStatus?.contacted || 0}</p>
                  <p className="text-xs text-muted-foreground">Kontaktiert</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-purple-500" />
                <div>
                  <p className="text-2xl font-bold">{stats?.byStatus?.qualified || 0}</p>
                  <p className="text-xs text-muted-foreground">Qualifiziert</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-green-500" />
                <div>
                  <p className="text-2xl font-bold">{stats?.byStatus?.converted || 0}</p>
                  <p className="text-xs text-muted-foreground">Konvertiert</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Percent className="w-5 h-5 text-green-600" />
                <div>
                  <p className="text-2xl font-bold text-green-700">{stats?.conversionRate || 0}%</p>
                  <p className="text-xs text-green-600">Conversion</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Reason Breakdown */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <Card className="border-blue-200 bg-blue-50/50">
            <CardContent className="p-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Demo</span>
                <Badge variant="secondary">{stats?.byReason?.demo || 0}</Badge>
              </div>
            </CardContent>
          </Card>
          <Card className="border-purple-200 bg-purple-50/50">
            <CardContent className="p-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Enterprise</span>
                <Badge variant="secondary">{stats?.byReason?.enterprise || 0}</Badge>
              </div>
            </CardContent>
          </Card>
          <Card className="border-green-200 bg-green-50/50">
            <CardContent className="p-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Partner</span>
                <Badge variant="secondary">{stats?.byReason?.partnership || 0}</Badge>
              </div>
            </CardContent>
          </Card>
          <Card className="border-orange-200 bg-orange-50/50">
            <CardContent className="p-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Support</span>
                <Badge variant="secondary">{stats?.byReason?.support || 0}</Badge>
              </div>
            </CardContent>
          </Card>
          <Card className="border-pink-200 bg-pink-50/50">
            <CardContent className="p-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Presse</span>
                <Badge variant="secondary">{stats?.byReason?.press || 0}</Badge>
              </div>
            </CardContent>
          </Card>
          <Card className="border-gray-200 bg-gray-50/50">
            <CardContent className="p-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Sonstige</span>
                <Badge variant="secondary">{stats?.byReason?.other || 0}</Badge>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters - Enhanced */}
        <Card>
          <CardContent className="p-4">
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Suchen nach Name, E-Mail oder Firma..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9"
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-36">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Alle Status</SelectItem>
                    <SelectItem value="new">Neu</SelectItem>
                    <SelectItem value="contacted">Kontaktiert</SelectItem>
                    <SelectItem value="qualified">Qualifiziert</SelectItem>
                    <SelectItem value="converted">Konvertiert</SelectItem>
                    <SelectItem value="closed">Geschlossen</SelectItem>
                  </SelectContent>
                </Select>
                
                <Select value={reasonFilter} onValueChange={setReasonFilter}>
                  <SelectTrigger className="w-36">
                    <SelectValue placeholder="Anliegen" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Alle Anliegen</SelectItem>
                    <SelectItem value="demo">Demo</SelectItem>
                    <SelectItem value="enterprise">Enterprise</SelectItem>
                    <SelectItem value="partnership">Partnerschaft</SelectItem>
                    <SelectItem value="support">Support</SelectItem>
                    <SelectItem value="press">Presse</SelectItem>
                    <SelectItem value="other">Sonstiges</SelectItem>
                  </SelectContent>
                </Select>
                
                <Select value={industryFilter} onValueChange={setIndustryFilter}>
                  <SelectTrigger className="w-36">
                    <SelectValue placeholder="Branche" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Alle Branchen</SelectItem>
                    <SelectItem value="finance">Finanzwesen</SelectItem>
                    <SelectItem value="healthcare">Gesundheit</SelectItem>
                    <SelectItem value="automotive">Automotive</SelectItem>
                    <SelectItem value="manufacturing">Fertigung</SelectItem>
                    <SelectItem value="technology">Technologie</SelectItem>
                    <SelectItem value="retail">Einzelhandel</SelectItem>
                    <SelectItem value="government">Öffentlich</SelectItem>
                    <SelectItem value="education">Bildung</SelectItem>
                  </SelectContent>
                </Select>
                
                <Select value={dateFilter} onValueChange={setDateFilter}>
                  <SelectTrigger className="w-36">
                    <SelectValue placeholder="Zeitraum" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Alle Zeit</SelectItem>
                    <SelectItem value="today">Heute</SelectItem>
                    <SelectItem value="week">Diese Woche</SelectItem>
                    <SelectItem value="month">Dieser Monat</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Bulk Actions Bar */}
        {selectedIds.length > 0 && (
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <span className="font-medium">
                  {selectedIds.length} Anfrage{selectedIds.length > 1 ? "n" : ""} ausgewählt
                </span>
                <div className="flex gap-2">
                  <Dialog open={isBulkOpen} onOpenChange={setIsBulkOpen}>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm">
                        Status ändern
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Bulk Status-Änderung</DialogTitle>
                        <DialogDescription>
                          Ändern Sie den Status für {selectedIds.length} ausgewählte Anfragen
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <Select value={bulkStatus} onValueChange={setBulkStatus}>
                          <SelectTrigger>
                            <SelectValue placeholder="Neuer Status wählen" />
                          </SelectTrigger>
                          <SelectContent>
                            {Object.entries(statusConfig).map(([key, config]) => (
                              <SelectItem key={key} value={key}>
                                {config.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setIsBulkOpen(false)}>
                          Abbrechen
                        </Button>
                        <Button onClick={handleBulkStatusUpdate} disabled={!bulkStatus}>
                          {selectedIds.length} Anfragen aktualisieren
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>
                  <Button variant="ghost" size="sm" onClick={() => setSelectedIds([])}>
                    Auswahl aufheben
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Inquiries List */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Anfragen ({filteredInquiries.length})</CardTitle>
                <CardDescription>
                  Klicken Sie auf eine Anfrage, um Details anzuzeigen
                </CardDescription>
              </div>
              {filteredInquiries.length > 0 && (
                <Button variant="ghost" size="sm" onClick={toggleSelectAll}>
                  {selectedIds.length === filteredInquiries.length ? "Keine auswählen" : "Alle auswählen"}
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse">
                    <div className="h-20 bg-muted rounded-lg" />
                  </div>
                ))}
              </div>
            ) : filteredInquiries.length === 0 ? (
              <div className="text-center py-12">
                <Inbox className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium">Keine Anfragen gefunden</h3>
                <p className="text-muted-foreground">
                  {searchTerm || statusFilter !== "all" || reasonFilter !== "all"
                    ? "Versuchen Sie andere Filterkriterien"
                    : "Neue Anfragen werden hier angezeigt"}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredInquiries.map((inquiry) => {
                  const StatusIcon = statusConfig[inquiry.status as keyof typeof statusConfig]?.icon || AlertCircle;
                  const isEnterprise = inquiry.reason === "enterprise";
                  
                  return (
                    <div
                      key={inquiry.id}
                      className={`flex items-center gap-4 p-4 border rounded-lg hover:bg-muted/50 transition-colors ${
                        isEnterprise ? "border-purple-200 bg-purple-50/30" : ""
                      }`}
                    >
                      <Checkbox
                        checked={selectedIds.includes(inquiry.id)}
                        onCheckedChange={() => toggleSelect(inquiry.id)}
                        onClick={(e) => e.stopPropagation()}
                      />
                      
                      <div
                        className="flex-1 flex items-center justify-between cursor-pointer"
                        onClick={() => {
                          setSelectedInquiry(inquiry);
                          setIsDetailOpen(true);
                          setNotes("");
                        }}
                      >
                        <div className="flex items-center gap-4">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            isEnterprise ? "bg-purple-100" : "bg-primary/10"
                          }`}>
                            {isEnterprise ? (
                              <Star className="w-5 h-5 text-purple-600" />
                            ) : (
                              <User className="w-5 h-5 text-primary" />
                            )}
                          </div>
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-medium">
                                {inquiry.firstName} {inquiry.lastName}
                              </span>
                              <Badge className={statusConfig[inquiry.status as keyof typeof statusConfig]?.color}>
                                {statusConfig[inquiry.status as keyof typeof statusConfig]?.label}
                              </Badge>
                              <Badge variant="outline">
                                {reasonLabels[inquiry.reason] || inquiry.reason}
                              </Badge>
                              {inquiry.industry && (
                                <Badge variant="secondary" className="text-xs">
                                  {industryLabels[inquiry.industry] || inquiry.industry}
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1 flex-wrap">
                              <span className="flex items-center gap-1">
                                <Building2 className="w-3 h-3" />
                                {inquiry.company}
                                {inquiry.companySize && ` (${inquiry.companySize})`}
                              </span>
                              <span className="flex items-center gap-1">
                                <Mail className="w-3 h-3" />
                                {inquiry.email}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {formatDate(inquiry.createdAt)}
                              </span>
                            </div>
                          </div>
                        </div>
                        <ArrowRight className="w-5 h-5 text-muted-foreground" />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Detail Dialog */}
        <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                {selectedInquiry?.reason === "enterprise" && (
                  <Star className="w-5 h-5 text-purple-500" />
                )}
                <User className="w-5 h-5" />
                {selectedInquiry?.firstName} {selectedInquiry?.lastName}
              </DialogTitle>
              <DialogDescription>
                Anfrage vom {formatDate(selectedInquiry?.createdAt)}
              </DialogDescription>
            </DialogHeader>
            
            <Tabs defaultValue="details" className="mt-4">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="details">Details</TabsTrigger>
                <TabsTrigger value="activity">Aktivität</TabsTrigger>
                <TabsTrigger value="actions">Aktionen</TabsTrigger>
              </TabsList>
              
              <TabsContent value="details" className="space-y-6 mt-4">
                {/* Contact Info */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-muted-foreground">E-Mail</Label>
                    <p className="font-medium flex items-center gap-2">
                      <Mail className="w-4 h-4" />
                      <a href={`mailto:${selectedInquiry?.email}`} className="text-primary hover:underline">
                        {selectedInquiry?.email}
                      </a>
                    </p>
                  </div>
                  {selectedInquiry?.phone && (
                    <div>
                      <Label className="text-muted-foreground">Telefon</Label>
                      <p className="font-medium flex items-center gap-2">
                        <Phone className="w-4 h-4" />
                        <a href={`tel:${selectedInquiry?.phone}`} className="text-primary hover:underline">
                          {selectedInquiry?.phone}
                        </a>
                      </p>
                    </div>
                  )}
                </div>

                {/* Company Info */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-muted-foreground">Unternehmen</Label>
                    <p className="font-medium">{selectedInquiry?.company}</p>
                  </div>
                  {selectedInquiry?.jobTitle && (
                    <div>
                      <Label className="text-muted-foreground">Position</Label>
                      <p className="font-medium">{selectedInquiry?.jobTitle}</p>
                    </div>
                  )}
                  {selectedInquiry?.companySize && (
                    <div>
                      <Label className="text-muted-foreground">Unternehmensgröße</Label>
                      <p className="font-medium">{companySizeLabels[selectedInquiry?.companySize] || selectedInquiry?.companySize}</p>
                    </div>
                  )}
                  {selectedInquiry?.industry && (
                    <div>
                      <Label className="text-muted-foreground">Branche</Label>
                      <p className="font-medium">{industryLabels[selectedInquiry?.industry] || selectedInquiry?.industry}</p>
                    </div>
                  )}
                </div>

                {/* Request Details */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-muted-foreground">Anliegen</Label>
                    <Badge className="mt-1">{reasonLabels[selectedInquiry?.reason] || selectedInquiry?.reason}</Badge>
                  </div>
                  {selectedInquiry?.aiSystemsCount && (
                    <div>
                      <Label className="text-muted-foreground">KI-Systeme</Label>
                      <p className="font-medium">{selectedInquiry?.aiSystemsCount}</p>
                    </div>
                  )}
                  {selectedInquiry?.preferredDemoSlot && (
                    <div>
                      <Label className="text-muted-foreground">Bevorzugte Demo-Zeit</Label>
                      <p className="font-medium">
                        {selectedInquiry?.preferredDemoSlot === "morning" && "Vormittag (9-12 Uhr)"}
                        {selectedInquiry?.preferredDemoSlot === "afternoon" && "Nachmittag (13-17 Uhr)"}
                        {selectedInquiry?.preferredDemoSlot === "evening" && "Abend (17-19 Uhr)"}
                      </p>
                    </div>
                  )}
                </div>

                {/* Message */}
                <div>
                  <Label className="text-muted-foreground">Nachricht</Label>
                  <div className="mt-2 p-4 bg-muted rounded-lg">
                    <p className="whitespace-pre-wrap">{selectedInquiry?.message}</p>
                  </div>
                </div>

                {/* Existing Notes */}
                {selectedInquiry?.notes && (
                  <div>
                    <Label className="text-muted-foreground">Bisherige Notizen</Label>
                    <div className="mt-2 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                      <p className="whitespace-pre-wrap">{selectedInquiry?.notes}</p>
                    </div>
                  </div>
                )}
              </TabsContent>
              
              <TabsContent value="activity" className="space-y-4 mt-4">
                <ActivityLog inquiryId={selectedInquiry?.id} />
              </TabsContent>
              
              <TabsContent value="actions" className="space-y-6 mt-4">
                {/* Status Update */}
                <div>
                  <Label>Status ändern</Label>
                  <div className="flex gap-2 mt-2 flex-wrap">
                    {Object.entries(statusConfig).map(([key, config]) => {
                      const Icon = config.icon;
                      return (
                        <Button
                          key={key}
                          variant={selectedInquiry?.status === key ? "default" : "outline"}
                          size="sm"
                          onClick={() => handleStatusChange(selectedInquiry?.id, key)}
                          disabled={updateStatusMutation.isPending}
                        >
                          <Icon className="w-4 h-4 mr-1" />
                          {config.label}
                        </Button>
                      );
                    })}
                  </div>
                </div>

                {/* Notes */}
                <div>
                  <Label htmlFor="notes">Notizen hinzufügen</Label>
                  <Textarea
                    id="notes"
                    placeholder="Interne Notizen zur Anfrage..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="mt-2"
                  />
                </div>

                {/* Assignment */}
                <div className="border-t pt-4">
                  <Label>Teammitglied zuweisen</Label>
                  <div className="flex gap-2 mt-2">
                    <Select value={selectedAssignee} onValueChange={setSelectedAssignee}>
                      <SelectTrigger className="flex-1">
                        <SelectValue placeholder="Teammitglied auswählen" />
                      </SelectTrigger>
                      <SelectContent>
                        {teamMembers?.filter((m) => m.role === "admin").map((member) => (
                          <SelectItem key={member.id} value={member.id.toString()}>
                            {member.name || member.email}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button
                      onClick={() => setIsAssignOpen(true)}
                      disabled={!selectedAssignee}
                    >
                      <UserPlus className="w-4 h-4 mr-2" />
                      Zuweisen
                    </Button>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="border-t pt-4">
                  <Label>Schnellaktionen</Label>
                  <div className="flex gap-2 mt-2 flex-wrap">
                    <Button variant="outline" size="sm" asChild>
                      <a href={`mailto:${selectedInquiry?.email}`}>
                        <Mail className="w-4 h-4 mr-2" />
                        E-Mail senden
                      </a>
                    </Button>
                    {selectedInquiry?.phone && (
                      <Button variant="outline" size="sm" asChild>
                        <a href={`tel:${selectedInquiry?.phone}`}>
                          <Phone className="w-4 h-4 mr-2" />
                          Anrufen
                        </a>
                      </Button>
                    )}
                    {selectedInquiry?.reason === "demo" && (
                      <Button variant="outline" size="sm" asChild>
                        <a href={import.meta.env.VITE_CALENDLY_URL || "https://calendly.com/logik-systems/demo"} target="_blank" rel="noopener noreferrer">
                          <Calendar className="w-4 h-4 mr-2" />
                          Demo buchen
                          <ExternalLink className="w-3 h-3 ml-1" />
                        </a>
                      </Button>
                    )}
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </DialogContent>
        </Dialog>

        {/* Assignment Dialog with Notes */}
        <Dialog open={isAssignOpen} onOpenChange={setIsAssignOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Anfrage zuweisen</DialogTitle>
              <DialogDescription>
                Weisen Sie diese Anfrage einem Teammitglied zu und fügen Sie optional eine Nachricht hinzu.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label>Zugewiesen an</Label>
                <p className="font-medium mt-1">
                  {teamMembers?.find((m) => m.id.toString() === selectedAssignee)?.name ||
                    teamMembers?.find((m) => m.id.toString() === selectedAssignee)?.email}
                </p>
              </div>
              <div>
                <Label htmlFor="assignmentNotes">Nachricht an Teammitglied (optional)</Label>
                <Textarea
                  id="assignmentNotes"
                  placeholder="z.B. 'Bitte priorisieren - Enterprise-Kunde' oder 'Demo-Termin für nächste Woche vereinbaren'"
                  value={assignmentNotes}
                  onChange={(e) => setAssignmentNotes(e.target.value)}
                  className="mt-2"
                  rows={4}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAssignOpen(false)}>
                Abbrechen
              </Button>
              <Button onClick={handleAssign} disabled={assignMutation.isPending}>
                {assignMutation.isPending ? "Wird zugewiesen..." : "Zuweisen & Benachrichtigen"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}

// Activity Log Component
function ActivityLog({ inquiryId }: { inquiryId?: number }) {
  const { data: activities, isLoading } = trpc.contact.activityLog.useQuery(
    { inquiryId: inquiryId! },
    { enabled: !!inquiryId }
  );
  const [newActivity, setNewActivity] = useState("");
  const [activityType, setActivityType] = useState<string>("note_added");
  
  const addActivityMutation = trpc.contact.addActivity.useMutation({
    onSuccess: () => {
      toast.success("Aktivität hinzugefügt");
      setNewActivity("");
    },
  });

  const activityTypeConfig: Record<string, { label: string; icon: typeof MessageSquare; color: string }> = {
    created: { label: "Erstellt", icon: Inbox, color: "text-blue-500" },
    status_changed: { label: "Status geändert", icon: RefreshCw, color: "text-yellow-500" },
    assigned: { label: "Zugewiesen", icon: UserPlus, color: "text-purple-500" },
    note_added: { label: "Notiz", icon: MessageSquare, color: "text-gray-500" },
    email_sent: { label: "E-Mail gesendet", icon: Mail, color: "text-green-500" },
    call_logged: { label: "Anruf", icon: Phone, color: "text-orange-500" },
    meeting_scheduled: { label: "Meeting", icon: Calendar, color: "text-indigo-500" },
    follow_up: { label: "Follow-up", icon: Clock, color: "text-red-500" },
  };

  const handleAddActivity = () => {
    if (!inquiryId || !newActivity.trim()) return;
    addActivityMutation.mutate({
      inquiryId,
      activityType: activityType as any,
      description: newActivity,
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="animate-pulse h-16 bg-muted rounded-lg" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Add Activity Form */}
      <Card>
        <CardContent className="p-4 space-y-3">
          <div className="flex gap-2">
            <Select value={activityType} onValueChange={setActivityType}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="note_added">Notiz</SelectItem>
                <SelectItem value="email_sent">E-Mail gesendet</SelectItem>
                <SelectItem value="call_logged">Anruf</SelectItem>
                <SelectItem value="meeting_scheduled">Meeting</SelectItem>
                <SelectItem value="follow_up">Follow-up</SelectItem>
              </SelectContent>
            </Select>
            <Input
              placeholder="Aktivität beschreiben..."
              value={newActivity}
              onChange={(e) => setNewActivity(e.target.value)}
              className="flex-1"
            />
            <Button 
              onClick={handleAddActivity} 
              disabled={!newActivity.trim() || addActivityMutation.isPending}
            >
              Hinzufügen
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Activity Timeline */}
      {activities && activities.length > 0 ? (
        <div className="relative">
          <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-border" />
          <div className="space-y-4">
            {activities.map((activity) => {
              const config = activityTypeConfig[activity.activityType] || activityTypeConfig.note_added;
              const Icon = config.icon;
              return (
                <div key={activity.id} className="relative pl-10">
                  <div className={`absolute left-2 w-5 h-5 rounded-full bg-background border-2 flex items-center justify-center ${config.color}`}>
                    <Icon className="w-3 h-3" />
                  </div>
                  <div className="bg-muted/50 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-1">
                      <Badge variant="outline" className="text-xs">
                        {config.label}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {new Date(activity.createdAt).toLocaleString("de-DE")}
                      </span>
                    </div>
                    <p className="text-sm">{activity.description}</p>
                    {activity.previousValue && activity.newValue && (
                      <p className="text-xs text-muted-foreground mt-1">
                        {activity.previousValue} → {activity.newValue}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="text-center py-8 text-muted-foreground">
          <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
          <p>Noch keine Aktivitäten</p>
        </div>
      )}
    </div>
  );
}
