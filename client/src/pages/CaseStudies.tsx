import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Building2, TrendingUp, Clock, Shield, CheckCircle2, Quote } from "lucide-react";
import { useLocation } from "wouter";

const caseStudies = [
  {
    id: "deutsche-finanzbank",
    company: "Deutsche Finanzbank AG",
    industry: "Finanzdienstleistungen",
    logo: "DFB",
    challenge: "Als eine der größten Banken Deutschlands mit über 50 KI-Systemen im Einsatz stand die Deutsche Finanzbank vor der Herausforderung, alle Systeme innerhalb kurzer Zeit EU AI Act-konform zu dokumentieren.",
    solution: "Implementierung von LOGIK SYSTEMS zur automatischen Erfassung und Klassifizierung aller KI-Systeme. Integration mit bestehenden IT-Asset-Management-Systemen.",
    results: [
      { metric: "50+", label: "KI-Systeme dokumentiert" },
      { metric: "3 Tage", label: "bis zur vollständigen Compliance" },
      { metric: "85%", label: "Zeitersparnis vs. manuell" },
      { metric: "€2.5M", label: "vermiedene Compliance-Kosten" }
    ],
    quote: "LOGIK SYSTEMS hat uns ermöglicht, in Rekordzeit compliant zu werden. Die automatische Dokumentation ist ein Game-Changer.",
    author: "Sandra Müller",
    role: "Chief Compliance Officer",
    color: "blue"
  },
  {
    id: "medtech-solutions",
    company: "MedTech Solutions GmbH",
    industry: "Medizintechnik",
    logo: "MTS",
    challenge: "Als Hersteller von KI-gestützten Diagnosegeräten unterliegt MedTech Solutions den strengsten Hochrisiko-Anforderungen des EU AI Act.",
    solution: "Vollständige Compliance-Dokumentation für alle Hochrisiko-KI-Systeme, inklusive technischer Dokumentation, Risikomanagement und Konformitätsbewertung.",
    results: [
      { metric: "12", label: "Hochrisiko-Systeme zertifiziert" },
      { metric: "100%", label: "Audit-Erfolgsrate" },
      { metric: "40h/Monat", label: "eingesparte Arbeitszeit" },
      { metric: "0", label: "Compliance-Verstöße" }
    ],
    quote: "Die Echtzeit-Überwachung und automatischen Alerts haben uns vor mehreren potenziellen Compliance-Verstößen bewahrt.",
    author: "Thomas Klein",
    role: "Head of AI",
    color: "green"
  },
  {
    id: "techcorp",
    company: "TechCorp GmbH",
    industry: "Software & Technologie",
    logo: "TC",
    challenge: "TechCorp entwickelt KI-Lösungen für Unternehmenskunden und musste sicherstellen, dass alle Produkte den EU AI Act Anforderungen entsprechen.",
    solution: "Integration von LOGIK SYSTEMS in den Entwicklungsprozess für kontinuierliche Compliance-Überwachung bei neuen KI-Features.",
    results: [
      { metric: "25+", label: "KI-Produkte compliant" },
      { metric: "48h", label: "Onboarding-Zeit" },
      { metric: "90%", label: "schnellere Audits" },
      { metric: "€500K", label: "jährliche Einsparungen" }
    ],
    quote: "LOGIK SYSTEMS hat uns innerhalb von 2 Tagen vollständig EU AI Act-konform gemacht. Die automatische Dokumentation spart uns jeden Monat 40 Stunden Arbeit.",
    author: "Dr. Michael Weber",
    role: "CTO",
    color: "purple"
  },
  {
    id: "automotive-ai",
    company: "Automotive AI Systems",
    industry: "Automobilindustrie",
    logo: "AAS",
    challenge: "Als Zulieferer für autonome Fahrzeugkomponenten musste Automotive AI Systems höchste Sicherheitsstandards und EU AI Act Compliance nachweisen.",
    solution: "Umfassende Risikobewertung und Dokumentation aller KI-Komponenten, Integration mit ISO 26262 Prozessen.",
    results: [
      { metric: "8", label: "Sicherheitskritische Systeme" },
      { metric: "ISO 26262", label: "Integration erreicht" },
      { metric: "6 Monate", label: "früher compliant" },
      { metric: "3", label: "neue OEM-Verträge" }
    ],
    quote: "Die Kombination aus EU AI Act Compliance und ISO 26262 Integration hat uns einen entscheidenden Wettbewerbsvorteil verschafft.",
    author: "Dr. Anna Schmidt",
    role: "VP Engineering",
    color: "orange"
  }
];

export default function CaseStudies() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setLocation("/")}>
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold">L</div>
            <span className="font-bold text-xl">LOGIK SYSTEMS</span>
          </div>
          <nav className="hidden md:flex items-center gap-6">
            <a href="/#features" className="text-sm font-medium hover:text-primary transition-colors">Features</a>
            <a href="/pricing" className="text-sm font-medium hover:text-primary transition-colors">Pricing</a>
            <a href="/case-studies" className="text-sm font-medium text-primary">Case Studies</a>
            <Button onClick={() => setLocation("/dashboard")}>Get Started</Button>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="container py-24 md:py-32">
        <div className="text-center space-y-6 max-w-4xl mx-auto">
          <Badge variant="outline" className="mx-auto">
            <Building2 className="h-4 w-4 mr-2" />
            Erfolgsgeschichten
          </Badge>
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight">
            Case Studies
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Erfahren Sie, wie führende Unternehmen mit LOGIK SYSTEMS ihre EU AI Act Compliance 
            erfolgreich umgesetzt haben.
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="container pb-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
          <div className="text-center">
            <p className="text-4xl font-bold text-primary">500+</p>
            <p className="text-muted-foreground">Unternehmen</p>
          </div>
          <div className="text-center">
            <p className="text-4xl font-bold text-primary">10.000+</p>
            <p className="text-muted-foreground">KI-Systeme</p>
          </div>
          <div className="text-center">
            <p className="text-4xl font-bold text-primary">98%</p>
            <p className="text-muted-foreground">Erfolgsrate</p>
          </div>
          <div className="text-center">
            <p className="text-4xl font-bold text-primary">48h</p>
            <p className="text-muted-foreground">Ø Onboarding</p>
          </div>
        </div>
      </section>

      {/* Case Studies */}
      <section className="container py-16">
        <div className="space-y-16">
          {caseStudies.map((study, index) => (
            <Card key={study.id} className="overflow-hidden border-2">
              <div className={`grid md:grid-cols-2 ${index % 2 === 1 ? 'md:flex-row-reverse' : ''}`}>
                <div className="p-8 md:p-12 space-y-6">
                  <div className="flex items-center gap-4">
                    <div className={`h-16 w-16 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-bold text-xl`}>
                      {study.logo}
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold">{study.company}</h3>
                      <Badge variant="secondary">{study.industry}</Badge>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-semibold text-lg mb-2 flex items-center gap-2">
                      <Shield className="h-5 w-5 text-red-500" />
                      Herausforderung
                    </h4>
                    <p className="text-muted-foreground">{study.challenge}</p>
                  </div>

                  <div>
                    <h4 className="font-semibold text-lg mb-2 flex items-center gap-2">
                      <CheckCircle2 className="h-5 w-5 text-green-500" />
                      Lösung
                    </h4>
                    <p className="text-muted-foreground">{study.solution}</p>
                  </div>

                  <div className="bg-muted/50 rounded-xl p-6">
                    <Quote className="h-8 w-8 text-primary/30 mb-2" />
                    <p className="italic text-muted-foreground mb-4">"{study.quote}"</p>
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">
                        {study.author.split(' ').map(n => n[0]).join('')}
                      </div>
                      <div>
                        <p className="font-semibold text-sm">{study.author}</p>
                        <p className="text-xs text-muted-foreground">{study.role}, {study.company}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-primary/5 to-primary/10 p-8 md:p-12 flex flex-col justify-center">
                  <h4 className="font-semibold text-lg mb-6 flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-primary" />
                    Ergebnisse
                  </h4>
                  <div className="grid grid-cols-2 gap-6">
                    {study.results.map((result, i) => (
                      <div key={i} className="text-center p-4 bg-background rounded-xl shadow-sm">
                        <p className="text-3xl font-bold text-primary">{result.metric}</p>
                        <p className="text-sm text-muted-foreground">{result.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container py-24">
        <Card className="bg-primary text-primary-foreground border-0">
          <CardContent className="p-12 text-center space-y-6">
            <h2 className="text-3xl md:text-4xl font-bold">
              Werden Sie unsere nächste Erfolgsgeschichte
            </h2>
            <p className="text-xl opacity-90 max-w-2xl mx-auto">
              Starten Sie noch heute mit LOGIK SYSTEMS und erreichen Sie EU AI Act Compliance 
              in Rekordzeit.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Button size="lg" variant="secondary" onClick={() => setLocation("/dashboard")}>
                Kostenlos starten
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button 
                size="lg" 
                variant="outline" 
                className="bg-transparent border-primary-foreground text-primary-foreground hover:bg-primary-foreground/10"
                onClick={() => window.open('mailto:sales@logik-systems.eu')}
              >
                Vertrieb kontaktieren
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t bg-muted/50">
        <div className="container py-8 text-center text-sm text-muted-foreground">
          <p>© 2024 LOGIK SYSTEMS. Alle Rechte vorbehalten.</p>
        </div>
      </footer>
    </div>
  );
}
