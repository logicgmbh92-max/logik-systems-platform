/**
 * Referral Dashboard
 * 
 * Displays referral statistics, leaderboard, and sharing tools
 */

import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Copy, Share2, Mail, Linkedin, Twitter, Facebook, TrendingUp, Users, Gift, Trophy } from "lucide-react";
import { toast } from "sonner";

export function ReferralDashboard() {
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Fetch referral data
  const { data: referralData } = trpc.growth.getReferralCode.useQuery();
  const { data: metricsData } = trpc.growth.getViralMetrics.useQuery();
  const { data: leaderboardData } = trpc.growth.getLeaderboard.useQuery({ limit: 10 });

  const referralCode = referralData?.code || "LOADING...";
  const referralLink = referralData?.link || "";
  
  // TODO: Add getShareTemplates endpoint
  const shareTemplates = {
    templates: {
      linkedin: { url: referralLink, text: "Check out LOGIK SYSTEMS for EU AI Act compliance!" },
      twitter: { url: referralLink, text: "Check out LOGIK SYSTEMS for EU AI Act compliance!" },
      facebook: { url: referralLink, text: "Check out LOGIK SYSTEMS for EU AI Act compliance!" },
      email: { subject: "Try LOGIK SYSTEMS", body: `I'm using LOGIK SYSTEMS for EU AI Act compliance. Use my referral link: ${referralLink}` },
    },
  };

  const copyToClipboard = (text: string, type: "code" | "link") => {
    navigator.clipboard.writeText(text);
    if (type === "code") {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } else {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    }
    toast.success("Copied to clipboard!");
  };

  const shareOnSocial = (platform: "linkedin" | "twitter" | "facebook") => {
    if (!shareTemplates) return;

    const template = shareTemplates.templates[platform];
    let shareUrl = "";

    switch (platform) {
      case "linkedin":
        shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
          template.url
        )}`;
        break;
      case "twitter":
        shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
          template.text
        )}&url=${encodeURIComponent(template.url)}`;
        break;
      case "facebook":
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
          template.url
        )}`;
        break;
    }

    window.open(shareUrl, "_blank", "width=600,height=400");
  };

  return (
    <div className="container mx-auto py-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-4xl font-bold mb-2">Referral Program</h1>
        <p className="text-muted-foreground">
          Invite friends and earn rewards! Get 1 month free for every successful referral.
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Viral Coefficient</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {metricsData?.metrics.viralCoefficient?.toFixed(2) || "0.00"}
            </div>
            <p className="text-xs text-muted-foreground">
              {(metricsData?.metrics.viralCoefficient || 0) >= 1.0 ? "🚀 Exponential Growth!" : "Target: 1.5"}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Referrals Sent</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {metricsData?.metrics.avgReferralsPerUser.toFixed(1) || "0"}
            </div>
            <p className="text-xs text-muted-foreground">Average per user</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {metricsData?.metrics.referralConversionRate.toFixed(1) || "0"}%
            </div>
            <p className="text-xs text-muted-foreground">Referral to customer</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <Gift className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              €{((metricsData?.metrics.totalReferralRevenue || 0) / 100).toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">From referrals</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="share" className="space-y-4">
        <TabsList>
          <TabsTrigger value="share">Share & Earn</TabsTrigger>
          <TabsTrigger value="leaderboard">Leaderboard</TabsTrigger>
          <TabsTrigger value="rewards">My Rewards</TabsTrigger>
        </TabsList>

        {/* Share Tab */}
        <TabsContent value="share" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Your Referral Code</CardTitle>
              <CardDescription>
                Share this code with friends to give them 50% off their first month
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input value={referralCode} readOnly className="font-mono text-lg" />
                <Button
                  onClick={() => copyToClipboard(referralCode, "code")}
                  variant="outline"
                >
                  {copiedCode ? "Copied!" : <Copy className="h-4 w-4" />}
                </Button>
              </div>

              <div className="flex gap-2">
                <Input value={referralLink} readOnly className="text-sm" />
                <Button
                  onClick={() => copyToClipboard(referralLink, "link")}
                  variant="outline"
                >
                  {copiedLink ? "Copied!" : <Copy className="h-4 w-4" />}
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Share on Social Media</CardTitle>
              <CardDescription>
                One click to share on your favorite platform
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                onClick={() => shareOnSocial("linkedin")}
                className="w-full justify-start gap-2"
                variant="outline"
              >
                <Linkedin className="h-5 w-5 text-blue-600" />
                Share on LinkedIn
              </Button>

              <Button
                onClick={() => shareOnSocial("twitter")}
                className="w-full justify-start gap-2"
                variant="outline"
              >
                <Twitter className="h-5 w-5 text-sky-500" />
                Share on Twitter
              </Button>

              <Button
                onClick={() => shareOnSocial("facebook")}
                className="w-full justify-start gap-2"
                variant="outline"
              >
                <Facebook className="h-5 w-5 text-blue-700" />
                Share on Facebook
              </Button>

              <Button
                onClick={() => {
                  if (!shareTemplates) return;
                  const template = shareTemplates.templates.email;
                  window.location.href = `mailto:?subject=${encodeURIComponent(
                    template.subject
                  )}&body=${encodeURIComponent(template.body)}`;
                }}
                className="w-full justify-start gap-2"
                variant="outline"
              >
                <Mail className="h-5 w-5" />
                Share via Email
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Leaderboard Tab */}
        <TabsContent value="leaderboard" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-yellow-500" />
                Top Referrers
              </CardTitle>
              <CardDescription>See who's leading the referral race</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {leaderboardData?.leaderboard.map((entry, index) => (
                  <div
                    key={entry.userId}
                    className="flex items-center justify-between p-3 rounded-lg border"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex items-center justify-center w-8 h-8 rounded-full font-bold ${
                          index === 0
                            ? "bg-yellow-500 text-white"
                            : index === 1
                            ? "bg-gray-400 text-white"
                            : index === 2
                            ? "bg-orange-600 text-white"
                            : "bg-muted"
                        }`}
                      >
                        {index + 1}
                      </div>
                      <div>
                        <div className="font-medium">User #{entry.userId}</div>
                        <div className="text-sm text-muted-foreground">
                          {entry.referralCount} successful referrals
                        </div>
                      </div>
                    </div>
                    <Badge variant="secondary">
                      €{(entry.totalEarnings / 100).toFixed(2)} earned
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Rewards Tab */}
        <TabsContent value="rewards" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Referral Rewards</CardTitle>
              <CardDescription>Track your earnings and benefits</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-lg bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800">
                  <div>
                    <div className="font-semibold text-green-900 dark:text-green-100">
                      Referrer Reward
                    </div>
                    <div className="text-sm text-green-700 dark:text-green-300">
                      1 month Professional plan free (€29.90 value)
                    </div>
                  </div>
                  <Gift className="h-8 w-8 text-green-600" />
                </div>

                <div className="flex items-center justify-between p-4 rounded-lg bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800">
                  <div>
                    <div className="font-semibold text-blue-900 dark:text-blue-100">
                      Friend Reward
                    </div>
                    <div className="text-sm text-blue-700 dark:text-blue-300">
                      50% off first month for your referrals
                    </div>
                  </div>
                  <Share2 className="h-8 w-8 text-blue-600" />
                </div>

                <div className="mt-6 p-4 rounded-lg bg-muted">
                  <h3 className="font-semibold mb-2">How it works</h3>
                  <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
                    <li>Share your unique referral code or link</li>
                    <li>Your friend signs up and gets 50% off their first month</li>
                    <li>When they subscribe, you get 1 month free automatically</li>
                    <li>No limit on referrals - invite as many friends as you want!</li>
                  </ol>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
