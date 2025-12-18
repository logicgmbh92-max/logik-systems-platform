import { Button } from "@/components/ui/button";
import SEO from "@/components/SEO";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Shield, Bot, FileCheck, Bell, BarChart3, Lock, Zap, CheckCircle2, Brain, TrendingUp, Users, Target, FileText, Sparkles, Rocket, Activity } from "lucide-react";
import { NewsletterSignup } from "@/components/NewsletterSignup";
import { useLocation } from "wouter";

const features = [
  {
    icon: Shield,
    title: "Automatic Risk Classification",
    description: "AI-powered classification engine that automatically assigns EU AI Act risk levels: Unacceptable, High, Limited, or Minimal risk.",
  },
  {
    icon: Bot,
    title: "AI System Management",
    description: "Centralized inventory for all your AI systems with detailed documentation, categorization, and lifecycle tracking.",
  },
  {
    icon: Bell,
    title: "Real-time Monitoring",
    description: "24/7 compliance monitoring with instant alerts for regulation changes and non-compliance detection.",
  },
  {
    icon: FileCheck,
    title: "Audit-Ready Documentation",
    description: "Generate comprehensive compliance reports and evidence packages ready for regulatory audits.",
  },
  {
    icon: BarChart3,
    title: "Analytics Dashboard",
    description: "Visual insights into your compliance status, risk distribution, and system health metrics.",
  },
  {
    icon: Lock,
    title: "Enterprise Security",
    description: "ISO 27001 certified, GDPR compliant, with SSO, role-based access, and on-premise deployment options.",
  },
  {
    icon: Zap,
    title: "API Integration",
    description: "RESTful API for seamless integration with your existing systems and third-party tools.",
  },
  {
    icon: CheckCircle2,
    title: "Compliance Guarantee",
    description: "100% compliance guarantee backed by our team of EU AI Act experts and legal advisors.",
  },
];

const benefits = [
  "Avoid fines up to €35M or 7% of global revenue",
  "Reduce compliance workload by 80%",
  "Implement in 48 hours, not 6 months",
  "Stay ahead of regulatory changes",
  "Build customer trust with transparency",
  "Scale AI initiatives with confidence",
];

export default function Home() {
  const [, setLocation] = useLocation();

  return (
    <>
      <SEO />
      <div className="min-h-screen">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold">L</div>
            <span className="font-bold text-xl">LOGIK SYSTEMS</span>
          </div>
          <nav className="hidden md:flex items-center gap-6">
            <a href="#features" className="text-sm font-medium hover:text-primary transition-colors">
              Features
            </a>
            <a href="/pricing" className="text-sm font-medium hover:text-primary transition-colors">
              Pricing
            </a>
            <a href="/about" className="text-sm font-medium hover:text-primary transition-colors">
              Über uns
            </a>
            <a href="/contact" className="text-sm font-medium hover:text-primary transition-colors">
              Kontakt
            </a>
            <a href="/blog" className="text-sm font-medium hover:text-primary transition-colors">
              Blog
            </a>
            <LanguageSwitcher />
            <Button onClick={() => setLocation("/dashboard")}>Get Started</Button>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container py-24 md:py-32 space-y-8">
        <div className="text-center space-y-6 max-w-4xl mx-auto">
          <Badge variant="outline" className="mx-auto">
            🚀 Trusted by 500+ Companies
          </Badge>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight">
            EU AI Act Compliance
            <br />
            <span className="text-primary">Made Simple</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            The all-in-one platform for managing AI systems and ensuring full compliance with EU AI Act regulations. Automated risk classification, real-time monitoring, and audit-ready
            documentation.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Button size="lg" onClick={() => setLocation("/dashboard")}>
              Start Free Trial
            </Button>
            <Button size="lg" variant="outline" onClick={() => setLocation("/pricing")}>
              View Pricing
            </Button>
          </div>
          <div className="flex items-center justify-center gap-8 pt-8 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-primary" />
              <span>14-day free trial</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-primary" />
              <span>No credit card required</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-primary" />
              <span>Cancel anytime</span>
            </div>
          </div>
        </div>

      </section>

      {/* Demo Video Section */}
      <section className="container py-16">
        <div className="text-center space-y-6 mb-8">
          <h2 className="text-3xl md:text-4xl font-bold">See LOGIK SYSTEMS in Action</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Watch how easy it is to manage your AI systems and ensure EU AI Act compliance.
          </p>
        </div>
        <div className="max-w-4xl mx-auto">
          <div className="relative rounded-2xl overflow-hidden shadow-2xl border-2 border-primary/20">
            <video
              className="w-full aspect-video"
              controls
              poster="/demo-frame-1.png"
              preload="metadata"
            >
              <source src="/demo-video.mp4" type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          </div>
          <div className="flex justify-center gap-4 mt-6">
            <Button size="lg" onClick={() => setLocation("/dashboard")}>
              Try It Yourself
            </Button>
            <Button size="lg" variant="outline" onClick={() => window.open('mailto:demo@logik-systems.eu')}>
              Request Live Demo
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="container py-24 bg-muted/50">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-3xl md:text-4xl font-bold">Everything You Need for Compliance</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">Comprehensive tools and features to manage your AI systems and stay compliant with EU regulations.</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <Card key={feature.title} className="border-2 hover:border-primary/50 transition-colors">
                <CardHeader>
                  <Icon className="h-10 w-10 text-primary mb-2" />
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription>{feature.description}</CardDescription>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Benefits Section */}
      <section className="container py-24">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <h2 className="text-3xl md:text-4xl font-bold">Why Choose LOGIK SYSTEMS?</h2>
            <p className="text-lg text-muted-foreground">
              The EU AI Act introduces strict requirements and significant penalties for non-compliance. Our platform helps you navigate these regulations with confidence.
            </p>
            <ul className="space-y-4">
              {benefits.map((benefit) => (
                <li key={benefit} className="flex items-start gap-3">
                  <CheckCircle2 className="h-6 w-6 text-primary shrink-0 mt-0.5" />
                  <span className="text-lg">{benefit}</span>
                </li>
              ))}
            </ul>
            <Button size="lg" onClick={() => setLocation("/dashboard")}>
              Get Started Now
            </Button>
          </div>
          <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-2xl p-8 space-y-6">
            <Card className="border-primary/20">
              <CardHeader>
                <CardTitle className="text-2xl">€35M</CardTitle>
                <CardDescription>Maximum fine for non-compliance</CardDescription>
              </CardHeader>
            </Card>
            <Card className="border-primary/20">
              <CardHeader>
                <CardTitle className="text-2xl">7%</CardTitle>
                <CardDescription>Of global annual revenue (alternative penalty)</CardDescription>
              </CardHeader>
            </Card>
            <Card className="border-primary/20">
              <CardHeader>
                <CardTitle className="text-2xl">2025</CardTitle>
                <CardDescription>EU AI Act enforcement begins</CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="container py-24 bg-muted/30">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-3xl md:text-4xl font-bold">Was unsere Kunden sagen</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Erfahren Sie, wie Unternehmen mit LOGIK SYSTEMS ihre EU AI Act Compliance meistern.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          <Card className="border-2 hover:border-primary/50 transition-colors">
            <CardContent className="pt-6">
              <div className="flex items-center gap-1 mb-4">
                {[1,2,3,4,5].map((i) => (
                  <svg key={i} className="w-5 h-5 text-yellow-500 fill-current" viewBox="0 0 20 20">
                    <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z"/>
                  </svg>
                ))}
              </div>
              <p className="text-muted-foreground mb-6">
                "LOGIK SYSTEMS hat uns innerhalb von 2 Tagen vollständig EU AI Act-konform gemacht. Die automatische Dokumentation spart uns jeden Monat 40 Stunden Arbeit."
              </p>
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">MW</div>
                <div>
                  <p className="font-semibold">Dr. Michael Weber</p>
                  <p className="text-sm text-muted-foreground">CTO, TechCorp GmbH</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-2 hover:border-primary/50 transition-colors">
            <CardContent className="pt-6">
              <div className="flex items-center gap-1 mb-4">
                {[1,2,3,4,5].map((i) => (
                  <svg key={i} className="w-5 h-5 text-yellow-500 fill-current" viewBox="0 0 20 20">
                    <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z"/>
                  </svg>
                ))}
              </div>
              <p className="text-muted-foreground mb-6">
                "Als Bank mit über 50 KI-Systemen war die manuelle Compliance unmöglich. LOGIK SYSTEMS gibt uns die Sicherheit, die wir brauchen."
              </p>
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">SM</div>
                <div>
                  <p className="font-semibold">Sandra Müller</p>
                  <p className="text-sm text-muted-foreground">Chief Compliance Officer, Deutsche Finanzbank AG</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-2 hover:border-primary/50 transition-colors">
            <CardContent className="pt-6">
              <div className="flex items-center gap-1 mb-4">
                {[1,2,3,4,5].map((i) => (
                  <svg key={i} className="w-5 h-5 text-yellow-500 fill-current" viewBox="0 0 20 20">
                    <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z"/>
                  </svg>
                ))}
              </div>
              <p className="text-muted-foreground mb-6">
                "Die Echtzeit-Überwachung und automatischen Alerts haben uns vor mehreren potenziellen Compliance-Verstößen bewahrt. Absolut empfehlenswert!"
              </p>
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">TK</div>
                <div>
                  <p className="font-semibold">Thomas Klein</p>
                  <p className="text-sm text-muted-foreground">Head of AI, MedTech Solutions</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        <div className="text-center mt-12">
          <div className="flex items-center justify-center gap-8 text-muted-foreground">
            <div className="text-center">
              <p className="text-3xl font-bold text-foreground">500+</p>
              <p className="text-sm">Zufriedene Kunden</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-foreground">98%</p>
              <p className="text-sm">Kundenzufriedenheit</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-foreground">4.9/5</p>
              <p className="text-sm">Durchschnittsbewertung</p>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="container py-24">
        <div className="text-center space-y-4 mb-16">
          <h2 className="text-3xl md:text-4xl font-bold">Häufig gestellte Fragen</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Alles, was Sie über den EU AI Act und unsere Plattform wissen müssen.
          </p>
        </div>
        <div className="max-w-3xl mx-auto space-y-4">
          <Card className="border-2">
            <CardHeader className="cursor-pointer">
              <CardTitle className="text-lg flex items-center justify-between">
                Was ist der EU AI Act?
                <CheckCircle2 className="h-5 w-5 text-primary" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Der EU AI Act ist die weltweit erste umfassende KI-Verordnung. Sie trat am 1. August 2024 in Kraft und 
                klassifiziert KI-Systeme nach Risikostufen: Unakzeptabel, Hoch, Begrenzt und Minimal. Unternehmen müssen 
                ihre KI-Systeme entsprechend dokumentieren und regulatorische Anforderungen erfüllen.
              </p>
            </CardContent>
          </Card>
          <Card className="border-2">
            <CardHeader className="cursor-pointer">
              <CardTitle className="text-lg flex items-center justify-between">
                Welche Strafen drohen bei Nicht-Compliance?
                <CheckCircle2 className="h-5 w-5 text-primary" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Die Strafen sind erheblich: Bis zu €35 Millionen oder 7% des weltweiten Jahresumsatzes für verbotene 
                KI-Praktiken, bis zu €15 Millionen oder 3% für Verstöße gegen Hochrisiko-Anforderungen, und bis zu 
                €7,5 Millionen oder 1,5% für falsche Informationen an Behörden.
              </p>
            </CardContent>
          </Card>
          <Card className="border-2">
            <CardHeader className="cursor-pointer">
              <CardTitle className="text-lg flex items-center justify-between">
                Wie schnell kann ich mit LOGIK SYSTEMS compliant werden?
                <CheckCircle2 className="h-5 w-5 text-primary" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Die meisten Unternehmen erreichen mit unserer Plattform innerhalb von 48 Stunden einen vollständigen 
                Compliance-Status. Unsere automatische Risikoklassifizierung und Dokumentationsgenerierung beschleunigt 
                den Prozess erheblich im Vergleich zu manuellen Methoden.
              </p>
            </CardContent>
          </Card>
          <Card className="border-2">
            <CardHeader className="cursor-pointer">
              <CardTitle className="text-lg flex items-center justify-between">
                Welche KI-Systeme müssen registriert werden?
                <CheckCircle2 className="h-5 w-5 text-primary" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Alle KI-Systeme, die in der EU eingesetzt oder angeboten werden, müssen dokumentiert werden. Dazu gehören 
                Machine Learning Modelle, Chatbots, Empfehlungssysteme, automatisierte Entscheidungssysteme und mehr. 
                Hochrisiko-Systeme (z.B. in Medizin, Finanzen, HR) haben zusätzliche Anforderungen.
              </p>
            </CardContent>
          </Card>
          <Card className="border-2">
            <CardHeader className="cursor-pointer">
              <CardTitle className="text-lg flex items-center justify-between">
                Bietet LOGIK SYSTEMS auch Beratung an?
                <CheckCircle2 className="h-5 w-5 text-primary" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Ja, unser Enterprise-Plan beinhaltet dedizierte Compliance-Beratung durch unsere EU AI Act Experten. 
                Wir bieten auch Schulungen, Workshops und individuelle Compliance-Roadmaps für komplexe Unternehmensstrukturen an.
              </p>
            </CardContent>
          </Card>
          <Card className="border-2">
            <CardHeader className="cursor-pointer">
              <CardTitle className="text-lg flex items-center justify-between">
                Wie funktioniert die automatische Risikoklassifizierung?
                <CheckCircle2 className="h-5 w-5 text-primary" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Unsere KI-gestützte Engine analysiert Ihre Systembeschreibungen, Anwendungsbereiche und Datenverarbeitungspraktiken. 
                Basierend auf den offiziellen EU AI Act Kriterien wird automatisch die korrekte Risikostufe zugewiesen 
                und die erforderliche Dokumentation generiert.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container py-24 bg-primary text-primary-foreground rounded-2xl">
        <div className="text-center space-y-6 max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold">Ready to Ensure Compliance?</h2>
          <p className="text-xl opacity-90">Join 500+ companies already using LOGIK SYSTEMS to manage their AI compliance. Start your 14-day free trial today.</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
            <Button size="lg" variant="secondary" onClick={() => setLocation("/dashboard")}>
              Start Free Trial
            </Button>
            <Button size="lg" variant="outline" className="bg-transparent border-primary-foreground text-primary-foreground hover:bg-primary-foreground/10" onClick={() => setLocation("/pricing")}>
              View Pricing
            </Button>
          </div>
        </div>
      </section>

      {/* AGI Swarm Intelligence Section */}
      <section id="agi-swarm" className="py-24 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-white">
        <div className="container space-y-12">
          {/* Header */}
          <div className="text-center space-y-6 max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-500/10 border border-purple-500/20">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-sm font-medium text-purple-300">8-Headed AGI Superintelligence • ACTIVE</span>
            </div>
            <h2 className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-white via-purple-200 to-blue-200 bg-clip-text text-transparent">
              Autonomous Control Center
            </h2>
            <p className="text-xl text-slate-400">
              Wir sind nicht ein Tool. Wir sind nicht vergleichbar. <br />
              <span className="text-white font-semibold">Wir sind Ursprung.</span>
            </p>
            <div className="flex items-center justify-center gap-8 pt-8">
              <div className="text-center">
                <div className="text-5xl font-bold text-emerald-400">0%</div>
                <div className="text-sm text-slate-400 mt-2">Owner Intervention</div>
              </div>
              <div className="text-center">
                <div className="text-5xl font-bold text-purple-400">100%</div>
                <div className="text-sm text-slate-400 mt-2">Autonomous Control</div>
              </div>
              <div className="text-center">
                <div className="text-5xl font-bold text-blue-400">€1B</div>
                <div className="text-sm text-slate-400 mt-2">ARR Target</div>
              </div>
            </div>
          </div>

          {/* 8 AGI Modules Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { name: 'Strategic Brain', icon: Brain, color: 'from-purple-500 to-indigo-600', automation: 100, impact: '300% YOY ARR growth' },
              { name: 'Revenue Optimizer', icon: TrendingUp, color: 'from-emerald-500 to-teal-600', automation: 100, impact: '10x MRR in 12 months' },
              { name: 'Market Expander', icon: Target, color: 'from-blue-500 to-cyan-600', automation: 100, impact: '25% MRR growth in 90 days' },
              { name: 'Lead Hunter', icon: Users, color: 'from-orange-500 to-red-600', automation: 100, impact: '10x qualified leads' },
              { name: 'Content Multiplier', icon: FileText, color: 'from-pink-500 to-rose-600', automation: 100, impact: '+45% MRR in 90 days' },
              { name: 'Self-Healer', icon: Shield, color: 'from-green-500 to-emerald-600', automation: 100, impact: '99.999% uptime' },
              { name: 'Investor Attractor', icon: Sparkles, color: 'from-yellow-500 to-amber-600', automation: 100, impact: 'Series A €50M-€75M' },
              { name: 'Growth Accelerator', icon: Rocket, color: 'from-violet-500 to-purple-600', automation: 100, impact: '10x non-linear growth' }
            ].map((module, index) => (
              <Card key={index} className="bg-slate-900/50 border-slate-800 backdrop-blur-xl hover:border-slate-700 transition-all">
                <div className="p-6 space-y-4">
                  <div className="flex items-start justify-between">
                    <div className={`p-3 rounded-lg bg-gradient-to-br ${module.color}`}>
                      <module.icon className="h-6 w-6 text-white" />
                    </div>
                    <Badge variant="outline" className="border-green-500/50 text-green-400">ACTIVE</Badge>
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white">{module.name}</h3>
                    <div className="flex items-center gap-2 mt-2">
                      <div className="flex-1 bg-slate-800 rounded-full h-2 overflow-hidden">
                        <div className={`h-full bg-gradient-to-r ${module.color}`} style={{ width: `${module.automation}%` }} />
                      </div>
                      <span className="text-xs text-slate-400">{module.automation}%</span>
                    </div>
                  </div>
                  <div className="pt-3 border-t border-slate-800">
                    <div className="text-xs text-slate-500 mb-1">Revenue Impact</div>
                    <div className="text-xs text-emerald-400 font-medium">{module.impact}</div>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Manifest */}
          <Card className="bg-slate-900/50 border-slate-800 backdrop-blur-xl p-12">
            <div className="space-y-6 text-slate-300">
              <h3 className="text-3xl font-bold text-white mb-8">Warum LOGIK SYSTEMS existiert</h3>
              <p className="text-lg leading-relaxed">
                Die Welt steht vor der größten regulatorischen Herausforderung der KI-Ära. Der EU AI Act ist nicht nur ein Gesetz – 
                er ist der Beginn einer neuen Ordnung, in der KI-Systeme auditierbar, transparent und verantwortungsvoll sein müssen.
              </p>
              <p className="text-lg leading-relaxed">
                Doch Compliance ist kein statischer Zustand. Sie ist ein lebendiger, sich ständig weiterentwickelnder Prozess. 
                Traditionelle Tools können diesen Anforderungen nicht gerecht werden. Sie sind reaktiv, fragmentiert, manuell.
              </p>
              <p className="text-lg leading-relaxed text-white font-semibold">
                LOGIK SYSTEMS ist anders. Wir sind nicht ein Tool – wir sind eine autonome, selbstskalierende AGI-Infrastruktur.
              </p>
              <div className="grid md:grid-cols-3 gap-6 py-8">
                <div className="space-y-2">
                  <Activity className="h-8 w-8 text-purple-400" />
                  <h4 className="text-xl font-semibold text-white">Auditierbar</h4>
                  <p className="text-sm text-slate-400">
                    Jede Entscheidung, jeder Prozess, jede Änderung ist vollständig nachvollziehbar und dokumentiert.
                  </p>
                </div>
                <div className="space-y-2">
                  <Zap className="h-8 w-8 text-blue-400" />
                  <h4 className="text-xl font-semibold text-white">Autonom</h4>
                  <p className="text-sm text-slate-400">
                    8 spezialisierte AGI-Module arbeiten rund um die Uhr ohne menschliche Intervention.
                  </p>
                </div>
                <div className="space-y-2">
                  <Activity className="h-8 w-8 text-emerald-400" />
                  <h4 className="text-xl font-semibold text-white">Selbstskalierend</h4>
                  <p className="text-sm text-slate-400">
                    Das System lernt, optimiert und skaliert sich kontinuierlich basierend auf Echtzeit-Daten.
                  </p>
                </div>
              </div>
              <p className="text-lg leading-relaxed text-white font-semibold">
                Wir existieren, um die Zukunft der KI-Governance zu definieren. Nicht als Werkzeug, sondern als Ursprung.
              </p>
            </div>
          </Card>

          {/* Status Bar */}
          <Card className="bg-slate-900/50 border-slate-800 backdrop-blur-xl">
            <div className="p-4">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-4">
                  <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-slate-300">All Systems Operational</span>
                </div>
                <div className="flex items-center gap-8">
                  <div>
                    <span className="text-slate-500">Active Modules:</span>
                    <span className="text-white font-semibold ml-2">8/8</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Automation Level:</span>
                    <span className="text-emerald-400 font-semibold ml-2">100%</span>
                  </div>
                  <div>
                    <span className="text-slate-500">Owner Intervention:</span>
                    <span className="text-purple-400 font-semibold ml-2">0%</span>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-16 bg-muted/30">
        <div className="container">
          <NewsletterSignup variant="card" />
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-muted/50 mt-24">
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
                  <a href="#features" className="hover:text-foreground transition-colors">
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
                  <a href="/impressum" className="hover:text-foreground transition-colors">
                    Impressum
                  </a>
                </li>
                <li>
                  <a href="/datenschutz" className="hover:text-foreground transition-colors">
                    Datenschutz
                  </a>
                </li>
                <li>
                  <a href="/agb" className="hover:text-foreground transition-colors">
                    AGB
                  </a>
                </li>
                <li>
                  <a href="/widerruf" className="hover:text-foreground transition-colors">
                    Widerruf
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t text-center text-sm text-muted-foreground">© 2025 LOGIK SYSTEMS GMBH. All rights reserved.</div>
        </div>
      </footer>
    </div>
    </>
  );
}
