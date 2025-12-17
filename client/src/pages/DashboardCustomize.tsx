import { useState, useEffect, useCallback } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import RGL from "react-grid-layout";
const ReactGridLayout: any = RGL;
import "react-grid-layout/css/styles.css";
import "react-resizable/css/styles.css";
import {
  CheckCircle,
  Calendar,
  ClipboardCheck,
  Award,
  Cpu,
  Bell,
  TrendingUp,
  PieChart,
  Activity,
  Zap,
  Plus,
  Save,
  RotateCcw,
  Settings,
  GripVertical,
  X,
  Loader2,
} from "lucide-react";

// Widget type definitions
type WidgetType =
  | "compliance-progress"
  | "calendar-deadlines"
  | "audit-status"
  | "certification-progress"
  | "ai-systems-overview"
  | "alerts-summary"
  | "trend-chart"
  | "risk-distribution"
  | "recent-activity"
  | "quick-actions";

interface WidgetConfig {
  i: string;
  type: WidgetType;
  x: number;
  y: number;
  w: number;
  h: number;
  minW?: number;
  minH?: number;
}

// Widget metadata
const widgetMetadata: Record<WidgetType, { name: string; nameDE: string; icon: React.ElementType; color: string }> = {
  "compliance-progress": { name: "Compliance Progress", nameDE: "Compliance-Fortschritt", icon: CheckCircle, color: "bg-green-500" },
  "calendar-deadlines": { name: "Calendar Deadlines", nameDE: "Kalender-Fristen", icon: Calendar, color: "bg-blue-500" },
  "audit-status": { name: "Audit Status", nameDE: "Audit-Status", icon: ClipboardCheck, color: "bg-purple-500" },
  "certification-progress": { name: "Certification", nameDE: "Zertifizierung", icon: Award, color: "bg-yellow-500" },
  "ai-systems-overview": { name: "AI Systems", nameDE: "KI-Systeme", icon: Cpu, color: "bg-cyan-500" },
  "alerts-summary": { name: "Alerts", nameDE: "Warnungen", icon: Bell, color: "bg-red-500" },
  "trend-chart": { name: "Trend Chart", nameDE: "Trend-Diagramm", icon: TrendingUp, color: "bg-indigo-500" },
  "risk-distribution": { name: "Risk Distribution", nameDE: "Risiko-Verteilung", icon: PieChart, color: "bg-orange-500" },
  "recent-activity": { name: "Recent Activity", nameDE: "Aktivitäten", icon: Activity, color: "bg-pink-500" },
  "quick-actions": { name: "Quick Actions", nameDE: "Schnellaktionen", icon: Zap, color: "bg-emerald-500" },
};

// Default layout
const defaultLayout: WidgetConfig[] = [
  { i: "compliance-progress", type: "compliance-progress", x: 0, y: 0, w: 4, h: 2, minW: 2, minH: 2 },
  { i: "calendar-deadlines", type: "calendar-deadlines", x: 4, y: 0, w: 4, h: 2, minW: 2, minH: 2 },
  { i: "audit-status", type: "audit-status", x: 8, y: 0, w: 4, h: 2, minW: 2, minH: 2 },
  { i: "ai-systems-overview", type: "ai-systems-overview", x: 0, y: 2, w: 6, h: 3, minW: 3, minH: 2 },
  { i: "alerts-summary", type: "alerts-summary", x: 6, y: 2, w: 6, h: 3, minW: 3, minH: 2 },
];

// Widget content components
function ComplianceProgressWidget() {
  return (
    <div className="flex flex-col items-center justify-center h-full">
      <div className="text-4xl font-bold text-green-600">87%</div>
      <div className="text-sm text-muted-foreground mt-1">Compliance-Score</div>
      <div className="w-full bg-gray-200 rounded-full h-2 mt-3">
        <div className="bg-green-600 h-2 rounded-full" style={{ width: "87%" }}></div>
      </div>
    </div>
  );
}

function CalendarDeadlinesWidget() {
  const deadlines = [
    { name: "Risikobewertung Q1", date: "15.01.2025", urgent: true },
    { name: "Audit-Dokumentation", date: "28.01.2025", urgent: false },
    { name: "Zertifizierung Deadline", date: "01.02.2025", urgent: false },
  ];
  return (
    <div className="space-y-2">
      {deadlines.map((d, i) => (
        <div key={i} className="flex justify-between items-center text-sm">
          <span className={d.urgent ? "text-red-600 font-medium" : ""}>{d.name}</span>
          <Badge variant={d.urgent ? "destructive" : "secondary"}>{d.date}</Badge>
        </div>
      ))}
    </div>
  );
}

function AuditStatusWidget() {
  return (
    <div className="flex flex-col items-center justify-center h-full">
      <Badge className="bg-green-100 text-green-800 text-lg px-4 py-2">Bestanden</Badge>
      <div className="text-sm text-muted-foreground mt-2">Letzter Audit: 01.12.2024</div>
      <div className="text-xs text-muted-foreground">Nächster: 01.03.2025</div>
    </div>
  );
}

function CertificationProgressWidget() {
  return (
    <div className="flex flex-col items-center justify-center h-full">
      <div className="text-3xl font-bold text-yellow-600">6/10</div>
      <div className="text-sm text-muted-foreground mt-1">Schritte abgeschlossen</div>
      <div className="w-full bg-gray-200 rounded-full h-2 mt-3">
        <div className="bg-yellow-600 h-2 rounded-full" style={{ width: "60%" }}></div>
      </div>
    </div>
  );
}

function AISystemsOverviewWidget() {
  const systems = [
    { name: "Chatbot Support", risk: "Minimal", status: "Compliant" },
    { name: "Fraud Detection", risk: "High", status: "Review" },
    { name: "HR Screening", risk: "High", status: "Pending" },
  ];
  return (
    <div className="space-y-2">
      {systems.map((s, i) => (
        <div key={i} className="flex justify-between items-center text-sm border-b pb-2">
          <span className="font-medium">{s.name}</span>
          <div className="flex gap-2">
            <Badge variant={s.risk === "High" ? "destructive" : "secondary"}>{s.risk}</Badge>
            <Badge variant={s.status === "Compliant" ? "default" : "outline"}>{s.status}</Badge>
          </div>
        </div>
      ))}
    </div>
  );
}

function AlertsSummaryWidget() {
  const alerts = [
    { message: "Neue EU AI Act Änderung", type: "warning" },
    { message: "Compliance-Check fällig", type: "info" },
    { message: "Risikostufe geändert", type: "error" },
  ];
  return (
    <div className="space-y-2">
      {alerts.map((a, i) => (
        <div
          key={i}
          className={`text-sm p-2 rounded ${
            a.type === "error" ? "bg-red-50 text-red-700" :
            a.type === "warning" ? "bg-yellow-50 text-yellow-700" :
            "bg-blue-50 text-blue-700"
          }`}
        >
          {a.message}
        </div>
      ))}
    </div>
  );
}

function TrendChartWidget() {
  return (
    <div className="flex items-center justify-center h-full">
      <div className="text-center">
        <TrendingUp className="w-12 h-12 text-indigo-500 mx-auto" />
        <div className="text-sm text-muted-foreground mt-2">Compliance-Trend</div>
        <div className="text-lg font-bold text-green-600">+12% diesen Monat</div>
      </div>
    </div>
  );
}

function RiskDistributionWidget() {
  return (
    <div className="flex items-center justify-center h-full">
      <div className="text-center">
        <PieChart className="w-12 h-12 text-orange-500 mx-auto" />
        <div className="text-sm text-muted-foreground mt-2">Risiko-Verteilung</div>
        <div className="flex gap-2 mt-2 justify-center">
          <Badge className="bg-green-100 text-green-800">Minimal: 5</Badge>
          <Badge className="bg-red-100 text-red-800">High: 2</Badge>
        </div>
      </div>
    </div>
  );
}

function RecentActivityWidget() {
  const activities = [
    { action: "System hinzugefügt", time: "vor 2h" },
    { action: "Compliance-Check", time: "vor 5h" },
    { action: "Dokument erstellt", time: "gestern" },
  ];
  return (
    <div className="space-y-2">
      {activities.map((a, i) => (
        <div key={i} className="flex justify-between items-center text-sm">
          <span>{a.action}</span>
          <span className="text-muted-foreground">{a.time}</span>
        </div>
      ))}
    </div>
  );
}

function QuickActionsWidget() {
  return (
    <div className="grid grid-cols-2 gap-2">
      <Button variant="outline" size="sm" className="text-xs">+ KI-System</Button>
      <Button variant="outline" size="sm" className="text-xs">Compliance-Check</Button>
      <Button variant="outline" size="sm" className="text-xs">Report</Button>
      <Button variant="outline" size="sm" className="text-xs">Export</Button>
    </div>
  );
}

// Widget renderer
function WidgetContent({ type }: { type: WidgetType }) {
  switch (type) {
    case "compliance-progress": return <ComplianceProgressWidget />;
    case "calendar-deadlines": return <CalendarDeadlinesWidget />;
    case "audit-status": return <AuditStatusWidget />;
    case "certification-progress": return <CertificationProgressWidget />;
    case "ai-systems-overview": return <AISystemsOverviewWidget />;
    case "alerts-summary": return <AlertsSummaryWidget />;
    case "trend-chart": return <TrendChartWidget />;
    case "risk-distribution": return <RiskDistributionWidget />;
    case "recent-activity": return <RecentActivityWidget />;
    case "quick-actions": return <QuickActionsWidget />;
    default: return <div>Widget nicht gefunden</div>;
  }
}

export default function DashboardCustomize() {
  const [widgets, setWidgets] = useState<WidgetConfig[]>(defaultLayout);
  const [isDirty, setIsDirty] = useState(false);
  const [addWidgetOpen, setAddWidgetOpen] = useState(false);

  // Load saved layout
  const { data: savedLayout, isLoading } = trpc.dashboard.getLayout.useQuery();
  const saveLayoutMutation = trpc.dashboard.saveLayout.useMutation({
    onSuccess: () => {
      toast.success("Layout gespeichert!");
      setIsDirty(false);
    },
    onError: () => {
      toast.error("Fehler beim Speichern");
    },
  });

  useEffect(() => {
    if (savedLayout?.layout) {
      try {
        const parsed = JSON.parse(savedLayout.layout);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setWidgets(parsed);
        }
      } catch (e) {
        console.error("Failed to parse saved layout");
      }
    }
  }, [savedLayout]);

  const handleLayoutChange = useCallback((newLayout: any) => {
    if (!Array.isArray(newLayout)) return;
    setWidgets((prev) =>
      prev.map((widget) => {
        const layoutItem = newLayout.find((l: any) => l.i === widget.i);
        if (layoutItem) {
          return {
            ...widget,
            x: layoutItem.x,
            y: layoutItem.y,
            w: layoutItem.w,
            h: layoutItem.h,
          };
        }
        return widget;
      })
    );
    setIsDirty(true);
  }, []);

  const handleSave = () => {
    saveLayoutMutation.mutate({ layout: JSON.stringify(widgets) });
  };

  const handleReset = () => {
    setWidgets(defaultLayout);
    setIsDirty(true);
    toast.info("Layout zurückgesetzt");
  };

  const handleAddWidget = (type: WidgetType) => {
    const id = `${type}-${Date.now()}`;
    const maxY = Math.max(...widgets.map((w) => w.y + w.h), 0);
    const newWidget: WidgetConfig = {
      i: id,
      type,
      x: 0,
      y: maxY,
      w: 4,
      h: 2,
      minW: 2,
      minH: 2,
    };
    setWidgets([...widgets, newWidget]);
    setIsDirty(true);
    setAddWidgetOpen(false);
    toast.success(`${widgetMetadata[type].nameDE} hinzugefügt`);
  };

  const handleRemoveWidget = (widgetId: string) => {
    setWidgets(widgets.filter((w) => w.i !== widgetId));
    setIsDirty(true);
    toast.info("Widget entfernt");
  };

  const layout = widgets.map((w) => ({
    i: w.i,
    x: w.x,
    y: w.y,
    w: w.w,
    h: w.h,
    minW: w.minW,
    minH: w.minH,
  }));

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
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Dashboard anpassen</h1>
            <p className="text-muted-foreground">
              Ziehen Sie Widgets per Drag & Drop an die gewünschte Position
            </p>
          </div>
          <div className="flex gap-2">
            <Dialog open={addWidgetOpen} onOpenChange={setAddWidgetOpen}>
              <DialogTrigger asChild>
                <Button variant="outline">
                  <Plus className="w-4 h-4 mr-2" />
                  Widget hinzufügen
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Widget hinzufügen</DialogTitle>
                  <DialogDescription>
                    Wählen Sie ein Widget aus, das Sie zum Dashboard hinzufügen möchten
                  </DialogDescription>
                </DialogHeader>
                <div className="grid grid-cols-2 gap-4 mt-4">
                  {Object.entries(widgetMetadata).map(([type, meta]) => {
                    const Icon = meta.icon;
                    return (
                      <button
                        key={type}
                        onClick={() => handleAddWidget(type as WidgetType)}
                        className="flex items-center gap-3 p-4 border rounded-lg hover:bg-accent transition-colors text-left"
                      >
                        <div className={`p-2 rounded-lg ${meta.color} text-white`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="font-medium">{meta.nameDE}</div>
                          <div className="text-sm text-muted-foreground">{meta.name}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </DialogContent>
            </Dialog>
            <Button variant="outline" onClick={handleReset}>
              <RotateCcw className="w-4 h-4 mr-2" />
              Zurücksetzen
            </Button>
            <Button onClick={handleSave} disabled={!isDirty || saveLayoutMutation.isPending}>
              {saveLayoutMutation.isPending ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Save className="w-4 h-4 mr-2" />
              )}
              Speichern
            </Button>
          </div>
        </div>

        {isDirty && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-yellow-800 text-sm">
            Sie haben ungespeicherte Änderungen. Klicken Sie auf "Speichern", um Ihr Layout zu sichern.
          </div>
        )}

        {/* Grid Layout */}
        <div className="border rounded-lg bg-gray-50 p-4">
          <div className="grid-layout-wrapper" style={{ width: '100%' }}>
          {/* @ts-ignore - react-grid-layout v2 types incompatibility */}
          <ReactGridLayout
            className="layout"
            layout={layout}
            cols={12}
            rowHeight={80}
            width={1200}
            onLayoutChange={handleLayoutChange}
            draggableHandle=".drag-handle"
          >
            {widgets.map((widget) => {
              const meta = widgetMetadata[widget.type];
              const Icon = meta.icon;
              return (
                <div key={widget.i} className="bg-white rounded-lg shadow-sm border overflow-hidden">
                  <div className="flex items-center justify-between px-3 py-2 border-b bg-gray-50">
                    <div className="flex items-center gap-2">
                      <GripVertical className="w-4 h-4 text-gray-400 cursor-move drag-handle" />
                      <Icon className={`w-4 h-4 ${meta.color.replace("bg-", "text-")}`} />
                      <span className="text-sm font-medium">{meta.nameDE}</span>
                    </div>
                    <button
                      onClick={() => handleRemoveWidget(widget.i)}
                      className="p-1 hover:bg-gray-200 rounded"
                    >
                      <X className="w-4 h-4 text-gray-500" />
                    </button>
                  </div>
                  <div className="p-3 h-[calc(100%-40px)] overflow-auto">
                    <WidgetContent type={widget.type} />
                  </div>
                </div>
              );
            })}
          </ReactGridLayout>
          </div>
        </div>

        {/* Instructions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Settings className="w-5 h-5" />
              Anleitung
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground space-y-2">
            <p>• <strong>Verschieben:</strong> Klicken Sie auf das Griff-Symbol und ziehen Sie das Widget an die gewünschte Position</p>
            <p>• <strong>Größe ändern:</strong> Ziehen Sie an der unteren rechten Ecke eines Widgets</p>
            <p>• <strong>Hinzufügen:</strong> Klicken Sie auf "Widget hinzufügen" und wählen Sie ein Widget aus</p>
            <p>• <strong>Entfernen:</strong> Klicken Sie auf das X-Symbol in der Widget-Kopfzeile</p>
            <p>• <strong>Speichern:</strong> Vergessen Sie nicht, Ihre Änderungen zu speichern!</p>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
