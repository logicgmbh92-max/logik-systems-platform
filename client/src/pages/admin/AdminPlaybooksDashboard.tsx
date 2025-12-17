import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Play,
  Pause,
  Zap,
  Users,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock,
  Mail,
  Bell,
  Target,
  Activity,
  BarChart3
} from "lucide-react";

export default function AdminPlaybooksDashboard() {
  const [selectedPlaybook, setSelectedPlaybook] = useState<string | null>(null);
  
  const { data: playbooks, refetch: refetchPlaybooks } = trpc.playbooks.list.useQuery();
  const { data: stats } = trpc.playbooks.stats.useQuery();
  const { data: executions } = trpc.playbooks.executions.useQuery({ limit: 20 });
  
  const toggleMutation = trpc.playbooks.toggle.useMutation({
    onSuccess: () => refetchPlaybooks()
  });

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'at_risk': return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'expansion': return <TrendingUp className="h-4 w-4 text-green-500" />;
      case 'onboarding': return <Users className="h-4 w-4 text-blue-500" />;
      case 'retention': return <Target className="h-4 w-4 text-purple-500" />;
      case 'upsell': return <Zap className="h-4 w-4 text-yellow-500" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  const getCategoryLabel = (category: string) => {
    switch (category) {
      case 'at_risk': return 'At-Risk';
      case 'expansion': return 'Expansion';
      case 'onboarding': return 'Onboarding';
      case 'retention': return 'Retention';
      case 'upsell': return 'Upsell';
      default: return category;
    }
  };

  const getActionIcon = (type: string) => {
    switch (type) {
      case 'email': return <Mail className="h-3 w-3" />;
      case 'alert': return <Bell className="h-3 w-3" />;
      case 'task': return <CheckCircle className="h-3 w-3" />;
      default: return <Zap className="h-3 w-3" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">Automated Playbooks</h1>
        <p className="text-muted-foreground mt-1">
          Automatisierte Aktionssequenzen für proaktives Customer Success Management
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Playbooks</p>
                <p className="text-2xl font-bold">{stats?.totalPlaybooks || 0}</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <Zap className="h-6 w-6 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Aktiv</p>
                <p className="text-2xl font-bold text-green-600">{stats?.activePlaybooks || 0}</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-green-500/10 flex items-center justify-center">
                <Play className="h-6 w-6 text-green-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Ausführungen</p>
                <p className="text-2xl font-bold">{stats?.totalExecutions || 0}</p>
              </div>
              <div className="h-12 w-12 rounded-full bg-blue-500/10 flex items-center justify-center">
                <Activity className="h-6 w-6 text-blue-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Erfolgsrate</p>
                <p className="text-2xl font-bold text-green-600">
                  {stats?.totalExecutions 
                    ? Math.round((stats.successfulExecutions / stats.totalExecutions) * 100)
                    : 100}%
                </p>
              </div>
              <div className="h-12 w-12 rounded-full bg-green-500/10 flex items-center justify-center">
                <CheckCircle className="h-6 w-6 text-green-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="playbooks" className="space-y-4">
        <TabsList>
          <TabsTrigger value="playbooks">Playbooks</TabsTrigger>
          <TabsTrigger value="executions">Ausführungen</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="playbooks" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {playbooks?.map((playbook) => (
              <Card 
                key={playbook.id}
                className={`cursor-pointer transition-all ${
                  selectedPlaybook === playbook.id ? 'ring-2 ring-primary' : ''
                }`}
                onClick={() => setSelectedPlaybook(playbook.id)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      {getCategoryIcon(playbook.category)}
                      <CardTitle className="text-lg">{playbook.name}</CardTitle>
                    </div>
                    <Switch
                      checked={playbook.isActive}
                      onCheckedChange={() => toggleMutation.mutate({ id: playbook.id })}
                      onClick={(e) => e.stopPropagation()}
                    />
                  </div>
                  <CardDescription>{playbook.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {/* Category Badge */}
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{getCategoryLabel(playbook.category)}</Badge>
                      <Badge variant={playbook.isActive ? "default" : "secondary"}>
                        {playbook.isActive ? "Aktiv" : "Inaktiv"}
                      </Badge>
                    </div>

                    {/* Triggers */}
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Trigger:</p>
                      <div className="flex flex-wrap gap-1">
                        {playbook.triggers.map((trigger, idx) => (
                          <Badge key={idx} variant="secondary" className="text-xs">
                            {trigger.type === 'health_score' && trigger.condition && (
                              <>Health Score {trigger.condition.operator === 'lt' ? '<' : trigger.condition.operator === 'gt' ? '>' : ''} {
                                Array.isArray(trigger.condition.value) 
                                  ? `${trigger.condition.value[0]}-${trigger.condition.value[1]}`
                                  : trigger.condition.value
                              }</>
                            )}
                            {trigger.type === 'event' && trigger.eventType}
                            {trigger.type === 'usage' && 'Usage-basiert'}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    {/* Actions */}
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Aktionen ({playbook.actions.length}):</p>
                      <div className="flex flex-wrap gap-1">
                        {playbook.actions.map((action, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs flex items-center gap-1">
                            {getActionIcon(action.type)}
                            {action.type}
                            {action.delayMinutes ? ` (+${action.delayMinutes}min)` : ''}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="executions">
          <Card>
            <CardHeader>
              <CardTitle>Letzte Ausführungen</CardTitle>
              <CardDescription>Historie der Playbook-Ausführungen</CardDescription>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[400px]">
                <div className="space-y-3">
                  {executions?.length === 0 ? (
                    <p className="text-center text-muted-foreground py-8">
                      Noch keine Ausführungen
                    </p>
                  ) : (
                    executions?.map((execution) => (
                      <div 
                        key={execution.id}
                        className="flex items-center justify-between p-3 border rounded-lg"
                      >
                        <div className="flex items-center gap-3">
                          <div className={`h-2 w-2 rounded-full ${
                            execution.status === 'completed' ? 'bg-green-500' :
                            execution.status === 'failed' ? 'bg-red-500' :
                            execution.status === 'in_progress' ? 'bg-blue-500' :
                            'bg-yellow-500'
                          }`} />
                          <div>
                            <p className="font-medium">
                              {playbooks?.find(p => p.id === execution.playbookId)?.name || execution.playbookId}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              User #{execution.userId} • {execution.triggeredBy}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge variant={
                            execution.status === 'completed' ? 'default' :
                            execution.status === 'failed' ? 'destructive' :
                            'secondary'
                          }>
                            {execution.status}
                          </Badge>
                          <p className="text-xs text-muted-foreground mt-1">
                            {execution.actionsCompleted}/{execution.totalActions} Aktionen
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Ausführungen nach Kategorie
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(stats?.executionsByCategory || {}).map(([category, count]) => (
                    <div key={category} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {getCategoryIcon(category)}
                        <span>{getCategoryLabel(category)}</span>
                      </div>
                      <Badge variant="secondary">{count as number}</Badge>
                    </div>
                  ))}
                  {Object.keys(stats?.executionsByCategory || {}).length === 0 && (
                    <p className="text-center text-muted-foreground py-4">
                      Noch keine Daten
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Performance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Erfolgreiche Ausführungen</span>
                    <span className="font-bold text-green-600">{stats?.successfulExecutions || 0}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Fehlgeschlagen</span>
                    <span className="font-bold text-red-600">{stats?.failedExecutions || 0}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Aktive Playbooks</span>
                    <span className="font-bold">{stats?.activePlaybooks || 0} / {stats?.totalPlaybooks || 0}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
