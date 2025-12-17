import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { Plus, Search, Bot, Shield, AlertTriangle, CheckCircle2, Trash2, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { useLocation } from "wouter";

export default function AISystems() {
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    category: "",
    purpose: "",
    technology: "",
    dataTypes: "",
    deployment: "cloud" as "cloud" | "on-premise" | "hybrid",
  });

  const { data: systems, isLoading, refetch } = trpc.aiSystems.list.useQuery();
  const createMutation = trpc.aiSystems.create.useMutation({
    onSuccess: () => {
      toast.success("AI System created successfully");
      setIsCreateDialogOpen(false);
      setFormData({
        name: "",
        description: "",
        category: "",
        purpose: "",
        technology: "",
        dataTypes: "",
        deployment: "cloud",
      });
      refetch();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const deleteMutation = trpc.aiSystems.delete.useMutation({
    onSuccess: () => {
      toast.success("AI System deleted");
      refetch();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const reclassifyMutation = trpc.aiSystems.reclassify.useMutation({
    onSuccess: (data) => {
      toast.success(`Risk level updated to: ${data.riskLevel}`);
      refetch();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const filteredSystems = systems?.filter((system) => system.name.toLowerCase().includes(searchQuery.toLowerCase()) || system.description?.toLowerCase().includes(searchQuery.toLowerCase()));

  const handleCreate = () => {
    if (!formData.name) {
      toast.error("Please enter a system name");
      return;
    }
    createMutation.mutate(formData);
  };

  const riskLevelColors = {
    unacceptable: "destructive",
    high: "destructive",
    limited: "warning",
    minimal: "default",
  } as const;

  const complianceStatusColors = {
    compliant: "default",
    "non-compliant": "destructive",
    pending: "secondary",
    "review-needed": "warning",
  } as const;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold">L</div>
            <span className="font-bold text-xl">LOGIK SYSTEMS</span>
          </div>
          <nav className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => setLocation("/dashboard")}>
              Dashboard
            </Button>
            <Button variant="default" onClick={() => setLocation("/dashboard/systems")}>
              AI Systems
            </Button>
            <Button variant="ghost" onClick={() => setLocation("/dashboard/reports")}>
              Reports
            </Button>
          </nav>
        </div>
      </header>

      <div className="container py-8 space-y-8">
        {/* Header Section */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">AI Systems</h1>
            <p className="text-muted-foreground">Manage and monitor your AI systems for EU AI Act compliance</p>
          </div>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add AI System
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Add New AI System</DialogTitle>
                <DialogDescription>Register a new AI system for compliance tracking and risk classification.</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="name">System Name *</Label>
                  <Input id="name" placeholder="e.g., Customer Service Chatbot" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea id="description" placeholder="Describe the AI system's functionality and purpose" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} rows={3} />
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="category">Category</Label>
                    <Input id="category" placeholder="e.g., NLP, Computer Vision" value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="technology">Technology</Label>
                    <Input id="technology" placeholder="e.g., GPT-4, TensorFlow" value={formData.technology} onChange={(e) => setFormData({ ...formData, technology: e.target.value })} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="purpose">Purpose</Label>
                  <Textarea id="purpose" placeholder="What is this AI system used for?" value={formData.purpose} onChange={(e) => setFormData({ ...formData, purpose: e.target.value })} rows={2} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="dataTypes">Data Types Processed</Label>
                  <Input id="dataTypes" placeholder="e.g., text, images, personal data" value={formData.dataTypes} onChange={(e) => setFormData({ ...formData, dataTypes: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="deployment">Deployment Type</Label>
                  <Select value={formData.deployment} onValueChange={(value: any) => setFormData({ ...formData, deployment: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cloud">Cloud</SelectItem>
                      <SelectItem value="on-premise">On-Premise</SelectItem>
                      <SelectItem value="hybrid">Hybrid</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleCreate} disabled={createMutation.isPending}>
                  {createMutation.isPending ? "Creating..." : "Create System"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Search */}
        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search AI systems..." className="pl-10" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
          </div>
        </div>

        {/* Systems Grid */}
        {isLoading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading AI systems...</p>
          </div>
        ) : filteredSystems && filteredSystems.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredSystems.map((system) => (
              <Card key={system.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="flex items-center gap-2 mb-2">
                        <Bot className="h-5 w-5 text-primary" />
                        {system.name}
                      </CardTitle>
                      <CardDescription className="line-clamp-2">{system.description || "No description"}</CardDescription>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {system.riskLevel && (
                      <Badge variant={riskLevelColors[system.riskLevel] as any} className="capitalize">
                        <Shield className="h-3 w-3 mr-1" />
                        {system.riskLevel} Risk
                      </Badge>
                    )}
                    {system.complianceStatus && (
                      <Badge variant={complianceStatusColors[system.complianceStatus] as any} className="capitalize">
                        {system.complianceStatus === "compliant" && <CheckCircle2 className="h-3 w-3 mr-1" />}
                        {system.complianceStatus === "non-compliant" && <AlertTriangle className="h-3 w-3 mr-1" />}
                        {system.complianceStatus.replace("-", " ")}
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  {system.category && (
                    <div className="text-sm">
                      <span className="text-muted-foreground">Category:</span> <span className="font-medium">{system.category}</span>
                    </div>
                  )}
                  {system.deployment && (
                    <div className="text-sm">
                      <span className="text-muted-foreground">Deployment:</span> <span className="font-medium capitalize">{system.deployment}</span>
                    </div>
                  )}
                  <div className="flex gap-2 pt-2">
                    <Button variant="outline" size="sm" className="flex-1" onClick={() => setLocation(`/dashboard/systems/${system.id}`)}>
                      View Details
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => reclassifyMutation.mutate({ id: system.id })} disabled={reclassifyMutation.isPending} title="Reclassify risk level">
                      <RefreshCw className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        if (confirm("Are you sure you want to delete this AI system?")) {
                          deleteMutation.mutate({ id: system.id });
                        }
                      }}
                      disabled={deleteMutation.isPending}
                      title="Delete system"
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="text-center py-12">
              <Bot className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">No AI Systems Found</h3>
              <p className="text-muted-foreground mb-6">{searchQuery ? "Try adjusting your search query" : "Start by adding your first AI system to begin compliance tracking"}</p>
              <Button onClick={() => setIsCreateDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add AI System
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
