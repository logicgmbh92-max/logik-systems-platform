import { useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Award, CheckCircle, Circle, Clock, FileText, Play, Plus, Trash2, ArrowRight, Shield, Building2, Users } from 'lucide-react';
import { toast } from 'sonner';
import { trpc } from '@/lib/trpc';

const WORKFLOW_TYPES = {
  self_assessment: {
    name: 'Selbstbewertung',
    description: 'Interne Konformitätsbewertung für Systeme mit geringerem Risiko',
    icon: Shield,
    duration: '2-4 Wochen',
  },
  third_party: {
    name: 'Drittprüfung',
    description: 'Externe Prüfung durch akkreditierte Prüfstellen',
    icon: Building2,
    duration: '2-3 Monate',
  },
  notified_body: {
    name: 'Benannte Stelle',
    description: 'Vollständige Konformitätsbewertung für Hochrisiko-Systeme',
    icon: Users,
    duration: '4-6 Monate',
  },
};

const CERTIFICATION_TYPES = {
  ce_marking: 'CE-Kennzeichnung',
  conformity_assessment: 'Konformitätsbewertung',
  quality_management: 'Qualitätsmanagement',
  full_certification: 'Vollzertifizierung',
};

const STATUS_COLORS = {
  not_started: 'bg-gray-100 text-gray-800',
  in_progress: 'bg-blue-100 text-blue-800',
  review: 'bg-yellow-100 text-yellow-800',
  completed: 'bg-green-100 text-green-800',
  certified: 'bg-emerald-100 text-emerald-800',
  rejected: 'bg-red-100 text-red-800',
};

const STEP_STATUS_ICONS = {
  locked: Circle,
  available: Circle,
  in_progress: Clock,
  completed: CheckCircle,
  skipped: Circle,
};

export default function CertificationWorkflow() {
  const [selectedWorkflow, setSelectedWorkflow] = useState<number | null>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [newWorkflowType, setNewWorkflowType] = useState<string>('');
  const [newCertificationType, setNewCertificationType] = useState<string>('');
  const [selectedAiSystem, setSelectedAiSystem] = useState<string>('');

  const { data: workflows, refetch } = trpc.certification.list.useQuery();
  const { data: aiSystems } = trpc.aiSystems.list.useQuery();
  const { data: workflowDetails } = trpc.certification.get.useQuery(
    { id: selectedWorkflow! },
    { enabled: !!selectedWorkflow }
  );
  const { data: requirements } = trpc.certification.requirements.useQuery(
    { workflowType: newWorkflowType as 'self_assessment' | 'third_party' | 'notified_body' },
    { enabled: !!newWorkflowType }
  );

  const createMutation = trpc.certification.create.useMutation();
  const startMutation = trpc.certification.start.useMutation();
  const completeStepMutation = trpc.certification.completeStep.useMutation();
  const deleteMutation = trpc.certification.delete.useMutation();

  const handleCreate = async () => {
    if (!selectedAiSystem || !newWorkflowType || !newCertificationType) {
      toast.error('Bitte füllen Sie alle Felder aus');
      return;
    }

    try {
      const result = await createMutation.mutateAsync({
        aiSystemId: parseInt(selectedAiSystem),
        workflowType: newWorkflowType as 'self_assessment' | 'third_party' | 'notified_body',
        targetCertification: newCertificationType as 'ce_marking' | 'conformity_assessment' | 'quality_management' | 'full_certification',
      });
      toast.success('Zertifizierungs-Workflow erstellt');
      setShowCreateDialog(false);
      setSelectedWorkflow(result.id);
      refetch();
    } catch (error) {
      toast.error('Fehler beim Erstellen');
    }
  };

  const handleStart = async (workflowId: number) => {
    try {
      await startMutation.mutateAsync({ workflowId });
      toast.success('Workflow gestartet');
      refetch();
    } catch (error) {
      toast.error('Fehler beim Starten');
    }
  };

  const handleCompleteStep = async (workflowId: number, stepId: number) => {
    try {
      const result = await completeStepMutation.mutateAsync({
        workflowId,
        stepId,
      });
      if (result.isComplete) {
        toast.success('🎉 Workflow abgeschlossen!');
      } else {
        toast.success('Schritt abgeschlossen');
      }
      refetch();
    } catch (error) {
      toast.error('Fehler beim Abschließen');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteMutation.mutateAsync({ id });
      toast.success('Workflow gelöscht');
      setSelectedWorkflow(null);
      refetch();
    } catch (error) {
      toast.error('Fehler beim Löschen');
    }
  };

  const parseJSON = (str: string | null) => {
    if (!str) return [];
    try {
      return JSON.parse(str);
    } catch {
      return [];
    }
  };

  return (
    <DashboardLayout>
      <div className="container py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">Zertifizierungs-Workflow</h1>
            <p className="text-muted-foreground mt-2">
              Schritt-für-Schritt Anleitung zur EU AI Act Zertifizierung
            </p>
          </div>
          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Neuer Workflow
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Neuen Zertifizierungs-Workflow erstellen</DialogTitle>
                <DialogDescription>
                  Wählen Sie das KI-System und den Zertifizierungstyp
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-6 py-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">KI-System</label>
                  <Select value={selectedAiSystem} onValueChange={setSelectedAiSystem}>
                    <SelectTrigger>
                      <SelectValue placeholder="KI-System auswählen" />
                    </SelectTrigger>
                    <SelectContent>
                      {aiSystems?.map((system) => (
                        <SelectItem key={system.id} value={system.id.toString()}>
                          {system.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Workflow-Typ</label>
                  <div className="grid grid-cols-3 gap-3">
                    {Object.entries(WORKFLOW_TYPES).map(([key, type]) => {
                      const Icon = type.icon;
                      return (
                        <button
                          key={key}
                          onClick={() => setNewWorkflowType(key)}
                          className={`p-4 border rounded-lg text-left transition-colors ${
                            newWorkflowType === key ? 'border-primary bg-primary/5' : 'hover:bg-muted'
                          }`}
                        >
                          <Icon className="h-6 w-6 mb-2" />
                          <p className="font-medium text-sm">{type.name}</p>
                          <p className="text-xs text-muted-foreground mt-1">{type.duration}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Zertifizierungsziel</label>
                  <Select value={newCertificationType} onValueChange={setNewCertificationType}>
                    <SelectTrigger>
                      <SelectValue placeholder="Zertifizierung auswählen" />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(CERTIFICATION_TYPES).map(([key, name]) => (
                        <SelectItem key={key} value={key}>
                          {name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {requirements && (
                  <div className="bg-muted p-4 rounded-lg">
                    <p className="font-medium mb-2">Übersicht</p>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Schritte</p>
                        <p className="font-medium">{requirements.totalSteps}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Geschätzte Dauer</p>
                        <p className="font-medium">{requirements.estimatedDuration}</p>
                      </div>
                    </div>
                  </div>
                )}

                <Button onClick={handleCreate} className="w-full">
                  Workflow erstellen
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Workflow List */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Meine Workflows</CardTitle>
              </CardHeader>
              <CardContent>
                {workflows && workflows.length > 0 ? (
                  <div className="space-y-3">
                    {workflows.map((workflow) => {
                      const completedSteps = parseJSON(workflow.completedSteps).length;
                      const progress = Math.round((completedSteps / workflow.totalSteps) * 100);
                      return (
                        <button
                          key={workflow.id}
                          onClick={() => setSelectedWorkflow(workflow.id)}
                          className={`w-full p-3 border rounded-lg text-left transition-colors ${
                            selectedWorkflow === workflow.id ? 'border-primary bg-primary/5' : 'hover:bg-muted'
                          }`}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <p className="font-medium text-sm truncate">
                              {workflow.aiSystem?.name || 'KI-System'}
                            </p>
                            <Badge className={STATUS_COLORS[workflow.status as keyof typeof STATUS_COLORS]}>
                              {workflow.status === 'not_started' ? 'Nicht gestartet' :
                               workflow.status === 'in_progress' ? 'In Bearbeitung' :
                               workflow.status === 'completed' ? 'Abgeschlossen' :
                               workflow.status === 'certified' ? 'Zertifiziert' : workflow.status}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground mb-2">
                            {WORKFLOW_TYPES[workflow.workflowType as keyof typeof WORKFLOW_TYPES]?.name}
                          </p>
                          <div className="flex items-center gap-2">
                            <Progress value={progress} className="flex-1 h-1" />
                            <span className="text-xs text-muted-foreground">{progress}%</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Award className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Noch keine Workflows</p>
                    <p className="text-sm">Erstellen Sie einen neuen Workflow</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Workflow Details */}
          <div className="lg:col-span-2">
            {!selectedWorkflow ? (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  <Award className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Wählen Sie einen Workflow aus oder erstellen Sie einen neuen</p>
                </CardContent>
              </Card>
            ) : workflowDetails ? (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>{workflowDetails.aiSystem?.name}</CardTitle>
                        <CardDescription>
                          {WORKFLOW_TYPES[workflowDetails.workflowType as keyof typeof WORKFLOW_TYPES]?.name} →{' '}
                          {CERTIFICATION_TYPES[workflowDetails.targetCertification as keyof typeof CERTIFICATION_TYPES]}
                        </CardDescription>
                      </div>
                      <div className="flex gap-2">
                        {workflowDetails.status === 'not_started' && (
                          <Button onClick={() => handleStart(workflowDetails.id)}>
                            <Play className="h-4 w-4 mr-2" />
                            Starten
                          </Button>
                        )}
                        <Button variant="outline" size="icon" onClick={() => handleDelete(workflowDetails.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-4 mb-4">
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-sm text-muted-foreground">Fortschritt</span>
                          <span className="text-sm font-medium">
                            {parseJSON(workflowDetails.completedSteps).length} / {workflowDetails.totalSteps} Schritte
                          </span>
                        </div>
                        <Progress 
                          value={(parseJSON(workflowDetails.completedSteps).length / workflowDetails.totalSteps) * 100} 
                          className="h-2" 
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Zertifizierungsschritte</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {workflowDetails.steps.map((step, index) => {
                        const Icon = STEP_STATUS_ICONS[step.status as keyof typeof STEP_STATUS_ICONS] || Circle;
                        const isActive = step.status === 'available' || step.status === 'in_progress';
                        const isCompleted = step.status === 'completed';
                        const isLocked = step.status === 'locked';

                        return (
                          <div key={step.id} className="relative">
                            {index < workflowDetails.steps.length - 1 && (
                              <div className={`absolute left-4 top-10 w-0.5 h-full -ml-px ${isCompleted ? 'bg-green-500' : 'bg-border'}`} />
                            )}
                            <div className={`flex gap-4 p-4 rounded-lg border ${isActive ? 'border-primary bg-primary/5' : isCompleted ? 'border-green-200 bg-green-50' : ''}`}>
                              <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                                isCompleted ? 'bg-green-500 text-white' : isActive ? 'bg-primary text-white' : 'bg-muted'
                              }`}>
                                {isCompleted ? (
                                  <CheckCircle className="h-5 w-5" />
                                ) : (
                                  <span className="text-sm font-medium">{step.stepNumber}</span>
                                )}
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center justify-between">
                                  <h4 className={`font-medium ${isLocked ? 'text-muted-foreground' : ''}`}>
                                    {step.title}
                                  </h4>
                                  {isActive && (
                                    <Button size="sm" onClick={() => handleCompleteStep(workflowDetails.id, step.id)}>
                                      Abschließen
                                      <ArrowRight className="h-4 w-4 ml-1" />
                                    </Button>
                                  )}
                                </div>
                                <p className={`text-sm mt-1 ${isLocked ? 'text-muted-foreground/60' : 'text-muted-foreground'}`}>
                                  {step.description}
                                </p>
                                {!isLocked && (
                                  <div className="mt-3">
                                    <p className="text-xs font-medium mb-1">Anforderungen:</p>
                                    <ul className="text-xs text-muted-foreground space-y-0.5">
                                      {parseJSON(step.requirements).slice(0, 3).map((req: string, i: number) => (
                                        <li key={i} className="flex items-center gap-1">
                                          <Circle className="h-1.5 w-1.5" />
                                          {req}
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>

                {workflowDetails.status === 'completed' && (
                  <Card className="border-green-200 bg-green-50">
                    <CardContent className="py-6 text-center">
                      <Award className="h-12 w-12 mx-auto mb-4 text-green-600" />
                      <h3 className="text-lg font-medium text-green-800">Workflow abgeschlossen!</h3>
                      <p className="text-sm text-green-600 mt-1">
                        Alle Schritte wurden erfolgreich durchgeführt.
                      </p>
                      <Button className="mt-4" variant="outline">
                        <FileText className="h-4 w-4 mr-2" />
                        Zertifikat herunterladen
                      </Button>
                    </CardContent>
                  </Card>
                )}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
