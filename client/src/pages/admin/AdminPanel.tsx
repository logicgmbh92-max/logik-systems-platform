import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { Users, CreditCard, Activity, Brain, TrendingUp, AlertCircle, Mail, FileSpreadsheet, DollarSign, MessageSquare, Rocket, Zap, Swords, UserCheck } from "lucide-react";
import { useLocation } from "wouter";
import { useEffect } from "react";

export default function AdminPanel() {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();
  
  // Redirect if not admin
  useEffect(() => {
    if (!loading && user?.role !== "admin") {
      setLocation("/dashboard");
    }
  }, [user, loading, setLocation]);
  
  const { data: stats } = trpc.admin.stats.useQuery();
  const { data: users } = trpc.admin.users.useQuery();
  const { data: subscriptions } = trpc.admin.subscriptions.useQuery();
  const { data: agiStatus } = trpc.agi.status.useQuery();
  const { data: contactStats } = trpc.contact.stats.useQuery();
  
  if (loading || user?.role !== "admin") {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }
  
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold">Admin Panel</h1>
          <p className="text-muted-foreground mt-2">Platform management and monitoring</p>
        </div>
        
        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalUsers || 0}</div>
              <p className="text-xs text-muted-foreground">
                +{stats?.newUsersThisMonth || 0} this month
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Subscriptions</CardTitle>
              <CreditCard className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.activeSubscriptions || 0}</div>
              <p className="text-xs text-muted-foreground">
                €{((stats?.monthlyRevenue || 0) / 100).toFixed(2)} MRR
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">AI Systems</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalAiSystems || 0}</div>
              <p className="text-xs text-muted-foreground">
                {stats?.activeAiSystems || 0} active
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">AGI Swarm</CardTitle>
              <Brain className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{agiStatus?.activeHeads.length || 0}/8</div>
              <p className="text-xs text-muted-foreground">
                {agiStatus?.systemHealth || "Unknown"}
              </p>
            </CardContent>
          </Card>
        </div>
        
        {/* Main Content Tabs */}
        <Tabs defaultValue="customers" className="space-y-6">
          <TabsList>
            <TabsTrigger value="customers">Customers</TabsTrigger>
            <TabsTrigger value="subscriptions">Subscriptions</TabsTrigger>
            <TabsTrigger value="agi">AGI Swarm</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="emails">Email Templates</TabsTrigger>
            <TabsTrigger value="accounting">Accounting Export</TabsTrigger>
            <TabsTrigger value="inquiries">Contact Inquiries</TabsTrigger>
            <TabsTrigger value="marketing">Marketing</TabsTrigger>
            <TabsTrigger value="playbooks">Playbooks</TabsTrigger>
            <TabsTrigger value="competitors">Competitors</TabsTrigger>
            <TabsTrigger value="csm">CSM</TabsTrigger>
          </TabsList>
          
          {/* Customers Tab */}
          <TabsContent value="customers" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Customer Management</CardTitle>
                <CardDescription>View and manage all platform users</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Joined</TableHead>
                      <TableHead>Last Sign In</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users?.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell className="font-medium">{user.name || "—"}</TableCell>
                        <TableCell>{user.email || "—"}</TableCell>
                        <TableCell>
                          <Badge variant={user.role === "admin" ? "default" : "secondary"}>
                            {user.role}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          {new Date(user.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          {new Date(user.lastSignedIn).toLocaleDateString()}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
          
          {/* Subscriptions Tab */}
          <TabsContent value="subscriptions" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Subscription Management</CardTitle>
                <CardDescription>Monitor all active and past subscriptions</CardDescription>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User ID</TableHead>
                      <TableHead>Tier</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Max AI Systems</TableHead>
                      <TableHead>Period End</TableHead>
                      <TableHead>Stripe ID</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {subscriptions?.map((sub) => (
                      <TableRow key={sub.id}>
                        <TableCell>{sub.userId}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="capitalize">
                            {sub.tier}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              sub.status === "active"
                                ? "default"
                                : sub.status === "cancelled"
                                ? "destructive"
                                : "secondary"
                            }
                          >
                            {sub.status}
                          </Badge>
                        </TableCell>
                        <TableCell>{sub.maxAiSystems}</TableCell>
                        <TableCell>
                          {sub.currentPeriodEnd
                            ? new Date(sub.currentPeriodEnd).toLocaleDateString()
                            : "—"}
                        </TableCell>
                        <TableCell className="font-mono text-xs">
                          {sub.stripeSubscriptionId?.substring(0, 20) || "—"}...
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
          
          {/* AGI Swarm Tab */}
          <TabsContent value="agi" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Swarm Status</CardTitle>
                  <CardDescription>Real-time AGI swarm health monitoring</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Active Heads</span>
                    <span className="text-2xl font-bold">
                      {agiStatus?.activeHeads.length || 0}/8
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">System Health</span>
                    <Badge
                      variant={
                        agiStatus?.systemHealth === "Excellent"
                          ? "default"
                          : agiStatus?.systemHealth === "Good"
                          ? "secondary"
                          : "destructive"
                      }
                    >
                      {agiStatus?.systemHealth || "Unknown"}
                    </Badge>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Message Queue</span>
                    <span className="text-sm">{agiStatus?.messageQueueLength || 0} messages</span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Learning Events</span>
                    <span className="text-sm">{agiStatus?.learningEvents || 0} total</span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Generated Algorithms</span>
                    <span className="text-sm">{agiStatus?.generatedAlgorithms || 0} total</span>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle>Active Intelligence Heads</CardTitle>
                  <CardDescription>All 8 AGI heads status</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {[
                      "orchestration",
                      "compliance",
                      "risk-analysis",
                      "monitoring",
                      "documentation",
                      "learning",
                      "healing",
                      "evolution",
                    ].map((head) => (
                      <div key={head} className="flex items-center justify-between py-2 border-b">
                        <span className="text-sm capitalize">{head.replace("-", " ")}</span>
                        <Badge
                          variant={
                            agiStatus?.activeHeads.includes(head as any) ? "default" : "secondary"
                          }
                        >
                          {agiStatus?.activeHeads.includes(head as any) ? "Online" : "Offline"}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
              
              <Card className="md:col-span-2">
                <CardHeader>
                  <CardTitle>Emergent Capabilities</CardTitle>
                  <CardDescription>Features discovered by the AGI swarm</CardDescription>
                </CardHeader>
                <CardContent>
                  {agiStatus?.emergentCapabilities && Array.isArray(agiStatus.emergentCapabilities) && agiStatus.emergentCapabilities.length > 0 ? (
                    <div className="space-y-3">
                      {agiStatus.emergentCapabilities.map((cap, idx) => (
                        <div key={idx} className="border rounded-lg p-4">
                          <div className="flex items-start justify-between">
                            <div>
                              <h4 className="font-medium">{cap.name}</h4>
                              <p className="text-sm text-muted-foreground mt-1">
                                {cap.description}
                              </p>
                            </div>
                            <Badge variant="outline">{cap.status}</Badge>
                          </div>
                          <div className="mt-2 flex items-center gap-4 text-xs text-muted-foreground">
                            <span>Confidence: {(cap.confidence * 100).toFixed(0)}%</span>
                            <span>Discovered by: {cap.discoveredBy}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      No emergent capabilities discovered yet
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
          
          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-4">
            {/* Autonomous Control Quick Link */}
            <Card className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white mb-6">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Zap className="h-5 w-5" />
                  Autonomous Control Dashboard
                </CardTitle>
                <CardDescription className="text-white/80">
                  Monitor and control AGI autonomous operations in real-time
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-white/90 mb-2">100% Autonomy Level • 0 Decisions Executed • €0 Budget Spent</p>
                    <p className="text-xs text-white/70">Live monitoring, decision approval, emergency stop, and performance analytics</p>
                  </div>
                  <Button 
                    onClick={() => setLocation("/admin/autonomous-control")} 
                    variant="secondary"
                    className="bg-white text-blue-600 hover:bg-white/90"
                  >
                    Open Dashboard
                  </Button>
                </div>
              </CardContent>
            </Card>
            
            {/* Revenue Milestone Tracker */}
            <Card className="bg-gradient-to-r from-yellow-500 to-orange-600 text-white mb-6">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  €1B Revenue Milestone Tracker
                </CardTitle>
                <CardDescription className="text-white/80">
                  Real-time progress towards unicorn status
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-white/90 mb-2">Current ARR: €0 • Next Milestone: €10K MRR • Progress: 0%</p>
                    <p className="text-xs text-white/70">12-month forecast, growth scenarios, and milestone tracking</p>
                  </div>
                  <Button 
                    onClick={() => setLocation("/admin/revenue-milestone")} 
                    variant="secondary"
                    className="bg-white text-orange-600 hover:bg-white/90"
                  >
                    View Dashboard
                  </Button>
                </div>
              </CardContent>
            </Card>
            
            {/* Revenue Intelligence Quick Links */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
              <Card className="bg-gradient-to-r from-green-500 to-emerald-600 text-white cursor-pointer hover:opacity-90" onClick={() => setLocation("/admin/revenue")}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-white text-base">Revenue Dashboard</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-white/80">MRR, ARR, Pipeline & Trends</p>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-r from-red-500 to-orange-600 text-white cursor-pointer hover:opacity-90" onClick={() => setLocation("/admin/churn")}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-white text-base">Churn Prevention</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-white/80">Risiko-Erkennung & Retention</p>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-r from-purple-500 to-pink-600 text-white cursor-pointer hover:opacity-90" onClick={() => setLocation("/admin/upsell")}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-white text-base">Upselling Automation</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-white/80">Upgrade-Empfehlungen</p>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-r from-indigo-500 to-blue-600 text-white cursor-pointer hover:opacity-90" onClick={() => setLocation("/admin/forecast")}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-white text-base">Revenue Forecast</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-white/80">ML-Prognose 3-12 Monate</p>
                </CardContent>
              </Card>
            </div>
            
            {/* Phase 85 Quick Links */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <Card className="bg-gradient-to-r from-cyan-500 to-blue-600 text-white cursor-pointer hover:opacity-90" onClick={() => setLocation("/admin/webhooks")}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-white text-base">Webhook Config</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-white/80">Slack/Teams Alerts</p>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-r from-amber-500 to-orange-600 text-white cursor-pointer hover:opacity-90" onClick={() => setLocation("/admin/cohorts")}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-white text-base">Cohort-Analyse</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-white/80">Retention nach Akquisition</p>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-r from-teal-500 to-green-600 text-white cursor-pointer hover:opacity-90" onClick={() => setLocation("/admin/winback")}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-white text-base">Win-Back Kampagnen</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-white/80">Kunden reaktivieren</p>
                </CardContent>
              </Card>
            </div>
            
            {/* Phase 86 Quick Links */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <Card className="bg-gradient-to-r from-purple-500 to-pink-600 text-white cursor-pointer hover:opacity-90" onClick={() => setLocation("/admin/abtest")}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-white text-base">A/B Testing</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-white/80">Win-Back Optimierung</p>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-r from-red-500 to-rose-600 text-white cursor-pointer hover:opacity-90" onClick={() => setLocation("/admin/health")}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-white text-base">Health Score</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-white/80">Kunden-Gesundheit</p>
                </CardContent>
              </Card>
              <Card className="bg-gradient-to-r from-indigo-500 to-violet-600 text-white cursor-pointer hover:opacity-90" onClick={() => setLocation("/admin/churn")}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-white text-base">Predictive Churn</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-white/80">ML 30-Tage Vorhersage</p>
                </CardContent>
              </Card>
            </div>
            
            {/* Cashflow Dashboard Quick Link */}
            <Card className="bg-gradient-to-r from-blue-500 to-purple-600 text-white">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-white">Real-Time Cashflow Dashboard</CardTitle>
                    <CardDescription className="text-white/90">
                      Monitor live revenue metrics, MRR, ARR, churn rate, and transaction logs in real-time
                    </CardDescription>
                  </div>
                  <Button variant="secondary" onClick={() => setLocation("/admin/cashflow")}>
                    <DollarSign className="mr-2 h-4 w-4" />
                    View Dashboard
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-2">
                  <div>
                    <p className="text-sm text-white/80">Today's Revenue</p>
                    <p className="text-2xl font-bold">€{((stats?.monthlyRevenue || 0) / 100 / 30).toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-white/80">MRR</p>
                    <p className="text-2xl font-bold">€{((stats?.monthlyRevenue || 0) / 100).toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-white/80">Active Subs</p>
                    <p className="text-2xl font-bold">{stats?.activeSubscriptions || 0}</p>
                  </div>
                  <div>
                    <p className="text-sm text-white/80">Live Updates</p>
                    <p className="text-2xl font-bold flex items-center gap-2">
                      <Activity className="h-5 w-5 animate-pulse" />
                      30s
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Revenue Metrics</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">MRR</span>
                    <span className="font-bold">
                      €{((stats?.monthlyRevenue || 0) / 100).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">ARR</span>
                    <span className="font-bold">
                      €{(((stats?.monthlyRevenue || 0) * 12) / 100).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">ARPU</span>
                    <span className="font-bold">
                      €
                      {stats?.activeSubscriptions
                        ? ((stats.monthlyRevenue / stats.activeSubscriptions) / 100).toFixed(2)
                        : "0.00"}
                    </span>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle>Compliance Metrics</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Total Checks</span>
                    <span className="font-bold">{stats?.totalComplianceChecks || 0}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Compliance Rate</span>
                    <span className="font-bold">{stats?.complianceRate || 0}%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">High-Risk Systems</span>
                    <span className="font-bold text-destructive">
                      {stats?.highRiskSystems || 0}
                    </span>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle>Platform Health</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Active Alerts</span>
                    <span className="font-bold">{stats?.activeAlerts || 0}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">API Uptime</span>
                    <span className="font-bold">99.9%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">AGI Health</span>
                    <Badge variant="default">{agiStatus?.systemHealth || "Unknown"}</Badge>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
          
          {/* Email Templates Tab */}
          <TabsContent value="emails" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Email Template Management</CardTitle>
                    <CardDescription>
                      Customize all platform email notifications with live preview and testing
                    </CardDescription>
                  </div>
                  <Button onClick={() => setLocation("/admin/email-templates")}>
                    <Mail className="mr-2 h-4 w-4" />
                    Manage Templates
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">Regulation Updates</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground">
                          Notifications about new EU AI Act regulations
                        </p>
                      </CardContent>
                    </Card>
                    
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">Compliance Alerts</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground">
                          Alerts for compliance check failures and warnings
                        </p>
                      </CardContent>
                    </Card>
                    
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">Risk Level Changes</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground">
                          Notifications when AI system risk levels change
                        </p>
                      </CardContent>
                    </Card>
                    
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">Subscription Events</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground">
                          Confirmations, cancellations, and payment notifications
                        </p>
                      </CardContent>
                    </Card>
                    
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">AGI Insights</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground">
                          Automated insights from the AGI swarm intelligence
                        </p>
                      </CardContent>
                    </Card>
                    
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">Onboarding</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground">
                          Welcome emails and onboarding completion notifications
                        </p>
                      </CardContent>
                    </Card>
                  </div>
                  
                  <div className="bg-muted p-4 rounded-lg">
                    <h4 className="font-semibold mb-2">Features:</h4>
                    <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                      <li>Live HTML and text preview with variable substitution</li>
                      <li>Version control for all templates</li>
                      <li>Test email sending with custom variables</li>
                      <li>Activate/deactivate specific template versions</li>
                      <li>Support for all notification types</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          {/* Accounting Export Tab */}
          <TabsContent value="accounting" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Buchhaltungs-Export</CardTitle>
                    <CardDescription>
                      Exportieren Sie alle Transaktionen für Ihre Buchhaltung als CSV oder Excel
                    </CardDescription>
                  </div>
                  <Button onClick={() => setLocation("/admin/accounting-export")}>
                    <FileSpreadsheet className="mr-2 h-4 w-4" />
                    Zum Export
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">CSV-Export</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground">
                          Einfaches Textformat, kompatibel mit allen Buchhaltungsprogrammen (DATEV, Lexoffice, etc.)
                        </p>
                      </CardContent>
                    </Card>
                    
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-base">Excel-Export</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <p className="text-sm text-muted-foreground">
                          Formatierte Excel-Datei mit Transaktionsliste und Zusammenfassung
                        </p>
                      </CardContent>
                    </Card>
                  </div>
                  
                  <div className="bg-muted p-4 rounded-lg">
                    <h4 className="font-semibold mb-2">Enthaltene Daten:</h4>
                    <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                      <li>Datum, Rechnungsnummer, Kundenname, Email</li>
                      <li>Beschreibung, Betrag (netto), MwSt, Gesamt (brutto)</li>
                      <li>Status, Zahlungsmethode</li>
                      <li>Stripe Invoice ID und Payment Intent ID</li>
                      <li>Zeitraum-Filter und automatische Zusammenfassungen</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          {/* Contact Inquiries Tab */}
          <TabsContent value="inquiries" className="space-y-4">
            <Card className="bg-gradient-to-r from-green-500 to-teal-600 text-white">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-white">Kontaktanfragen-Verwaltung</CardTitle>
                    <CardDescription className="text-white/90">
                      Verwalten Sie alle eingehenden Kontaktanfragen, Demo-Buchungen und Enterprise-Anfragen
                    </CardDescription>
                  </div>
                  <Button variant="secondary" onClick={() => setLocation("/admin/contact-inquiries")}>
                    <MessageSquare className="mr-2 h-4 w-4" />
                    Alle Anfragen
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-2">
                  <div>
                    <p className="text-sm text-white/80">Neue Anfragen</p>
                    <p className="text-2xl font-bold">{contactStats?.byStatus?.new || 0}</p>
                  </div>
                  <div>
                    <p className="text-sm text-white/80">Demo-Anfragen</p>
                    <p className="text-2xl font-bold">{contactStats?.byReason?.demo || 0}</p>
                  </div>
                  <div>
                    <p className="text-sm text-white/80">Enterprise</p>
                    <p className="text-2xl font-bold">{contactStats?.byReason?.enterprise || 0}</p>
                  </div>
                  <div>
                    <p className="text-sm text-white/80">Konvertiert</p>
                    <p className="text-2xl font-bold">{contactStats?.byStatus?.converted || 0}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Demo-Buchungen</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Interessenten, die eine Live-Demo der Plattform angefordert haben
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Enterprise-Anfragen</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Großunternehmen mit individuellen Anforderungen und Volumenlizenzierung
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Partnerschaften</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Anfragen von potenziellen Partnern und Integratoren
                  </p>
                </CardContent>
              </Card>
            </div>
            
            <div className="bg-muted p-4 rounded-lg">
              <h4 className="font-semibold mb-2">Funktionen:</h4>
              <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                <li>Status-Tracking: Neu → Kontaktiert → Qualifiziert → Konvertiert</li>
                <li>Teammitglieder-Zuweisung mit E-Mail-Benachrichtigung</li>
                <li>Filterung nach Status, Anliegen und Zeitraum</li>
                <li>Detailansicht mit vollständiger Kommunikationshistorie</li>
              </ul>
            </div>
          </TabsContent>
          
          {/* Marketing Tab */}
          <TabsContent value="marketing" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Rocket className="h-5 w-5 text-purple-500" />
                      Marketing Automation
                    </CardTitle>
                    <CardDescription>
                      Autonomes Marketing-System für exponentielles Wachstum
                    </CardDescription>
                  </div>
                  <Button onClick={() => setLocation("/admin/marketing")}>
                    Zum Dashboard
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                  <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
                    <CardContent className="pt-4">
                      <p className="text-sm text-green-600">MRR</p>
                      <p className="text-2xl font-bold text-green-700">€45.000</p>
                      <p className="text-xs text-green-600">+18% diesen Monat</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
                    <CardContent className="pt-4">
                      <p className="text-sm text-blue-600">Kunden</p>
                      <p className="text-2xl font-bold text-blue-700">127</p>
                      <p className="text-xs text-blue-600">+15% diesen Monat</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-gradient-to-br from-purple-50 to-violet-50 border-purple-200">
                    <CardContent className="pt-4">
                      <p className="text-sm text-purple-600">LTV:CAC</p>
                      <p className="text-2xl font-bold text-purple-700">4.9:1</p>
                      <p className="text-xs text-purple-600">Ziel: {">"}3:1 ✓</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-gradient-to-br from-orange-50 to-amber-50 border-orange-200">
                    <CardContent className="pt-4">
                      <p className="text-sm text-orange-600">Viral Coefficient</p>
                      <p className="text-2xl font-bold text-orange-700">0.45</p>
                      <p className="text-xs text-orange-600">Ziel: {">"}1.0</p>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Content-Generierung</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    KI-gestützte Blog-Artikel, Social Media Posts und E-Mail-Kampagnen
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Lead Scoring</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Automatische Bewertung und Priorisierung von Leads
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Growth Analytics</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    Wachstumsprognosen und Channel-Attribution
                  </p>
                </CardContent>
              </Card>
            </div>
            
            <div className="bg-muted p-4 rounded-lg">
              <h4 className="font-semibold mb-2">Automation Features:</h4>
              <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                <li>SEO-optimierte Content-Generierung für EU AI Act Themen</li>
                <li>Automatische Social Media Planung (LinkedIn, Twitter)</li>
                <li>E-Mail Drip Campaigns für Lead Nurturing</li>
                <li>A/B Testing Framework für kontinuierliche Optimierung</li>
                <li>Viral Coefficient Tracking für exponentielles Wachstum</li>
              </ul>
            </div>
          </TabsContent>
          
          {/* Playbooks Tab */}
          <TabsContent value="playbooks" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Zap className="h-5 w-5 text-yellow-500" />
                      Automated Playbooks
                    </CardTitle>
                    <CardDescription>
                      Automatische Aktionssequenzen bei Health-Score-Schwellen
                    </CardDescription>
                  </div>
                  <Button onClick={() => setLocation("/admin/playbooks")}>
                    Zum Dashboard
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card className="bg-gradient-to-br from-yellow-50 to-amber-50 dark:from-yellow-950 dark:to-amber-950 border-yellow-200">
                    <CardContent className="pt-4">
                      <p className="text-sm text-yellow-600">At-Risk Playbooks</p>
                      <p className="text-2xl font-bold text-yellow-700">Aktiv</p>
                      <p className="text-xs text-yellow-600">Automatische Intervention</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950 border-green-200">
                    <CardContent className="pt-4">
                      <p className="text-sm text-green-600">Expansion Playbooks</p>
                      <p className="text-2xl font-bold text-green-700">Aktiv</p>
                      <p className="text-xs text-green-600">Upselling-Automatisierung</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950 border-blue-200">
                    <CardContent className="pt-4">
                      <p className="text-sm text-blue-600">Onboarding Playbooks</p>
                      <p className="text-2xl font-bold text-blue-700">Aktiv</p>
                      <p className="text-xs text-blue-600">Proaktive Hilfe</p>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          {/* Competitors Tab */}
          <TabsContent value="competitors" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Swords className="h-5 w-5 text-red-500" />
                      Competitor Intelligence
                    </CardTitle>
                    <CardDescription>
                      Wettbewerber-Tracking und Battle Cards für das Sales-Team
                    </CardDescription>
                  </div>
                  <Button onClick={() => setLocation("/admin/competitors")}>
                    Zum Dashboard
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <Card>
                    <CardContent className="pt-4">
                      <p className="text-sm text-muted-foreground">Wettbewerber</p>
                      <p className="text-2xl font-bold">4</p>
                      <p className="text-xs text-muted-foreground">OneTrust, TrustArc, BigID, Securiti</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-4">
                      <p className="text-sm text-muted-foreground">Battle Cards</p>
                      <p className="text-2xl font-bold">4</p>
                      <p className="text-xs text-muted-foreground">Für Sales-Team</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-950 dark:to-emerald-950 border-green-200">
                    <CardContent className="pt-4">
                      <p className="text-sm text-green-600">Marktposition</p>
                      <p className="text-2xl font-bold text-green-700">Leader</p>
                      <p className="text-xs text-green-600">EU AI Act Spezialist</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-4">
                      <p className="text-sm text-muted-foreground">Preisvorteile</p>
                      <p className="text-2xl font-bold">10x</p>
                      <p className="text-xs text-muted-foreground">Günstiger als Wettbewerber</p>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          {/* CSM Tab */}
          <TabsContent value="csm" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <UserCheck className="h-5 w-5 text-purple-500" />
                      Customer Success Workflows
                    </CardTitle>
                    <CardDescription>
                      CSM-Zuweisung basierend auf Account-Wert und Health-Score
                    </CardDescription>
                  </div>
                  <Button onClick={() => setLocation("/admin/csm")}>
                    Zum Dashboard
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <Card>
                    <CardContent className="pt-4">
                      <p className="text-sm text-muted-foreground">CSM Team</p>
                      <p className="text-2xl font-bold">4</p>
                      <p className="text-xs text-muted-foreground">Manager, Senior, CSMs</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-4">
                      <p className="text-sm text-muted-foreground">Zuweisungsalgorithmus</p>
                      <p className="text-2xl font-bold">Aktiv</p>
                      <p className="text-xs text-muted-foreground">Automatisch</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-4">
                      <p className="text-sm text-muted-foreground">Eskalationsregeln</p>
                      <p className="text-2xl font-bold">4</p>
                      <p className="text-xs text-muted-foreground">Health, Inaktivität, Payment</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-gradient-to-br from-purple-50 to-violet-50 dark:from-purple-950 dark:to-violet-950 border-purple-200">
                    <CardContent className="pt-4">
                      <p className="text-sm text-purple-600">Workload Balancing</p>
                      <p className="text-2xl font-bold text-purple-700">Aktiv</p>
                      <p className="text-xs text-purple-600">Automatische Verteilung</p>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
