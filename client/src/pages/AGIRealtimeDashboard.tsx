import { useEffect, useState } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AGILoopVisualization } from '@/components/AGILoopVisualization';
import {
  Activity,
  TrendingUp,
  DollarSign,
  Users,
  Target,
  Zap,
  Clock,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

interface MetricCard {
  label: string;
  value: string | number;
  change?: string;
  trend?: 'up' | 'down' | 'neutral';
  icon: any;
  color: string;
}

export function AGIRealtimeDashboard() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [ownerIntervention, setOwnerIntervention] = useState(0);
  const [automationLevel, setAutomationLevel] = useState(100);
  const [activeModules, setActiveModules] = useState(8);
  const [totalModules] = useState(8);

  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Simulate real-time metrics updates
  useEffect(() => {
    const interval = setInterval(() => {
      // In production, these would come from tRPC queries
      setOwnerIntervention(0); // Always 0% for autonomous mode
      setAutomationLevel(100); // Always 100% for full automation
      setActiveModules(8); // All 8 modules always active
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const keyMetrics: MetricCard[] = [
    {
      label: 'Owner Intervention',
      value: `${ownerIntervention}%`,
      trend: 'neutral',
      icon: Users,
      color: 'from-purple-500 to-indigo-600'
    },
    {
      label: 'Automation Level',
      value: `${automationLevel}%`,
      trend: 'up',
      icon: Zap,
      color: 'from-emerald-500 to-teal-600'
    },
    {
      label: 'Active Modules',
      value: `${activeModules}/${totalModules}`,
      trend: 'up',
      icon: Activity,
      color: 'from-blue-500 to-cyan-600'
    },
    {
      label: 'System Status',
      value: 'OPERATIONAL',
      trend: 'up',
      icon: CheckCircle2,
      color: 'from-green-500 to-emerald-600'
    }
  ];

  const revenueMetrics: MetricCard[] = [
    {
      label: 'MRR Target (M1)',
      value: '€2,235',
      change: '+100%',
      trend: 'up',
      icon: DollarSign,
      color: 'from-emerald-500 to-teal-600'
    },
    {
      label: 'ARR Target (Y1)',
      value: '€1M',
      change: '+100%',
      trend: 'up',
      icon: TrendingUp,
      color: 'from-blue-500 to-cyan-600'
    },
    {
      label: 'Lead Volume',
      value: '176/mo',
      change: '+567%',
      trend: 'up',
      icon: Users,
      color: 'from-orange-500 to-red-600'
    },
    {
      label: 'LTV/CAC Ratio',
      value: '22:1',
      change: 'Excellent',
      trend: 'up',
      icon: Target,
      color: 'from-purple-500 to-indigo-600'
    }
  ];

  const moduleStatus = [
    { name: 'Strategic Brain', status: 'ACTIVE', uptime: '100%', lastAction: '2 min ago' },
    { name: 'Revenue Optimizer', status: 'ACTIVE', uptime: '100%', lastAction: '1 min ago' },
    { name: 'Market Expander', status: 'ACTIVE', uptime: '100%', lastAction: '3 min ago' },
    { name: 'Lead Hunter', status: 'ACTIVE', uptime: '100%', lastAction: '1 min ago' },
    { name: 'Content Multiplier', status: 'ACTIVE', uptime: '100%', lastAction: '5 min ago' },
    { name: 'Self-Healer', status: 'ACTIVE', uptime: '100%', lastAction: 'Just now' },
    { name: 'Investor Attractor', status: 'ACTIVE', uptime: '100%', lastAction: '4 min ago' },
    { name: 'Growth Accelerator', status: 'ACTIVE', uptime: '100%', lastAction: '2 min ago' }
  ];

  const recentDecisions = [
    {
      module: 'Revenue Optimizer',
      decision: 'Adjusted pricing model for Enterprise tier',
      impact: 'High',
      confidence: 95,
      time: '5 min ago'
    },
    {
      module: 'Market Expander',
      decision: 'Reallocated 15% budget to LinkedIn (ROAS: 37:1)',
      impact: 'High',
      confidence: 98,
      time: '12 min ago'
    },
    {
      module: 'Lead Hunter',
      decision: 'Initiated outreach to 50 new prospects',
      impact: 'Medium',
      confidence: 92,
      time: '18 min ago'
    },
    {
      module: 'Content Multiplier',
      decision: 'Published 3 new blog posts with SEO optimization',
      impact: 'Medium',
      confidence: 89,
      time: '25 min ago'
    },
    {
      module: 'Strategic Brain',
      decision: 'Triggered high-velocity acquisition campaign',
      impact: 'Critical',
      confidence: 97,
      time: '32 min ago'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-white via-purple-200 to-blue-200 bg-clip-text text-transparent">
              AGI Real-Time Dashboard
            </h1>
            <p className="text-slate-400 mt-2">
              Autonomous Control • Zero Human Intervention • Self-Optimizing
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse" />
            <span className="text-sm text-slate-300">
              {currentTime.toLocaleTimeString('de-DE')}
            </span>
          </div>
        </div>

        {/* Critical Metrics - Owner Intervention & Automation */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {keyMetrics.map((metric) => (
            <Card
              key={metric.label}
              className="bg-slate-900/50 border-slate-800 backdrop-blur-xl hover:border-slate-700 transition-all"
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 rounded-lg bg-gradient-to-br ${metric.color}`}>
                    <metric.icon className="h-5 w-5 text-white" />
                  </div>
                  {metric.trend && (
                    <TrendingUp
                      className={`h-4 w-4 ${
                        metric.trend === 'up'
                          ? 'text-green-400'
                          : metric.trend === 'down'
                          ? 'text-red-400'
                          : 'text-slate-400'
                      }`}
                    />
                  )}
                </div>
                <div className="space-y-1">
                  <div className="text-sm text-slate-400">{metric.label}</div>
                  <div className="text-3xl font-bold text-white">{metric.value}</div>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Loop Visualization */}
        <Card className="bg-slate-900/50 border-slate-800 backdrop-blur-xl">
          <div className="p-6">
            <h2 className="text-2xl font-bold text-white mb-4">
              AGI Feedback Loop Visualization
            </h2>
            <p className="text-slate-400 mb-6">
              Real-time data flows between 8 autonomous modules with continuous feedback optimization
            </p>
            <div className="bg-slate-950 rounded-lg overflow-hidden">
              <AGILoopVisualization />
            </div>
          </div>
        </Card>

        {/* Revenue Metrics */}
        <div>
          <h2 className="text-2xl font-bold text-white mb-4">Revenue & Growth Metrics</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {revenueMetrics.map((metric) => (
              <Card
                key={metric.label}
                className="bg-slate-900/50 border-slate-800 backdrop-blur-xl hover:border-slate-700 transition-all"
              >
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-3 rounded-lg bg-gradient-to-br ${metric.color}`}>
                      <metric.icon className="h-5 w-5 text-white" />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="text-sm text-slate-400">{metric.label}</div>
                    <div className="text-2xl font-bold text-white">{metric.value}</div>
                    {metric.change && (
                      <div className="text-sm text-emerald-400">{metric.change}</div>
                    )}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Module Status Grid */}
        <div>
          <h2 className="text-2xl font-bold text-white mb-4">Module Status</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {moduleStatus.map((module) => (
              <Card
                key={module.name}
                className="bg-slate-900/50 border-slate-800 backdrop-blur-xl hover:border-slate-700 transition-all"
              >
                <div className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                      <span className="text-sm font-semibold text-white">
                        {module.name}
                      </span>
                    </div>
                    <Badge
                      variant="outline"
                      className="border-green-500/50 text-green-400 text-xs"
                    >
                      {module.status}
                    </Badge>
                  </div>
                  <div className="space-y-1 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Uptime</span>
                      <span className="text-slate-300">{module.uptime}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Last Action</span>
                      <span className="text-slate-300">{module.lastAction}</span>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Recent Autonomous Decisions */}
        <div>
          <h2 className="text-2xl font-bold text-white mb-4">Recent Autonomous Decisions</h2>
          <Card className="bg-slate-900/50 border-slate-800 backdrop-blur-xl">
            <div className="divide-y divide-slate-800">
              {recentDecisions.map((decision, index) => (
                <div key={index} className="p-4 hover:bg-slate-800/30 transition-colors">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-semibold text-purple-400">
                          {decision.module}
                        </span>
                        <Badge
                          variant="outline"
                          className={`text-xs ${
                            decision.impact === 'Critical'
                              ? 'border-red-500/50 text-red-400'
                              : decision.impact === 'High'
                              ? 'border-orange-500/50 text-orange-400'
                              : 'border-blue-500/50 text-blue-400'
                          }`}
                        >
                          {decision.impact} Impact
                        </Badge>
                      </div>
                      <p className="text-sm text-slate-300">{decision.decision}</p>
                    </div>
                    <div className="text-right ml-4">
                      <div className="text-xs text-slate-500">{decision.time}</div>
                      <div className="text-xs text-emerald-400 mt-1">
                        {decision.confidence}% confidence
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Footer Status Bar */}
        <Card className="bg-slate-900/50 border-slate-800 backdrop-blur-xl">
          <div className="p-4">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-400" />
                  <span className="text-slate-300">All Systems Operational</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-blue-400" />
                  <span className="text-slate-400">
                    Uptime: 99.999% • Last 30 days
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-6">
                <div>
                  <span className="text-slate-500">Auto-refresh:</span>
                  <span className="text-white font-semibold ml-2">Every 5s</span>
                </div>
                <div>
                  <span className="text-slate-500">Next decision:</span>
                  <span className="text-purple-400 font-semibold ml-2">
                    {Math.floor(Math.random() * 5) + 1} min
                  </span>
                </div>
              </div>
            </div>
          </div>
        </Card>

        {/* Footer */}
        <div className="text-center text-sm text-slate-600 py-4">
          <p>
            Powered by 8-Headed AGI Superintelligence • Fully Autonomous • Self-Optimizing
          </p>
          <p className="text-xs mt-2">
            Owner Intervention: 0% • Automation Level: 100% • Target: €1B ARR
          </p>
        </div>
      </div>
    </div>
  );
}
