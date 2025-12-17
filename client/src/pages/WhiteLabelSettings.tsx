import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { 
  Palette, 
  Globe, 
  Image, 
  Mail, 
  CheckCircle,
  AlertCircle,
  Upload,
  Eye,
  Sparkles
} from "lucide-react";

export default function WhiteLabelSettings() {
  const [settings, setSettings] = useState({
    companyName: "LOGIK SYSTEMS",
    logoUrl: "",
    faviconUrl: "",
    primaryColor: "#2563eb",
    secondaryColor: "#1e40af",
    accentColor: "#3b82f6",
    customDomain: "",
    domainVerified: false,
    emailFromName: "LOGIK SYSTEMS",
    emailFooterText: "© 2025 LOGIK SYSTEMS GmbH. Alle Rechte vorbehalten.",
    hidePoweredBy: false,
    customCss: "",
  });

  const [previewMode, setPreviewMode] = useState(false);

  const handleSave = () => {
    toast.success("White-Label Einstellungen gespeichert!");
  };

  const handleVerifyDomain = () => {
    toast.info("Domain-Verifizierung gestartet...");
    setTimeout(() => {
      setSettings({ ...settings, domainVerified: true });
      toast.success("Domain erfolgreich verifiziert!");
    }, 2000);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold flex items-center gap-3">
              <Sparkles className="h-8 w-8 text-primary" />
              White-Label Einstellungen
            </h1>
            <p className="text-muted-foreground mt-2">
              Passen Sie die Plattform mit Ihrem eigenen Branding an
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setPreviewMode(!previewMode)}>
              <Eye className="h-4 w-4 mr-2" />
              {previewMode ? "Bearbeiten" : "Vorschau"}
            </Button>
            <Button onClick={handleSave}>
              Speichern
            </Button>
          </div>
        </div>

        {/* Plan Notice */}
        <Card className="border-amber-200 bg-amber-50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <div className="p-2 bg-amber-100 rounded-lg">
                <Sparkles className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <h3 className="font-semibold text-amber-900">Enterprise Feature</h3>
                <p className="text-sm text-amber-700 mt-1">
                  White-Label Funktionen sind im Enterprise und Ultimate Plan verfügbar. 
                  Upgraden Sie Ihren Plan, um alle Branding-Optionen freizuschalten.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="branding" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-grid">
            <TabsTrigger value="branding">Branding</TabsTrigger>
            <TabsTrigger value="colors">Farben</TabsTrigger>
            <TabsTrigger value="domain">Domain</TabsTrigger>
            <TabsTrigger value="email">E-Mail</TabsTrigger>
          </TabsList>

          {/* Branding Tab */}
          <TabsContent value="branding" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Image className="h-5 w-5" />
                  Logo & Favicon
                </CardTitle>
                <CardDescription>
                  Laden Sie Ihr Firmenlogo und Favicon hoch
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  {/* Logo Upload */}
                  <div className="space-y-4">
                    <Label>Firmenlogo</Label>
                    <div className="border-2 border-dashed rounded-lg p-6 text-center hover:border-primary transition-colors cursor-pointer">
                      {settings.logoUrl ? (
                        <img 
                          src={settings.logoUrl} 
                          alt="Logo" 
                          className="max-h-20 mx-auto"
                        />
                      ) : (
                        <div className="space-y-2">
                          <Upload className="h-8 w-8 mx-auto text-muted-foreground" />
                          <p className="text-sm text-muted-foreground">
                            Klicken oder ziehen Sie ein Bild hierher
                          </p>
                          <p className="text-xs text-muted-foreground">
                            PNG, SVG oder JPG (max. 2MB)
                          </p>
                        </div>
                      )}
                    </div>
                    <Input
                      placeholder="Oder Logo-URL eingeben"
                      value={settings.logoUrl}
                      onChange={(e) => setSettings({ ...settings, logoUrl: e.target.value })}
                    />
                  </div>

                  {/* Favicon Upload */}
                  <div className="space-y-4">
                    <Label>Favicon</Label>
                    <div className="border-2 border-dashed rounded-lg p-6 text-center hover:border-primary transition-colors cursor-pointer">
                      {settings.faviconUrl ? (
                        <img 
                          src={settings.faviconUrl} 
                          alt="Favicon" 
                          className="h-16 w-16 mx-auto"
                        />
                      ) : (
                        <div className="space-y-2">
                          <Upload className="h-8 w-8 mx-auto text-muted-foreground" />
                          <p className="text-sm text-muted-foreground">
                            32x32 oder 64x64 Pixel
                          </p>
                          <p className="text-xs text-muted-foreground">
                            PNG oder ICO
                          </p>
                        </div>
                      )}
                    </div>
                    <Input
                      placeholder="Oder Favicon-URL eingeben"
                      value={settings.faviconUrl}
                      onChange={(e) => setSettings({ ...settings, faviconUrl: e.target.value })}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="companyName">Firmenname</Label>
                  <Input
                    id="companyName"
                    value={settings.companyName}
                    onChange={(e) => setSettings({ ...settings, companyName: e.target.value })}
                    placeholder="Ihr Firmenname"
                  />
                  <p className="text-xs text-muted-foreground">
                    Wird im Header und Footer der Plattform angezeigt
                  </p>
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <Label>„Powered by LOGIK SYSTEMS" ausblenden</Label>
                    <p className="text-sm text-muted-foreground">
                      Entfernt den LOGIK SYSTEMS Hinweis aus dem Footer
                    </p>
                  </div>
                  <Switch
                    checked={settings.hidePoweredBy}
                    onCheckedChange={(checked) => setSettings({ ...settings, hidePoweredBy: checked })}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Colors Tab */}
          <TabsContent value="colors" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Palette className="h-5 w-5" />
                  Farbschema
                </CardTitle>
                <CardDescription>
                  Passen Sie die Farben an Ihre Markenidentität an
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="primaryColor">Primärfarbe</Label>
                    <div className="flex gap-2">
                      <Input
                        type="color"
                        id="primaryColor"
                        value={settings.primaryColor}
                        onChange={(e) => setSettings({ ...settings, primaryColor: e.target.value })}
                        className="w-16 h-10 p-1 cursor-pointer"
                      />
                      <Input
                        value={settings.primaryColor}
                        onChange={(e) => setSettings({ ...settings, primaryColor: e.target.value })}
                        placeholder="#2563eb"
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Buttons, Links, Akzente
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="secondaryColor">Sekundärfarbe</Label>
                    <div className="flex gap-2">
                      <Input
                        type="color"
                        id="secondaryColor"
                        value={settings.secondaryColor}
                        onChange={(e) => setSettings({ ...settings, secondaryColor: e.target.value })}
                        className="w-16 h-10 p-1 cursor-pointer"
                      />
                      <Input
                        value={settings.secondaryColor}
                        onChange={(e) => setSettings({ ...settings, secondaryColor: e.target.value })}
                        placeholder="#1e40af"
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Hover-Zustände, Hintergründe
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="accentColor">Akzentfarbe</Label>
                    <div className="flex gap-2">
                      <Input
                        type="color"
                        id="accentColor"
                        value={settings.accentColor}
                        onChange={(e) => setSettings({ ...settings, accentColor: e.target.value })}
                        className="w-16 h-10 p-1 cursor-pointer"
                      />
                      <Input
                        value={settings.accentColor}
                        onChange={(e) => setSettings({ ...settings, accentColor: e.target.value })}
                        placeholder="#3b82f6"
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Hervorhebungen, Badges
                    </p>
                  </div>
                </div>

                {/* Preview */}
                <div className="border rounded-lg p-6 space-y-4">
                  <h4 className="font-semibold">Vorschau</h4>
                  <div className="flex flex-wrap gap-3">
                    <Button style={{ backgroundColor: settings.primaryColor }}>
                      Primär Button
                    </Button>
                    <Button variant="outline" style={{ borderColor: settings.primaryColor, color: settings.primaryColor }}>
                      Outline Button
                    </Button>
                    <Badge style={{ backgroundColor: settings.accentColor }}>
                      Badge
                    </Badge>
                  </div>
                  <div className="flex gap-4 text-sm">
                    <a href="#" style={{ color: settings.primaryColor }} className="hover:underline">
                      Beispiel Link
                    </a>
                    <span style={{ color: settings.secondaryColor }}>
                      Sekundärer Text
                    </span>
                  </div>
                </div>

                {/* Custom CSS */}
                <div className="space-y-2">
                  <Label htmlFor="customCss">Benutzerdefiniertes CSS</Label>
                  <Textarea
                    id="customCss"
                    value={settings.customCss}
                    onChange={(e) => setSettings({ ...settings, customCss: e.target.value })}
                    placeholder=".custom-class { ... }"
                    className="font-mono text-sm"
                    rows={6}
                  />
                  <p className="text-xs text-muted-foreground">
                    Fügen Sie eigenes CSS hinzu, um das Erscheinungsbild weiter anzupassen
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Domain Tab */}
          <TabsContent value="domain" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="h-5 w-5" />
                  Eigene Domain
                </CardTitle>
                <CardDescription>
                  Verwenden Sie Ihre eigene Domain für die Plattform
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="customDomain">Domain</Label>
                  <div className="flex gap-2">
                    <Input
                      id="customDomain"
                      value={settings.customDomain}
                      onChange={(e) => setSettings({ ...settings, customDomain: e.target.value })}
                      placeholder="compliance.ihre-firma.de"
                    />
                    <Button 
                      variant="outline" 
                      onClick={handleVerifyDomain}
                      disabled={!settings.customDomain}
                    >
                      Verifizieren
                    </Button>
                  </div>
                </div>

                {settings.customDomain && (
                  <div className={`p-4 rounded-lg ${settings.domainVerified ? 'bg-green-50 border-green-200' : 'bg-yellow-50 border-yellow-200'} border`}>
                    <div className="flex items-center gap-2">
                      {settings.domainVerified ? (
                        <>
                          <CheckCircle className="h-5 w-5 text-green-600" />
                          <span className="font-medium text-green-900">Domain verifiziert</span>
                        </>
                      ) : (
                        <>
                          <AlertCircle className="h-5 w-5 text-yellow-600" />
                          <span className="font-medium text-yellow-900">Verifizierung ausstehend</span>
                        </>
                      )}
                    </div>
                  </div>
                )}

                {settings.customDomain && !settings.domainVerified && (
                  <div className="space-y-4">
                    <h4 className="font-semibold">DNS-Einstellungen</h4>
                    <p className="text-sm text-muted-foreground">
                      Fügen Sie folgende DNS-Records bei Ihrem Domain-Provider hinzu:
                    </p>
                    <div className="bg-muted rounded-lg p-4 space-y-3 font-mono text-sm">
                      <div>
                        <span className="text-muted-foreground">Type:</span> CNAME<br />
                        <span className="text-muted-foreground">Name:</span> {settings.customDomain.split('.')[0]}<br />
                        <span className="text-muted-foreground">Value:</span> cname.logik-systems.com
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Email Tab */}
          <TabsContent value="email" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="h-5 w-5" />
                  E-Mail Branding
                </CardTitle>
                <CardDescription>
                  Passen Sie das Erscheinungsbild von E-Mails an
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="emailFromName">Absendername</Label>
                  <Input
                    id="emailFromName"
                    value={settings.emailFromName}
                    onChange={(e) => setSettings({ ...settings, emailFromName: e.target.value })}
                    placeholder="Ihr Firmenname"
                  />
                  <p className="text-xs text-muted-foreground">
                    Wird als Absender in E-Mails angezeigt
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="emailFooterText">E-Mail Footer</Label>
                  <Textarea
                    id="emailFooterText"
                    value={settings.emailFooterText}
                    onChange={(e) => setSettings({ ...settings, emailFooterText: e.target.value })}
                    placeholder="© 2025 Ihre Firma. Alle Rechte vorbehalten."
                    rows={3}
                  />
                  <p className="text-xs text-muted-foreground">
                    Wird am Ende jeder E-Mail angezeigt
                  </p>
                </div>

                {/* Email Preview */}
                <div className="border rounded-lg overflow-hidden">
                  <div className="bg-muted px-4 py-2 border-b">
                    <span className="text-sm font-medium">E-Mail Vorschau</span>
                  </div>
                  <div className="p-6 space-y-4">
                    <div className="flex items-center gap-3">
                      {settings.logoUrl ? (
                        <img src={settings.logoUrl} alt="Logo" className="h-8" />
                      ) : (
                        <div className="h-8 w-32 bg-muted rounded flex items-center justify-center text-xs text-muted-foreground">
                          Ihr Logo
                        </div>
                      )}
                    </div>
                    <div className="space-y-2">
                      <h3 className="font-semibold">Compliance-Update</h3>
                      <p className="text-sm text-muted-foreground">
                        Ihr AI-System "Customer Service Bot" hat den Compliance-Status aktualisiert...
                      </p>
                    </div>
                    <Button style={{ backgroundColor: settings.primaryColor }} size="sm">
                      Details ansehen
                    </Button>
                    <hr />
                    <p className="text-xs text-muted-foreground">
                      {settings.emailFooterText}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
