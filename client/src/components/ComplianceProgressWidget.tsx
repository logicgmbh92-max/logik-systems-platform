import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/i18n";
import { Link } from "wouter";
import { 
  ClipboardCheck, 
  FileText, 
  AlertTriangle, 
  Settings, 
  Building, 
  Activity,
  Award,
  ChevronRight,
  TrendingUp,
  CheckCircle2
} from "lucide-react";

interface CategoryProgress {
  id: string;
  name: string;
  icon: React.ReactNode;
  total: number;
  completed: number;
  percentage: number;
}

interface ComplianceProgressWidgetProps {
  compact?: boolean;
}

// Mock data - in real implementation, fetch from API
const mockCategoryProgress: CategoryProgress[] = [
  { id: 'documentation', name: 'Dokumentation', icon: <FileText className="h-4 w-4" />, total: 12, completed: 8, percentage: 67 },
  { id: 'risk_assessment', name: 'Risikobewertung', icon: <AlertTriangle className="h-4 w-4" />, total: 8, completed: 5, percentage: 63 },
  { id: 'technical', name: 'Technisch', icon: <Settings className="h-4 w-4" />, total: 10, completed: 7, percentage: 70 },
  { id: 'organizational', name: 'Organisatorisch', icon: <Building className="h-4 w-4" />, total: 6, completed: 4, percentage: 67 },
  { id: 'monitoring', name: 'Monitoring', icon: <Activity className="h-4 w-4" />, total: 8, completed: 3, percentage: 38 },
  { id: 'certification', name: 'Zertifizierung', icon: <Award className="h-4 w-4" />, total: 6, completed: 2, percentage: 33 },
];

function getProgressColor(percentage: number): string {
  if (percentage >= 80) return 'text-green-500';
  if (percentage >= 50) return 'text-yellow-500';
  return 'text-red-500';
}

function getProgressBgColor(percentage: number): string {
  if (percentage >= 80) return 'bg-green-500';
  if (percentage >= 50) return 'bg-yellow-500';
  return 'bg-red-500';
}

export function ComplianceProgressWidget({ compact = false }: ComplianceProgressWidgetProps) {
  const { language } = useTranslation();
  
  const totalItems = mockCategoryProgress.reduce((sum, cat) => sum + cat.total, 0);
  const completedItems = mockCategoryProgress.reduce((sum, cat) => sum + cat.completed, 0);
  const overallPercentage = Math.round((completedItems / totalItems) * 100);

  if (compact) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <ClipboardCheck className="h-5 w-5" />
              {language === "de" ? "Compliance-Fortschritt" : "Compliance Progress"}
            </CardTitle>
            <Badge variant={overallPercentage >= 80 ? "default" : overallPercentage >= 50 ? "secondary" : "destructive"}>
              {overallPercentage}%
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <Progress value={overallPercentage} className="h-2 mb-3" />
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">
              {completedItems}/{totalItems} {language === "de" ? "Aufgaben" : "tasks"}
            </span>
            <Link href="/dashboard/checklists">
              <Button variant="ghost" size="sm" className="h-7 px-2">
                {language === "de" ? "Details" : "Details"}
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <ClipboardCheck className="h-5 w-5" />
              {language === "de" ? "Compliance-Fortschritt" : "Compliance Progress"}
            </CardTitle>
            <CardDescription>
              {language === "de" 
                ? "Übersicht aller Compliance-Checklisten"
                : "Overview of all compliance checklists"}
            </CardDescription>
          </div>
          <div className="text-right">
            <div className={`text-3xl font-bold ${getProgressColor(overallPercentage)}`}>
              {overallPercentage}%
            </div>
            <p className="text-sm text-muted-foreground">
              {language === "de" ? "Gesamtfortschritt" : "Overall Progress"}
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {/* Overall Progress Bar */}
        <div className="mb-6">
          <Progress value={overallPercentage} className="h-3" />
          <div className="flex items-center justify-between mt-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-1">
              <CheckCircle2 className="h-4 w-4 text-green-500" />
              {completedItems} {language === "de" ? "abgeschlossen" : "completed"}
            </span>
            <span>
              {totalItems - completedItems} {language === "de" ? "ausstehend" : "pending"}
            </span>
          </div>
        </div>

        {/* Category Progress */}
        <div className="space-y-4">
          {mockCategoryProgress.map((category) => (
            <div key={category.id} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className={`p-1.5 rounded ${getProgressBgColor(category.percentage)} bg-opacity-10`}>
                    {category.icon}
                  </div>
                  <span className="text-sm font-medium">{category.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">
                    {category.completed}/{category.total}
                  </span>
                  <Badge 
                    variant="outline" 
                    className={`text-xs ${getProgressColor(category.percentage)}`}
                  >
                    {category.percentage}%
                  </Badge>
                </div>
              </div>
              <Progress value={category.percentage} className="h-1.5" />
            </div>
          ))}
        </div>

        {/* Action Button */}
        <div className="mt-6 pt-4 border-t">
          <Link href="/dashboard/checklists">
            <Button className="w-full">
              <ClipboardCheck className="h-4 w-4 mr-2" />
              {language === "de" ? "Alle Checklisten anzeigen" : "View All Checklists"}
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

export default ComplianceProgressWidget;
