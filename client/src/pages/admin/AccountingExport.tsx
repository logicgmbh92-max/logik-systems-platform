import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Download, FileSpreadsheet, FileText, Loader2 } from "lucide-react";

export default function AccountingExport() {
  const [startDate, setStartDate] = useState(() => {
    const date = new Date();
    date.setMonth(date.getMonth() - 1);
    return date.toISOString().split("T")[0];
  });
  const [endDate, setEndDate] = useState(() => {
    return new Date().toISOString().split("T")[0];
  });

  const exportCSV = trpc.accounting.exportTransactionsCSV.useMutation({
    onSuccess: (data) => {
      toast.success("CSV Export erfolgreich", {
        description: `${data.count} Transaktionen exportiert`,
      });
      // Download file
      window.open(data.url, "_blank");
    },
    onError: (error) => {
      toast.error("Export fehlgeschlagen", {
        description: error.message,
      });
    },
  });

  const exportExcel = trpc.accounting.exportTransactionsExcel.useMutation({
    onSuccess: (data) => {
      toast.success("Excel Export erfolgreich", {
        description: `${data.count} Transaktionen exportiert`,
      });
      // Download file
      window.open(data.url, "_blank");
    },
    onError: (error) => {
      toast.error("Export fehlgeschlagen", {
        description: error.message,
      });
    },
  });

  const handleExportCSV = () => {
    exportCSV.mutate({ startDate, endDate });
  };

  const handleExportExcel = () => {
    exportExcel.mutate({ startDate, endDate });
  };

  return (
    <div className="container mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Buchhaltungs-Export</h1>
        <p className="text-muted-foreground mt-2">
          Exportieren Sie alle Transaktionen für Ihre Buchhaltung
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Date Range Selection */}
        <Card>
          <CardHeader>
            <CardTitle>Zeitraum auswählen</CardTitle>
            <CardDescription>
              Wählen Sie den Zeitraum für den Export
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="startDate">Startdatum</Label>
              <Input
                id="startDate"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="endDate">Enddatum</Label>
              <Input
                id="endDate"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Export Options */}
        <Card>
          <CardHeader>
            <CardTitle>Export-Format</CardTitle>
            <CardDescription>
              Wählen Sie das gewünschte Dateiformat
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              onClick={handleExportCSV}
              disabled={exportCSV.isPending}
              className="w-full"
              variant="outline"
            >
              {exportCSV.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <FileText className="mr-2 h-4 w-4" />
              )}
              Als CSV exportieren
            </Button>
            <Button
              onClick={handleExportExcel}
              disabled={exportExcel.isPending}
              className="w-full"
            >
              {exportExcel.isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <FileSpreadsheet className="mr-2 h-4 w-4" />
              )}
              Als Excel exportieren
            </Button>
          </CardContent>
        </Card>

        {/* Export Info */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Export-Informationen</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">CSV-Export</h3>
                <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                  <li>Einfaches Textformat, kompatibel mit allen Buchhaltungsprogrammen</li>
                  <li>Enthält alle Transaktionsdetails in tabellarischer Form</li>
                  <li>Ideal für Import in DATEV, Lexoffice, etc.</li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Excel-Export</h3>
                <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
                  <li>Formatierte Excel-Datei mit zwei Arbeitsblättern</li>
                  <li>Arbeitsblatt 1: Detaillierte Transaktionsliste</li>
                  <li>Arbeitsblatt 2: Zusammenfassung mit Statistiken</li>
                  <li>Ideal für Analysen und Berichte</li>
                </ul>
              </div>
              <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg">
                <h3 className="font-semibold mb-2 flex items-center">
                  <Download className="mr-2 h-4 w-4" />
                  Enthaltene Daten
                </h3>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Datum, Rechnungsnummer, Kundenname, Email</li>
                  <li>• Beschreibung, Betrag (netto), MwSt, Gesamt (brutto)</li>
                  <li>• Status, Zahlungsmethode</li>
                  <li>• Stripe Invoice ID und Payment Intent ID</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
