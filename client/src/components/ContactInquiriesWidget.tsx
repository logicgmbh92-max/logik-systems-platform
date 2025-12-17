/**
 * Contact Inquiries Dashboard Widget
 * 
 * Compact overview of recent contact inquiries with:
 * - Quick stats (new, total, conversion rate)
 * - Recent inquiries list with priority indicators
 * - Quick actions (view, assign, change status)
 * - Lead score display
 */

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { useLocation } from "wouter";
import { 
  Inbox, 
  Star, 
  TrendingUp, 
  ArrowRight, 
  Mail, 
  Building2,
  Clock,
  Flame,
  Zap
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

// Lead score calculation based on company size, industry, and reason
function calculateLeadScore(inquiry: {
  companySize?: string | null;
  industry?: string | null;
  reason: string;
  aiSystemsCount?: number | null;
}): { score: number; label: string; color: string } {
  let score = 0;

  // Company size scoring (0-30 points)
  const sizeScores: Record<string, number> = {
    "1000+": 30,
    "501-1000": 25,
    "201-500": 20,
    "51-200": 15,
    "11-50": 10,
    "1-10": 5,
  };
  score += sizeScores[inquiry.companySize || ""] || 0;

  // Industry scoring (0-25 points) - High-value industries
  const industryScores: Record<string, number> = {
    finance: 25,
    healthcare: 25,
    automotive: 20,
    government: 20,
    manufacturing: 15,
    technology: 15,
    retail: 10,
    education: 10,
    other: 5,
  };
  score += industryScores[inquiry.industry || ""] || 0;

  // Reason scoring (0-30 points)
  const reasonScores: Record<string, number> = {
    enterprise: 30,
    demo: 25,
    partnership: 20,
    support: 10,
    press: 5,
    other: 5,
  };
  score += reasonScores[inquiry.reason] || 0;

  // AI Systems count bonus (0-15 points)
  if (inquiry.aiSystemsCount) {
    if (inquiry.aiSystemsCount >= 50) score += 15;
    else if (inquiry.aiSystemsCount >= 20) score += 12;
    else if (inquiry.aiSystemsCount >= 10) score += 9;
    else if (inquiry.aiSystemsCount >= 5) score += 6;
    else score += 3;
  }

  // Determine label and color
  if (score >= 80) return { score, label: "Hot", color: "bg-red-500 text-white" };
  if (score >= 60) return { score, label: "Warm", color: "bg-orange-500 text-white" };
  if (score >= 40) return { score, label: "Qualified", color: "bg-yellow-500 text-black" };
  return { score, label: "New", color: "bg-gray-500 text-white" };
}

const statusConfig: Record<string, { label: string; color: string }> = {
  new: { label: "Neu", color: "bg-blue-100 text-blue-800" },
  contacted: { label: "Kontaktiert", color: "bg-yellow-100 text-yellow-800" },
  qualified: { label: "Qualifiziert", color: "bg-purple-100 text-purple-800" },
  converted: { label: "Konvertiert", color: "bg-green-100 text-green-800" },
  closed: { label: "Geschlossen", color: "bg-gray-100 text-gray-800" },
};

export function ContactInquiriesWidget() {
  const [, setLocation] = useLocation();
  const { data: inquiries, isLoading } = trpc.contact.list.useQuery({ limit: 5 });
  const { data: stats } = trpc.contact.stats.useQuery();

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-32" />
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-16" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const newCount = stats?.new || 0;
  const totalCount = stats?.total || 0;
  const conversionRate = stats?.conversionRate || 0;

  return (
    <Card className="overflow-hidden">
      <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2 text-white">
              <Inbox className="h-5 w-5" />
              Kontaktanfragen
            </CardTitle>
            <CardDescription className="text-blue-100">
              Lead-Pipeline Übersicht
            </CardDescription>
          </div>
          <Button 
            variant="secondary" 
            size="sm"
            onClick={() => setLocation("/admin/contact-inquiries")}
          >
            Alle anzeigen
            <ArrowRight className="h-4 w-4 ml-1" />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        {/* Quick Stats */}
        <div className="grid grid-cols-3 divide-x border-b">
          <div className="p-4 text-center">
            <div className="flex items-center justify-center gap-1 text-2xl font-bold text-blue-600">
              <Zap className="h-5 w-5" />
              {newCount}
            </div>
            <p className="text-xs text-muted-foreground">Neue Leads</p>
          </div>
          <div className="p-4 text-center">
            <div className="text-2xl font-bold">{totalCount}</div>
            <p className="text-xs text-muted-foreground">Gesamt</p>
          </div>
          <div className="p-4 text-center">
            <div className="flex items-center justify-center gap-1 text-2xl font-bold text-green-600">
              <TrendingUp className="h-5 w-5" />
              {conversionRate}%
            </div>
            <p className="text-xs text-muted-foreground">Conversion</p>
          </div>
        </div>

        {/* Recent Inquiries */}
        <div className="divide-y">
          {inquiries && inquiries.length > 0 ? (
            inquiries.map((inquiry) => {
              const leadScore = calculateLeadScore(inquiry);
              const isEnterprise = inquiry.reason === "enterprise";
              
              return (
                <div
                  key={inquiry.id}
                  className={`p-4 hover:bg-muted/50 transition-colors cursor-pointer ${
                    isEnterprise ? "bg-purple-50/50" : ""
                  }`}
                  onClick={() => setLocation("/admin/contact-inquiries")}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        {isEnterprise && (
                          <Star className="h-4 w-4 text-purple-500 fill-purple-500" />
                        )}
                        {leadScore.score >= 80 && (
                          <Flame className="h-4 w-4 text-red-500" />
                        )}
                        <span className="font-medium truncate">
                          {inquiry.firstName} {inquiry.lastName}
                        </span>
                        <Badge className={statusConfig[inquiry.status]?.color || ""}>
                          {statusConfig[inquiry.status]?.label}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-3 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1 truncate">
                          <Building2 className="h-3 w-3" />
                          {inquiry.company}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {new Date(inquiry.createdAt).toLocaleDateString("de-DE")}
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <Badge className={leadScore.color}>
                        {leadScore.label}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        Score: {leadScore.score}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="p-8 text-center text-muted-foreground">
              <Mail className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>Keine Anfragen vorhanden</p>
            </div>
          )}
        </div>

        {/* Footer Action */}
        {inquiries && inquiries.length > 0 && (
          <div className="p-3 bg-muted/30 border-t">
            <Button 
              variant="ghost" 
              className="w-full text-sm"
              onClick={() => setLocation("/admin/contact-inquiries")}
            >
              Alle {totalCount} Anfragen verwalten
              <ArrowRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export { calculateLeadScore };
