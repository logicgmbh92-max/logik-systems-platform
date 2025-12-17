import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useTranslation } from "@/lib/i18n";
import { Link } from "wouter";
import { History, CheckCircle2, Clock, AlertCircle, ChevronRight } from "lucide-react";

interface AuditStatus {
  totalAudits: number;
  completedAudits: number;
  pendingAudits: number;
  overdueAudits: number;
  lastAuditDate?: Date;
  nextAuditDate?: Date;
  recentChanges: number;
}

// Mock data - in real implementation, fetch from API
const mockAuditStatus: AuditStatus = {
  totalAudits: 12,
  completedAudits: 8,
  pendingAudits: 3,
  overdueAudits: 1,
  lastAuditDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
  nextAuditDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
  recentChanges: 47,
};

function formatDate(date: Date): string {
  return date.toLocaleDateString('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function AuditStatusWidget() {
  const { language } = useTranslation();
  
  const completionRate = Math.round((mockAuditStatus.completedAudits / mockAuditStatus.totalAudits) * 100);

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <History className="h-5 w-5" />
              {language === "de" ? "Audit-Status" : "Audit Status"}
            </CardTitle>
            <CardDescription className="text-xs">
              {language === "de" ? "Übersicht der Audit-Aktivitäten" : "Overview of audit activities"}
            </CardDescription>
          </div>
          <Badge variant={mockAuditStatus.overdueAudits > 0 ? "destructive" : "secondary"}>
            {mockAuditStatus.recentChanges} {language === "de" ? "Änderungen" : "changes"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {/* Progress Bar */}
        <div className="mb-4">
          <div className="flex items-center justify-between text-sm mb-1">
            <span className="text-muted-foreground">
              {language === "de" ? "Abgeschlossen" : "Completed"}
            </span>
            <span className="font-medium">{completionRate}%</span>
          </div>
          <Progress value={completionRate} className="h-2" />
        </div>

        {/* Status Grid */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          <div className="text-center p-2 rounded-lg bg-green-50 dark:bg-green-950">
            <CheckCircle2 className="h-4 w-4 text-green-500 mx-auto mb-1" />
            <p className="text-lg font-bold text-green-600">{mockAuditStatus.completedAudits}</p>
            <p className="text-xs text-muted-foreground">
              {language === "de" ? "Abgeschlossen" : "Completed"}
            </p>
          </div>
          <div className="text-center p-2 rounded-lg bg-yellow-50 dark:bg-yellow-950">
            <Clock className="h-4 w-4 text-yellow-500 mx-auto mb-1" />
            <p className="text-lg font-bold text-yellow-600">{mockAuditStatus.pendingAudits}</p>
            <p className="text-xs text-muted-foreground">
              {language === "de" ? "Ausstehend" : "Pending"}
            </p>
          </div>
          <div className="text-center p-2 rounded-lg bg-red-50 dark:bg-red-950">
            <AlertCircle className="h-4 w-4 text-red-500 mx-auto mb-1" />
            <p className="text-lg font-bold text-red-600">{mockAuditStatus.overdueAudits}</p>
            <p className="text-xs text-muted-foreground">
              {language === "de" ? "Überfällig" : "Overdue"}
            </p>
          </div>
        </div>

        {/* Dates */}
        <div className="space-y-2 text-sm">
          {mockAuditStatus.lastAuditDate && (
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">
                {language === "de" ? "Letztes Audit:" : "Last audit:"}
              </span>
              <span className="font-medium">{formatDate(mockAuditStatus.lastAuditDate)}</span>
            </div>
          )}
          {mockAuditStatus.nextAuditDate && (
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">
                {language === "de" ? "Nächstes Audit:" : "Next audit:"}
              </span>
              <span className="font-medium">{formatDate(mockAuditStatus.nextAuditDate)}</span>
            </div>
          )}
        </div>
        
        <Link href="/dashboard/audit">
          <Button variant="ghost" size="sm" className="w-full mt-3">
            {language === "de" ? "Audit-Trail öffnen" : "Open audit trail"}
            <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}

export default AuditStatusWidget;
