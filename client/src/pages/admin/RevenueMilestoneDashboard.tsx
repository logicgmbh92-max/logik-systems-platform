import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import { 
  TrendingUp, 
  DollarSign, 
  Users, 
  Target, 
  Zap, 
  Calendar,
  ArrowUp,
  ArrowDown,
  Minus,
  Rocket,
  Trophy,
  TrendingDown
} from "lucide-react";
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

export default function RevenueMilestoneDashboard() {
  const { user } = useAuth();
  const [timeRange, setTimeRange] = useState<"7d" | "30d" | "90d" | "12m">("30d");
  
  // Real-time data from tRPC
  const { data: metrics, isLoading } = trpc.revenueMetrics.getAll.useQuery(undefined, {
    refetchInterval: 30000, // Refresh every 30 seconds
  });
  
  const { data: milestones } = trpc.revenueMetrics.getMilestones.useQuery(undefined, {
    refetchInterval: 60000, // Refresh every minute
  });
  
  const { data: daysToMilestone } = trpc.revenueMetrics.getDaysToNextMilestone.useQuery(undefined, {
    refetchInterval: 60000,
  });
  
  const currentMRR = metrics?.currentMRR || 0;
  const currentARR = metrics?.currentARR || 0;
  const targetARR = 1000000000; // €1B
  const progressPercent = (currentARR / targetARR) * 100;
  
  const nextMilestone = milestones?.find(m => !m.achieved) || { value: 10000, label: "€10K MRR", achieved: false, date: null };
  
  const metricsData = {
    customers: metrics?.totalCustomers || 0,
    activeSubscriptions: metrics?.activeSubscriptions || 0,
    trialToPaidConversion: metrics?.trialToPaidConversion || 0,
    churnRate: metrics?.churnRate || 0,
    customerLTV: metrics?.customerLTV || 0,
    cac: metrics?.cac || 0,
    revenueVelocity: metrics?.revenueVelocity || 0,
    growthRate: metrics?.growthRate || 0,
    daysToNextMilestone: daysToMilestone || Infinity,
    runway: metrics?.runway || 0,
    burnRate: metrics?.burnRate || 0,
  };
  
  // Mock revenue forecast data
  const forecastData = [
    { month: "Jan", conservative: 0, moderate: 0, aggressive: 0, actual: 0 },
    { month: "Feb", conservative: 5000, moderate: 10000, aggressive: 20000, actual: 0 },
    { month: "Mar", conservative: 12000, moderate: 25000, aggressive: 50000, actual: 0 },
    { month: "Apr", conservative: 20000, moderate: 45000, aggressive: 100000, actual: 0 },
    { month: "May", conservative: 30000, moderate: 70000, aggressive: 180000, actual: 0 },
    { month: "Jun", conservative: 42000, moderate: 100000, aggressive: 300000, actual: 0 },
    { month: "Jul", conservative: 56000, moderate: 140000, aggressive: 480000, actual: 0 },
    { month: "Aug", conservative: 72000, moderate: 190000, aggressive: 720000, actual: 0 },
    { month: "Sep", conservative: 90000, moderate: 250000, aggressive: 1050000, actual: 0 },
    { month: "Oct", conservative: 110000, moderate: 320000, aggressive: 1500000, actual: 0 },
    { month: "Nov", conservative: 132000, moderate: 400000, aggressive: 2100000, actual: 0 },
    { month: "Dec", conservative: 156000, moderate: 500000, aggressive: 2900000, actual: 0 },
  ];
  
  const tierData = metrics?.subscriptionsByTier || [
    { tier: "Starter", count: 0, mrr: 0 },
    { tier: "Professional", count: 0, mrr: 0 },
    { tier: "Enterprise", count: 0, mrr: 0 },
    { tier: "Ultimate", count: 0, mrr: 0 },
  ];
  
  const getTrendIcon = (value: number) => {
    if (value > 0) return <ArrowUp className="h-4 w-4 text-green-600" />;
    if (value < 0) return <ArrowDown className="h-4 w-4 text-red-600" />;
    return <Minus className="h-4 w-4 text-gray-600" />;
  };
  
  const formatCurrency = (value: number) => {
    if (value >= 1000000) return `€${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `€${(value / 1000).toFixed(0)}K`;
    return `€${value.toFixed(0)}`;
  };
  
  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold flex items-center gap-3">
            <Trophy className="h-10 w-10 text-yellow-500" />
            €1B Revenue Milestone Dashboard
          </h1>
          <p className="text-muted-foreground mt-2">
            Real-time tracking of revenue growth towards unicorn status
          </p>
        </div>
        
        {/* Main Progress Card */}
        <Card className="mb-8 bg-gradient-to-r from-blue-600 to-purple-700 text-white">
          <CardHeader>
            <CardTitle className="text-white text-2xl flex items-center gap-3">
              <Rocket className="h-8 w-8" />
              Progress to €1 Billion ARR
            </CardTitle>
            <CardDescription className="text-white/80">
              Current trajectory and milestone tracking
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-white/80">Current ARR</span>
                  <span className="text-3xl font-bold">{formatCurrency(currentARR)}</span>
                </div>
                <Progress value={progressPercent} className="h-4 bg-white/20" />
                <div className="flex items-center justify-between mt-2 text-sm text-white/80">
                  <span>€0</span>
                  <span>€1B Target</span>
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white/10 rounded-lg p-4">
                  <p className="text-sm text-white/80 mb-1">Current MRR</p>
                  <p className="text-2xl font-bold">{formatCurrency(currentMRR)}</p>
                </div>
                <div className="bg-white/10 rounded-lg p-4">
                  <p className="text-sm text-white/80 mb-1">Next Milestone</p>
                  <p className="text-2xl font-bold">{nextMilestone.label}</p>
                </div>
                <div className="bg-white/10 rounded-lg p-4">
                  <p className="text-sm text-white/80 mb-1">Days to Milestone</p>
                  <p className="text-2xl font-bold">
                    {metricsData.daysToNextMilestone === Infinity ? "∞" : metricsData.daysToNextMilestone}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Key Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Users className="h-4 w-4" />
                Total Customers
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <p className="text-2xl font-bold">{metricsData.customers}</p>
                {getTrendIcon(0)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                {metricsData.activeSubscriptions} active subscriptions
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Target className="h-4 w-4" />
                Conversion Rate
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <p className="text-2xl font-bold">{metricsData.trialToPaidConversion.toFixed(1)}%</p>
                {getTrendIcon(0)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Trial to paid conversion
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <TrendingDown className="h-4 w-4" />
                Churn Rate
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <p className="text-2xl font-bold">{metricsData.churnRate.toFixed(1)}%</p>
                {getTrendIcon(0)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                30-day rolling average
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Zap className="h-4 w-4" />
                Revenue Velocity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <p className="text-2xl font-bold">{formatCurrency(metricsData.revenueVelocity)}</p>
                {getTrendIcon(0)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Per day
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <DollarSign className="h-4 w-4" />
                Customer LTV
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <p className="text-2xl font-bold">{formatCurrency(metricsData.customerLTV)}</p>
                {getTrendIcon(0)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Lifetime value
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <DollarSign className="h-4 w-4" />
                CAC
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <p className="text-2xl font-bold">{formatCurrency(metricsData.cac)}</p>
                {getTrendIcon(0)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Customer acquisition cost
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                Growth Rate
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <p className="text-2xl font-bold">{metricsData.growthRate.toFixed(1)}%</p>
                {getTrendIcon(0)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Month-over-month
              </p>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Runway
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <p className="text-2xl font-bold">{metricsData.runway}</p>
                {getTrendIcon(0)}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Months remaining
              </p>
            </CardContent>
          </Card>
        </div>
        
        {/* Charts */}
        <Tabs defaultValue="forecast" className="space-y-6">
          <TabsList>
            <TabsTrigger value="forecast">Revenue Forecast</TabsTrigger>
            <TabsTrigger value="tiers">Subscription Tiers</TabsTrigger>
            <TabsTrigger value="milestones">Milestones</TabsTrigger>
          </TabsList>
          
          <TabsContent value="forecast">
            <Card>
              <CardHeader>
                <CardTitle>12-Month Revenue Forecast</CardTitle>
                <CardDescription>
                  Conservative, Moderate, and Aggressive growth scenarios
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <AreaChart data={forecastData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis tickFormatter={(value) => formatCurrency(value)} />
                    <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                    <Legend />
                    <Area 
                      type="monotone" 
                      dataKey="conservative" 
                      stackId="1" 
                      stroke="#3b82f6" 
                      fill="#3b82f6" 
                      fillOpacity={0.2}
                      name="Conservative"
                    />
                    <Area 
                      type="monotone" 
                      dataKey="moderate" 
                      stackId="2" 
                      stroke="#8b5cf6" 
                      fill="#8b5cf6" 
                      fillOpacity={0.3}
                      name="Moderate"
                    />
                    <Area 
                      type="monotone" 
                      dataKey="aggressive" 
                      stackId="3" 
                      stroke="#10b981" 
                      fill="#10b981" 
                      fillOpacity={0.4}
                      name="Aggressive"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="actual" 
                      stroke="#ef4444" 
                      strokeWidth={3}
                      name="Actual"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="tiers">
            <Card>
              <CardHeader>
                <CardTitle>Subscriptions by Tier</CardTitle>
                <CardDescription>
                  Active subscriptions and MRR breakdown by pricing tier
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={400}>
                  <BarChart data={tierData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="tier" />
                    <YAxis yAxisId="left" orientation="left" stroke="#8884d8" />
                    <YAxis yAxisId="right" orientation="right" stroke="#82ca9d" tickFormatter={(value) => formatCurrency(value)} />
                    <Tooltip />
                    <Legend />
                    <Bar yAxisId="left" dataKey="count" fill="#8884d8" name="Subscriptions" />
                    <Bar yAxisId="right" dataKey="mrr" fill="#82ca9d" name="MRR" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="milestones">
            <Card>
              <CardHeader>
                <CardTitle>Revenue Milestones</CardTitle>
                <CardDescription>
                  Track progress towards key revenue milestones
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {(milestones || []).map((milestone, idx) => (
                    <div key={idx} className="flex items-center gap-4">
                      <div className="flex-shrink-0">
                        {milestone.achieved ? (
                          <div className="h-10 w-10 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center">
                            <Trophy className="h-5 w-5 text-green-600 dark:text-green-300" />
                          </div>
                        ) : (
                          <div className="h-10 w-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                            <Target className="h-5 w-5 text-gray-400" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <p className="font-medium">{milestone.label}</p>
                          {milestone.achieved && milestone.date && (
                            <Badge variant="outline" className="bg-green-50 dark:bg-green-950 text-green-700 dark:text-green-300">
                              Achieved {new Date(milestone.date).toLocaleDateString()}
                            </Badge>
                          )}
                          {!milestone.achieved && (
                            <Badge variant="outline">Pending</Badge>
                          )}
                        </div>
                        <Progress 
                          value={milestone.achieved ? 100 : (currentMRR / milestone.value) * 100} 
                          className="h-2"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
