import { useState, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { trpc } from "@/lib/trpc";
import { useTranslation } from "@/lib/i18n";
import { Upload, FileSpreadsheet, Download, CheckCircle2, XCircle, AlertTriangle, FileText, Info } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";

export default function BulkImport() {
  const { language } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileContent, setFileContent] = useState<string>("");
  const [validationResult, setValidationResult] = useState<any>(null);
  const [importResult, setImportResult] = useState<any>(null);
  const [step, setStep] = useState<'upload' | 'validate' | 'import' | 'complete'>('upload');

  const { data: fields } = trpc.bulkImport.fields.useQuery();
  const { data: template } = trpc.bulkImport.template.useQuery();
  
  const validateMutation = trpc.bulkImport.validate.useMutation({
    onSuccess: (data) => {
      setValidationResult(data);
      setStep('validate');
    },
  });

  const importMutation = trpc.bulkImport.import.useMutation({
    onSuccess: (data) => {
      setImportResult(data);
      setStep('complete');
    },
  });

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onload = (event) => {
        setFileContent(event.target?.result as string);
      };
      reader.readAsText(file);
    }
  };

  const handleValidate = () => {
    if (fileContent) {
      validateMutation.mutate({
        content: fileContent,
        format: 'csv',
      });
    }
  };

  const handleImport = () => {
    if (fileContent && selectedFile) {
      importMutation.mutate({
        filename: selectedFile.name,
        content: fileContent,
        format: 'csv',
      });
    }
  };

  const downloadTemplate = () => {
    if (template?.csv) {
      const blob = new Blob([template.csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'ai_systems_template.csv';
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  const resetImport = () => {
    setSelectedFile(null);
    setFileContent("");
    setValidationResult(null);
    setImportResult(null);
    setStep('upload');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">
            {language === "de" ? "Bulk-Import" : "Bulk Import"}
          </h1>
          <p className="text-muted-foreground">
            {language === "de" 
              ? "Importieren Sie mehrere KI-Systeme gleichzeitig per CSV oder Excel" 
              : "Import multiple AI systems at once via CSV or Excel"}
          </p>
        </div>

        {/* Progress Steps */}
        <div className="flex items-center gap-4">
          {['upload', 'validate', 'import', 'complete'].map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                step === s ? 'bg-primary text-primary-foreground' :
                ['upload', 'validate', 'import', 'complete'].indexOf(step) > i ? 'bg-green-500 text-white' :
                'bg-muted text-muted-foreground'
              }`}>
                {['upload', 'validate', 'import', 'complete'].indexOf(step) > i ? '✓' : i + 1}
              </div>
              <span className={step === s ? 'font-medium' : 'text-muted-foreground'}>
                {s === 'upload' ? (language === "de" ? "Hochladen" : "Upload") :
                 s === 'validate' ? (language === "de" ? "Validieren" : "Validate") :
                 s === 'import' ? (language === "de" ? "Importieren" : "Import") :
                 (language === "de" ? "Fertig" : "Complete")}
              </span>
              {i < 3 && <div className="w-12 h-0.5 bg-muted" />}
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {step === 'upload' && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Upload className="h-5 w-5" />
                    {language === "de" ? "Datei hochladen" : "Upload File"}
                  </CardTitle>
                  <CardDescription>
                    {language === "de" 
                      ? "Wählen Sie eine CSV- oder Excel-Datei mit Ihren KI-Systemen" 
                      : "Select a CSV or Excel file with your AI systems"}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div 
                    className="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:border-primary transition-colors"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <FileSpreadsheet className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <p className="font-medium">
                      {selectedFile ? selectedFile.name : (language === "de" ? "Datei auswählen oder hierher ziehen" : "Select file or drag here")}
                    </p>
                    <p className="text-sm text-muted-foreground mt-1">
                      CSV, XLSX, JSON (max. 10MB)
                    </p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".csv,.xlsx,.json"
                      onChange={handleFileSelect}
                      className="hidden"
                    />
                  </div>

                  {selectedFile && (
                    <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                      <div className="flex items-center gap-3">
                        <FileText className="h-5 w-5" />
                        <div>
                          <p className="font-medium">{selectedFile.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {(selectedFile.size / 1024).toFixed(1)} KB
                          </p>
                        </div>
                      </div>
                      <Button onClick={handleValidate} disabled={validateMutation.isPending}>
                        {validateMutation.isPending ? (language === "de" ? "Prüfe..." : "Checking...") : (language === "de" ? "Validieren" : "Validate")}
                      </Button>
                    </div>
                  )}

                  <Button variant="outline" onClick={downloadTemplate} className="w-full">
                    <Download className="h-4 w-4 mr-2" />
                    {language === "de" ? "CSV-Vorlage herunterladen" : "Download CSV Template"}
                  </Button>
                </CardContent>
              </Card>
            )}

            {step === 'validate' && validationResult && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5" />
                    {language === "de" ? "Validierungsergebnis" : "Validation Result"}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center p-4 bg-muted rounded-lg">
                      <p className="text-2xl font-bold">{validationResult.totalRows}</p>
                      <p className="text-sm text-muted-foreground">
                        {language === "de" ? "Gesamt" : "Total"}
                      </p>
                    </div>
                    <div className="text-center p-4 bg-green-50 dark:bg-green-950 rounded-lg">
                      <p className="text-2xl font-bold text-green-600">{validationResult.validRows}</p>
                      <p className="text-sm text-muted-foreground">
                        {language === "de" ? "Gültig" : "Valid"}
                      </p>
                    </div>
                    <div className="text-center p-4 bg-red-50 dark:bg-red-950 rounded-lg">
                      <p className="text-2xl font-bold text-red-600">{validationResult.invalidRows}</p>
                      <p className="text-sm text-muted-foreground">
                        {language === "de" ? "Ungültig" : "Invalid"}
                      </p>
                    </div>
                  </div>

                  {validationResult.invalidRows > 0 && (
                    <Alert variant="destructive">
                      <AlertTriangle className="h-4 w-4" />
                      <AlertDescription>
                        {language === "de" 
                          ? `${validationResult.invalidRows} Zeilen haben Fehler und werden übersprungen.`
                          : `${validationResult.invalidRows} rows have errors and will be skipped.`}
                      </AlertDescription>
                    </Alert>
                  )}

                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>{language === "de" ? "Zeile" : "Row"}</TableHead>
                        <TableHead>{language === "de" ? "Name" : "Name"}</TableHead>
                        <TableHead>{language === "de" ? "Status" : "Status"}</TableHead>
                        <TableHead>{language === "de" ? "Fehler" : "Errors"}</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {validationResult.rows.slice(0, 10).map((row: any) => (
                        <TableRow key={row.rowNumber}>
                          <TableCell>{row.rowNumber}</TableCell>
                          <TableCell>{row.data.name || '-'}</TableCell>
                          <TableCell>
                            {row.valid ? (
                              <Badge variant="secondary" className="bg-green-100 text-green-800">
                                <CheckCircle2 className="h-3 w-3 mr-1" />
                                {language === "de" ? "Gültig" : "Valid"}
                              </Badge>
                            ) : (
                              <Badge variant="destructive">
                                <XCircle className="h-3 w-3 mr-1" />
                                {language === "de" ? "Ungültig" : "Invalid"}
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            {row.errors.join(', ') || '-'}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>

                  <div className="flex gap-3">
                    <Button variant="outline" onClick={resetImport}>
                      {language === "de" ? "Zurück" : "Back"}
                    </Button>
                    <Button 
                      onClick={handleImport} 
                      disabled={validationResult.validRows === 0 || importMutation.isPending}
                    >
                      {importMutation.isPending 
                        ? (language === "de" ? "Importiere..." : "Importing...") 
                        : (language === "de" ? `${validationResult.validRows} Systeme importieren` : `Import ${validationResult.validRows} systems`)}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {step === 'complete' && importResult && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-green-600">
                    <CheckCircle2 className="h-5 w-5" />
                    {language === "de" ? "Import abgeschlossen" : "Import Complete"}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center py-8">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <CheckCircle2 className="h-8 w-8 text-green-600" />
                    </div>
                    <p className="text-2xl font-bold">{importResult.importedRows}</p>
                    <p className="text-muted-foreground">
                      {language === "de" ? "KI-Systeme erfolgreich importiert" : "AI systems successfully imported"}
                    </p>
                  </div>

                  {importResult.skippedRows > 0 && (
                    <Alert>
                      <Info className="h-4 w-4" />
                      <AlertDescription>
                        {language === "de" 
                          ? `${importResult.skippedRows} Zeilen wurden aufgrund von Fehlern übersprungen.`
                          : `${importResult.skippedRows} rows were skipped due to errors.`}
                      </AlertDescription>
                    </Alert>
                  )}

                  <div className="flex gap-3">
                    <Button variant="outline" onClick={resetImport}>
                      {language === "de" ? "Weiteren Import starten" : "Start another import"}
                    </Button>
                    <Button onClick={() => window.location.href = '/dashboard/systems'}>
                      {language === "de" ? "Zu den Systemen" : "View systems"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  {language === "de" ? "Erforderliche Felder" : "Required Fields"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {fields?.filter(f => f.required).map((field) => (
                    <div key={field.name} className="flex items-center gap-2">
                      <Badge variant="destructive" className="text-xs">*</Badge>
                      <span className="text-sm">{field.label}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  {language === "de" ? "Alle Felder" : "All Fields"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 max-h-[400px] overflow-y-auto">
                  {fields?.map((field) => (
                    <div key={field.name} className="border-b pb-2 last:border-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-sm">{field.label}</span>
                        {field.required && <Badge variant="outline" className="text-xs">*</Badge>}
                      </div>
                      <p className="text-xs text-muted-foreground">{field.description}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {language === "de" ? "Beispiel:" : "Example:"} {field.example}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
