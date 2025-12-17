import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import {
  Mail,
  Phone,
  MapPin,
  Clock,
  Send,
  Calendar,
  Building2,
  Users,
  MessageSquare,
  CheckCircle,
  ArrowRight,
  Headphones,
  Globe,
  Video,
  ExternalLink,
} from "lucide-react";
import { useEffect } from "react";

// Contact reasons
const contactReasons = [
  { value: "demo", label: "Demo-Termin vereinbaren" },
  { value: "enterprise", label: "Enterprise-Anfrage" },
  { value: "partnership", label: "Partnerschaft" },
  { value: "support", label: "Technischer Support" },
  { value: "press", label: "Presse & Medien" },
  { value: "other", label: "Sonstiges" },
];

// Company sizes
const companySizes = [
  { value: "1-10", label: "1-10 Mitarbeiter" },
  { value: "11-50", label: "11-50 Mitarbeiter" },
  { value: "51-200", label: "51-200 Mitarbeiter" },
  { value: "201-500", label: "201-500 Mitarbeiter" },
  { value: "501-1000", label: "501-1.000 Mitarbeiter" },
  { value: "1000+", label: "1.000+ Mitarbeiter" },
];

// Industries
const industries = [
  { value: "finance", label: "Finanzdienstleistungen" },
  { value: "healthcare", label: "Gesundheitswesen" },
  { value: "automotive", label: "Automobilindustrie" },
  { value: "manufacturing", label: "Fertigung & Industrie" },
  { value: "technology", label: "Technologie & Software" },
  { value: "retail", label: "Handel & E-Commerce" },
  { value: "government", label: "Öffentlicher Sektor" },
  { value: "education", label: "Bildung & Forschung" },
  { value: "other", label: "Andere Branche" },
];

// Demo time slots
const demoSlots = [
  { value: "morning", label: "Vormittag (9:00 - 12:00)" },
  { value: "afternoon", label: "Nachmittag (13:00 - 17:00)" },
  { value: "evening", label: "Abend (17:00 - 19:00)" },
];

export function Contact() {
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    company: "",
    jobTitle: "",
    companySize: "",
    industry: "",
    reason: "",
    aiSystemsCount: "",
    preferredDemoSlot: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const submitMutation = trpc.contact.submit.useMutation({
    onSuccess: () => {
      setIsSubmitted(true);
      toast.success("Vielen Dank für Ihre Anfrage! Wir melden uns innerhalb von 24 Stunden bei Ihnen.");
    },
    onError: (error) => {
      toast.error(error.message || "Fehler beim Senden. Bitte versuchen Sie es erneut.");
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await submitMutation.mutateAsync({
        firstName: formData.firstName,
        lastName: formData.lastName,
        email: formData.email,
        phone: formData.phone || undefined,
        company: formData.company,
        jobTitle: formData.jobTitle || undefined,
        companySize: formData.companySize as any || undefined,
        industry: formData.industry as any || undefined,
        reason: formData.reason as any,
        aiSystemsCount: formData.aiSystemsCount ? parseInt(formData.aiSystemsCount) : undefined,
        preferredDemoSlot: formData.preferredDemoSlot as any || undefined,
        message: formData.message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  if (isSubmitted) {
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
                <span className="text-muted-foreground hover:text-foreground cursor-pointer">Über uns</span>
              </Link>
              <Link href="/contact">
                <span className="text-foreground font-medium cursor-pointer">Kontakt</span>
              </Link>
            </nav>
            <Link href="/dashboard">
              <Button>Dashboard</Button>
            </Link>
          </div>
        </header>

        {/* Success Message */}
        <div className="container mx-auto px-4 py-20">
          <div className="max-w-2xl mx-auto text-center">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle className="w-10 h-10 text-green-600" />
            </div>
            <h1 className="text-3xl font-bold mb-4">Vielen Dank für Ihre Anfrage!</h1>
            <p className="text-lg text-muted-foreground mb-8">
              Wir haben Ihre Nachricht erhalten und werden uns innerhalb von 24 Stunden 
              bei Ihnen melden. In der Zwischenzeit können Sie unsere Ressourcen erkunden.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link href="/case-studies">
                <Button variant="outline" className="gap-2">
                  Case Studies ansehen
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link href="/blog">
                <Button variant="outline" className="gap-2">
                  Blog lesen
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
              <Link href="/pricing">
                <Button className="gap-2">
                  Preise vergleichen
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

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
              <span className="text-muted-foreground hover:text-foreground cursor-pointer">Über uns</span>
            </Link>
            <Link href="/contact">
              <span className="text-foreground font-medium cursor-pointer">Kontakt</span>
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
      <section className="py-16 bg-gradient-to-b from-blue-50 to-white">
        <div className="container mx-auto px-4 text-center">
          <Badge variant="outline" className="mb-4">
            <MessageSquare className="w-3 h-3 mr-1" />
            Kontakt
          </Badge>
          <h1 className="text-4xl md:text-5xl font-bold mb-6">
            Sprechen Sie mit uns
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Haben Sie Fragen zur EU AI Act Compliance oder möchten Sie eine Demo? 
            Unser Team steht Ihnen gerne zur Verfügung.
          </p>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-3 gap-12">
            {/* Contact Information */}
            <div className="lg:col-span-1 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-primary" />
                    Hauptsitz
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-muted-foreground mt-0.5" />
                    <div>
                      <p className="font-medium">LOGIK SYSTEMS GmbH</p>
                      <p className="text-muted-foreground text-sm">
                        Hristo Botev 78, St. 5, Wohnung 11<br />
                        3000 Vratsa<br />
                        Bulgarien
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Mail className="w-5 h-5 text-muted-foreground" />
                    <a href="mailto:info@logik-systems.com" className="text-primary hover:underline">
                      info@logik-systems.com
                    </a>
                  </div>
                  <div className="flex items-center gap-3">
                    <Phone className="w-5 h-5 text-muted-foreground" />
                    <a href="tel:+35992123456" className="text-primary hover:underline">
                      +359 92 123456
                    </a>
                  </div>
                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-muted-foreground" />
                    <span className="text-muted-foreground text-sm">
                      Mo-Fr: 9:00 - 18:00 Uhr (CET)
                    </span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Headphones className="w-5 h-5 text-primary" />
                    Support
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-muted-foreground text-sm">
                    Für technischen Support nutzen Sie bitte unser Support-Portal 
                    oder kontaktieren Sie uns direkt.
                  </p>
                  <div className="flex items-center gap-3">
                    <Mail className="w-5 h-5 text-muted-foreground" />
                    <a href="mailto:support@logik-systems.com" className="text-primary hover:underline">
                      support@logik-systems.com
                    </a>
                  </div>
                  <Badge variant="outline" className="w-full justify-center py-2">
                    <Clock className="w-4 h-4 mr-2" />
                    Antwortzeit: &lt; 4 Stunden
                  </Badge>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Globe className="w-5 h-5 text-primary" />
                    Internationale Präsenz
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground text-sm mb-4">
                    Wir betreuen Kunden in ganz Europa und darüber hinaus.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="secondary">Deutschland</Badge>
                    <Badge variant="secondary">Österreich</Badge>
                    <Badge variant="secondary">Schweiz</Badge>
                    <Badge variant="secondary">Niederlande</Badge>
                    <Badge variant="secondary">Frankreich</Badge>
                    <Badge variant="secondary">UK</Badge>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Kontaktformular</CardTitle>
                  <CardDescription>
                    Füllen Sie das Formular aus und wir melden uns innerhalb von 24 Stunden bei Ihnen.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Personal Information */}
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="firstName">Vorname *</Label>
                        <Input
                          id="firstName"
                          value={formData.firstName}
                          onChange={(e) => handleChange("firstName", e.target.value)}
                          required
                          placeholder="Max"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="lastName">Nachname *</Label>
                        <Input
                          id="lastName"
                          value={formData.lastName}
                          onChange={(e) => handleChange("lastName", e.target.value)}
                          required
                          placeholder="Mustermann"
                        />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="email">E-Mail *</Label>
                        <Input
                          id="email"
                          type="email"
                          value={formData.email}
                          onChange={(e) => handleChange("email", e.target.value)}
                          required
                          placeholder="max.mustermann@firma.de"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="phone">Telefon</Label>
                        <Input
                          id="phone"
                          type="tel"
                          value={formData.phone}
                          onChange={(e) => handleChange("phone", e.target.value)}
                          placeholder="+49 123 456789"
                        />
                      </div>
                    </div>

                    {/* Company Information */}
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="company">Unternehmen *</Label>
                        <Input
                          id="company"
                          value={formData.company}
                          onChange={(e) => handleChange("company", e.target.value)}
                          required
                          placeholder="Firma GmbH"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="jobTitle">Position</Label>
                        <Input
                          id="jobTitle"
                          value={formData.jobTitle}
                          onChange={(e) => handleChange("jobTitle", e.target.value)}
                          placeholder="CTO, Compliance Manager, etc."
                        />
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Unternehmensgröße</Label>
                        <Select
                          value={formData.companySize}
                          onValueChange={(value) => handleChange("companySize", value)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Auswählen..." />
                          </SelectTrigger>
                          <SelectContent>
                            {companySizes.map((size) => (
                              <SelectItem key={size.value} value={size.value}>
                                {size.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label>Branche</Label>
                        <Select
                          value={formData.industry}
                          onValueChange={(value) => handleChange("industry", value)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Auswählen..." />
                          </SelectTrigger>
                          <SelectContent>
                            {industries.map((industry) => (
                              <SelectItem key={industry.value} value={industry.value}>
                                {industry.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    {/* Inquiry Details */}
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label>Anliegen *</Label>
                        <Select
                          value={formData.reason}
                          onValueChange={(value) => handleChange("reason", value)}
                          required
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Auswählen..." />
                          </SelectTrigger>
                          <SelectContent>
                            {contactReasons.map((reason) => (
                              <SelectItem key={reason.value} value={reason.value}>
                                {reason.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="aiSystemsCount">Anzahl KI-Systeme</Label>
                        <Input
                          id="aiSystemsCount"
                          type="number"
                          value={formData.aiSystemsCount}
                          onChange={(e) => handleChange("aiSystemsCount", e.target.value)}
                          placeholder="z.B. 5"
                          min="0"
                        />
                      </div>
                    </div>

                    {/* Demo Booking */}
                    {formData.reason === "demo" && (
                      <div className="space-y-4 p-4 bg-blue-50 rounded-lg">
                        <Label className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-primary" />
                          Demo-Termin buchen
                        </Label>
                        
                        {/* Calendly Direct Booking */}
                        <div className="bg-white rounded-lg p-4 border border-blue-200">
                          <div className="flex items-center gap-3 mb-3">
                            <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                              <Video className="w-5 h-5 text-primary" />
                            </div>
                            <div>
                              <p className="font-medium">Direkt einen Termin buchen</p>
                              <p className="text-sm text-muted-foreground">Wählen Sie einen passenden Zeitpunkt</p>
                            </div>
                          </div>
                          <Button
                            type="button"
                            variant="outline"
                            className="w-full gap-2"
                            onClick={() => {
                              // Open Calendly popup
                              const calendlyUrl = import.meta.env.VITE_CALENDLY_URL || 'https://calendly.com/logik-systems/demo';
                              if (typeof window !== 'undefined' && (window as any).Calendly) {
                                (window as any).Calendly.initPopupWidget({
                                  url: calendlyUrl
                                });
                              } else {
                                // Fallback: open in new tab
                                window.open(calendlyUrl, '_blank');
                              }
                            }}
                          >
                            <Calendar className="w-4 h-4" />
                            Termin wählen
                            <ExternalLink className="w-3 h-3" />
                          </Button>
                        </div>

                        <div className="relative">
                          <div className="absolute inset-0 flex items-center">
                            <span className="w-full border-t border-blue-200" />
                          </div>
                          <div className="relative flex justify-center text-xs uppercase">
                            <span className="bg-blue-50 px-2 text-muted-foreground">oder</span>
                          </div>
                        </div>

                        {/* Fallback: Manual Time Selection */}
                        <div>
                          <Label className="text-sm text-muted-foreground mb-2 block">
                            Bevorzugtes Zeitfenster (wir melden uns)
                          </Label>
                          <Select
                            value={formData.preferredDemoSlot}
                            onValueChange={(value) => handleChange("preferredDemoSlot", value)}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Zeitfenster auswählen..." />
                            </SelectTrigger>
                            <SelectContent>
                              {demoSlots.map((slot) => (
                                <SelectItem key={slot.value} value={slot.value}>
                                  {slot.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    )}

                    {/* Message */}
                    <div className="space-y-2">
                      <Label htmlFor="message">Ihre Nachricht *</Label>
                      <Textarea
                        id="message"
                        value={formData.message}
                        onChange={(e) => handleChange("message", e.target.value)}
                        required
                        placeholder="Beschreiben Sie Ihr Anliegen oder Ihre Fragen..."
                        rows={5}
                      />
                    </div>

                    {/* Privacy Notice */}
                    <p className="text-sm text-muted-foreground">
                      Mit dem Absenden dieses Formulars stimmen Sie unserer{" "}
                      <Link href="/datenschutz">
                        <span className="text-primary hover:underline cursor-pointer">Datenschutzerklärung</span>
                      </Link>{" "}
                      zu. Wir verwenden Ihre Daten ausschließlich zur Bearbeitung Ihrer Anfrage.
                    </p>

                    {/* Submit Button */}
                    <Button type="submit" size="lg" className="w-full gap-2" disabled={isSubmitting}>
                      {isSubmitting ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          Wird gesendet...
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          Nachricht senden
                        </>
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-2xl font-bold mb-4">Schneller Einstieg</h2>
            <p className="text-muted-foreground">
              Entdecken Sie unsere Ressourcen oder starten Sie direkt mit der Plattform.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <Card className="text-center hover:shadow-lg transition-shadow cursor-pointer">
              <Link href="/pricing">
                <CardContent className="pt-8 pb-6">
                  <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Users className="w-7 h-7 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">Kostenlos testen</h3>
                  <p className="text-muted-foreground text-sm">
                    14 Tage kostenlos, keine Kreditkarte erforderlich.
                  </p>
                </CardContent>
              </Link>
            </Card>
            <Card className="text-center hover:shadow-lg transition-shadow cursor-pointer">
              <Link href="/case-studies">
                <CardContent className="pt-8 pb-6">
                  <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Building2 className="w-7 h-7 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">Case Studies</h3>
                  <p className="text-muted-foreground text-sm">
                    Erfahren Sie, wie andere Unternehmen LOGIK SYSTEMS nutzen.
                  </p>
                </CardContent>
              </Link>
            </Card>
            <Card className="text-center hover:shadow-lg transition-shadow cursor-pointer">
              <Link href="/api-docs">
                <CardContent className="pt-8 pb-6">
                  <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Globe className="w-7 h-7 text-primary" />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">API Dokumentation</h3>
                  <p className="text-muted-foreground text-sm">
                    Integrieren Sie LOGIK SYSTEMS in Ihre bestehenden Systeme.
                  </p>
                </CardContent>
              </Link>
            </Card>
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

export default Contact;
