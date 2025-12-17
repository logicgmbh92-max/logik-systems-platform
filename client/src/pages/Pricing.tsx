import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check, Sparkles, Building2, Crown, Rocket } from "lucide-react";
import { useLocation } from "wouter";

const tiers = [
  {
    name: "Starter",
    icon: Rocket,
    price: "299",
    period: "month",
    annualPrice: "2,990",
    description: "Perfect for startups and small businesses beginning their EU AI Act compliance journey.",
    features: [
      "Up to 5 AI Systems",
      "Automatic Risk Classification",
      "Daily Monitoring",
      "Standard Documentation",
      "Email Support (48h Response)",
      "Compliance Dashboard",
      "Monthly Reports",
    ],
    cta: "Start Free Trial",
    popular: false,
  },
  {
    name: "Professional",
    icon: Sparkles,
    price: "799",
    period: "month",
    annualPrice: "7,990",
    description: "Ideal for growing companies with multiple AI systems and advanced requirements.",
    features: [
      "Up to 25 AI Systems",
      "Real-time Monitoring (24/7)",
      "Advanced Documentation",
      "Priority Support (12h Response)",
      "Analytics Dashboard",
      "API Access (10,000 Calls/Month)",
      "Audit-Ready Export",
      "Dedicated Onboarding",
    ],
    cta: "Start Free Trial",
    popular: true,
  },
  {
    name: "Enterprise",
    icon: Building2,
    price: "2,499",
    period: "month",
    annualPrice: "24,990",
    description: "For large organizations with extensive AI portfolios and highest compliance requirements.",
    features: [
      "Up to 100 AI Systems",
      "Custom Risk Classification",
      "Predictive Alerts & Monitoring",
      "Premium Support (4h SLA, 24/7)",
      "Advanced Analytics & Custom Dashboards",
      "Unlimited API Access",
      "Multi-Tenant Management",
      "SSO & Advanced Security",
      "Dedicated Customer Success Manager",
      "Quarterly Compliance Reviews",
    ],
    cta: "Contact Sales",
    popular: false,
  },
  {
    name: "Ultimate",
    icon: Crown,
    price: "7,999",
    period: "month",
    annualPrice: "79,990",
    description: "Tailored solution for corporations, banks, and regulated industries with highest demands.",
    features: [
      "Unlimited AI Systems",
      "White-Label Solution Available",
      "AI-powered Compliance Assistant",
      "24/7 Premium Support (1h SLA)",
      "Dedicated Compliance Team (3-5 People)",
      "Custom Development & Features",
      "On-Premise Deployment Option",
      "Multi-Region Support",
      "Monthly Executive Reviews",
      "Training & Workshops",
      "Legal Advisory Support",
      "Regulatory Update Service",
    ],
    cta: "Request Demo",
    popular: false,
  },
];

export default function Pricing() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold">L</div>
            <span className="font-bold text-xl">LOGIK SYSTEMS</span>
          </div>
          <nav className="hidden md:flex items-center gap-6">
            <a href="/#features" className="text-sm font-medium hover:text-primary transition-colors">
              Features
            </a>
            <a href="/pricing" className="text-sm font-medium hover:text-primary transition-colors">
              Pricing
            </a>
            <a href="/#about" className="text-sm font-medium hover:text-primary transition-colors">
              About
            </a>
            <Button onClick={() => setLocation("/dashboard")}>Get Started</Button>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container py-24 space-y-8 text-center">
        <Badge variant="outline" className="mx-auto">
          💎 Premium EU AI Act Compliance
        </Badge>
        <h1 className="text-5xl md:text-6xl font-bold tracking-tight">
          Transparent Pricing.
          <br />
          <span className="text-primary">Maximum Value.</span>
        </h1>
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
          Choose the package that fits your company size. All packages include automatic risk classification, real-time monitoring, and audit-ready documentation.
        </p>
      </section>

      {/* Pricing Cards */}
      <section className="container pb-24">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {tiers.map((tier) => {
            const Icon = tier.icon;
            return (
              <Card key={tier.name} className={`relative flex flex-col ${tier.popular ? "border-primary shadow-lg scale-105" : ""}`}>
                {tier.popular && (
                  <Badge className="absolute -top-3 left-1/2 -translate-x-1/2" variant="default">
                    ⭐ Most Popular
                  </Badge>
                )}
                <CardHeader>
                  <div className="flex items-center gap-2 mb-2">
                    <Icon className="h-6 w-6 text-primary" />
                    <CardTitle>{tier.name}</CardTitle>
                  </div>
                  <CardDescription className="min-h-[60px]">{tier.description}</CardDescription>
                  <div className="pt-4">
                    <div className="flex items-baseline gap-1">
                      {tier.price !== "Custom" && <span className="text-3xl font-bold">€</span>}
                      <span className="text-4xl font-bold">{tier.price}</span>
                      {tier.period && <span className="text-muted-foreground">/{tier.period}</span>}
                    </div>
                    {tier.price !== "Custom" && <p className="text-sm text-muted-foreground mt-1">€{parseInt(tier.price.replace(",", "")) * 12}/year when billed annually</p>}
                  </div>
                </CardHeader>
                <CardContent className="flex-1">
                  <ul className="space-y-3">
                    {tier.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2">
                        <Check className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
                <CardFooter>
                  <Button className="w-full" variant={tier.popular ? "default" : "outline"} onClick={() => setLocation("/dashboard")}>
                    {tier.cta}
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Value Proposition */}
      <section className="container pb-24">
        <h2 className="text-3xl font-bold text-center mb-12">Why LOGIK SYSTEMS?</h2>
        <div className="grid md:grid-cols-4 gap-8">
          <Card>
            <CardHeader>
              <CardTitle className="text-4xl font-bold text-primary">€35M</CardTitle>
              <CardDescription>Maximum EU AI Act Fine</CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-4xl font-bold text-primary">48h</CardTitle>
              <CardDescription>Implementation Time</CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-4xl font-bold text-primary">100%</CardTitle>
              <CardDescription>Compliance Guarantee</CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-4xl font-bold text-primary">500+</CardTitle>
              <CardDescription>Satisfied Companies</CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* FAQ */}
      <section className="container pb-24">
        <h2 className="text-3xl font-bold text-center mb-12">Frequently Asked Questions</h2>
        <div className="max-w-3xl mx-auto space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">💰 Is there a free trial?</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Yes! For Starter and Professional packages, we offer a 14-day free trial. For Enterprise and Ultimate packages, we offer personalized demos and proof-of-concept projects.
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">📊 What if I have more AI systems?</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">You can add additional AI systems for €499/system/month or upgrade to a higher package. We're happy to advise you on the optimal package selection.</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">🔒 How secure is my data?</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                All data is stored in EU data centers and is ISO 27001 and GDPR compliant. Enterprise and Ultimate customers can also choose on-premise deployments.
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">💳 What payment methods do you accept?</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <p className="text-muted-foreground">We accept multiple payment methods:</p>
                <ul className="text-muted-foreground space-y-2 list-disc list-inside">
                  <li><strong>Credit Card</strong> - Instant activation via Stripe</li>
                  <li><strong>Bank Transfer</strong> - IBAN: BE09 9057 8667 5057 (Wise)</li>
                  <li><strong>SEPA Direct Debit</strong> - Available from Professional package</li>
                  <li><strong>Invoice Payment</strong> - Available from Enterprise package</li>
                </ul>
                <p className="text-sm text-primary font-semibold">
                  🎉 Get 20% discount with annual payment!
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-muted/50">
        <div className="container py-12">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold">L</div>
                <span className="font-bold">LOGIK SYSTEMS</span>
              </div>
              <p className="text-sm text-muted-foreground">EU AI Act Compliance Platform</p>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Product</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <a href="/#features" className="hover:text-foreground transition-colors">
                    Features
                  </a>
                </li>
                <li>
                  <a href="/pricing" className="hover:text-foreground transition-colors">
                    Pricing
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-foreground transition-colors">
                    API
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Company</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <a href="#" className="hover:text-foreground transition-colors">
                    About
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-foreground transition-colors">
                    Contact
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">Legal</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <a href="#" className="hover:text-foreground transition-colors">
                    Privacy
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-foreground transition-colors">
                    Terms
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t text-center text-sm text-muted-foreground">© 2025 LOGIK SYSTEMS GMBH. All rights reserved.</div>
        </div>
      </footer>
    </div>
  );
}
