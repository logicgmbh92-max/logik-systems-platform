import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/i18n";
import { Link } from "wouter";
import { Calendar, Clock, AlertTriangle, ChevronRight } from "lucide-react";

interface Deadline {
  id: string;
  title: string;
  dueDate: Date;
  type: 'compliance' | 'audit' | 'certification' | 'review';
  priority: 'high' | 'medium' | 'low';
  systemName?: string;
}

// Mock data - in real implementation, fetch from API
const mockDeadlines: Deadline[] = [
  { id: '1', title: 'Risikobewertung aktualisieren', dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), type: 'compliance', priority: 'high', systemName: 'ChatBot Pro' },
  { id: '2', title: 'Jährliches Audit fällig', dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), type: 'audit', priority: 'high' },
  { id: '3', title: 'Dokumentation prüfen', dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), type: 'review', priority: 'medium', systemName: 'AI Analyzer' },
  { id: '4', title: 'Zertifizierung erneuern', dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), type: 'certification', priority: 'low' },
];

function getDaysUntil(date: Date): number {
  const now = new Date();
  const diff = date.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

function getUrgencyColor(days: number): string {
  if (days <= 3) return 'text-red-500 bg-red-50 dark:bg-red-950';
  if (days <= 7) return 'text-orange-500 bg-orange-50 dark:bg-orange-950';
  if (days <= 14) return 'text-yellow-500 bg-yellow-50 dark:bg-yellow-950';
  return 'text-green-500 bg-green-50 dark:bg-green-950';
}

function getTypeIcon(type: Deadline['type']): string {
  const icons: Record<Deadline['type'], string> = {
    compliance: '📋',
    audit: '🔍',
    certification: '🏆',
    review: '📝',
  };
  return icons[type];
}

export function CalendarDeadlinesWidget() {
  const { language } = useTranslation();
  
  const sortedDeadlines = [...mockDeadlines].sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime());
  const upcomingDeadlines = sortedDeadlines.slice(0, 4);
  const urgentCount = mockDeadlines.filter(d => getDaysUntil(d.dueDate) <= 7).length;

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              {language === "de" ? "Anstehende Fristen" : "Upcoming Deadlines"}
            </CardTitle>
            <CardDescription className="text-xs">
              {language === "de" ? "Wichtige Termine im Überblick" : "Important dates at a glance"}
            </CardDescription>
          </div>
          {urgentCount > 0 && (
            <Badge variant="destructive" className="flex items-center gap-1">
              <AlertTriangle className="h-3 w-3" />
              {urgentCount}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {upcomingDeadlines.map((deadline) => {
            const daysUntil = getDaysUntil(deadline.dueDate);
            return (
              <div
                key={deadline.id}
                className={`flex items-center gap-3 p-2 rounded-lg ${getUrgencyColor(daysUntil)}`}
              >
                <span className="text-lg">{getTypeIcon(deadline.type)}</span>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{deadline.title}</p>
                  {deadline.systemName && (
                    <p className="text-xs opacity-70">{deadline.systemName}</p>
                  )}
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="flex items-center gap-1 text-xs font-medium">
                    <Clock className="h-3 w-3" />
                    {daysUntil === 0 
                      ? (language === "de" ? "Heute" : "Today")
                      : daysUntil === 1 
                        ? (language === "de" ? "Morgen" : "Tomorrow")
                        : `${daysUntil} ${language === "de" ? "Tage" : "days"}`
                    }
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        
        <Link href="/dashboard/calendar">
          <Button variant="ghost" size="sm" className="w-full mt-3">
            {language === "de" ? "Alle Fristen anzeigen" : "View all deadlines"}
            <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}

export default CalendarDeadlinesWidget;
