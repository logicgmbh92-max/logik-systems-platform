import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import {
  Mail,
  Plus,
  Calendar,
  Clock,
  Users,
  FileText,
  Trash2,
  Play,
  Pause,
  Loader2,
} from "lucide-react";

const frequencyOptions = [
  { value: "daily", label: "Täglich" },
  { value: "weekly", label: "Wöchentlich" },
  { value: "monthly", label: "Monatlich" },
];

const dayOfWeekOptions = [
  { value: "0", label: "Sonntag" },
  { value: "1", label: "Montag" },
  { value: "2", label: "Dienstag" },
  { value: "3", label: "Mittwoch" },
  { value: "4", label: "Donnerstag" },
  { value: "5", label: "Freitag" },
  { value: "6", label: "Samstag" },
];

const reportTypeOptions = [
  { value: "summary", label: "Zusammenfassung", description: "Kompakte Übersicht der wichtigsten Metriken" },
  { value: "detailed", label: "Detailliert", description: "Vollständiger Bericht mit allen Daten" },
  { value: "executive", label: "Executive Summary", description: "Kurzfassung für Führungskräfte" },
];

interface NewScheduleForm {
  name: string;
  frequency: "daily" | "weekly" | "monthly";
  dayOfWeek: number;
  dayOfMonth: number;
  time: string;
  reportType: "summary" | "detailed" | "executive";
  includeCharts: boolean;
  includeTrends: boolean;
  includeRecommendations: boolean;
  recipients: string;
}

export default function ReportSchedules() {
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [newSchedule, setNewSchedule] = useState<NewScheduleForm>({
    name: "",
    frequency: "weekly",
    dayOfWeek: 1,
    dayOfMonth: 1,
    time: "09:00",
    reportType: "summary",
    includeCharts: true,
    includeTrends: true,
    includeRecommendations: true,
    recipients: "",
  });

  const utils = trpc.useUtils();
  const { data: schedules, isLoading } = trpc.dashboard.getReportSchedules.useQuery();

  const createMutation = trpc.dashboard.createReportSchedule.useMutation({
    onSuccess: () => {
      toast.success("Report-Zeitplan erstellt!");
      setCreateDialogOpen(false);
      utils.dashboard.getReportSchedules.invalidate();
      setNewSchedule({
        name: "",
        frequency: "weekly",
        dayOfWeek: 1,
        dayOfMonth: 1,
        time: "09:00",
        reportType: "summary",
        includeCharts: true,
        includeTrends: true,
        includeRecommendations: true,
        recipients: "",
      });
    },
    onError: (error) => {
      toast.error(`Fehler: ${error.message}`);
    },
  });

  const updateMutation = trpc.dashboard.updateReportSchedule.useMutation({
    onSuccess: () => {
      toast.success("Zeitplan aktualisiert!");
      utils.dashboard.getReportSchedules.invalidate();
    },
  });

  const deleteMutation = trpc.dashboard.deleteReportSchedule.useMutation({
    onSuccess: () => {
      toast.success("Zeitplan gelöscht!");
      utils.dashboard.getReportSchedules.invalidate();
    },
  });

  const handleCreate = () => {
    const recipientList = newSchedule.recipients
      .split(",")
      .map((e) => e.trim())
      .filter((e) => e.length > 0);

    if (recipientList.length === 0) {
      toast.error("Bitte mindestens einen Empfänger angeben");
      return;
    }

    createMutation.mutate({
      name: newSchedule.name,
      frequency: newSchedule.frequency,
      dayOfWeek: newSchedule.frequency === "weekly" ? newSchedule.dayOfWeek : undefined,
      dayOfMonth: newSchedule.frequency === "monthly" ? newSchedule.dayOfMonth : undefined,
      time: newSchedule.time,
      reportType: newSchedule.reportType,
      includeCharts: newSchedule.includeCharts,
      includeTrends: newSchedule.includeTrends,
      includeRecommendations: newSchedule.includeRecommendations,
      recipients: recipientList,
    });
  };

  const toggleActive = (id: number, currentActive: boolean) => {
    updateMutation.mutate({ id, isActive: !currentActive });
  };

  const getFrequencyLabel = (schedule: any) => {
    if (schedule.frequency === "daily") return "Täglich";
    if (schedule.frequency === "weekly") {
      const day = dayOfWeekOptions.find((d) => d.value === String(schedule.dayOfWeek));
      return `Wöchentlich (${day?.label || "Montag"})`;
    }
    if (schedule.frequency === "monthly") {
      return `Monatlich (${schedule.dayOfMonth}.)`;
    }
    return schedule.frequency;
  };

  const getReportTypeLabel = (type: string) => {
    const option = reportTypeOptions.find((o) => o.value === type);
    return option?.label || type;
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 p-8">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Automatische E-Mail-Reports</h1>
            <p className="text-muted-foreground">
              Konfigurieren Sie automatische Compliance-Reports für Ihre Stakeholder
            </p>
          </div>
          <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Neuer Zeitplan
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Neuen Report-Zeitplan erstellen</DialogTitle>
                <DialogDescription>
                  Konfigurieren Sie einen automatischen Compliance-Report
                </DialogDescription>
              </DialogHeader>

              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    placeholder="z.B. Wöchentlicher Compliance-Report"
                    value={newSchedule.name}
                    onChange={(e) => setNewSchedule({ ...newSchedule, name: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label>Häufigkeit</Label>
                    <Select
                      value={newSchedule.frequency}
                      onValueChange={(v: any) => setNewSchedule({ ...newSchedule, frequency: v })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {frequencyOptions.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {newSchedule.frequency === "weekly" && (
                    <div className="grid gap-2">
                      <Label>Wochentag</Label>
                      <Select
                        value={String(newSchedule.dayOfWeek)}
                        onValueChange={(v) => setNewSchedule({ ...newSchedule, dayOfWeek: parseInt(v) })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {dayOfWeekOptions.map((opt) => (
                            <SelectItem key={opt.value} value={opt.value}>
                              {opt.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  {newSchedule.frequency === "monthly" && (
                    <div className="grid gap-2">
                      <Label>Tag des Monats</Label>
                      <Select
                        value={String(newSchedule.dayOfMonth)}
                        onValueChange={(v) => setNewSchedule({ ...newSchedule, dayOfMonth: parseInt(v) })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Array.from({ length: 28 }, (_, i) => i + 1).map((day) => (
                            <SelectItem key={day} value={String(day)}>
                              {day}.
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="time">Uhrzeit</Label>
                    <Input
                      id="time"
                      type="time"
                      value={newSchedule.time}
                      onChange={(e) => setNewSchedule({ ...newSchedule, time: e.target.value })}
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label>Report-Typ</Label>
                    <Select
                      value={newSchedule.reportType}
                      onValueChange={(v: any) => setNewSchedule({ ...newSchedule, reportType: v })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {reportTypeOptions.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="recipients">Empfänger (E-Mail-Adressen, kommagetrennt)</Label>
                  <Input
                    id="recipients"
                    placeholder="ceo@company.com, cto@company.com"
                    value={newSchedule.recipients}
                    onChange={(e) => setNewSchedule({ ...newSchedule, recipients: e.target.value })}
                  />
                </div>

                <div className="space-y-3">
                  <Label>Report-Inhalte</Label>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Diagramme einschließen</span>
                    <Switch
                      checked={newSchedule.includeCharts}
                      onCheckedChange={(v) => setNewSchedule({ ...newSchedule, includeCharts: v })}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Trends einschließen</span>
                    <Switch
                      checked={newSchedule.includeTrends}
                      onCheckedChange={(v) => setNewSchedule({ ...newSchedule, includeTrends: v })}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Empfehlungen einschließen</span>
                    <Switch
                      checked={newSchedule.includeRecommendations}
                      onCheckedChange={(v) => setNewSchedule({ ...newSchedule, includeRecommendations: v })}
                    />
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
                  Abbrechen
                </Button>
                <Button onClick={handleCreate} disabled={createMutation.isPending || !newSchedule.name}>
                  {createMutation.isPending ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Plus className="w-4 h-4 mr-2" />
                  )}
                  Erstellen
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Info Card */}
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <Mail className="w-8 h-8 text-blue-600 flex-shrink-0" />
              <div>
                <h3 className="font-semibold text-blue-900">Automatische E-Mail-Reports</h3>
                <p className="text-sm text-blue-700 mt-1">
                  Halten Sie Ihre Stakeholder mit automatischen Compliance-Reports auf dem Laufenden.
                  Die Reports werden als HTML-E-Mail versendet und enthalten alle wichtigen Metriken,
                  Trends und Empfehlungen.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Schedules List */}
        {schedules && schedules.length > 0 ? (
          <div className="grid gap-4">
            {schedules.map((schedule) => {
              const recipients = JSON.parse(schedule.recipients || "[]");
              return (
                <Card key={schedule.id}>
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4">
                        <div className={`p-3 rounded-lg ${schedule.isActive ? "bg-green-100" : "bg-gray-100"}`}>
                          <FileText className={`w-6 h-6 ${schedule.isActive ? "text-green-600" : "text-gray-400"}`} />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold">{schedule.name}</h3>
                            <Badge variant={schedule.isActive ? "default" : "secondary"}>
                              {schedule.isActive ? "Aktiv" : "Pausiert"}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              {getFrequencyLabel(schedule)}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              {schedule.time} Uhr
                            </span>
                            <span className="flex items-center gap-1">
                              <Users className="w-4 h-4" />
                              {recipients.length} Empfänger
                            </span>
                          </div>
                          <div className="flex items-center gap-2 mt-2">
                            <Badge variant="outline">{getReportTypeLabel(schedule.reportType)}</Badge>
                            {schedule.includeCharts && <Badge variant="outline">Mit Diagrammen</Badge>}
                            {schedule.includeTrends && <Badge variant="outline">Mit Trends</Badge>}
                          </div>
                          {schedule.lastSentAt && (
                            <p className="text-xs text-muted-foreground mt-2">
                              Zuletzt gesendet: {new Date(schedule.lastSentAt).toLocaleString("de-DE")}
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => toggleActive(schedule.id, schedule.isActive)}
                        >
                          {schedule.isActive ? (
                            <>
                              <Pause className="w-4 h-4 mr-1" />
                              Pausieren
                            </>
                          ) : (
                            <>
                              <Play className="w-4 h-4 mr-1" />
                              Aktivieren
                            </>
                          )}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-red-600 hover:text-red-700"
                          onClick={() => deleteMutation.mutate({ id: schedule.id })}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        ) : (
          <Card>
            <CardContent className="pt-6">
              <div className="text-center py-12">
                <Mail className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold">Keine Report-Zeitpläne</h3>
                <p className="text-muted-foreground mt-1">
                  Erstellen Sie Ihren ersten automatischen Compliance-Report
                </p>
                <Button className="mt-4" onClick={() => setCreateDialogOpen(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Zeitplan erstellen
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
