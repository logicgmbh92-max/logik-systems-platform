import { useAuth } from "@/_core/hooks/useAuth";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { trpc } from "@/lib/trpc";
import { useTranslation } from "@/lib/i18n";
import { 
  Trophy, 
  Medal, 
  Star, 
  Flame, 
  Crown,
  Target,
  Users,
  RefreshCw
} from "lucide-react";

function getRarityColor(rarity: string): string {
  switch (rarity) {
    case 'legendary': return 'from-amber-400 to-orange-500';
    case 'epic': return 'from-purple-400 to-purple-600';
    case 'rare': return 'from-blue-400 to-blue-600';
    case 'uncommon': return 'from-green-400 to-green-600';
    default: return 'from-gray-400 to-gray-500';
  }
}

function getRarityBgColor(rarity: string): string {
  switch (rarity) {
    case 'legendary': return 'bg-amber-500/10 border-amber-500/30';
    case 'epic': return 'bg-purple-500/10 border-purple-500/30';
    case 'rare': return 'bg-blue-500/10 border-blue-500/30';
    case 'uncommon': return 'bg-green-500/10 border-green-500/30';
    default: return 'bg-gray-500/10 border-gray-500/30';
  }
}

export default function Gamification() {
  const { user } = useAuth();
  const { t, language } = useTranslation();
  
  const { data: profile, isLoading: profileLoading } = trpc.gamification.profile.useQuery();
  const { data: allBadges, isLoading: badgesLoading } = trpc.gamification.badges.useQuery();
  const { data: leaderboard, isLoading: leaderboardLoading } = trpc.gamification.leaderboard.useQuery({ limit: 10 });

  const isLoading = profileLoading || badgesLoading || leaderboardLoading;

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center min-h-[400px]">
          <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </DashboardLayout>
    );
  }

  const unlockedBadgeIds = new Set(profile?.badges.map(b => b.id) || []);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Trophy className="h-6 w-6 text-yellow-500" />
            {language === "de" ? "Achievements & Badges" : "Achievements & Badges"}
          </h1>
          <p className="text-muted-foreground">
            {language === "de" 
              ? "Sammeln Sie Badges und erreichen Sie Compliance-Meilensteine"
              : "Collect badges and achieve compliance milestones"}
          </p>
        </div>

        {/* Profile Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="md:col-span-2">
            <CardContent className="p-6">
              <div className="flex items-center gap-6">
                <div className="relative">
                  <div className="w-24 h-24 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center">
                    <span className="text-3xl font-bold text-primary-foreground">{profile?.level || 1}</span>
                  </div>
                  <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-background px-2 py-0.5 rounded-full border">
                    <span className="text-xs font-medium">{profile?.levelName || "Neuling"}</span>
                  </div>
                </div>
                <div className="flex-1">
                  <h2 className="text-xl font-bold">{user?.name || "User"}</h2>
                  <div className="flex items-center gap-2 mt-1">
                    <Star className="h-4 w-4 text-yellow-500" />
                    <span className="font-semibold">{profile?.totalPoints || 0} {language === "de" ? "Punkte" : "Points"}</span>
                  </div>
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span>{language === "de" ? "Nächstes Level" : "Next Level"}</span>
                      <span className="text-muted-foreground">
                        {profile?.totalPoints || 0} / {(profile?.totalPoints || 0) + 100}
                      </span>
                    </div>
                    <Progress value={65} className="h-2" />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">
                    {language === "de" ? "Streak" : "Streak"}
                  </p>
                  <p className="text-3xl font-bold">{profile?.streak.current || 0}</p>
                  <p className="text-xs text-muted-foreground">{language === "de" ? "Tage" : "days"}</p>
                </div>
                <div className="h-12 w-12 rounded-full bg-orange-500/10 flex items-center justify-center">
                  <Flame className="h-6 w-6 text-orange-500" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">
                    {language === "de" ? "Rang" : "Rank"}
                  </p>
                  <p className="text-3xl font-bold">#{profile?.rank.position || 0}</p>
                  <p className="text-xs text-muted-foreground">
                    Top {100 - (profile?.rank.percentile || 0)}%
                  </p>
                </div>
                <div className="h-12 w-12 rounded-full bg-purple-500/10 flex items-center justify-center">
                  <Crown className="h-6 w-6 text-purple-500" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="badges" className="space-y-4">
          <TabsList>
            <TabsTrigger value="badges">
              <Medal className="h-4 w-4 mr-2" />
              {language === "de" ? "Badges" : "Badges"}
            </TabsTrigger>
            <TabsTrigger value="achievements">
              <Target className="h-4 w-4 mr-2" />
              {language === "de" ? "Achievements" : "Achievements"}
            </TabsTrigger>
            <TabsTrigger value="leaderboard">
              <Users className="h-4 w-4 mr-2" />
              {language === "de" ? "Rangliste" : "Leaderboard"}
            </TabsTrigger>
          </TabsList>

          {/* Badges Tab */}
          <TabsContent value="badges" className="space-y-6">
            {/* Unlocked Badges */}
            <Card>
              <CardHeader>
                <CardTitle>{language === "de" ? "Freigeschaltete Badges" : "Unlocked Badges"}</CardTitle>
                <CardDescription>
                  {profile?.badges.length || 0} von {allBadges?.length || 0} Badges
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {profile?.badges.map((badge) => (
                    <div 
                      key={badge.id} 
                      className={`p-4 rounded-lg border text-center ${getRarityBgColor(badge.rarity)}`}
                    >
                      <div className="text-4xl mb-2">{badge.icon}</div>
                      <h4 className="font-medium text-sm">{badge.name}</h4>
                      <p className="text-xs text-muted-foreground mt-1">{badge.points} Punkte</p>
                      <Badge 
                        variant="outline" 
                        className={`mt-2 text-xs bg-gradient-to-r ${getRarityColor(badge.rarity)} text-white border-0`}
                      >
                        {badge.rarity === 'legendary' && (language === "de" ? "Legendär" : "Legendary")}
                        {badge.rarity === 'epic' && (language === "de" ? "Episch" : "Epic")}
                        {badge.rarity === 'rare' && (language === "de" ? "Selten" : "Rare")}
                        {badge.rarity === 'uncommon' && (language === "de" ? "Ungewöhnlich" : "Uncommon")}
                        {badge.rarity === 'common' && (language === "de" ? "Gewöhnlich" : "Common")}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* All Badges */}
            <Card>
              <CardHeader>
                <CardTitle>{language === "de" ? "Alle Badges" : "All Badges"}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {allBadges?.map((badge) => {
                    const isUnlocked = unlockedBadgeIds.has(badge.id);
                    return (
                      <div 
                        key={badge.id} 
                        className={`p-4 rounded-lg border text-center transition-all ${
                          isUnlocked 
                            ? getRarityBgColor(badge.rarity) 
                            : 'bg-muted/30 opacity-50 grayscale'
                        }`}
                      >
                        <div className="text-4xl mb-2">{badge.icon}</div>
                        <h4 className="font-medium text-sm">{badge.name}</h4>
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{badge.description}</p>
                        <div className="flex items-center justify-center gap-1 mt-2">
                          <Star className="h-3 w-3 text-yellow-500" />
                          <span className="text-xs">{badge.points}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Achievements Tab */}
          <TabsContent value="achievements" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>{language === "de" ? "Aktive Achievements" : "Active Achievements"}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {profile?.achievements.map((achievement) => (
                    <div key={achievement.id} className="p-4 rounded-lg border">
                      <div className="flex items-start gap-4">
                        <div className="text-3xl">{achievement.icon}</div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <h4 className="font-medium">{achievement.name}</h4>
                            <span className="text-sm text-muted-foreground">
                              {achievement.progress} / {achievement.target}
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">{achievement.description}</p>
                          <Progress 
                            value={(achievement.progress / achievement.target) * 100} 
                            className="h-2 mt-3"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Leaderboard Tab */}
          <TabsContent value="leaderboard" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Crown className="h-5 w-5 text-yellow-500" />
                  {language === "de" ? "Top 10 Rangliste" : "Top 10 Leaderboard"}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {leaderboard?.map((entry, index) => (
                    <div 
                      key={entry.userId} 
                      className={`flex items-center justify-between p-4 rounded-lg ${
                        index === 0 ? 'bg-yellow-500/10 border border-yellow-500/30' :
                        index === 1 ? 'bg-gray-400/10 border border-gray-400/30' :
                        index === 2 ? 'bg-amber-600/10 border border-amber-600/30' :
                        'bg-muted/50'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold ${
                          index === 0 ? 'bg-yellow-500 text-white' :
                          index === 1 ? 'bg-gray-400 text-white' :
                          index === 2 ? 'bg-amber-600 text-white' :
                          'bg-muted text-muted-foreground'
                        }`}>
                          {index + 1}
                        </div>
                        <div>
                          <h4 className="font-medium">{entry.username}</h4>
                          <p className="text-sm text-muted-foreground">
                            Level {entry.level} • {entry.badgeCount} Badges
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Star className="h-4 w-4 text-yellow-500" />
                        <span className="font-bold">{entry.points.toLocaleString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
