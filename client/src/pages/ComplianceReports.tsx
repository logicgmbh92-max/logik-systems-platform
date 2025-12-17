import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import {
  FileText,
  Download,
  Loader2,
  Sparkles,
  Calendar,
  CheckCircle2,
  Clock,
  FileCheck,
  FilePlus,
  Eye,
} from "lucide-react";

interface Report {
  id: number;
  name: string;
  type: string;
  aiSystemName: string;
  generatedAt: Date;
  status: "completed" | "generating" | "failed";
}

const REPORT_TYPES = [
  { value: "risk-assessment", label: "Risk Assessment Report", description: "Comprehensive risk analysis" },
  { value: "compliance-status", label: "Compliance Status Report", description: "Current compliance overview" },
  { value: "audit-ready", label: "Audit-Ready Package", description: "Full documentation for auditors" },
  { value: "gap-analysis", label: "Gap Analysis Report", description: "Identify compliance gaps" },
  { value: "technical-documentation", label: "Technical Documentation", description: "System technical details" },
];

export default function ComplianceReports() {
  const [selectedSystem, setSelectedSystem] = useState<string>("");
  const [selectedReportType, setSelectedReportType] = useState<string>("");
  const [isGenerating, setIsGenerating] = useState(false);

  // Fetch AI systems
  const { data: aiSystems } = trpc.aiSystems.list.useQuery();

  // Mock reports data (in production, fetch from backend)
  const [reports] = useState<Report[]>([
    {
      id: 1,
      name: "Risk Assessment - Customer Support Bot",
      type: "risk-assessment",
      aiSystemName: "Customer Support Bot",
      generatedAt: new Date(Date.now() - 86400000),
      status: "completed",
    },
    {
      id: 2,
      name: "Compliance Status - Recommendation Engine",
      type: "compliance-status",
      aiSystemName: "Recommendation Engine",
      generatedAt: new Date(Date.now() - 172800000),
      status: "completed",
    },
  ]);

  const generateMutation = trpc.agi.generateReport.useMutation({
    onSuccess: () => {
      toast.success("Report generated successfully!");
      setIsGenerating(false);
    },
    onError: (error: { message: string }) => {
      toast.error("Failed to generate report: " + error.message);
      setIsGenerating(false);
    },
  });

  const handleGenerateReport = () => {
    if (!selectedSystem || !selectedReportType) {
      toast.error("Please select an AI system and report type");
      return;
    }

    setIsGenerating(true);
    generateMutation.mutate({
      aiSystemId: parseInt(selectedSystem),
      reportType: selectedReportType,
    });
  };

  return (
    <DashboardLayout>
      <div className="p-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <FileText className="h-8 w-8 text-primary" />
            Compliance Reports
          </h1>
          <p className="text-muted-foreground mt-2">
            Generate AGI-powered compliance reports and documentation
          </p>
        </div>

        {/* Generate New Report */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              Generate New Report
            </CardTitle>
            <CardDescription>
              Our AGI will analyze your AI system and generate comprehensive compliance documentation
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Select AI System</label>
                <Select value={selectedSystem} onValueChange={setSelectedSystem}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose an AI system" />
                  </SelectTrigger>
                  <SelectContent>
                    {aiSystems?.map((system) => (
                      <SelectItem key={system.id} value={system.id.toString()}>
                        {system.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Report Type</label>
                <Select value={selectedReportType} onValueChange={setSelectedReportType}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose report type" />
                  </SelectTrigger>
                  <SelectContent>
                    {REPORT_TYPES.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        <div>
                          <div className="font-medium">{type.label}</div>
                          <div className="text-xs text-muted-foreground">{type.description}</div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-end">
                <Button
                  onClick={handleGenerateReport}
                  disabled={isGenerating || !selectedSystem || !selectedReportType}
                  className="w-full"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <FilePlus className="h-4 w-4 mr-2" />
                      Generate Report
                    </>
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Report Types Overview */}
        <div className="grid md:grid-cols-3 gap-4 mb-8">
          {REPORT_TYPES.slice(0, 3).map((type) => (
            <Card key={type.value} className="hover:border-primary/50 transition-colors cursor-pointer">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg">{type.label}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{type.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Recent Reports */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileCheck className="h-5 w-5" />
              Recent Reports
            </CardTitle>
            <CardDescription>
              View and download your generated compliance reports
            </CardDescription>
          </CardHeader>
          <CardContent>
            {reports.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No reports generated yet</p>
                <p className="text-sm">Generate your first report above</p>
              </div>
            ) : (
              <div className="space-y-4">
                {reports.map((report) => (
                  <div
                    key={report.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <FileText className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h4 className="font-medium">{report.name}</h4>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Calendar className="h-3 w-3" />
                          {report.generatedAt.toLocaleDateString()}
                          <span className="mx-1">•</span>
                          {report.aiSystemName}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={report.status === "completed" ? "default" : "secondary"}
                        className="capitalize"
                      >
                        {report.status === "completed" ? (
                          <CheckCircle2 className="h-3 w-3 mr-1" />
                        ) : (
                          <Clock className="h-3 w-3 mr-1" />
                        )}
                        {report.status}
                      </Badge>
                      <Button variant="ghost" size="icon">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon">
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
