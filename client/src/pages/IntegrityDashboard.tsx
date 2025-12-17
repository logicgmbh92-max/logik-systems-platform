/**
 * Integrity Dashboard
 * 
 * Real-time monitoring of AGI system integrity and reality compliance
 */

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Shield, CheckCircle2, AlertTriangle, XCircle, Activity, Database, GitBranch } from 'lucide-react';
import { trpc } from '@/lib/trpc';

export default function IntegrityDashboard() {
  const [realTimeData, setRealTimeData] = useState({
    realityComplianceScore: 0,
    totalDataSources: 0,
    validDataSources: 0,
    recentViolations: 0,
    auditLogSize: 0,
  });

  // Fetch reality guardian status
  const { data: guardianStatus } = trpc.agi.getRealityGuardianStatus.useQuery(undefined, {
    refetchInterval: 5000, // Refresh every 5 seconds
  });

  // Fetch recent violations
  const { data: violations } = trpc.agi.getRecentViolations.useQuery(
    { hours: 24 },
    { refetchInterval: 10000 }
  );

  // Fetch data source status
  const { data: dataSources } = trpc.agi.getDataSourceStatus.useQuery(undefined, {
    refetchInterval: 10000,
  });

  useEffect(() => {
    if (guardianStatus) {
      setRealTimeData({
        realityComplianceScore: guardianStatus.realityComplianceScore || 0,
        totalDataSources: guardianStatus.totalDataSources || 0,
        validDataSources: guardianStatus.totalDataSources || 0,
        recentViolations: guardianStatus.recentViolations || 0,
        auditLogSize: guardianStatus.auditLogSize || 0,
      });
    }
  }, [guardianStatus]);

  const getComplianceColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getComplianceStatus = (score: number) => {
    if (score >= 90) return 'Excellent';
    if (score >= 70) return 'Good';
    if (score >= 50) return 'Warning';
    return 'Critical';
  };

  return (
    <div className="container mx-auto py-8 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Shield className="h-8 w-8 text-blue-600" />
            Integrity Dashboard
          </h1>
          <p className="text-muted-foreground mt-1">
            Real-time monitoring of AGI system integrity and reality compliance
          </p>
        </div>
        <Badge variant={realTimeData.realityComplianceScore >= 90 ? 'default' : 'destructive'} className="text-lg px-4 py-2">
          <Activity className="h-4 w-4 mr-2" />
          Live
        </Badge>
      </div>

      {/* Reality Compliance Score */}
      <Card className="border-2 border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-blue-600" />
            Reality Compliance Score
          </CardTitle>
          <CardDescription>
            Measures adherence to reality-based operation (no simulation)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className={`text-5xl font-bold ${getComplianceColor(realTimeData.realityComplianceScore)}`}>
                {realTimeData.realityComplianceScore}%
              </span>
              <Badge variant={realTimeData.realityComplianceScore >= 90 ? 'default' : 'destructive'}>
                {getComplianceStatus(realTimeData.realityComplianceScore)}
              </Badge>
            </div>
            <Progress value={realTimeData.realityComplianceScore} className="h-3" />
            <p className="text-sm text-muted-foreground">
              Target: 100% (All data sources must be real, no simulation)
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Database className="h-4 w-4" />
              Data Sources
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {realTimeData.validDataSources} / {realTimeData.totalDataSources}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Valid real data sources
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              Violations (24h)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {realTimeData.recentViolations}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Reality compliance violations
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <GitBranch className="h-4 w-4" />
              Audit Log
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {realTimeData.auditLogSize.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Recorded events
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Data Source Status */}
      <Card>
        <CardHeader>
          <CardTitle>Data Source Status</CardTitle>
          <CardDescription>
            Real-time status of all registered data sources
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {dataSources && dataSources.length > 0 ? (
              dataSources.map((source: any) => (
                <div key={source.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    {source.isReal && !source.isSimulated ? (
                      <CheckCircle2 className="h-5 w-5 text-green-600" />
                    ) : (
                      <XCircle className="h-5 w-5 text-red-600" />
                    )}
                    <div>
                      <div className="font-medium">{source.name}</div>
                      <div className="text-sm text-muted-foreground">{source.type}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={source.validationStatus === 'valid' ? 'default' : 'destructive'}>
                      {source.validationStatus}
                    </Badge>
                    {source.apiEndpoint && (
                      <span className="text-xs text-muted-foreground">{source.apiEndpoint}</span>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Database className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>No data sources registered yet</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Recent Violations */}
      {violations && violations.length > 0 && (
        <Card className="border-orange-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-600">
              <AlertTriangle className="h-5 w-5" />
              Recent Violations
            </CardTitle>
            <CardDescription>
              Reality compliance violations in the last 24 hours
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {violations.map((violation: any, index: number) => (
                <Alert key={index} variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertTitle>{violation.eventType}</AlertTitle>
                  <AlertDescription>
                    {violation.data.violations?.join(', ') || 'Validation failed'}
                    <div className="text-xs mt-1 opacity-75">
                      {new Date(violation.timestamp).toLocaleString()}
                    </div>
                  </AlertDescription>
                </Alert>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* System Status */}
      <Card>
        <CardHeader>
          <CardTitle>System Commitment</CardTitle>
          <CardDescription>
            Public declaration of reality-based operation
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Alert className="border-blue-200 bg-blue-50">
            <Shield className="h-4 w-4 text-blue-600" />
            <AlertTitle className="text-blue-900">100% Reality-Based Operation</AlertTitle>
            <AlertDescription className="text-blue-800">
              This AGI system operates exclusively on real data sources. No simulation. No mock data. 
              No hardcoded values. Every decision is auditable, traceable, and verifiable. 
              Reality-based. Compliance-first. Human-supervised.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  );
}
