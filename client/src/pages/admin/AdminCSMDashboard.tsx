import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Users,
  UserCheck,
  AlertTriangle,
  CheckCircle,
  Clock,
  TrendingUp,
  Target,
  Activity,
  BarChart3,
  RefreshCw,
  Mail,
  Phone,
  Calendar,
  Star,
  Zap,
  Shield,
  ArrowUpRight,
  ArrowDownRight
} from "lucide-react";
import { toast } from "sonner";

export default function AdminCSMDashboard() {
  const [selectedCSM, setSelectedCSM] = useState<string | null>(null);
  
  const { data: team, refetch: refetchTeam } = trpc.csm.team.useQuery();
  const { data: accounts } = trpc.csm.accounts.useQuery();
  const { data: workload } = trpc.csm.workload.useQuery();
  const { data: tasks } = trpc.csm.tasks.useQuery({ csmId: selectedCSM || undefined });
  const { data: teamPerformance } = trpc.csm.teamPerformance.useQuery();
  const { data: escalationRules } = trpc.csm.escalationRules.useQuery();
  
  const rebalanceMutation = trpc.csm.rebalance.useMutation({
    onSuccess: (data) => {
      if (data.reassignments.length > 0) {
        toast.success(`${data.reassignments.length} Accounts neu zugewiesen`);
        refetchTeam();
      } else {
        toast.info("Keine Neuverteilung erforderlich");
      }
    }
  });
  
  const completeTaskMutation = trpc.csm.completeTask.useMutation({
    onSuccess: () => {
      toast.success("Task abgeschlossen");
    }
  });

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'csm': return 'Customer Success Manager';
      case 'senior_csm': return 'Senior CSM';
      case 'csm_manager': return 'CSM Manager';
      default: return role;
    }
  };

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case 'csm_manager': return 'default';
      case 'senior_csm': return 'secondary';
      default: return 'outline';
    }
  };

  const getAccountValueColor = (value: string) => {
    switch (value) {
      case 'strategic': return 'text-purple-600 bg-purple-100 dark:bg-purple-950';
      case 'high': return 'text-blue-600 bg-blue-100 dark:bg-blue-950';
      case 'medium': return 'text-green-600 bg-green-100 dark:bg-green-950';
      default: return 'text-gray-600 bg-gray-100 dark:bg-gray-950';
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'critical': return 'text-red-600';
      case 'high': return 'text-orange-600';
      case 'medium': return 'text-yellow-600';
      default: return 'text-green-600';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-500';
      case 'high': return 'bg-orange-500';
      case 'medium': return 'bg-yellow-500';
      default: return 'bg-green-500';
    }
  };

  const teamStats = teamPerformance?.[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Customer Success Workflows</h1>
          <p className="text-muted-foreground mt-1">
            CSM-Zuweisung, Workload-Balancing und Performance-Tracking
          </p>
        </div>
        <Button 
          onClick={() => rebalanceMutation.mutate()}
          disabled={rebalanceMutation.isPending}
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${rebalanceMutation.isPending ? 'animate-spin' : ''}`} />
          Workload ausgleichen
        </Button>
      </div>

      {/* Team Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">CSM Team</p>
                <p className="text-2xl font-bold">{team?.length || 0}</p>
              </div>
              <Users className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Accounts</p>
                <p className="text-2xl font-bold">{teamStats?.totalAccounts || 0}</p>
              </div>
              <Target className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg. Health</p>
                <p className="text-2xl font-bold">{teamStats?.avgHealthScore || 0}%</p>
              </div>
              <Activity className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Auslastung</p>
                <p className="text-2xl font-bold">{teamStats?.avgUtilization || 0}%</p>
              </div>
              <BarChart3 className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Überfällige Tasks</p>
                <p className="text-2xl font-bold text-red-600">{teamStats?.overdueTasks || 0}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="team" className="space-y-4">
        <TabsList>
          <TabsTrigger value="team">CSM Team</TabsTrigger>
          <TabsTrigger value="workload">Workload</TabsTrigger>
          <TabsTrigger value="accounts">Accounts</TabsTrigger>
          <TabsTrigger value="tasks">Tasks</TabsTrigger>
          <TabsTrigger value="escalations">Eskalationen</TabsTrigger>
        </TabsList>

        <TabsContent value="team" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {team?.map((csm) => (
              <Card 
                key={csm.id}
                className={`cursor-pointer transition-all ${
                  selectedCSM === csm.id ? 'ring-2 ring-primary' : ''
                }`}
                onClick={() => setSelectedCSM(csm.id)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-12 w-12">
                        <AvatarFallback className="bg-primary/10 text-primary">
                          {csm.name.split(' ').map(n => n[0]).join('')}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <CardTitle className="text-lg">{csm.name}</CardTitle>
                        <Badge variant={getRoleBadgeVariant(csm.role)}>
                          {getRoleLabel(csm.role)}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 text-yellow-500" />
                      <span className="font-bold">{csm.performanceScore}</span>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Contact Info */}
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Mail className="h-4 w-4" />
                        <span>{csm.email}</span>
                      </div>
                    </div>

                    {/* Workload */}
                    <div>
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span>Auslastung</span>
                        <span>{csm.currentAccounts} / {csm.maxAccounts} Accounts</span>
                      </div>
                      <Progress 
                        value={(csm.currentAccounts / csm.maxAccounts) * 100} 
                        className="h-2"
                      />
                    </div>

                    {/* Skills */}
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Spezialisierungen</p>
                      <div className="flex flex-wrap gap-1">
                        {csm.specializations.map((spec, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs">
                            {spec}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {/* Languages */}
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Sprachen</p>
                      <div className="flex flex-wrap gap-1">
                        {csm.languages.map((lang, idx) => (
                          <Badge key={idx} variant="secondary" className="text-xs">
                            {lang}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {/* Status */}
                    <div className="flex items-center justify-between">
                      <Badge variant={csm.isAvailable ? "default" : "secondary"}>
                        {csm.isAvailable ? "Verfügbar" : "Nicht verfügbar"}
                      </Badge>
                      <span className="text-xs text-muted-foreground">{csm.timezone}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="workload">
          <Card>
            <CardHeader>
              <CardTitle>Workload-Verteilung</CardTitle>
              <CardDescription>
                Übersicht der Account-Verteilung und Auslastung pro CSM
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {workload?.map((csm) => (
                  <div key={csm.csmId} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <Avatar>
                          <AvatarFallback>
                            {csm.csmName.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium">{csm.csmName}</p>
                          <p className="text-sm text-muted-foreground">{getRoleLabel(csm.role)}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold">{csm.utilizationPercent}%</p>
                        <p className="text-xs text-muted-foreground">Auslastung</p>
                      </div>
                    </div>
                    
                    <Progress value={csm.utilizationPercent} className="h-3 mb-3" />
                    
                    <div className="grid grid-cols-4 gap-4 text-center text-sm">
                      <div>
                        <p className="font-bold">{csm.currentLoad}</p>
                        <p className="text-xs text-muted-foreground">Accounts</p>
                      </div>
                      <div>
                        <p className="font-bold">{csm.maxLoad}</p>
                        <p className="text-xs text-muted-foreground">Kapazität</p>
                      </div>
                      <div>
                        <p className="font-bold text-purple-600">{csm.strategicAccounts}</p>
                        <p className="text-xs text-muted-foreground">Strategic</p>
                      </div>
                      <div>
                        <p className="font-bold text-red-600">{csm.atRiskAccounts}</p>
                        <p className="text-xs text-muted-foreground">At-Risk</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="accounts">
          <Card>
            <CardHeader>
              <CardTitle>Zugewiesene Accounts</CardTitle>
              <CardDescription>
                Alle Kunden mit CSM-Zuweisung und Health-Status
              </CardDescription>
            </CardHeader>
            <CardContent>
              {accounts?.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground">
                  Noch keine Accounts zugewiesen
                </div>
              ) : (
                <ScrollArea className="h-[400px]">
                  <div className="space-y-3">
                    {accounts?.map((account) => (
                      <div 
                        key={account.userId}
                        className="flex items-center justify-between p-3 border rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <div className={`h-10 w-10 rounded-full flex items-center justify-center ${getAccountValueColor(account.accountValue)}`}>
                            {account.accountValue === 'strategic' ? (
                              <Star className="h-5 w-5" />
                            ) : account.accountValue === 'high' ? (
                              <TrendingUp className="h-5 w-5" />
                            ) : (
                              <Target className="h-5 w-5" />
                            )}
                          </div>
                          <div>
                            <p className="font-medium">{account.companyName}</p>
                            <p className="text-sm text-muted-foreground">{account.email}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className="text-sm font-medium">€{account.mrr}/mo</p>
                            <Badge variant="outline">{account.tier}</Badge>
                          </div>
                          <div className="text-right">
                            <p className={`text-lg font-bold ${getRiskColor(account.riskLevel)}`}>
                              {account.healthScore}%
                            </p>
                            <Badge variant={
                              account.riskLevel === 'critical' ? 'destructive' :
                              account.riskLevel === 'high' ? 'secondary' :
                              'outline'
                            }>
                              {account.riskLevel}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tasks">
          <Card>
            <CardHeader>
              <CardTitle>CSM Tasks</CardTitle>
              <CardDescription>
                {selectedCSM 
                  ? `Tasks für ${team?.find(c => c.id === selectedCSM)?.name}`
                  : 'Alle Tasks'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[400px]">
                <div className="space-y-3">
                  {tasks?.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground">
                      Keine Tasks vorhanden
                    </div>
                  ) : (
                    tasks?.map((task) => (
                      <div 
                        key={task.id}
                        className="flex items-center justify-between p-3 border rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <div className={`h-2 w-2 rounded-full ${getPriorityColor(task.priority)}`} />
                          <div>
                            <p className="font-medium">{task.title}</p>
                            <p className="text-sm text-muted-foreground">{task.description}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant="outline" className="text-xs">{task.type}</Badge>
                              <span className="text-xs text-muted-foreground flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                {new Date(task.dueDate).toLocaleDateString('de-DE')}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={
                            task.status === 'completed' ? 'default' :
                            task.status === 'overdue' ? 'destructive' :
                            'secondary'
                          }>
                            {task.status}
                          </Badge>
                          {task.status === 'pending' && (
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => completeTaskMutation.mutate({ taskId: task.id })}
                            >
                              <CheckCircle className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="escalations">
          <Card>
            <CardHeader>
              <CardTitle>Eskalationsregeln</CardTitle>
              <CardDescription>
                Automatische Eskalations-Workflows bei kritischen Ereignissen
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {escalationRules?.map((rule) => (
                  <div 
                    key={rule.id}
                    className="border rounded-lg p-4"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Shield className={`h-5 w-5 ${rule.isActive ? 'text-green-500' : 'text-gray-400'}`} />
                        <div>
                          <p className="font-medium">{rule.name}</p>
                          <p className="text-sm text-muted-foreground">
                            Eskaliert an: {getRoleLabel(rule.escalateTo)}
                          </p>
                        </div>
                      </div>
                      <Badge variant={rule.isActive ? "default" : "secondary"}>
                        {rule.isActive ? "Aktiv" : "Inaktiv"}
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Trigger</p>
                        <Badge variant="outline">
                          {rule.trigger.type === 'health_score' && `Health Score ≤ ${rule.trigger.threshold}`}
                          {rule.trigger.type === 'inactivity' && `Inaktivität ≥ ${rule.trigger.threshold} Tage`}
                          {rule.trigger.type === 'payment_failed' && 'Zahlung fehlgeschlagen'}
                        </Badge>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Aktionen</p>
                        <div className="flex flex-wrap gap-1">
                          {rule.actions.map((action, idx) => (
                            <Badge key={idx} variant="secondary" className="text-xs">
                              {action}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
