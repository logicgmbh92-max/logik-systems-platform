import { useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { FileText, Upload, AlertTriangle, CheckCircle, Clock, Trash2, Eye, BarChart3 } from 'lucide-react';
import { toast } from 'sonner';
import { trpc } from '@/lib/trpc';
import { useTranslation } from '@/lib/i18n';

const FILE_TYPES = [
  { value: 'contract', label: 'Vertrag' },
  { value: 'policy', label: 'Policy / Richtlinie' },
  { value: 'technical_doc', label: 'Technische Dokumentation' },
  { value: 'risk_assessment', label: 'Risikobewertung' },
  { value: 'audit_report', label: 'Audit-Bericht' },
  { value: 'other', label: 'Sonstiges' },
];

const RISK_COLORS = {
  low: 'bg-green-500',
  medium: 'bg-yellow-500',
  high: 'bg-orange-500',
  critical: 'bg-red-500',
};

const STATUS_ICONS = {
  pending: Clock,
  processing: Clock,
  completed: CheckCircle,
  failed: AlertTriangle,
};

export default function DocumentAnalysis() {
  const { t } = useTranslation();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileType, setFileType] = useState<string>('');
  const [isUploading, setIsUploading] = useState(false);
  const [selectedDocument, setSelectedDocument] = useState<number | null>(null);

  const { data: documents, refetch } = trpc.documents.list.useQuery();
  const { data: stats } = trpc.documents.stats.useQuery();
  const createMutation = trpc.documents.create.useMutation();
  const analyzeMutation = trpc.documents.analyze.useMutation();
  const deleteMutation = trpc.documents.delete.useMutation();

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile || !fileType) {
      toast.error('Bitte wählen Sie eine Datei und einen Typ aus');
      return;
    }

    setIsUploading(true);
    try {
      // In a real implementation, upload to S3 first
      // For now, we'll create a placeholder
      const result = await createMutation.mutateAsync({
        fileName: selectedFile.name,
        fileUrl: `/uploads/${selectedFile.name}`, // Placeholder
        fileType: fileType as 'contract' | 'policy' | 'technical_doc' | 'risk_assessment' | 'audit_report' | 'other',
        fileSize: selectedFile.size,
      });

      toast.success('Dokument hochgeladen. Analyse wird gestartet...');

      // Read file content for analysis
      const reader = new FileReader();
      reader.onload = async (e) => {
        const content = e.target?.result as string;
        try {
          await analyzeMutation.mutateAsync({
            documentId: result.id,
            content,
            fileType: fileType as 'contract' | 'policy' | 'technical_doc' | 'risk_assessment' | 'audit_report' | 'other',
          });
          toast.success('Analyse abgeschlossen!');
          refetch();
        } catch (error) {
          toast.error('Analyse fehlgeschlagen');
        }
      };
      reader.readAsText(selectedFile);

      setSelectedFile(null);
      setFileType('');
      refetch();
    } catch (error) {
      toast.error('Upload fehlgeschlagen');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteMutation.mutateAsync({ id });
      toast.success('Dokument gelöscht');
      refetch();
    } catch (error) {
      toast.error('Löschen fehlgeschlagen');
    }
  };

  const getStatusBadge = (status: string) => {
    const Icon = STATUS_ICONS[status as keyof typeof STATUS_ICONS] || Clock;
    const colors = {
      pending: 'bg-gray-100 text-gray-800',
      processing: 'bg-blue-100 text-blue-800',
      completed: 'bg-green-100 text-green-800',
      failed: 'bg-red-100 text-red-800',
    };

    return (
      <Badge className={colors[status as keyof typeof colors] || colors.pending}>
        <Icon className="h-3 w-3 mr-1" />
        {status === 'pending' ? 'Ausstehend' : status === 'processing' ? 'Wird analysiert' : status === 'completed' ? 'Abgeschlossen' : 'Fehlgeschlagen'}
      </Badge>
    );
  };

  return (
    <DashboardLayout>
      <div className="container py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">KI-Dokumentenanalyse</h1>
          <p className="text-muted-foreground mt-2">
            Automatisches Scannen von Verträgen und Policies auf EU AI Act Compliance-Lücken
          </p>
        </div>

        {/* Statistics */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Gesamt</p>
                    <p className="text-2xl font-bold">{stats.totalAnalyses}</p>
                  </div>
                  <FileText className="h-8 w-8 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Abgeschlossen</p>
                    <p className="text-2xl font-bold">{stats.completedAnalyses}</p>
                  </div>
                  <CheckCircle className="h-8 w-8 text-green-500" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Ø Compliance-Score</p>
                    <p className="text-2xl font-bold">{stats.averageComplianceScore}%</p>
                  </div>
                  <BarChart3 className="h-8 w-8 text-blue-500" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Ausstehend</p>
                    <p className="text-2xl font-bold">{stats.pendingAnalyses}</p>
                  </div>
                  <Clock className="h-8 w-8 text-yellow-500" />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        <Tabs defaultValue="upload" className="space-y-6">
          <TabsList>
            <TabsTrigger value="upload">Dokument hochladen</TabsTrigger>
            <TabsTrigger value="history">Analyse-Historie</TabsTrigger>
          </TabsList>

          <TabsContent value="upload">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Upload className="h-5 w-5" />
                  Neues Dokument analysieren
                </CardTitle>
                <CardDescription>
                  Laden Sie ein Dokument hoch, um es auf EU AI Act Compliance zu prüfen
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="file">Dokument auswählen</Label>
                    <Input
                      id="file"
                      type="file"
                      accept=".pdf,.doc,.docx,.txt"
                      onChange={handleFileSelect}
                    />
                    {selectedFile && (
                      <p className="text-sm text-muted-foreground">
                        Ausgewählt: {selectedFile.name} ({(selectedFile.size / 1024).toFixed(1)} KB)
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="type">Dokumenttyp</Label>
                    <Select value={fileType} onValueChange={setFileType}>
                      <SelectTrigger>
                        <SelectValue placeholder="Typ auswählen" />
                      </SelectTrigger>
                      <SelectContent>
                        {FILE_TYPES.map((type) => (
                          <SelectItem key={type.value} value={type.value}>
                            {type.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Button
                  onClick={handleUpload}
                  disabled={!selectedFile || !fileType || isUploading}
                  className="w-full md:w-auto"
                >
                  {isUploading ? 'Wird hochgeladen...' : 'Hochladen & Analysieren'}
                </Button>

                <div className="bg-muted p-4 rounded-lg">
                  <h4 className="font-medium mb-2">Was wird analysiert?</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Compliance-Score (0-100%)</li>
                    <li>• Risikostufe (niedrig bis kritisch)</li>
                    <li>• Identifizierte Compliance-Lücken</li>
                    <li>• Konkrete Verbesserungsempfehlungen</li>
                    <li>• Relevante EU AI Act Artikel-Referenzen</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="history">
            <Card>
              <CardHeader>
                <CardTitle>Analysierte Dokumente</CardTitle>
                <CardDescription>
                  Übersicht aller durchgeführten Dokumentenanalysen
                </CardDescription>
              </CardHeader>
              <CardContent>
                {documents && documents.length > 0 ? (
                  <div className="space-y-4">
                    {documents.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          <FileText className="h-10 w-10 text-muted-foreground" />
                          <div>
                            <p className="font-medium">{doc.fileName}</p>
                            <div className="flex items-center gap-2 mt-1">
                              {getStatusBadge(doc.status)}
                              <span className="text-sm text-muted-foreground">
                                {FILE_TYPES.find((t) => t.value === doc.fileType)?.label}
                              </span>
                              <span className="text-sm text-muted-foreground">
                                {new Date(doc.createdAt).toLocaleDateString('de-DE')}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-4">
                          {doc.status === 'completed' && doc.complianceScore !== null && (
                            <div className="text-right">
                              <p className="text-sm text-muted-foreground">Compliance</p>
                              <div className="flex items-center gap-2">
                                <Progress value={doc.complianceScore} className="w-20 h-2" />
                                <span className="font-medium">{doc.complianceScore}%</span>
                              </div>
                              {doc.riskLevel && (
                                <Badge className={`mt-1 ${RISK_COLORS[doc.riskLevel as keyof typeof RISK_COLORS]}`}>
                                  {doc.riskLevel === 'low' ? 'Niedrig' : doc.riskLevel === 'medium' ? 'Mittel' : doc.riskLevel === 'high' ? 'Hoch' : 'Kritisch'}
                                </Badge>
                              )}
                            </div>
                          )}

                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setSelectedDocument(doc.id)}
                              disabled={doc.status !== 'completed'}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDelete(doc.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Noch keine Dokumente analysiert</p>
                    <p className="text-sm">Laden Sie ein Dokument hoch, um zu beginnen</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
