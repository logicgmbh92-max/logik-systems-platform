import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown,
  Users, 
  Eye, 
  Clock, 
  MousePointer,
  Target,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  Globe,
  Smartphone,
  Monitor,
  RefreshCw
} from "lucide-react";

// Mock analytics data
const analyticsData = {
  overview: {
    totalVisitors: 12847,
    visitorsChange: 23.5,
    pageViews: 45632,
    pageViewsChange: 18.2,
    avgSessionDuration: "4m 32s",
    durationChange: 12.8,
    bounceRate: 32.4,
    bounceRateChange: -5.2,
  },
  conversions: {
    signups: 234,
    signupsChange: 45.2,
    trials: 156,
    trialsChange: 32.1,
    subscriptions: 89,
    subscriptionsChange: 28.7,
    conversionRate: 3.8,
    conversionRateChange: 0.5,
  },
  topPages: [
    { path: "/", views: 15234, avgTime: "2m 15s" },
    { path: "/pricing", views: 8456, avgTime: "3m 42s" },
    { path: "/features", views: 6234, avgTime: "2m 58s" },
    { path: "/dashboard", views: 5123, avgTime: "8m 21s" },
    { path: "/about", views: 3456, avgTime: "1m 45s" },
  ],
  devices: {
    desktop: 58,
    mobile: 35,
    tablet: 7,
  },
  countries: [
    { name: "Deutschland", visitors: 4523, flag: "🇩🇪" },
    { name: "Österreich", visitors: 2134, flag: "🇦🇹" },
    { name: "Schweiz", visitors: 1876, flag: "🇨🇭" },
    { name: "USA", visitors: 1234, flag: "🇺🇸" },
    { name: "UK", visitors: 987, flag: "🇬🇧" },
  ],
  realtimeUsers: 47,
  trafficSources: [
    { source: "Organic Search", visitors: 5234, percentage: 40.7 },
    { source: "Direct", visitors: 3456, percentage: 26.9 },
    { source: "Referral", visitors: 2134, percentage: 16.6 },
    { source: "Social", visitors: 1234, percentage: 9.6 },
    { source: "Email", visitors: 789, percentage: 6.2 },
  ],
};

function StatCard({ 
  title, 
  value, 
  change, 
  icon: Icon, 
  suffix = "",
  invertChange = false 
}: { 
  title: string; 
  value: string | number; 
  change: number; 
  icon: any;
  suffix?: string;
  invertChange?: boolean;
}) {
  const isPositive = invertChange ? change < 0 : change > 0;
  
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold mt-1">{value}{suffix}</p>
            <div className={`flex items-center gap-1 mt-2 text-sm ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
              {isPositive ? (
                <ArrowUpRight className="h-4 w-4" />
              ) : (
                <ArrowDownRight className="h-4 w-4" />
              )}
              <span>{Math.abs(change)}% vs. letzter Monat</span>
            </div>
          </div>
          <div className="p-3 bg-primary/10 rounded-lg">
            <Icon className="h-6 w-6 text-primary" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function AnalyticsDashboard() {
  const [timeRange, setTimeRange] = useState("30d");
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 1000);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Analytics Dashboard</h1>
            <p className="text-muted-foreground mt-1">
              Nutzungsstatistiken und Conversion-Tracking
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Select value={timeRange} onValueChange={setTimeRange}>
              <SelectTrigger className="w-[180px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">Letzte 7 Tage</SelectItem>
                <SelectItem value="30d">Letzte 30 Tage</SelectItem>
                <SelectItem value="90d">Letzte 90 Tage</SelectItem>
                <SelectItem value="365d">Letztes Jahr</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="icon" onClick={handleRefresh}>
              <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </div>

        {/* Realtime Users */}
        <Card className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 border-green-500/20">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="absolute inset-0 bg-green-500 rounded-full animate-ping opacity-25" />
                <div className="relative p-3 bg-green-500 rounded-full">
                  <Activity className="h-6 w-6 text-white" />
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Aktive Nutzer jetzt</p>
                <p className="text-3xl font-bold text-green-600">{analyticsData.realtimeUsers}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Overview Stats */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Besucher"
            value={analyticsData.overview.totalVisitors.toLocaleString()}
            change={analyticsData.overview.visitorsChange}
            icon={Users}
          />
          <StatCard
            title="Seitenaufrufe"
            value={analyticsData.overview.pageViews.toLocaleString()}
            change={analyticsData.overview.pageViewsChange}
            icon={Eye}
          />
          <StatCard
            title="Ø Sitzungsdauer"
            value={analyticsData.overview.avgSessionDuration}
            change={analyticsData.overview.durationChange}
            icon={Clock}
          />
          <StatCard
            title="Absprungrate"
            value={analyticsData.overview.bounceRate}
            suffix="%"
            change={analyticsData.overview.bounceRateChange}
            icon={MousePointer}
            invertChange
          />
        </div>

        {/* Conversion Stats */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Conversions</h2>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <StatCard
              title="Registrierungen"
              value={analyticsData.conversions.signups}
              change={analyticsData.conversions.signupsChange}
              icon={Users}
            />
            <StatCard
              title="Trial-Starts"
              value={analyticsData.conversions.trials}
              change={analyticsData.conversions.trialsChange}
              icon={Target}
            />
            <StatCard
              title="Abonnements"
              value={analyticsData.conversions.subscriptions}
              change={analyticsData.conversions.subscriptionsChange}
              icon={TrendingUp}
            />
            <StatCard
              title="Conversion Rate"
              value={analyticsData.conversions.conversionRate}
              suffix="%"
              change={analyticsData.conversions.conversionRateChange}
              icon={BarChart3}
            />
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Top Pages */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5" />
                Top Seiten
              </CardTitle>
              <CardDescription>Meistbesuchte Seiten</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analyticsData.topPages.map((page, index) => (
                  <div key={page.path} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-medium text-muted-foreground w-6">
                        {index + 1}.
                      </span>
                      <div>
                        <p className="font-medium">{page.path}</p>
                        <p className="text-sm text-muted-foreground">
                          Ø {page.avgTime} Verweildauer
                        </p>
                      </div>
                    </div>
                    <Badge variant="secondary">
                      {page.views.toLocaleString()} Aufrufe
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Traffic Sources */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                Traffic-Quellen
              </CardTitle>
              <CardDescription>Woher kommen Ihre Besucher</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analyticsData.trafficSources.map((source) => (
                  <div key={source.source}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium">{source.source}</span>
                      <span className="text-sm text-muted-foreground">
                        {source.visitors.toLocaleString()} ({source.percentage}%)
                      </span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-primary rounded-full transition-all"
                        style={{ width: `${source.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Devices */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Monitor className="h-5 w-5" />
                Geräte
              </CardTitle>
              <CardDescription>Geräteverteilung der Besucher</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 bg-muted/50 rounded-lg">
                  <Monitor className="h-8 w-8 mx-auto mb-2 text-primary" />
                  <p className="text-2xl font-bold">{analyticsData.devices.desktop}%</p>
                  <p className="text-sm text-muted-foreground">Desktop</p>
                </div>
                <div className="text-center p-4 bg-muted/50 rounded-lg">
                  <Smartphone className="h-8 w-8 mx-auto mb-2 text-primary" />
                  <p className="text-2xl font-bold">{analyticsData.devices.mobile}%</p>
                  <p className="text-sm text-muted-foreground">Mobile</p>
                </div>
                <div className="text-center p-4 bg-muted/50 rounded-lg">
                  <svg className="h-8 w-8 mx-auto mb-2 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="4" y="2" width="16" height="20" rx="2" />
                    <line x1="12" y1="18" x2="12" y2="18" />
                  </svg>
                  <p className="text-2xl font-bold">{analyticsData.devices.tablet}%</p>
                  <p className="text-sm text-muted-foreground">Tablet</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Top Countries */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                Top Länder
              </CardTitle>
              <CardDescription>Besucher nach Land</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analyticsData.countries.map((country, index) => (
                  <div key={country.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{country.flag}</span>
                      <div>
                        <p className="font-medium">{country.name}</p>
                      </div>
                    </div>
                    <Badge variant="outline">
                      {country.visitors.toLocaleString()} Besucher
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
