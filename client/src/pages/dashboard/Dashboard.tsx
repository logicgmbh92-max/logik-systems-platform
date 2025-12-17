import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { trpc } from "@/lib/trpc";
import { Bot, Shield, AlertTriangle, CheckCircle2, Plus, TrendingUp, FileText, Bell } from "lucide-react";
import { ComplianceProgressWidget } from "@/components/ComplianceProgressWidget";
import { CalendarDeadlinesWidget } from "@/components/CalendarDeadlinesWidget";
import { AuditStatusWidget } from "@/components/AuditStatusWidget";
import { CertificationProgressWidget } from "@/components/CertificationProgressWidget";
import { ContactInquiriesWidget } from "@/components/ContactInquiriesWidget";
import { useLocation } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";

export default function Dashboard() {
  const { user, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();

  const { data: systems, isLoading: systemsLoading } = trpc.aiSystems.list.useQuery();
  const { data: subscription } = trpc.subscription.get.useQuery();
  const { data: complianceStats } = trpc.compliance.stats.useQuery();
  const { data: alerts } = trpc.alerts.list.useQuery({ unreadOnly: true });

  if (authLoading || systemsLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container py-8 space-y-8">
          <Skeleton className="h-12 w-64" />
          <div className="grid md:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>Authentication Required</CardTitle>
            <CardDescription>Please sign in to access the dashboard.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={() => (window.location.href = "/api/oauth/login")} className="w-full">
              Sign In
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const riskLevelColors = {
    unacceptable: "destructive",
    high: "destructive",
    limited: "warning",
    minimal: "default",
  } as const;

  const complianceStatusColors = {
    compliant: "default",
    "non-compliant": "destructive",
    pending: "secondary",
    "review-needed": "warning",
  } as const;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold">L</div>
            <span className="font-bold text-xl">LOGIK SYSTEMS</span>
          </div>
          <nav className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => setLocation("/dashboard")}>
              Dashboard
            </Button>
            <Button variant="ghost" onClick={() => setLocation("/dashboard/systems")}>
              AI Systems
            </Button>
            <Button variant="ghost" onClick={() => setLocation("/dashboard/reports")}>
              Reports
            </Button>
            {user.role === "admin" && (
              <Button variant="ghost" onClick={() => setLocation("/admin")}>
                Admin
              </Button>
            )}
            <div className="relative">
              <Button variant="ghost" size="icon" onClick={() => setLocation("/dashboard/alerts")}>
                <Bell className="h-5 w-5" />
                {alerts && alerts.length > 0 && (
                  <Badge variant="destructive" className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs">
                    {alerts.length}
                  </Badge>
                )}
              </Button>
            </div>
            <Button variant="outline" onClick={() => trpc.auth.logout.useMutation()}>
              Sign Out
            </Button>
          </nav>
        </div>
      </header>

      <div className="container py-8 space-y-8">
        {/* Welcome Section */}
        <div>
          <h1 className="text-3xl font-bold">Welcome back, {user.name || "User"}!</h1>
          <p className="text-muted-foreground">Here's an overview of your AI compliance status.</p>
        </div>

        {/* Subscription Alert */}
        {!subscription && (
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              You don't have an active subscription. <Button variant="link" className="p-0 h-auto" onClick={() => setLocation("/pricing")}>Choose a plan</Button> to start managing your AI systems.
            </AlertDescription>
          </Alert>
        )}

        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total AI Systems</CardTitle>
              <Bot className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{systems?.length || 0}</div>
              <p className="text-xs text-muted-foreground">
                {subscription ? `${systems?.length || 0} / ${subscription.maxAiSystems} used` : "No active subscription"}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Compliant Systems</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{complianceStats?.compliant || 0}</div>
              <p className="text-xs text-muted-foreground">
                {complianceStats?.total ? `${Math.round((complianceStats.compliant / complianceStats.total) * 100)}% compliance rate` : "No systems yet"}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Non-Compliant</CardTitle>
              <AlertTriangle className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-destructive">{complianceStats?.nonCompliant || 0}</div>
              <p className="text-xs text-muted-foreground">Require immediate attention</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Pending Review</CardTitle>
              <Shield className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{complianceStats?.pending || 0}</div>
              <p className="text-xs text-muted-foreground">Awaiting classification</p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common tasks to manage your AI compliance</CardDescription>
          </CardHeader>
          <CardContent className="grid md:grid-cols-3 gap-4">
            <Button className="h-auto flex-col gap-2 p-6" variant="outline" onClick={() => setLocation("/dashboard/systems/new")}>
              <Plus className="h-8 w-8" />
              <span>Add New AI System</span>
            </Button>
            <Button className="h-auto flex-col gap-2 p-6" variant="outline" onClick={() => setLocation("/dashboard/reports/generate")}>
              <FileText className="h-8 w-8" />
              <span>Generate Report</span>
            </Button>
            <Button className="h-auto flex-col gap-2 p-6" variant="outline" onClick={() => setLocation("/dashboard/api")}>
              <TrendingUp className="h-8 w-8" />
              <span>API Integration</span>
            </Button>
          </CardContent>
        </Card>

        {/* Compliance Progress Widget */}
        <div className="grid md:grid-cols-2 gap-6">
          <ComplianceProgressWidget />
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Aktuelle Benachrichtigungen
              </CardTitle>
              <CardDescription>Wichtige Updates und Alerts</CardDescription>
            </CardHeader>
            <CardContent>
              {alerts && alerts.length > 0 ? (
                <div className="space-y-3">
                  {alerts.slice(0, 3).map((alert) => (
                    <div key={alert.id} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                      <AlertTriangle className="h-5 w-5 text-yellow-500 mt-0.5" />
                      <div>
                        <p className="font-medium text-sm">{alert.title}</p>
                        <p className="text-xs text-muted-foreground">{alert.message}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground text-center py-8">Keine neuen Benachrichtigungen</p>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Additional Widgets Row */}
        <div className="grid md:grid-cols-3 gap-6">
          <CalendarDeadlinesWidget />
          <AuditStatusWidget />
          <CertificationProgressWidget />
        </div>

        {/* Contact Inquiries Widget - Admin Only */}
        {user.role === "admin" && (
          <div className="grid md:grid-cols-2 gap-6">
            <ContactInquiriesWidget />
          </div>
        )}

        {/* Recent AI Systems */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Your AI Systems</CardTitle>
                <CardDescription>Overview of registered AI systems</CardDescription>
              </div>
              <Button onClick={() => setLocation("/dashboard/systems")}>View All</Button>
            </div>
          </CardHeader>
          <CardContent>
            {systems && systems.length > 0 ? (
              <div className="space-y-4">
                {systems.slice(0, 5).map((system) => (
                  <div key={system.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors cursor-pointer" onClick={() => setLocation(`/dashboard/systems/${system.id}`)}>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold">{system.name}</h3>
                        {system.riskLevel && (
                          <Badge variant={riskLevelColors[system.riskLevel] as any} className="capitalize">
                            {system.riskLevel} Risk
                          </Badge>
                        )}
                        {system.complianceStatus && (
                          <Badge variant={complianceStatusColors[system.complianceStatus] as any} className="capitalize">
                            {system.complianceStatus.replace("-", " ")}
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">{system.description || "No description"}</p>
                    </div>
                    <Button variant="ghost" size="sm">
                      View Details
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Bot className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No AI Systems Yet</h3>
                <p className="text-muted-foreground mb-4">Start by adding your first AI system to begin compliance tracking.</p>
                <Button onClick={() => setLocation("/dashboard/systems/new")}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add AI System
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Alerts */}
        {alerts && alerts.length > 0 && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Recent Alerts</CardTitle>
                  <CardDescription>Important notifications requiring your attention</CardDescription>
                </div>
                <Button variant="outline" onClick={() => setLocation("/dashboard/alerts")}>
                  View All
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {alerts.slice(0, 3).map((alert) => (
                  <Alert key={alert.id} variant={alert.severity === "critical" || alert.severity === "high" ? "destructive" : "default"}>
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-semibold">{alert.title}</p>
                          <p className="text-sm">{alert.message}</p>
                        </div>
                        {alert.actionUrl && (
                          <Button variant="outline" size="sm" onClick={() => setLocation(alert.actionUrl!)}>
                            Take Action
                          </Button>
                        )}
                      </div>
                    </AlertDescription>
                  </Alert>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
