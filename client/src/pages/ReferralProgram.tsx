import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Gift, Users, TrendingUp, Copy, Share2, Mail, 
  Linkedin, Twitter, Euro, Trophy, ArrowRight, Check,
  Sparkles, Target, Zap
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function ReferralProgram() {
  const { user } = useAuth();
  const [copied, setCopied] = useState(false);
  
  const { data: referralData, isLoading } = trpc.referral.getMyReferral.useQuery();
  const { data: leaderboard } = trpc.referral.getLeaderboard.useQuery({ limit: 10 });
  const { data: viralStats } = trpc.referral.getViralCoefficient.useQuery();
  
  const copyToClipboard = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    toast.success("Link kopiert!");
    setTimeout(() => setCopied(false), 2000);
  };
  
  const shareVia = (platform: string) => {
    const link = referralData?.link || "";
    const text = "Entdecke LOGIK SYSTEMS - Die führende Plattform für EU AI Act Compliance. Sichere dir jetzt €20 Rabatt mit meinem Empfehlungslink!";
    
    const urls: Record<string, string> = {
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(link)}`,
      twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(link)}`,
      email: `mailto:?subject=${encodeURIComponent("EU AI Act Compliance leicht gemacht")}&body=${encodeURIComponent(text + "\n\n" + link)}`,
    };
    
    window.open(urls[platform], "_blank");
  };
  
  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      </DashboardLayout>
    );
  }
  
  const stats = referralData?.stats || { clicks: 0, signups: 0, conversions: 0, totalEarned: 0 };
  const pendingRewards = (stats as any).pendingRewards || 0;
  const conversionRate = stats.clicks > 0 ? ((stats.signups / stats.clicks) * 100).toFixed(1) : "0";
  
  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <Gift className="h-8 w-8 text-primary" />
              Empfehlungsprogramm
            </h1>
            <p className="text-muted-foreground mt-1">
              Verdienen Sie bis zu €35 pro erfolgreicher Empfehlung
            </p>
          </div>
          <Badge variant="outline" className="text-lg px-4 py-2">
            <Euro className="h-4 w-4 mr-2" />
            {((stats.totalEarned + pendingRewards) / 100).toFixed(2)} verdient
          </Badge>
        </div>
        
        {/* Referral Link Card */}
        <Card className="bg-gradient-to-br from-primary/10 via-primary/5 to-background border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Share2 className="h-5 w-5" />
              Ihr persönlicher Empfehlungslink
            </CardTitle>
            <CardDescription>
              Teilen Sie diesen Link und erhalten Sie Belohnungen für jeden neuen Kunden
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input 
                value={referralData?.link || ""} 
                readOnly 
                className="font-mono text-sm"
              />
              <Button 
                onClick={() => copyToClipboard(referralData?.link || "")}
                variant={copied ? "default" : "outline"}
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </Button>
            </div>
            
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={() => shareVia("linkedin")}>
                <Linkedin className="h-4 w-4 mr-2" />
                LinkedIn
              </Button>
              <Button variant="outline" size="sm" onClick={() => shareVia("twitter")}>
                <Twitter className="h-4 w-4 mr-2" />
                Twitter
              </Button>
              <Button variant="outline" size="sm" onClick={() => shareVia("email")}>
                <Mail className="h-4 w-4 mr-2" />
                E-Mail
              </Button>
            </div>
            
            <div className="text-sm text-muted-foreground">
              Referral-Code: <code className="bg-muted px-2 py-1 rounded">{referralData?.code}</code>
            </div>
          </CardContent>
        </Card>
        
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Link-Klicks</p>
                  <p className="text-3xl font-bold">{stats.clicks}</p>
                </div>
                <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center">
                  <Target className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Anmeldungen</p>
                  <p className="text-3xl font-bold">{stats.signups}</p>
                  <p className="text-xs text-muted-foreground">{conversionRate}% Conversion</p>
                </div>
                <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center">
                  <Users className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Conversions</p>
                  <p className="text-3xl font-bold">{stats.conversions}</p>
                </div>
                <div className="h-12 w-12 rounded-full bg-purple-100 flex items-center justify-center">
                  <Zap className="h-6 w-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Ausstehend</p>
                  <p className="text-3xl font-bold">€{(pendingRewards / 100).toFixed(2)}</p>
                </div>
                <div className="h-12 w-12 rounded-full bg-amber-100 flex items-center justify-center">
                  <Euro className="h-6 w-6 text-amber-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        
        <Tabs defaultValue="rewards" className="space-y-4">
          <TabsList>
            <TabsTrigger value="rewards">Belohnungen</TabsTrigger>
            <TabsTrigger value="leaderboard">Bestenliste</TabsTrigger>
            <TabsTrigger value="howto">So funktioniert's</TabsTrigger>
          </TabsList>
          
          <TabsContent value="rewards" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="border-green-200 bg-green-50/50">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Gift className="h-5 w-5 text-green-600" />
                    Anmeldebonus
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-green-700">€10</p>
                  <p className="text-sm text-muted-foreground mt-2">
                    Für jede erfolgreiche Anmeldung über Ihren Link
                  </p>
                </CardContent>
              </Card>
              
              <Card className="border-purple-200 bg-purple-50/50">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-purple-600" />
                    Conversion-Bonus
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-purple-700">€25</p>
                  <p className="text-sm text-muted-foreground mt-2">
                    Wenn der empfohlene Nutzer ein Abo abschließt
                  </p>
                </CardContent>
              </Card>
              
              <Card className="border-amber-200 bg-amber-50/50">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-amber-600" />
                    Provision
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-amber-700">10%</p>
                  <p className="text-sm text-muted-foreground mt-2">
                    Vom ersten Zahlungsbetrag des empfohlenen Nutzers
                  </p>
                </CardContent>
              </Card>
            </div>
            
            <Card>
              <CardHeader>
                <CardTitle>Bonus für empfohlene Nutzer</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4 p-4 bg-muted rounded-lg">
                  <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <Gift className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold">€20 Rabatt</p>
                    <p className="text-sm text-muted-foreground">
                      Jeder, der sich über Ihren Link anmeldet, erhält €20 Rabatt auf den ersten Kauf
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="leaderboard">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="h-5 w-5 text-amber-500" />
                  Top Empfehler
                </CardTitle>
                <CardDescription>
                  Die erfolgreichsten Empfehler dieses Monats
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {leaderboard?.map((entry, index) => (
                    <div 
                      key={entry.userId}
                      className={`flex items-center justify-between p-3 rounded-lg ${
                        index === 0 ? "bg-amber-50 border border-amber-200" :
                        index === 1 ? "bg-slate-50 border border-slate-200" :
                        index === 2 ? "bg-orange-50 border border-orange-200" :
                        "bg-muted/50"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`h-8 w-8 rounded-full flex items-center justify-center font-bold ${
                          index === 0 ? "bg-amber-500 text-white" :
                          index === 1 ? "bg-slate-400 text-white" :
                          index === 2 ? "bg-orange-400 text-white" :
                          "bg-muted text-muted-foreground"
                        }`}>
                          {index + 1}
                        </div>
                        <div>
                          <p className="font-medium">{entry.userName}</p>
                          <p className="text-xs text-muted-foreground">
                            {entry.conversions} Conversions
                          </p>
                        </div>
                      </div>
                      <Badge variant="outline">
                        €{(entry.totalEarned / 100).toFixed(2)}
                      </Badge>
                    </div>
                  ))}
                  
                  {(!leaderboard || leaderboard.length === 0) && (
                    <p className="text-center text-muted-foreground py-8">
                      Noch keine Empfehlungen. Seien Sie der Erste!
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="howto">
            <Card>
              <CardHeader>
                <CardTitle>So funktioniert das Empfehlungsprogramm</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="flex gap-4">
                    <div className="h-10 w-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold shrink-0">
                      1
                    </div>
                    <div>
                      <h4 className="font-semibold">Teilen Sie Ihren Link</h4>
                      <p className="text-muted-foreground">
                        Kopieren Sie Ihren persönlichen Empfehlungslink und teilen Sie ihn mit Kollegen, 
                        Geschäftspartnern oder in sozialen Netzwerken.
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex gap-4">
                    <div className="h-10 w-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold shrink-0">
                      2
                    </div>
                    <div>
                      <h4 className="font-semibold">Freunde melden sich an</h4>
                      <p className="text-muted-foreground">
                        Wenn jemand über Ihren Link ein Konto erstellt, erhalten Sie sofort €10 Guthaben 
                        und Ihr Freund bekommt €20 Rabatt.
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex gap-4">
                    <div className="h-10 w-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold shrink-0">
                      3
                    </div>
                    <div>
                      <h4 className="font-semibold">Verdienen Sie bei Conversion</h4>
                      <p className="text-muted-foreground">
                        Wenn der empfohlene Nutzer ein Abonnement abschließt, erhalten Sie zusätzlich 
                        €25 plus 10% Provision auf die erste Zahlung.
                      </p>
                    </div>
                  </div>
                  
                  <div className="bg-muted p-4 rounded-lg">
                    <h4 className="font-semibold mb-2">Beispielrechnung</h4>
                    <p className="text-sm text-muted-foreground">
                      Ein Freund meldet sich an (€10) und kauft das Professional-Abo für €299/Monat (€25 + €29,90 Provision) = 
                      <span className="font-bold text-foreground"> €64,90 Gesamtverdienst</span>
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
        
        {/* Viral Coefficient (Admin only) */}
        {user?.role === "admin" && viralStats && (
          <Card className="border-dashed">
            <CardHeader>
              <CardTitle className="text-sm text-muted-foreground">Admin: Viral Metrics</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-4 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold">{viralStats.coefficient}</p>
                  <p className="text-xs text-muted-foreground">Viral Coefficient</p>
                </div>
                <div>
                  <p className="text-2xl font-bold">{viralStats.invitesSent}</p>
                  <p className="text-xs text-muted-foreground">Invites (30d)</p>
                </div>
                <div>
                  <p className="text-2xl font-bold">{viralStats.signups}</p>
                  <p className="text-xs text-muted-foreground">Signups</p>
                </div>
                <div>
                  <Badge variant={viralStats.trend === "up" ? "default" : viralStats.trend === "down" ? "destructive" : "secondary"}>
                    {viralStats.trend === "up" ? "↑" : viralStats.trend === "down" ? "↓" : "→"} {viralStats.trend}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
