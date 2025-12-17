/**
 * Lead Intelligence Dashboard
 * 
 * AI-powered lead scoring, qualification, and hot lead detection
 */

import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Flame,
  TrendingUp,
  Users,
  Target,
  Brain,
  Mail,
  Download,
  Filter,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function LeadIntelligenceDashboard() {
  const [selectedQualification, setSelectedQualification] = useState<
    "MQL" | "SQL" | "Unqualified" | "all"
  >("all");
  const [selectedGrade, setSelectedGrade] = useState<"A" | "B" | "C" | "D" | "all">("all");

  // Fetch lead data
  const { data: statsData } = trpc.growth.getLeadStats.useQuery();
  const { data: hotLeadsData } = trpc.growth.getHotLeads.useQuery();
  const { data: allLeadsData } = trpc.growth.getAllLeadScores.useQuery();

  const stats = statsData?.stats;
  const hotLeads = hotLeadsData?.leads || [];
  const allLeads = allLeadsData?.scores || [];

  // Filter leads
  const filteredLeads = allLeads.filter((lead) => {
    if (selectedQualification !== "all" && lead.qualification !== selectedQualification)
      return false;
    if (selectedGrade !== "all" && lead.grade !== selectedGrade) return false;
    return true;
  });

  const getGradeColor = (grade: string) => {
    switch (grade) {
      case "A":
        return "bg-green-500";
      case "B":
        return "bg-blue-500";
      case "C":
        return "bg-yellow-500";
      case "D":
        return "bg-gray-500";
      default:
        return "bg-gray-500";
    }
  };

  const getQualificationBadge = (qualification: string) => {
    switch (qualification) {
      case "SQL":
        return <Badge className="bg-green-600">SQL</Badge>;
      case "MQL":
        return <Badge className="bg-blue-600">MQL</Badge>;
      default:
        return <Badge variant="secondary">Unqualified</Badge>;
    }
  };

  return (
    <div className="container mx-auto py-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold mb-2">Lead Intelligence</h1>
        <p className="text-muted-foreground">
          AI-powered lead scoring, qualification, and hot lead detection
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Leads</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.total || 0}</div>
            <p className="text-xs text-muted-foreground">
              Avg Score: {stats?.avgScore || 0}/100
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Hot Leads</CardTitle>
            <Flame className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">{stats?.hot || 0}</div>
            <p className="text-xs text-muted-foreground">High intent + score</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">SQL</CardTitle>
            <Target className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats?.sql || 0}</div>
            <p className="text-xs text-muted-foreground">Sales Qualified</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">MQL</CardTitle>
            <TrendingUp className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats?.mql || 0}</div>
            <p className="text-xs text-muted-foreground">Marketing Qualified</p>
          </CardContent>
        </Card>
      </div>

      {/* Grade Distribution */}
      <Card>
        <CardHeader>
          <CardTitle>Lead Grade Distribution</CardTitle>
          <CardDescription>Quality breakdown of all leads</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-4 gap-4">
            <div className="text-center p-4 rounded-lg bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800">
              <div className="text-3xl font-bold text-green-600">
                {stats?.gradeDistribution.A || 0}
              </div>
              <div className="text-sm text-muted-foreground">Grade A (80-100)</div>
            </div>
            <div className="text-center p-4 rounded-lg bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800">
              <div className="text-3xl font-bold text-blue-600">
                {stats?.gradeDistribution.B || 0}
              </div>
              <div className="text-sm text-muted-foreground">Grade B (60-79)</div>
            </div>
            <div className="text-center p-4 rounded-lg bg-yellow-50 dark:bg-yellow-950 border border-yellow-200 dark:border-yellow-800">
              <div className="text-3xl font-bold text-yellow-600">
                {stats?.gradeDistribution.C || 0}
              </div>
              <div className="text-sm text-muted-foreground">Grade C (40-59)</div>
            </div>
            <div className="text-center p-4 rounded-lg bg-gray-50 dark:bg-gray-950 border border-gray-200 dark:border-gray-800">
              <div className="text-3xl font-bold text-gray-600">
                {stats?.gradeDistribution.D || 0}
              </div>
              <div className="text-sm text-muted-foreground">Grade D (0-39)</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content */}
      <Tabs defaultValue="hot" className="space-y-4">
        <TabsList>
          <TabsTrigger value="hot">🔥 Hot Leads</TabsTrigger>
          <TabsTrigger value="all">All Leads</TabsTrigger>
        </TabsList>

        {/* Hot Leads Tab */}
        <TabsContent value="hot" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Flame className="h-5 w-5 text-orange-500" />
                Hot Leads - Immediate Action Required
              </CardTitle>
              <CardDescription>
                High-intent leads with strong buying signals. Contact ASAP!
              </CardDescription>
            </CardHeader>
            <CardContent>
              {hotLeads.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No hot leads at the moment. Keep nurturing your leads!
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Lead ID</TableHead>
                      <TableHead>Score</TableHead>
                      <TableHead>Grade</TableHead>
                      <TableHead>Qualification</TableHead>
                      <TableHead>Intent Score</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {hotLeads.map((lead) => (
                      <TableRow key={lead.leadId}>
                        <TableCell className="font-mono text-sm">
                          {lead.leadId.substring(0, 12)}...
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div className="text-lg font-bold">{lead.totalScore}</div>
                            <div className="text-xs text-muted-foreground">/100</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={getGradeColor(lead.grade)}>{lead.grade}</Badge>
                        </TableCell>
                        <TableCell>{getQualificationBadge(lead.qualification)}</TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <TrendingUp className="h-4 w-4 text-orange-500" />
                            <span className="font-semibold">{lead.intentScore}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-2">
                            <Button size="sm" variant="outline">
                              <Mail className="h-4 w-4 mr-1" />
                              Email
                            </Button>
                            <Button size="sm" variant="outline">
                              <Brain className="h-4 w-4 mr-1" />
                              AI Insights
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* All Leads Tab */}
        <TabsContent value="all" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>All Leads</CardTitle>
              <CardDescription>Complete lead database with filtering</CardDescription>
              <div className="flex gap-2 mt-4">
                <Select
                  value={selectedQualification}
                  onValueChange={(value: any) => setSelectedQualification(value)}
                >
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Filter by qualification" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Qualifications</SelectItem>
                    <SelectItem value="SQL">SQL</SelectItem>
                    <SelectItem value="MQL">MQL</SelectItem>
                    <SelectItem value="Unqualified">Unqualified</SelectItem>
                  </SelectContent>
                </Select>

                <Select
                  value={selectedGrade}
                  onValueChange={(value: any) => setSelectedGrade(value)}
                >
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Filter by grade" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Grades</SelectItem>
                    <SelectItem value="A">Grade A</SelectItem>
                    <SelectItem value="B">Grade B</SelectItem>
                    <SelectItem value="C">Grade C</SelectItem>
                    <SelectItem value="D">Grade D</SelectItem>
                  </SelectContent>
                </Select>

                <Button variant="outline" className="ml-auto">
                  <Download className="h-4 w-4 mr-2" />
                  Export CSV
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Lead ID</TableHead>
                    <TableHead>Total Score</TableHead>
                    <TableHead>Grade</TableHead>
                    <TableHead>Qualification</TableHead>
                    <TableHead>Behavioral</TableHead>
                    <TableHead>Firmographic</TableHead>
                    <TableHead>Intent</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredLeads.map((lead) => (
                    <TableRow key={lead.leadId}>
                      <TableCell className="font-mono text-xs">
                        {lead.leadId.substring(0, 10)}...
                      </TableCell>
                      <TableCell>
                        <div className="font-bold">{lead.totalScore}</div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getGradeColor(lead.grade)}>{lead.grade}</Badge>
                      </TableCell>
                      <TableCell>{getQualificationBadge(lead.qualification)}</TableCell>
                      <TableCell>{lead.behavioralScore}</TableCell>
                      <TableCell>{lead.firmographicScore}</TableCell>
                      <TableCell>{lead.intentScore}</TableCell>
                      <TableCell>
                        {lead.isHot && (
                          <Badge variant="destructive" className="gap-1">
                            <Flame className="h-3 w-3" />
                            HOT
                          </Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
