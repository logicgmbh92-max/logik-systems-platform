import { useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Building2, Plus, Users, Globe, Palette, Settings, Check, X, ExternalLink, Copy, Trash2, UserPlus } from 'lucide-react';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';

export default function TenantManagement() {
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedTenant, setSelectedTenant] = useState<number | null>(null);
  const [newTenant, setNewTenant] = useState({
    name: '',
    slug: '',
    companyName: '',
    supportEmail: '',
    maxUsers: 10,
    maxAiSystems: 50,
  });
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'admin' | 'member' | 'viewer'>('member');

  const utils = trpc.useUtils();
  const { data: tenants, isLoading } = trpc.tenant.list.useQuery();
  const { data: slugAvailable } = trpc.tenant.checkSlug.useQuery(
    { slug: newTenant.slug },
    { enabled: newTenant.slug.length > 2 }
  );

  const createMutation = trpc.tenant.create.useMutation({
    onSuccess: () => {
      toast.success('Mandant erstellt');
      setIsCreateOpen(false);
      setNewTenant({
        name: '',
        slug: '',
        companyName: '',
        supportEmail: '',
        maxUsers: 10,
        maxAiSystems: 50,
      });
      utils.tenant.invalidate();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const inviteMutation = trpc.tenant.inviteUser.useMutation({
    onSuccess: () => {
      toast.success('Einladung gesendet');
      setInviteEmail('');
      utils.tenant.invalidate();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const removeMutation = trpc.tenant.removeUser.useMutation({
    onSuccess: () => {
      toast.success('Benutzer entfernt');
      utils.tenant.invalidate();
    },
  });

  const handleCreate = () => {
    if (!newTenant.name || !newTenant.slug) {
      toast.error('Bitte Name und Subdomain eingeben');
      return;
    }
    createMutation.mutate(newTenant);
  };

  const handleInvite = (tenantId: number) => {
    if (!inviteEmail) {
      toast.error('Bitte E-Mail-Adresse eingeben');
      return;
    }
    inviteMutation.mutate({ tenantId, email: inviteEmail, role: inviteRole });
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('In Zwischenablage kopiert');
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('de-DE', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-800">Aktiv</Badge>;
      case 'trial':
        return <Badge className="bg-blue-100 text-blue-800">Testphase</Badge>;
      case 'suspended':
        return <Badge className="bg-red-100 text-red-800">Gesperrt</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <DashboardLayout>
      <div className="container py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold">White-Label Mandanten</h1>
            <p className="text-muted-foreground mt-2">
              Verwalten Sie Ihre White-Label-Instanzen für Reseller und Partner
            </p>
          </div>
          <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Neuer Mandant
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Neuen Mandanten erstellen</DialogTitle>
                <DialogDescription>
                  Erstellen Sie eine neue White-Label-Instanz für einen Partner oder Reseller
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 mt-4">
                <div>
                  <Label>Name</Label>
                  <Input
                    value={newTenant.name}
                    onChange={(e) => setNewTenant({ ...newTenant, name: e.target.value })}
                    placeholder="z.B. Partner GmbH"
                  />
                </div>
                <div>
                  <Label>Subdomain</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      value={newTenant.slug}
                      onChange={(e) => setNewTenant({ ...newTenant, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })}
                      placeholder="partner"
                    />
                    <span className="text-sm text-muted-foreground whitespace-nowrap">.logik-systems.eu</span>
                  </div>
                  {newTenant.slug.length > 2 && (
                    <p className={`text-sm mt-1 ${slugAvailable?.available ? 'text-green-600' : 'text-red-600'}`}>
                      {slugAvailable?.available ? '✓ Verfügbar' : '✗ Bereits vergeben'}
                    </p>
                  )}
                </div>
                <div>
                  <Label>Firmenname (optional)</Label>
                  <Input
                    value={newTenant.companyName}
                    onChange={(e) => setNewTenant({ ...newTenant, companyName: e.target.value })}
                    placeholder="Partner GmbH"
                  />
                </div>
                <div>
                  <Label>Support-E-Mail (optional)</Label>
                  <Input
                    type="email"
                    value={newTenant.supportEmail}
                    onChange={(e) => setNewTenant({ ...newTenant, supportEmail: e.target.value })}
                    placeholder="support@partner.de"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Max. Benutzer</Label>
                    <Input
                      type="number"
                      value={newTenant.maxUsers}
                      onChange={(e) => setNewTenant({ ...newTenant, maxUsers: parseInt(e.target.value) })}
                    />
                  </div>
                  <div>
                    <Label>Max. KI-Systeme</Label>
                    <Input
                      type="number"
                      value={newTenant.maxAiSystems}
                      onChange={(e) => setNewTenant({ ...newTenant, maxAiSystems: parseInt(e.target.value) })}
                    />
                  </div>
                </div>
                <Button 
                  onClick={handleCreate} 
                  className="w-full" 
                  disabled={createMutation.isPending || !slugAvailable?.available}
                >
                  {createMutation.isPending ? 'Erstelle...' : 'Mandant erstellen'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Tenant List */}
        {isLoading ? (
          <div className="text-center py-12">Laden...</div>
        ) : tenants && tenants.length > 0 ? (
          <div className="space-y-6">
            {tenants.map((tenant) => (
              <Card key={tenant.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-primary/10 rounded-lg">
                        <Building2 className="h-6 w-6 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          {tenant.name}
                          {getStatusBadge(tenant.status)}
                        </CardTitle>
                        <CardDescription className="flex items-center gap-2 mt-1">
                          <Globe className="h-4 w-4" />
                          {tenant.slug}.logik-systems.eu
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0"
                            onClick={() => copyToClipboard(`https://${tenant.slug}.logik-systems.eu`)}
                          >
                            <Copy className="h-3 w-3" />
                          </Button>
                        </CardDescription>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" asChild>
                        <a href={`https://${tenant.slug}.logik-systems.eu`} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="h-4 w-4 mr-1" />
                          Öffnen
                        </a>
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => setSelectedTenant(selectedTenant === tenant.id ? null : tenant.id)}
                      >
                        <Settings className="h-4 w-4 mr-1" />
                        Verwalten
                      </Button>
                    </div>
                  </div>
                </CardHeader>

                {selectedTenant === tenant.id && (
                  <CardContent>
                    <Tabs defaultValue="overview">
                      <TabsList>
                        <TabsTrigger value="overview">Übersicht</TabsTrigger>
                        <TabsTrigger value="users">Benutzer</TabsTrigger>
                        <TabsTrigger value="branding">Branding</TabsTrigger>
                        <TabsTrigger value="domain">Domain</TabsTrigger>
                      </TabsList>

                      <TabsContent value="overview" className="mt-4">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          <div className="p-4 bg-muted rounded-lg">
                            <p className="text-sm text-muted-foreground">Status</p>
                            <p className="font-medium mt-1">{tenant.status === 'active' ? 'Aktiv' : tenant.status === 'trial' ? 'Testphase' : 'Gesperrt'}</p>
                          </div>
                          <div className="p-4 bg-muted rounded-lg">
                            <p className="text-sm text-muted-foreground">Erstellt am</p>
                            <p className="font-medium mt-1">{formatDate(tenant.createdAt)}</p>
                          </div>
                          <div className="p-4 bg-muted rounded-lg">
                            <p className="text-sm text-muted-foreground">Max. Benutzer</p>
                            <p className="font-medium mt-1">{tenant.maxUsers}</p>
                          </div>
                          <div className="p-4 bg-muted rounded-lg">
                            <p className="text-sm text-muted-foreground">Max. KI-Systeme</p>
                            <p className="font-medium mt-1">{tenant.maxAiSystems}</p>
                          </div>
                        </div>
                        {tenant.trialEndsAt && tenant.status === 'trial' && (
                          <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                            <p className="text-sm text-blue-800">
                              Testphase endet am {formatDate(tenant.trialEndsAt)}
                            </p>
                          </div>
                        )}
                      </TabsContent>

                      <TabsContent value="users" className="mt-4">
                        <TenantUsers tenantId={tenant.id} onInvite={handleInvite} onRemove={(userId) => removeMutation.mutate({ tenantId: tenant.id, userId })} />
                      </TabsContent>

                      <TabsContent value="branding" className="mt-4">
                        <TenantBranding tenantId={tenant.id} />
                      </TabsContent>

                      <TabsContent value="domain" className="mt-4">
                        <TenantDomain tenantId={tenant.id} currentDomain={tenant.customDomain} verified={tenant.domainVerified} />
                      </TabsContent>
                    </Tabs>
                  </CardContent>
                )}
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="py-12 text-center">
              <Building2 className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
              <p className="text-muted-foreground">Keine Mandanten vorhanden</p>
              <p className="text-sm text-muted-foreground mt-1">
                Erstellen Sie Ihren ersten White-Label-Mandanten
              </p>
              <Button className="mt-4" onClick={() => setIsCreateOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Mandant erstellen
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}

// Tenant Users Component
function TenantUsers({ tenantId, onInvite, onRemove }: { tenantId: number; onInvite: (tenantId: number) => void; onRemove: (userId: number) => void }) {
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'admin' | 'member' | 'viewer'>('member');
  const { data: members } = trpc.tenant.members.useQuery({ tenantId });

  const inviteMutation = trpc.tenant.inviteUser.useMutation({
    onSuccess: () => {
      toast.success('Einladung gesendet');
      setInviteEmail('');
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleInvite = () => {
    if (!inviteEmail) {
      toast.error('Bitte E-Mail-Adresse eingeben');
      return;
    }
    inviteMutation.mutate({ tenantId, email: inviteEmail, role: inviteRole });
  };

  const getRoleName = (role: string) => {
    switch (role) {
      case 'owner': return 'Eigentümer';
      case 'admin': return 'Administrator';
      case 'member': return 'Mitglied';
      case 'viewer': return 'Betrachter';
      default: return role;
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <Input
          placeholder="E-Mail-Adresse"
          value={inviteEmail}
          onChange={(e) => setInviteEmail(e.target.value)}
          className="flex-1"
        />
        <select
          value={inviteRole}
          onChange={(e) => setInviteRole(e.target.value as typeof inviteRole)}
          className="px-3 py-2 border rounded-md"
        >
          <option value="viewer">Betrachter</option>
          <option value="member">Mitglied</option>
          <option value="admin">Administrator</option>
        </select>
        <Button onClick={handleInvite} disabled={inviteMutation.isPending}>
          <UserPlus className="h-4 w-4 mr-1" />
          Einladen
        </Button>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Benutzer</TableHead>
            <TableHead>Rolle</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Aktionen</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {members?.map(({ membership, user }) => (
            <TableRow key={membership.id}>
              <TableCell>
                <div>
                  <p className="font-medium">{user.name || 'Unbekannt'}</p>
                  <p className="text-sm text-muted-foreground">{user.email}</p>
                </div>
              </TableCell>
              <TableCell>
                <Badge variant="secondary">{getRoleName(membership.role)}</Badge>
              </TableCell>
              <TableCell>
                {membership.acceptedAt ? (
                  <span className="text-green-600 flex items-center gap-1">
                    <Check className="h-4 w-4" /> Akzeptiert
                  </span>
                ) : (
                  <span className="text-orange-600 flex items-center gap-1">
                    <X className="h-4 w-4" /> Ausstehend
                  </span>
                )}
              </TableCell>
              <TableCell className="text-right">
                {membership.role !== 'owner' && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onRemove(user.id)}
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

// Tenant Branding Component
function TenantBranding({ tenantId }: { tenantId: number }) {
  const [branding, setBranding] = useState({
    logoUrl: '',
    primaryColor: '#3b82f6',
    secondaryColor: '#1e40af',
    companyName: '',
    supportEmail: '',
  });

  const updateMutation = trpc.tenant.updateBranding.useMutation({
    onSuccess: () => {
      toast.success('Branding aktualisiert');
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleSave = () => {
    updateMutation.mutate({ tenantId, ...branding });
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Logo-URL</Label>
          <Input
            value={branding.logoUrl}
            onChange={(e) => setBranding({ ...branding, logoUrl: e.target.value })}
            placeholder="https://example.com/logo.png"
          />
        </div>
        <div>
          <Label>Firmenname</Label>
          <Input
            value={branding.companyName}
            onChange={(e) => setBranding({ ...branding, companyName: e.target.value })}
            placeholder="Partner GmbH"
          />
        </div>
        <div>
          <Label>Primärfarbe</Label>
          <div className="flex gap-2">
            <Input
              type="color"
              value={branding.primaryColor}
              onChange={(e) => setBranding({ ...branding, primaryColor: e.target.value })}
              className="w-12 h-10 p-1"
            />
            <Input
              value={branding.primaryColor}
              onChange={(e) => setBranding({ ...branding, primaryColor: e.target.value })}
              placeholder="#3b82f6"
            />
          </div>
        </div>
        <div>
          <Label>Sekundärfarbe</Label>
          <div className="flex gap-2">
            <Input
              type="color"
              value={branding.secondaryColor}
              onChange={(e) => setBranding({ ...branding, secondaryColor: e.target.value })}
              className="w-12 h-10 p-1"
            />
            <Input
              value={branding.secondaryColor}
              onChange={(e) => setBranding({ ...branding, secondaryColor: e.target.value })}
              placeholder="#1e40af"
            />
          </div>
        </div>
        <div className="col-span-2">
          <Label>Support-E-Mail</Label>
          <Input
            type="email"
            value={branding.supportEmail}
            onChange={(e) => setBranding({ ...branding, supportEmail: e.target.value })}
            placeholder="support@partner.de"
          />
        </div>
      </div>
      <Button onClick={handleSave} disabled={updateMutation.isPending}>
        <Palette className="h-4 w-4 mr-2" />
        {updateMutation.isPending ? 'Speichere...' : 'Branding speichern'}
      </Button>
    </div>
  );
}

// Tenant Domain Component
function TenantDomain({ tenantId, currentDomain, verified }: { tenantId: number; currentDomain: string | null; verified: boolean }) {
  const [domain, setDomain] = useState(currentDomain || '');

  const setDomainMutation = trpc.tenant.setDomain.useMutation({
    onSuccess: (data) => {
      toast.success('Domain konfiguriert. Bitte DNS-Eintrag hinzufügen.');
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const verifyMutation = trpc.tenant.verifyDomain.useMutation({
    onSuccess: () => {
      toast.success('Domain verifiziert!');
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  return (
    <div className="space-y-4">
      <div>
        <Label>Custom Domain</Label>
        <div className="flex gap-2">
          <Input
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            placeholder="compliance.partner.de"
          />
          <Button 
            onClick={() => setDomainMutation.mutate({ tenantId, domain })}
            disabled={setDomainMutation.isPending}
          >
            Konfigurieren
          </Button>
        </div>
      </div>

      {currentDomain && (
        <div className={`p-4 rounded-lg ${verified ? 'bg-green-50 border border-green-200' : 'bg-yellow-50 border border-yellow-200'}`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium">{currentDomain}</p>
              <p className={`text-sm ${verified ? 'text-green-600' : 'text-yellow-600'}`}>
                {verified ? '✓ Verifiziert' : '⏳ Verifizierung ausstehend'}
              </p>
            </div>
            {!verified && (
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => verifyMutation.mutate({ tenantId })}
                disabled={verifyMutation.isPending}
              >
                Verifizieren
              </Button>
            )}
          </div>
          {!verified && (
            <div className="mt-4 p-3 bg-white rounded border">
              <p className="text-sm font-medium mb-2">DNS-Konfiguration:</p>
              <code className="text-xs bg-gray-100 p-2 rounded block">
                CNAME {currentDomain} → [slug].logik-systems.eu
              </code>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
