import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { useTranslation } from "@/lib/i18n";
import { useState } from "react";
import { 
  Download, 
  FileText, 
  FileSpreadsheet, 
  FileJson,
  Clock,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  Filter
} from "lucide-react";
import { toast } from "sonner";

const formatIcons: Record<string, React.ReactNode> = {
  pdf: <FileText className="h-5 w-5 text-red-500" />,
  csv: <FileSpreadsheet className="h-5 w-5 text-green-500" />,
  json: <FileJson className="h-5 w-5 text-yellow-500" />,
  xlsx: <FileSpreadsheet className="h-5 w-5 text-blue-500" />,
};

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(date: Date): string {
  return new Date(date).toLocaleDateString('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function ExportCenter() {
  const { user } = useAuth();
  const { t, language } = useTranslation();
  const [selectedFormat, setSelectedFormat] = useState<string | null>(null);
  
  const { data: templates, isLoading: templatesLoading } = trpc.exports.templates.useQuery();
  const { data: recentExports, isLoading: exportsLoading } = trpc.exports.recent.useQuery({ limit: 10 });
  const createExport = trpc.exports.create.useMutation({
    onSuccess: () => {
      toast.success(language === "de" ? "Export gestartet" : "Export started");
    },
    onError: () => {
      toast.error(language === "de" ? "Export fehlgeschlagen" : "Export failed");
    },
  });

  const handleExport = (type: string, format: string) => {
    createExport.mutate({ 
      type: type as any, 
      format: format as any 
    });
  };

  if (templatesLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Download className="h-6 w-6" />
              {language === "de" ? "Export-Center" : "Export Center"}
            </h1>
            <p className="text-muted-foreground">
              {language === "de" 
                ? "Exportieren Sie Ihre Compliance-Daten in verschiedenen Formaten"
                : "Export your compliance data in various formats"}
            </p>
          </div>
        </div>

        {/* Export Templates */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {templates?.map((template) => (
            <Card key={template.id} className="hover:border-primary/50 transition-colors">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{template.icon}</span>
                  <div>
                    <CardTitle className="text-base">{template.name}</CardTitle>
                    <CardDescription className="text-xs line-clamp-2">
                      {template.description}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2 mb-3">
                  {template.availableFormats.map((format) => (
                    <Badge key={format} variant="outline" className="text-xs">
                      {format.toUpperCase()}
                    </Badge>
                  ))}
                </div>
                <div className="flex gap-2">
                  {template.availableFormats.slice(0, 2).map((format) => (
                    <Button
                      key={format}
                      size="sm"
                      variant="outline"
                      className="flex-1"
                      onClick={() => handleExport(template.type, format)}
                      disabled={createExport.isPending}
                    >
                      {formatIcons[format]}
                      <span className="ml-1">{format.toUpperCase()}</span>
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Recent Exports */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              {language === "de" ? "Letzte Exporte" : "Recent Exports"}
            </CardTitle>
            <CardDescription>
              {language === "de" 
                ? "Ihre zuletzt erstellten Exporte"
                : "Your recently created exports"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {exportsLoading ? (
              <div className="flex items-center justify-center py-8">
                <RefreshCw className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : recentExports && recentExports.length > 0 ? (
              <div className="space-y-3">
                {recentExports.map((exp) => (
                  <div
                    key={exp.id}
                    className="flex items-center justify-between p-3 rounded-lg bg-muted/50"
                  >
                    <div className="flex items-center gap-3">
                      {formatIcons[exp.format]}
                      <div>
                        <p className="font-medium text-sm">
                          {templates?.find(t => t.type === exp.type)?.name || exp.type}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(exp.createdAt)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {exp.status === 'completed' && (
                        <>
                          <Badge variant="outline" className="text-xs">
                            {exp.fileSize ? formatFileSize(exp.fileSize) : '-'}
                          </Badge>
                          <CheckCircle className="h-4 w-4 text-green-500" />
                          <Button size="sm" variant="ghost">
                            <Download className="h-4 w-4" />
                          </Button>
                        </>
                      )}
                      {exp.status === 'processing' && (
                        <RefreshCw className="h-4 w-4 animate-spin text-blue-500" />
                      )}
                      {exp.status === 'failed' && (
                        <AlertCircle className="h-4 w-4 text-red-500" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Download className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>{language === "de" ? "Noch keine Exporte" : "No exports yet"}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
