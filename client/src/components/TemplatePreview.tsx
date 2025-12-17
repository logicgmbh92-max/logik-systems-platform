import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Loader2, X } from "lucide-react";

// Widget type icons and colors
const widgetConfig: Record<string, { icon: string; color: string; label: string }> = {
  "compliance-progress": { icon: "📊", color: "bg-blue-100 border-blue-300", label: "Compliance-Fortschritt" },
  "calendar-deadlines": { icon: "📅", color: "bg-purple-100 border-purple-300", label: "Kalender & Fristen" },
  "audit-status": { icon: "📋", color: "bg-green-100 border-green-300", label: "Audit-Status" },
  "certification-progress": { icon: "🏆", color: "bg-yellow-100 border-yellow-300", label: "Zertifizierung" },
  "ai-systems-overview": { icon: "🤖", color: "bg-indigo-100 border-indigo-300", label: "AI-Systeme" },
  "alerts-summary": { icon: "🔔", color: "bg-red-100 border-red-300", label: "Alerts" },
  "trend-chart": { icon: "📈", color: "bg-teal-100 border-teal-300", label: "Trend-Analyse" },
  "risk-distribution": { icon: "⚠️", color: "bg-orange-100 border-orange-300", label: "Risikoverteilung" },
  "recent-activity": { icon: "🕐", color: "bg-gray-100 border-gray-300", label: "Aktivitäten" },
  "quick-actions": { icon: "⚡", color: "bg-pink-100 border-pink-300", label: "Schnellaktionen" },
};

// Widget layout interface
interface WidgetLayout {
  i: string;
  type: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

// Template layouts (matching server-side)
const templateLayouts: Record<string, WidgetLayout[]> = {
  finance: [
    { i: "risk-distribution-1", type: "risk-distribution", x: 0, y: 0, w: 6, h: 3 },
    { i: "compliance-progress-1", type: "compliance-progress", x: 6, y: 0, w: 6, h: 3 },
    { i: "alerts-summary-1", type: "alerts-summary", x: 0, y: 3, w: 4, h: 3 },
    { i: "audit-status-1", type: "audit-status", x: 4, y: 3, w: 4, h: 3 },
    { i: "trend-chart-1", type: "trend-chart", x: 8, y: 3, w: 4, h: 3 },
    { i: "calendar-deadlines-1", type: "calendar-deadlines", x: 0, y: 6, w: 6, h: 3 },
    { i: "recent-activity-1", type: "recent-activity", x: 6, y: 6, w: 6, h: 3 },
  ],
  healthcare: [
    { i: "compliance-progress-1", type: "compliance-progress", x: 0, y: 0, w: 8, h: 3 },
    { i: "alerts-summary-1", type: "alerts-summary", x: 8, y: 0, w: 4, h: 3 },
    { i: "ai-systems-overview-1", type: "ai-systems-overview", x: 0, y: 3, w: 6, h: 4 },
    { i: "certification-progress-1", type: "certification-progress", x: 6, y: 3, w: 6, h: 4 },
    { i: "audit-status-1", type: "audit-status", x: 0, y: 7, w: 4, h: 3 },
    { i: "calendar-deadlines-1", type: "calendar-deadlines", x: 4, y: 7, w: 4, h: 3 },
    { i: "quick-actions-1", type: "quick-actions", x: 8, y: 7, w: 4, h: 3 },
  ],
  manufacturing: [
    { i: "ai-systems-overview-1", type: "ai-systems-overview", x: 0, y: 0, w: 8, h: 4 },
    { i: "risk-distribution-1", type: "risk-distribution", x: 8, y: 0, w: 4, h: 4 },
    { i: "compliance-progress-1", type: "compliance-progress", x: 0, y: 4, w: 4, h: 3 },
    { i: "trend-chart-1", type: "trend-chart", x: 4, y: 4, w: 4, h: 3 },
    { i: "alerts-summary-1", type: "alerts-summary", x: 8, y: 4, w: 4, h: 3 },
    { i: "calendar-deadlines-1", type: "calendar-deadlines", x: 0, y: 7, w: 6, h: 3 },
    { i: "recent-activity-1", type: "recent-activity", x: 6, y: 7, w: 6, h: 3 },
  ],
  ecommerce: [
    { i: "compliance-progress-1", type: "compliance-progress", x: 0, y: 0, w: 6, h: 3 },
    { i: "ai-systems-overview-1", type: "ai-systems-overview", x: 6, y: 0, w: 6, h: 3 },
    { i: "trend-chart-1", type: "trend-chart", x: 0, y: 3, w: 8, h: 3 },
    { i: "alerts-summary-1", type: "alerts-summary", x: 8, y: 3, w: 4, h: 3 },
    { i: "quick-actions-1", type: "quick-actions", x: 0, y: 6, w: 4, h: 3 },
    { i: "recent-activity-1", type: "recent-activity", x: 4, y: 6, w: 4, h: 3 },
    { i: "calendar-deadlines-1", type: "calendar-deadlines", x: 8, y: 6, w: 4, h: 3 },
  ],
  technology: [
    { i: "ai-systems-overview-1", type: "ai-systems-overview", x: 0, y: 0, w: 12, h: 4 },
    { i: "compliance-progress-1", type: "compliance-progress", x: 0, y: 4, w: 4, h: 3 },
    { i: "risk-distribution-1", type: "risk-distribution", x: 4, y: 4, w: 4, h: 3 },
    { i: "certification-progress-1", type: "certification-progress", x: 8, y: 4, w: 4, h: 3 },
    { i: "trend-chart-1", type: "trend-chart", x: 0, y: 7, w: 6, h: 3 },
    { i: "alerts-summary-1", type: "alerts-summary", x: 6, y: 7, w: 3, h: 3 },
    { i: "quick-actions-1", type: "quick-actions", x: 9, y: 7, w: 3, h: 3 },
  ],
  government: [
    { i: "compliance-progress-1", type: "compliance-progress", x: 0, y: 0, w: 6, h: 4 },
    { i: "audit-status-1", type: "audit-status", x: 6, y: 0, w: 6, h: 4 },
    { i: "risk-distribution-1", type: "risk-distribution", x: 0, y: 4, w: 4, h: 3 },
    { i: "certification-progress-1", type: "certification-progress", x: 4, y: 4, w: 4, h: 3 },
    { i: "alerts-summary-1", type: "alerts-summary", x: 8, y: 4, w: 4, h: 3 },
    { i: "calendar-deadlines-1", type: "calendar-deadlines", x: 0, y: 7, w: 6, h: 3 },
    { i: "recent-activity-1", type: "recent-activity", x: 6, y: 7, w: 6, h: 3 },
  ],
  startup: [
    { i: "compliance-progress-1", type: "compliance-progress", x: 0, y: 0, w: 6, h: 3 },
    { i: "quick-actions-1", type: "quick-actions", x: 6, y: 0, w: 6, h: 3 },
    { i: "ai-systems-overview-1", type: "ai-systems-overview", x: 0, y: 3, w: 8, h: 4 },
    { i: "alerts-summary-1", type: "alerts-summary", x: 8, y: 3, w: 4, h: 4 },
  ],
};

interface TemplatePreviewProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  template: {
    id: string;
    nameDE: string;
    descriptionDE: string;
    icon: string;
    widgetCount: number;
  } | null;
  onApply: () => void;
  isApplying: boolean;
}

export function TemplatePreview({
  open,
  onOpenChange,
  template,
  onApply,
  isApplying,
}: TemplatePreviewProps) {
  if (!template) return null;

  const layout = templateLayouts[template.id] || [];
  
  // Calculate grid dimensions
  const maxY = Math.max(...layout.map(w => w.y + w.h), 0);
  const gridRows = Math.max(maxY, 10);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span className="text-2xl">{template.icon}</span>
            {template.nameDE} - Vorschau
          </DialogTitle>
          <DialogDescription>
            {template.descriptionDE}
          </DialogDescription>
        </DialogHeader>

        {/* Visual Grid Preview */}
        <div className="mt-4">
          <h4 className="text-sm font-medium mb-3">Layout-Vorschau</h4>
          <div 
            className="relative bg-gray-50 rounded-lg border p-2"
            style={{ 
              display: "grid",
              gridTemplateColumns: "repeat(12, 1fr)",
              gridTemplateRows: `repeat(${gridRows}, 40px)`,
              gap: "8px",
            }}
          >
            {layout.map((widget) => {
              const config = widgetConfig[widget.type] || { 
                icon: "📦", 
                color: "bg-gray-100 border-gray-300", 
                label: widget.type 
              };
              
              return (
                <div
                  key={widget.i}
                  className={`${config.color} border-2 rounded-lg flex flex-col items-center justify-center p-2 transition-all hover:shadow-md`}
                  style={{
                    gridColumn: `${widget.x + 1} / span ${widget.w}`,
                    gridRow: `${widget.y + 1} / span ${widget.h}`,
                  }}
                >
                  <span className="text-xl mb-1">{config.icon}</span>
                  <span className="text-xs text-center font-medium text-gray-700 line-clamp-2">
                    {config.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Widget List */}
        <div className="mt-4">
          <h4 className="text-sm font-medium mb-3">Enthaltene Widgets ({template.widgetCount})</h4>
          <div className="flex flex-wrap gap-2">
            {layout.map((widget) => {
              const config = widgetConfig[widget.type] || { 
                icon: "📦", 
                color: "bg-gray-100", 
                label: widget.type 
              };
              return (
                <Badge 
                  key={widget.i} 
                  variant="outline" 
                  className={`${config.color.replace("border-", "")} py-1 px-2`}
                >
                  <span className="mr-1">{config.icon}</span>
                  {config.label}
                </Badge>
              );
            })}
          </div>
        </div>

        {/* Info Box */}
        <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            <strong>Hinweis:</strong> Nach dem Anwenden können Sie die Widgets per Drag & Drop 
            individuell anpassen und neu anordnen.
          </p>
        </div>

        <DialogFooter className="mt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            <X className="w-4 h-4 mr-2" />
            Abbrechen
          </Button>
          <Button onClick={onApply} disabled={isApplying}>
            {isApplying ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Wird angewendet...
              </>
            ) : (
              <>
                <Check className="w-4 h-4 mr-2" />
                Vorlage anwenden
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
