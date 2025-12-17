import { useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Building2, Globe, Mail, Phone, Star, Clock, Euro, Search, Filter, ExternalLink, CheckCircle } from 'lucide-react';
import { trpc } from '@/lib/trpc';

const SERVICE_NAMES: Record<string, string> = {
  conformity_assessment: 'Konformitätsbewertung',
  quality_management_audit: 'QM-Audit',
  technical_documentation_review: 'Dokumentationsprüfung',
  risk_assessment_validation: 'Risikobewertung',
  post_market_surveillance: 'Post-Market-Überwachung',
  incident_investigation: 'Vorfalluntersuchung',
};

export default function NotifiedBodies() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCountry, setSelectedCountry] = useState<string>('');
  const [selectedService, setSelectedService] = useState<string>('');
  const [selectedBody, setSelectedBody] = useState<string | null>(null);

  const { data: bodies } = trpc.notifiedBodies.list.useQuery();
  const { data: countries } = trpc.notifiedBodies.countries.useQuery();
  const { data: bodyDetails } = trpc.notifiedBodies.get.useQuery(
    { id: selectedBody! },
    { enabled: !!selectedBody }
  );

  const filteredBodies = bodies?.filter(body => {
    if (searchTerm && !body.name.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    if (selectedCountry && body.country !== selectedCountry) return false;
    if (selectedService && !body.services.includes(selectedService as never)) return false;
    return true;
  });

  return (
    <DashboardLayout>
      <div className="container py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Benannte Stellen (Notified Bodies)</h1>
          <p className="text-muted-foreground mt-2">
            Akkreditierte Prüfstellen für EU AI Act Zertifizierung
          </p>
        </div>

        {/* Search and Filter */}
        <Card className="mb-6">
          <CardContent className="py-4">
            <div className="flex flex-wrap gap-4">
              <div className="flex-1 min-w-[200px]">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Suche nach Name..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <Select value={selectedCountry} onValueChange={setSelectedCountry}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Land" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Alle Länder</SelectItem>
                  {countries?.map(country => (
                    <SelectItem key={country} value={country}>{country}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={selectedService} onValueChange={setSelectedService}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="Service" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">Alle Services</SelectItem>
                  {Object.entries(SERVICE_NAMES).map(([key, name]) => (
                    <SelectItem key={key} value={key}>{name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Bodies Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBodies?.map(body => (
            <Card key={body.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">{body.name}</CardTitle>
                    <CardDescription className="flex items-center gap-1 mt-1">
                      <Globe className="h-3 w-3" />
                      {body.country}
                    </CardDescription>
                  </div>
                  {body.rating && (
                    <div className="flex items-center gap-1 text-amber-500">
                      <Star className="h-4 w-4 fill-current" />
                      <span className="font-medium">{body.rating}</span>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Badge variant="outline">{body.accreditationNumber}</Badge>
                  </div>
                  
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span>{body.averageProcessingTime}</span>
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {body.services.slice(0, 3).map(service => (
                      <Badge key={service} variant="secondary" className="text-xs">
                        {SERVICE_NAMES[service] || service}
                      </Badge>
                    ))}
                    {body.services.length > 3 && (
                      <Badge variant="secondary" className="text-xs">
                        +{body.services.length - 3}
                      </Badge>
                    )}
                  </div>

                  {body.certificationFees.thirdParty && (
                    <div className="flex items-center gap-2 text-sm">
                      <Euro className="h-4 w-4 text-muted-foreground" />
                      <span>
                        {body.certificationFees.thirdParty.min.toLocaleString()} - {body.certificationFees.thirdParty.max.toLocaleString()} €
                      </span>
                    </div>
                  )}

                  <div className="pt-2 flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="flex-1"
                      onClick={() => setSelectedBody(body.id)}
                    >
                      Details
                    </Button>
                    <Button size="sm" className="flex-1" asChild>
                      <a href={body.website} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="h-4 w-4 mr-1" />
                        Website
                      </a>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredBodies?.length === 0 && (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              <Building2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Keine Prüfstellen gefunden</p>
              <p className="text-sm">Versuchen Sie andere Filterkriterien</p>
            </CardContent>
          </Card>
        )}

        {/* Details Dialog */}
        <Dialog open={!!selectedBody} onOpenChange={(open) => !open && setSelectedBody(null)}>
          <DialogContent className="max-w-2xl">
            {bodyDetails && (
              <>
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <Building2 className="h-5 w-5" />
                    {bodyDetails.name}
                  </DialogTitle>
                  <DialogDescription>
                    {bodyDetails.accreditationNumber} • {bodyDetails.country}
                  </DialogDescription>
                </DialogHeader>

                <Tabs defaultValue="info" className="mt-4">
                  <TabsList className="grid grid-cols-3 w-full">
                    <TabsTrigger value="info">Informationen</TabsTrigger>
                    <TabsTrigger value="services">Services</TabsTrigger>
                    <TabsTrigger value="fees">Gebühren</TabsTrigger>
                  </TabsList>

                  <TabsContent value="info" className="space-y-4 mt-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Kontakt</p>
                        <div className="mt-1 space-y-1">
                          <p className="flex items-center gap-2 text-sm">
                            <Mail className="h-4 w-4" />
                            <a href={`mailto:${bodyDetails.email}`} className="text-primary hover:underline">
                              {bodyDetails.email}
                            </a>
                          </p>
                          {bodyDetails.phone && (
                            <p className="flex items-center gap-2 text-sm">
                              <Phone className="h-4 w-4" />
                              {bodyDetails.phone}
                            </p>
                          )}
                        </div>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">Bearbeitungszeit</p>
                        <p className="mt-1 flex items-center gap-2">
                          <Clock className="h-4 w-4" />
                          {bodyDetails.averageProcessingTime}
                        </p>
                      </div>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-muted-foreground mb-2">Spezialisierungen</p>
                      <div className="flex flex-wrap gap-2">
                        {bodyDetails.specializations.map(spec => (
                          <Badge key={spec} variant="outline">{spec}</Badge>
                        ))}
                      </div>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-muted-foreground mb-2">Sprachen</p>
                      <div className="flex flex-wrap gap-2">
                        {bodyDetails.languages.map(lang => (
                          <Badge key={lang} variant="secondary">{lang}</Badge>
                        ))}
                      </div>
                    </div>

                    {bodyDetails.rating && (
                      <div className="flex items-center gap-4 p-3 bg-muted rounded-lg">
                        <div className="flex items-center gap-1 text-amber-500">
                          <Star className="h-5 w-5 fill-current" />
                          <span className="text-lg font-bold">{bodyDetails.rating}</span>
                        </div>
                        <span className="text-sm text-muted-foreground">
                          basierend auf {bodyDetails.reviewCount} Bewertungen
                        </span>
                      </div>
                    )}
                  </TabsContent>

                  <TabsContent value="services" className="mt-4">
                    <div className="space-y-3">
                      {bodyDetails.services.map(service => (
                        <div key={service} className="flex items-center gap-3 p-3 border rounded-lg">
                          <CheckCircle className="h-5 w-5 text-green-500" />
                          <div>
                            <p className="font-medium">{SERVICE_NAMES[service] || service}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </TabsContent>

                  <TabsContent value="fees" className="mt-4">
                    <div className="space-y-4">
                      {bodyDetails.certificationFees.selfAssessment && (
                        <div className="p-4 border rounded-lg">
                          <p className="font-medium">Selbstbewertung</p>
                          <p className="text-2xl font-bold mt-1">
                            {bodyDetails.certificationFees.selfAssessment.min.toLocaleString()} - {bodyDetails.certificationFees.selfAssessment.max.toLocaleString()} €
                          </p>
                        </div>
                      )}
                      {bodyDetails.certificationFees.thirdParty && (
                        <div className="p-4 border rounded-lg">
                          <p className="font-medium">Drittprüfung</p>
                          <p className="text-2xl font-bold mt-1">
                            {bodyDetails.certificationFees.thirdParty.min.toLocaleString()} - {bodyDetails.certificationFees.thirdParty.max.toLocaleString()} €
                          </p>
                        </div>
                      )}
                      {bodyDetails.certificationFees.fullCertification && (
                        <div className="p-4 border rounded-lg">
                          <p className="font-medium">Vollzertifizierung</p>
                          <p className="text-2xl font-bold mt-1">
                            {bodyDetails.certificationFees.fullCertification.min.toLocaleString()} - {bodyDetails.certificationFees.fullCertification.max.toLocaleString()} €
                          </p>
                        </div>
                      )}
                      <p className="text-xs text-muted-foreground">
                        * Die tatsächlichen Kosten können je nach Komplexität des KI-Systems variieren.
                      </p>
                    </div>
                  </TabsContent>
                </Tabs>

                <div className="mt-4 flex gap-2">
                  <Button className="flex-1" asChild>
                    <a href={`mailto:${bodyDetails.email}?subject=EU AI Act Zertifizierungsanfrage`}>
                      <Mail className="h-4 w-4 mr-2" />
                      Kontaktieren
                    </a>
                  </Button>
                  <Button variant="outline" asChild>
                    <a href={bodyDetails.website} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Website
                    </a>
                  </Button>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
}
