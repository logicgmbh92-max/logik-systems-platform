import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Users,
  Target,
  Award,
  Globe,
  Shield,
  Lightbulb,
  ArrowRight,
  Linkedin,
  Mail,
  Building2,
  CheckCircle,
  TrendingUp,
  Heart,
} from "lucide-react";

// Team members
const teamMembers = [
  {
    name: "Ivan Borisov",
    role: "CEO & Co-Founder",
    image: "/team/ivan-borisov.jpg",
    bio: "15+ Jahre Erfahrung in KI und Compliance. Ehemaliger Head of AI Governance bei einem DAX-Konzern.",
    linkedin: "#",
  },
  {
    name: "Andreas Bitzer",
    role: "CTO & Co-Founder",
    image: "/team/andreas-bitzer.jpg",
    bio: "Machine Learning Experte mit Fokus auf erklärbare KI. PhD in Computer Science von der TU München.",
    linkedin: "#",
  },
  {
    name: "Dr. Sarah Weber",
    role: "Head of Compliance",
    image: "/team/sarah-weber.jpg",
    bio: "Rechtsanwältin spezialisiert auf EU-Regulierung und KI-Recht. Beraterin für die EU-Kommission.",
    linkedin: "#",
  },
  {
    name: "Maria Santos",
    role: "Head of Engineering",
    image: "/team/maria-santos.jpg",
    bio: "Full-Stack Architektin mit 12 Jahren Erfahrung. Ehemals bei Google und Microsoft.",
    linkedin: "#",
  },
  {
    name: "Lisa Müller",
    role: "Head of Customer Success",
    image: "/team/lisa-mueller.jpg",
    bio: "Enterprise Customer Success mit Fokus auf B2B SaaS. Aufbau von CS-Teams bei 3 Scale-ups.",
    linkedin: "#",
  },
  {
    name: "Dr. Thomas Schmidt",
    role: "Head of AI Research",
    image: "/team/thomas-schmidt.jpg",
    bio: "KI-Forscher mit 50+ Publikationen. Spezialist für AGI und selbstlernende Systeme.",
    linkedin: "#",
  },
];

// Company milestones
const milestones = [
  {
    year: "2021",
    title: "Gründung",
    description: "LOGIK SYSTEMS wird in München gegründet mit der Vision, KI-Compliance zu automatisieren.",
  },
  {
    year: "2022",
    title: "Erste Kunden",
    description: "Erste Enterprise-Kunden aus dem Finanzsektor vertrauen auf unsere Plattform.",
  },
  {
    year: "2023",
    title: "AGI-Integration",
    description: "Launch der weltweit ersten selbstlernenden AGI für EU AI Act Compliance.",
  },
  {
    year: "2024",
    title: "500+ Kunden",
    description: "Über 500 Unternehmen nutzen LOGIK SYSTEMS für ihre KI-Compliance.",
  },
  {
    year: "2025",
    title: "EU AI Act Ready",
    description: "Vollständige Unterstützung aller EU AI Act Anforderungen ab dem ersten Tag.",
  },
];

// Partners and certifications
const partners = [
  {
    name: "TÜV Rheinland",
    logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/8c/T%C3%9CV_Rheinland_Logo.svg/200px-T%C3%9CV_Rheinland_Logo.svg.png",
    type: "Zertifizierungspartner",
  },
  {
    name: "Fraunhofer IAIS",
    logo: "https://www.iais.fraunhofer.de/content/dam/iais/iais.svg",
    type: "Forschungspartner",
  },
  {
    name: "BITKOM",
    logo: "https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Bitkom_Logo.svg/200px-Bitkom_Logo.svg.png",
    type: "Verbandspartner",
  },
  {
    name: "AI4EU",
    logo: "https://www.ai4europe.eu/sites/default/files/ai4eu_logo.png",
    type: "EU-Projekt Partner",
  },
];

// Company values
const values = [
  {
    icon: Shield,
    title: "Vertrauen",
    description: "Wir bauen langfristige Partnerschaften auf Basis von Transparenz und Zuverlässigkeit.",
  },
  {
    icon: Lightbulb,
    title: "Innovation",
    description: "Wir nutzen modernste KI-Technologie, um Compliance einfacher und effizienter zu machen.",
  },
  {
    icon: Heart,
    title: "Kundenorientierung",
    description: "Der Erfolg unserer Kunden steht im Mittelpunkt all unserer Entscheidungen.",
  },
  {
    icon: Globe,
    title: "Nachhaltigkeit",
    description: "Wir entwickeln verantwortungsvolle KI für eine bessere, sicherere Zukunft.",
  },
];

export function About() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/">
            <div className="flex items-center gap-2 cursor-pointer">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">L</span>
              </div>
              <span className="font-bold text-xl">LOGIK SYSTEMS</span>
            </div>
          </Link>
          <nav className="hidden md:flex items-center gap-6">
            <Link href="/#features">
              <span className="text-muted-foreground hover:text-foreground cursor-pointer">Features</span>
            </Link>
            <Link href="/pricing">
              <span className="text-muted-foreground hover:text-foreground cursor-pointer">Pricing</span>
            </Link>
            <Link href="/about">
              <span className="text-foreground font-medium cursor-pointer">Über uns</span>
            </Link>
            <Link href="/contact">
              <span className="text-muted-foreground hover:text-foreground cursor-pointer">Kontakt</span>
            </Link>
            <Link href="/blog">
              <span className="text-muted-foreground hover:text-foreground cursor-pointer">Blog</span>
            </Link>
          </nav>
          <div className="flex items-center gap-3">
            <Link href="/dashboard">
              <Button variant="outline">Dashboard</Button>
            </Link>
            <Link href="/pricing">
              <Button>Kostenlos testen</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 bg-gradient-to-b from-blue-50 to-white">
        <div className="container mx-auto px-4 text-center">
          <Badge variant="outline" className="mb-4">
            <Building2 className="w-3 h-3 mr-1" />
            Über LOGIK SYSTEMS
          </Badge>
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            Wir machen KI-Compliance
            <span className="text-primary"> einfach</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            LOGIK SYSTEMS wurde gegründet, um Unternehmen bei der Navigation durch die komplexe Welt 
            der KI-Regulierung zu unterstützen. Mit unserer AGI-gestützten Plattform automatisieren 
            wir EU AI Act Compliance und geben Ihnen die Sicherheit, die Sie brauchen.
          </p>
          <div className="flex flex-wrap justify-center gap-8 mt-12">
            <div className="text-center">
              <div className="text-4xl font-bold text-primary">500+</div>
              <div className="text-muted-foreground">Kunden weltweit</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-primary">10.000+</div>
              <div className="text-muted-foreground">KI-Systeme verwaltet</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-primary">98%</div>
              <div className="text-muted-foreground">Kundenzufriedenheit</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-primary">24/7</div>
              <div className="text-muted-foreground">AGI-Überwachung</div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <Badge variant="outline" className="mb-4">
                <Target className="w-3 h-3 mr-1" />
                Unsere Mission
              </Badge>
              <h2 className="text-3xl font-bold mb-6">
                KI-Innovation ohne Compliance-Risiko
              </h2>
              <p className="text-lg text-muted-foreground mb-6">
                Wir glauben, dass Unternehmen sich auf Innovation konzentrieren sollten, 
                nicht auf bürokratische Hürden. Unsere Mission ist es, KI-Compliance so 
                einfach und automatisiert wie möglich zu machen.
              </p>
              <p className="text-lg text-muted-foreground">
                Mit unserer selbstlernenden AGI-Plattform überwachen wir kontinuierlich 
                Ihre KI-Systeme, erkennen Compliance-Risiken frühzeitig und generieren 
                automatisch die erforderliche Dokumentation.
              </p>
            </div>
            <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-2xl p-8">
              <Badge variant="outline" className="mb-4">
                <TrendingUp className="w-3 h-3 mr-1" />
                Unsere Vision
              </Badge>
              <h3 className="text-2xl font-bold mb-4">
                Die Zukunft der KI-Governance
              </h3>
              <p className="text-muted-foreground mb-6">
                Wir arbeiten an einer Welt, in der jedes Unternehmen – vom Startup bis 
                zum Konzern – verantwortungsvolle KI entwickeln und einsetzen kann, 
                ohne sich um regulatorische Komplexität sorgen zu müssen.
              </p>
              <ul className="space-y-3">
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-primary" />
                  <span>Vollautomatische Compliance-Überwachung</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-primary" />
                  <span>Proaktive Risiko-Erkennung durch AGI</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-primary" />
                  <span>Globale Regulierungs-Abdeckung</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Company Values */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <Badge variant="outline" className="mb-4">
              <Heart className="w-3 h-3 mr-1" />
              Unsere Werte
            </Badge>
            <h2 className="text-3xl font-bold mb-4">Was uns antreibt</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Unsere Werte leiten jede Entscheidung, die wir treffen – von der 
              Produktentwicklung bis zum Kundensupport.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((value, index) => (
              <Card key={index} className="text-center hover:shadow-lg transition-shadow">
                <CardContent className="pt-8 pb-6">
                  <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <value.icon className="w-7 h-7 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">{value.title}</h3>
                  <p className="text-muted-foreground">{value.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <Badge variant="outline" className="mb-4">
              <Users className="w-3 h-3 mr-1" />
              Unser Team
            </Badge>
            <h2 className="text-3xl font-bold mb-4">Die Menschen hinter LOGIK SYSTEMS</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Unser Team vereint Expertise in KI, Recht, Compliance und Software-Entwicklung, 
              um die beste Lösung für Ihre KI-Governance zu schaffen.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {teamMembers.map((member, index) => (
              <Card key={index} className="overflow-hidden hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start gap-4">
                    <img
                      src={member.image}
                      alt={member.name}
                      className="w-20 h-20 rounded-full object-cover"
                    />
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg">{member.name}</h3>
                      <p className="text-primary text-sm mb-2">{member.role}</p>
                      <p className="text-muted-foreground text-sm mb-3">{member.bio}</p>
                      <div className="flex gap-2">
                        <a
                          href={member.linkedin}
                          className="text-muted-foreground hover:text-primary transition-colors"
                        >
                          <Linkedin className="w-4 h-4" />
                        </a>
                        <a
                          href={`mailto:${member.name.toLowerCase().replace(' ', '.')}@logik-systems.com`}
                          className="text-muted-foreground hover:text-primary transition-colors"
                        >
                          <Mail className="w-4 h-4" />
                        </a>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Company History */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <Badge variant="outline" className="mb-4">
              <TrendingUp className="w-3 h-3 mr-1" />
              Unsere Geschichte
            </Badge>
            <h2 className="text-3xl font-bold mb-4">Von der Idee zur führenden Plattform</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Eine Reise von der Vision einer automatisierten KI-Compliance 
              zur weltweit ersten AGI-gestützten Compliance-Plattform.
            </p>
          </div>
          <div className="max-w-4xl mx-auto">
            <div className="relative">
              {/* Timeline line */}
              <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-primary/20" />
              
              {milestones.map((milestone, index) => (
                <div key={index} className="relative flex items-start gap-6 mb-8 last:mb-0">
                  {/* Timeline dot */}
                  <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center text-white font-bold text-sm z-10 shrink-0">
                    {milestone.year}
                  </div>
                  <Card className="flex-1">
                    <CardContent className="p-6">
                      <h3 className="text-xl font-semibold mb-2">{milestone.title}</h3>
                      <p className="text-muted-foreground">{milestone.description}</p>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Partners & Certifications */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <Badge variant="outline" className="mb-4">
              <Award className="w-3 h-3 mr-1" />
              Partner & Zertifizierungen
            </Badge>
            <h2 className="text-3xl font-bold mb-4">Starke Partnerschaften</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Wir arbeiten mit führenden Organisationen zusammen, um Ihnen die 
              beste Compliance-Lösung zu bieten.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {partners.map((partner, index) => (
              <Card key={index} className="text-center hover:shadow-lg transition-shadow">
                <CardContent className="py-8">
                  <div className="h-16 flex items-center justify-center mb-4">
                    <div className="text-2xl font-bold text-gray-400">{partner.name}</div>
                  </div>
                  <Badge variant="secondary">{partner.type}</Badge>
                </CardContent>
              </Card>
            ))}
          </div>
          
          {/* Certifications */}
          <div className="mt-12 text-center">
            <h3 className="text-xl font-semibold mb-6">Unsere Zertifizierungen</h3>
            <div className="flex flex-wrap justify-center gap-4">
              <Badge variant="outline" className="px-4 py-2 text-sm">
                <Shield className="w-4 h-4 mr-2" />
                ISO 27001 zertifiziert
              </Badge>
              <Badge variant="outline" className="px-4 py-2 text-sm">
                <Shield className="w-4 h-4 mr-2" />
                SOC 2 Type II
              </Badge>
              <Badge variant="outline" className="px-4 py-2 text-sm">
                <Shield className="w-4 h-4 mr-2" />
                DSGVO-konform
              </Badge>
              <Badge variant="outline" className="px-4 py-2 text-sm">
                <Shield className="w-4 h-4 mr-2" />
                EU AI Act Ready
              </Badge>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Bereit, Ihre KI-Compliance zu automatisieren?
          </h2>
          <p className="text-xl text-white/80 mb-8 max-w-2xl mx-auto">
            Starten Sie noch heute mit LOGIK SYSTEMS und erleben Sie, wie einfach 
            EU AI Act Compliance sein kann.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/pricing">
              <Button size="lg" variant="secondary" className="gap-2">
                Kostenlos testen
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="/contact">
              <Button size="lg" variant="outline" className="bg-transparent border-white text-white hover:bg-white hover:text-primary">
                Demo vereinbaren
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">L</span>
                </div>
                <span className="font-bold text-xl text-white">LOGIK SYSTEMS</span>
              </div>
              <p className="text-sm">
                Die führende Plattform für automatisierte EU AI Act Compliance.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Produkt</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/#features"><span className="hover:text-white cursor-pointer">Features</span></Link></li>
                <li><Link href="/pricing"><span className="hover:text-white cursor-pointer">Pricing</span></Link></li>
                <li><Link href="/case-studies"><span className="hover:text-white cursor-pointer">Case Studies</span></Link></li>
                <li><Link href="/api-docs"><span className="hover:text-white cursor-pointer">API</span></Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Unternehmen</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/about"><span className="hover:text-white cursor-pointer">Über uns</span></Link></li>
                <li><Link href="/blog"><span className="hover:text-white cursor-pointer">Blog</span></Link></li>
                <li><Link href="/contact"><span className="hover:text-white cursor-pointer">Kontakt</span></Link></li>
                <li><a href="#" className="hover:text-white">Karriere</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Rechtliches</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="/impressum"><span className="hover:text-white cursor-pointer">Impressum</span></Link></li>
                <li><Link href="/datenschutz"><span className="hover:text-white cursor-pointer">Datenschutz</span></Link></li>
                <li><Link href="/agb"><span className="hover:text-white cursor-pointer">AGB</span></Link></li>
                <li><Link href="/widerruf"><span className="hover:text-white cursor-pointer">Widerruf</span></Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-sm">
            <p>&copy; {new Date().getFullYear()} LOGIK SYSTEMS GmbH. Alle Rechte vorbehalten.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default About;
