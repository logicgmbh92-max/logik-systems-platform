import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Users, 
  Target,
  Zap,
  Award,
  BarChart3
} from "lucide-react";

interface RevenueMetrics {
  mrr: number;
  arr: number;
  activeSubscriptions: number;
  avgRevenuePerUser: number;
  churnRate: number;
  ltv: number;
  viralCoefficient: number;
  growthRate: number;
}

interface Milestone {
  name: string;
  target: number;
  achieved: boolean;
  progress: number;
}

export function RevenueDashboard() {
  const [metrics, setMetrics] = useState<RevenueMetrics>({
    mrr: 0,
    arr: 0,
    activeSubscriptions: 0,
    avgRevenuePerUser: 0,
    churnRate: 0.03,
    ltv: 0,
    viralCoefficient: 1.35,
    growthRate: 0.15,
  });

  const [milestones, setMilestones] = useState<Milestone[]>([
    { name: "First €100 MRR", target: 10000, achieved: false, progress: 0 },
    { name: "€500 MRR", target: 50000, achieved: false, progress: 0 },
    { name: "€1,000 MRR", target: 100000, achieved: false, progress: 0 },
    { name: "€5,000 MRR", target: 500000, achieved: false, progress: 0 },
    { name: "€10,000 MRR", target: 1000000, achieved: false, progress: 0 },
  ]);

  // Simulated real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics(prev => ({
        ...prev,
        mrr: prev.mrr + Math.random() * 100,
        activeSubscriptions: prev.activeSubscriptions + (Math.random() > 0.7 ? 1 : 0),
      }));
    }, 30000); // Update every 30 seconds

    return () => clearInterval(interval);
  }, []);

  const formatCurrency = (cents: number) => {
    return new Intl.NumberFormat("de-DE", {
      style: "currency",
      currency: "EUR",
    }).format(cents / 100);
  };

  const formatPercent = (value: number) => {
    return `${(value * 100).toFixed(1)}%`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Revenue Dashboard</h2>
          <p className="text-muted-foreground">Echtzeit-Tracking Ihrer Einnahmen</p>
        </div>
        <Badge variant="outline" className="bg-green-500/10 text-green-500 border-green-500/20">
          <Zap className="w-3 h-3 mr-1" />
          LIVE
        </Badge>
      </div>

      {/* Main Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">MRR</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(metrics.mrr)}</div>
            <p className="text-xs text-muted-foreground flex items-center mt-1">
              <TrendingUp className="w-3 h-3 mr-1 text-green-500" />
              +{formatPercent(metrics.growthRate)} vs. letzter Monat
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">ARR</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(metrics.arr)}</div>
            <p className="text-xs text-muted-foreground">
              Jährlicher wiederkehrender Umsatz
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Aktive Abos</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.activeSubscriptions}</div>
            <p className="text-xs text-muted-foreground">
              ARPU: {formatCurrency(metrics.avgRevenuePerUser)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Viral Coefficient</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{metrics.viralCoefficient.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground flex items-center">
              {metrics.viralCoefficient > 1 ? (
                <>
                  <TrendingUp className="w-3 h-3 mr-1 text-green-500" />
                  Exponentielles Wachstum!
                </>
              ) : (
                <>
                  <TrendingDown className="w-3 h-3 mr-1 text-yellow-500" />
                  Lineares Wachstum
                </>
              )}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Secondary Metrics */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Churn Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatPercent(metrics.churnRate)}</div>
            <Progress value={(1 - metrics.churnRate) * 100} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-2">
              Ziel: {"<"}5% monatlich
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">Customer LTV</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(metrics.ltv)}</div>
            <p className="text-xs text-muted-foreground mt-2">
              Durchschnittlicher Kundenlebenswert
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-medium">LTV/CAC Ratio</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {metrics.ltv > 0 ? (metrics.ltv / 15000).toFixed(1) : "0"}x
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Ziel: {">"}3x für profitables Wachstum
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Revenue Milestones */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="h-5 w-5" />
            Revenue Milestones
          </CardTitle>
          <CardDescription>
            Verfolgen Sie Ihren Fortschritt zu wichtigen Umsatzzielen
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {milestones.map((milestone, index) => (
              <div key={index} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {milestone.achieved ? (
                      <Badge variant="default" className="bg-green-500">
                        ✓ Erreicht
                      </Badge>
                    ) : (
                      <Badge variant="outline">In Arbeit</Badge>
                    )}
                    <span className="font-medium">{milestone.name}</span>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {formatCurrency(metrics.mrr)} / {formatCurrency(milestone.target)}
                  </span>
                </div>
                <Progress 
                  value={Math.min(100, (metrics.mrr / milestone.target) * 100)} 
                  className={milestone.achieved ? "bg-green-100" : ""}
                />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 6-Month Projection */}
      <Card>
        <CardHeader>
          <CardTitle>6-Monats-Projektion</CardTitle>
          <CardDescription>
            Basierend auf {formatPercent(metrics.growthRate)} monatlichem Wachstum
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-end justify-between h-32 gap-2">
            {[0, 1, 2, 3, 4, 5].map((month) => {
              const projectedMRR = metrics.mrr * Math.pow(1 + metrics.growthRate, month);
              const maxMRR = metrics.mrr * Math.pow(1 + metrics.growthRate, 5);
              const height = maxMRR > 0 ? (projectedMRR / maxMRR) * 100 : 20;
              
              return (
                <div key={month} className="flex-1 flex flex-col items-center gap-1">
                  <div 
                    className="w-full bg-primary/80 rounded-t transition-all duration-500"
                    style={{ height: `${Math.max(20, height)}%` }}
                  />
                  <span className="text-xs text-muted-foreground">
                    M{month + 1}
                  </span>
                  <span className="text-xs font-medium">
                    {formatCurrency(projectedMRR)}
                  </span>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default RevenueDashboard;
