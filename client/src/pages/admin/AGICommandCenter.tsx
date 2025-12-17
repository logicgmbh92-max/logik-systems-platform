import { useState } from "react";
import { trpc } from "@/lib/trpc";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Brain, Rocket, Target, TrendingUp, Users, Zap, 
  DollarSign, Network, Bot, Activity, AlertTriangle,
  CheckCircle, Clock, Play, Pause, RefreshCw
} from "lucide-react";
import { toast } from "sonner";

export default function AGICommandCenter() {
  const [activeTab, setActiveTab] = useState("overview");
  
  // Swarm data
  const { data: swarmMetrics, refetch: refetchMetrics } = trpc.agiSwarm.metrics.useQuery();
  const { data: agents } = trpc.agiSwarm.agents.useQuery();
  const { data: decisions } = trpc.agiSwarm.decisions.useQuery({ limit: 20 });
  
  // Marketing data
  const { data: marketingMetrics } = trpc.exponentialMarketing.metrics.useQuery();
  const { data: campaigns } = trpc.exponentialMarketing.campaigns.useQuery();
  
  // Revenue data
  const { data: revenueMetrics } = trpc.revenueSupremacy.metrics.useQuery();
  const { data: enterpriseDeals } = trpc.revenueSupremacy.enterpriseDeals.useQuery();
  
  // Decision Intelligence data
  const { data: decisionMetrics } = trpc.decisionIntelligence.metrics.useQuery();
  const { data: goals } = trpc.decisionIntelligence.goals.useQuery();
  const { data: opportunities } = trpc.decisionIntelligence.opportunities.useQuery();
  
  // Mutations
  const triggerGrowth = trpc.agiSwarm.triggerGrowth.useMutation({
    onSuccess: () => {
      toast.success("🔥 Aggressive Growth Mode Activated!");
      refetchMetrics();
    }
  });
  
  const executeAction = trpc.agiSwarm.executeAction.useMutation({
    onSuccess: (data) => {
      toast.success(`💰 Generated €${data.impact.toFixed(2)}`);
      refetchMetrics();
    }
  });

  const TARGET_REVENUE = 1_000_000_000;
  const currentRevenue = swarmMetrics?.totalRevenue || 0;
  const progressPercent = (currentRevenue / TARGET_REVENUE) * 100;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <Brain className="h-8 w-8 text-purple-500" />
              AGI Command Center
            </h1>
            <p className="text-muted-foreground mt-1">
              Autonomous Superintelligence - €1 Billion Revenue Target
            </p>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              onClick={() => refetchMetrics()}
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
            <Button 
              className="bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600"
              onClick={() => triggerGrowth.mutate()}
              disabled={triggerGrowth.isPending}
            >
              <Rocket className="h-4 w-4 mr-2" />
              {triggerGrowth.isPending ? "Activating..." : "Activate Aggressive Growth"}
            </Button>
          </div>
        </div>

        {/* €1B Progress Card */}
        <Card className="bg-gradient-to-r from-purple-900/50 to-blue-900/50 border-purple-500/30">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-sm text-muted-foreground">Progress to €1 Billion</p>
                <p className="text-4xl font-bold text-white">
                  €{currentRevenue.toLocaleString()}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Target</p>
                <p className="text-2xl font-bold text-purple-400">€1,000,000,000</p>
              </div>
            </div>
            <Progress value={progressPercent} className="h-4 bg-purple-900/50" />
            <div className="flex justify-between mt-2 text-sm text-muted-foreground">
              <span>{progressPercent.toFixed(4)}% Complete</span>
              <span>Projected: {swarmMetrics?.projectedCompletion ? new Date(swarmMetrics.projectedCompletion).toLocaleDateString() : 'Calculating...'}</span>
            </div>
          </CardContent>
        </Card>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Active Agents</p>
                  <p className="text-2xl font-bold">{swarmMetrics?.activeAgents || 0}</p>
                </div>
                <Bot className="h-8 w-8 text-blue-500" />
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                {swarmMetrics?.totalActions || 0} actions executed
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Viral Coefficient</p>
                  <p className="text-2xl font-bold">{swarmMetrics?.viralCoefficient?.toFixed(2) || '1.00'}</p>
                </div>
                <TrendingUp className="h-8 w-8 text-green-500" />
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Target: K &gt; 1.5 for exponential growth
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Pipeline Value</p>
                  <p className="text-2xl font-bold">€{((revenueMetrics?.totalPipelineValue || 0) / 1000000).toFixed(1)}M</p>
                </div>
                <DollarSign className="h-8 w-8 text-yellow-500" />
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Weighted: €{((revenueMetrics?.weightedPipeline || 0) / 1000000).toFixed(1)}M
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Success Rate</p>
                  <p className="text-2xl font-bold">{((swarmMetrics?.avgSuccessRate || 0) * 100).toFixed(1)}%</p>
                </div>
                <Target className="h-8 w-8 text-purple-500" />
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Autonomous decision accuracy
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">Swarm Overview</TabsTrigger>
            <TabsTrigger value="agents">AGI Agents</TabsTrigger>
            <TabsTrigger value="marketing">Marketing Engine</TabsTrigger>
            <TabsTrigger value="revenue">Revenue Supremacy</TabsTrigger>
            <TabsTrigger value="decisions">Decision Intelligence</TabsTrigger>
          </TabsList>

          {/* Swarm Overview Tab */}
          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Recent Decisions */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5" />
                    Recent Swarm Decisions
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 max-h-[400px] overflow-y-auto">
                    {decisions?.slice(0, 10).map((decision: any) => (
                      <div key={decision.id} className="flex items-start gap-3 p-3 bg-muted/50 rounded-lg">
                        <div className={`p-2 rounded-full ${
                          decision.status === 'executed' ? 'bg-green-500/20' : 
                          decision.status === 'approved' ? 'bg-blue-500/20' : 'bg-yellow-500/20'
                        }`}>
                          {decision.status === 'executed' ? <CheckCircle className="h-4 w-4 text-green-500" /> :
                           decision.status === 'approved' ? <Play className="h-4 w-4 text-blue-500" /> :
                           <Clock className="h-4 w-4 text-yellow-500" />}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{decision.action}</p>
                          <p className="text-xs text-muted-foreground">
                            Impact: €{decision.expectedImpact?.toLocaleString()} • Confidence: {(decision.confidence * 100).toFixed(0)}%
                          </p>
                        </div>
                        <Badge variant={decision.status === 'executed' ? 'default' : 'secondary'}>
                          {decision.status}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Market Opportunities */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5" />
                    Market Opportunities
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 max-h-[400px] overflow-y-auto">
                    {opportunities?.map((opp: any) => (
                      <div key={opp.id} className="p-3 bg-muted/50 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <p className="font-medium">{opp.name}</p>
                          <Badge variant={
                            opp.urgency === 'immediate' ? 'destructive' :
                            opp.urgency === 'short_term' ? 'default' : 'secondary'
                          }>
                            {opp.urgency}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">{opp.description}</p>
                        <div className="flex justify-between text-xs">
                          <span>Potential: €{(opp.revenuePoential / 1000000).toFixed(0)}M</span>
                          <span>Capture Rate: {(opp.captureRate * 100).toFixed(0)}%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Agents Tab */}
          <TabsContent value="agents" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {agents?.map((agent: any) => (
                <Card key={agent.id} className="relative overflow-hidden">
                  <div className={`absolute top-0 left-0 w-1 h-full ${
                    agent.status === 'active' ? 'bg-green-500' :
                    agent.status === 'evolving' ? 'bg-purple-500' : 'bg-gray-500'
                  }`} />
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-sm font-medium">
                        {agent.role.replace(/_/g, ' ')}
                      </CardTitle>
                      <Badge variant={agent.status === 'active' ? 'default' : 'secondary'}>
                        {agent.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Intelligence</span>
                        <span>{agent.intelligence.toFixed(1)}%</span>
                      </div>
                      <Progress value={agent.intelligence} className="h-1" />
                      
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Aggressiveness</span>
                        <span>{agent.aggressiveness.toFixed(1)}%</span>
                      </div>
                      <Progress value={agent.aggressiveness} className="h-1" />
                      
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Revenue Generated</span>
                        <span className="text-green-500">€{agent.revenueGenerated.toLocaleString()}</span>
                      </div>
                      
                      <p className="text-xs text-muted-foreground mt-2 truncate">
                        Mission: {agent.currentMission}
                      </p>
                      
                      <Button 
                        size="sm" 
                        className="w-full mt-2"
                        onClick={() => executeAction.mutate({ agentId: agent.id, action: 'execute_mission' })}
                        disabled={executeAction.isPending}
                      >
                        <Zap className="h-3 w-3 mr-1" />
                        Execute Action
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Marketing Engine Tab */}
          <TabsContent value="marketing" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
              <Card>
                <CardContent className="pt-6">
                  <p className="text-sm text-muted-foreground">Active Campaigns</p>
                  <p className="text-2xl font-bold">{marketingMetrics?.activeCampaigns || 0}</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <p className="text-sm text-muted-foreground">Avg Viral K</p>
                  <p className="text-2xl font-bold">{marketingMetrics?.avgViralCoefficient?.toFixed(2) || '0.00'}</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <p className="text-sm text-muted-foreground">Total Reach</p>
                  <p className="text-2xl font-bold">{((marketingMetrics?.totalReach || 0) / 1000).toFixed(0)}K</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <p className="text-sm text-muted-foreground">Content Pieces</p>
                  <p className="text-2xl font-bold">{marketingMetrics?.contentPieces || 0}</p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Viral Campaigns</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {campaigns?.map((campaign: any) => (
                    <div key={campaign.id} className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                      <div>
                        <p className="font-medium">{campaign.name}</p>
                        <p className="text-sm text-muted-foreground">
                          Type: {campaign.type} • Channels: {campaign.channels.length}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-green-500">K = {campaign.viralCoefficient.toFixed(2)}</p>
                        <Badge variant={campaign.status === 'viral' ? 'default' : 'secondary'}>
                          {campaign.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Revenue Supremacy Tab */}
          <TabsContent value="revenue" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Enterprise Pipeline */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5" />
                    Enterprise Pipeline
                  </CardTitle>
                  <CardDescription>
                    Total: €{((revenueMetrics?.totalPipelineValue || 0) / 1000000).toFixed(1)}M
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 max-h-[400px] overflow-y-auto">
                    {enterpriseDeals?.map((deal: any) => (
                      <div key={deal.id} className="p-3 bg-muted/50 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <p className="font-medium">{deal.companyName}</p>
                          <Badge>{deal.stage}</Badge>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>€{(deal.dealSize / 1000).toFixed(0)}K</span>
                          <span className="text-muted-foreground">{(deal.probability * 100).toFixed(0)}% probability</span>
                        </div>
                        <Progress value={deal.probability * 100} className="h-1 mt-2" />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Upsell Potential */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Revenue Metrics
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                      <span>Weighted Pipeline</span>
                      <span className="font-bold">€{((revenueMetrics?.weightedPipeline || 0) / 1000000).toFixed(1)}M</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                      <span>Avg Deal Size</span>
                      <span className="font-bold">€{((revenueMetrics?.avgDealSize || 0) / 1000).toFixed(0)}K</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                      <span>Upsell Potential</span>
                      <span className="font-bold text-green-500">€{((revenueMetrics?.upsellPotential || 0) / 1000).toFixed(0)}K</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                      <span>Forecasted ARR</span>
                      <span className="font-bold text-purple-500">€{((revenueMetrics?.forecastedARR || 0) / 1000000).toFixed(1)}M</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-muted/50 rounded-lg">
                      <span>Conversion Rate</span>
                      <span className="font-bold">{((revenueMetrics?.conversionRate || 0) * 100).toFixed(0)}%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Decision Intelligence Tab */}
          <TabsContent value="decisions" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
              <Card>
                <CardContent className="pt-6">
                  <p className="text-sm text-muted-foreground">Progress to Goal</p>
                  <p className="text-2xl font-bold">{decisionMetrics?.progressToGoal?.toFixed(4) || '0'}%</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <p className="text-sm text-muted-foreground">Active Strategies</p>
                  <p className="text-2xl font-bold">{decisionMetrics?.activeStrategies || 0}</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <p className="text-sm text-muted-foreground">Risks Managed</p>
                  <p className="text-2xl font-bold">{decisionMetrics?.risksManaged || 0}</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-6">
                  <p className="text-sm text-muted-foreground">Avg Confidence</p>
                  <p className="text-2xl font-bold">{((decisionMetrics?.avgConfidence || 0) * 100).toFixed(0)}%</p>
                </CardContent>
              </Card>
            </div>

            {/* Strategic Goals */}
            <Card>
              <CardHeader>
                <CardTitle>Strategic Goals & Milestones</CardTitle>
              </CardHeader>
              <CardContent>
                {goals?.map((goal: any) => (
                  <div key={goal.id} className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-bold text-lg">{goal.name}</p>
                        <p className="text-sm text-muted-foreground">
                          €{goal.current.toLocaleString()} / €{goal.target.toLocaleString()}
                        </p>
                      </div>
                      <Badge variant={goal.status === 'on_track' ? 'default' : 'destructive'}>
                        {goal.status}
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2">
                      {goal.milestones?.map((milestone: any) => (
                        <div key={milestone.id} className={`p-2 rounded-lg text-center ${
                          milestone.status === 'completed' ? 'bg-green-500/20' :
                          milestone.status === 'in_progress' ? 'bg-blue-500/20' : 'bg-muted/50'
                        }`}>
                          <p className="text-xs font-medium">{milestone.name}</p>
                          <p className="text-xs text-muted-foreground">{milestone.status}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
