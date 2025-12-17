import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useTranslation } from "@/lib/i18n";
import { Link } from "wouter";
import { Award, CheckCircle2, Circle, ChevronRight } from "lucide-react";

interface CertificationStep {
  id: string;
  name: string;
  status: 'completed' | 'in_progress' | 'pending';
}

interface CertificationProgress {
  systemName: string;
  certificationPath: string;
  currentStep: number;
  totalSteps: number;
  steps: CertificationStep[];
  estimatedCompletion?: Date;
}

// Mock data - in real implementation, fetch from API
const mockCertifications: CertificationProgress[] = [
  {
    systemName: 'ChatBot Pro',
    certificationPath: 'Selbstbewertung',
    currentStep: 4,
    totalSteps: 6,
    steps: [
      { id: '1', name: 'Dokumentation', status: 'completed' },
      { id: '2', name: 'Risikobewertung', status: 'completed' },
      { id: '3', name: 'Technische Prüfung', status: 'completed' },
      { id: '4', name: 'Konformitätserklärung', status: 'in_progress' },
      { id: '5', name: 'Registrierung', status: 'pending' },
      { id: '6', name: 'Abschluss', status: 'pending' },
    ],
    estimatedCompletion: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
  },
  {
    systemName: 'AI Analyzer',
    certificationPath: 'Drittprüfung',
    currentStep: 2,
    totalSteps: 8,
    steps: [
      { id: '1', name: 'Vorbereitung', status: 'completed' },
      { id: '2', name: 'Dokumentation', status: 'in_progress' },
      { id: '3', name: 'Prüfstelle wählen', status: 'pending' },
    ],
    estimatedCompletion: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
  },
];

function getStatusIcon(status: CertificationStep['status']) {
  switch (status) {
    case 'completed':
      return <CheckCircle2 className="h-4 w-4 text-green-500" />;
    case 'in_progress':
      return <Circle className="h-4 w-4 text-blue-500 fill-blue-500" />;
    default:
      return <Circle className="h-4 w-4 text-muted-foreground" />;
  }
}

export function CertificationProgressWidget() {
  const { language } = useTranslation();
  
  const activeCertifications = mockCertifications.filter(c => c.currentStep < c.totalSteps);
  const totalProgress = mockCertifications.reduce((sum, c) => sum + (c.currentStep / c.totalSteps), 0) / mockCertifications.length * 100;

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-base flex items-center gap-2">
              <Award className="h-5 w-5" />
              {language === "de" ? "Zertifizierungen" : "Certifications"}
            </CardTitle>
            <CardDescription className="text-xs">
              {language === "de" ? "Fortschritt der EU AI Act Zertifizierung" : "EU AI Act certification progress"}
            </CardDescription>
          </div>
          <Badge variant="secondary">
            {activeCertifications.length} {language === "de" ? "aktiv" : "active"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {/* Overall Progress */}
        <div className="mb-4">
          <div className="flex items-center justify-between text-sm mb-1">
            <span className="text-muted-foreground">
              {language === "de" ? "Gesamtfortschritt" : "Overall progress"}
            </span>
            <span className="font-medium">{Math.round(totalProgress)}%</span>
          </div>
          <Progress value={totalProgress} className="h-2" />
        </div>

        {/* Active Certifications */}
        <div className="space-y-4">
          {mockCertifications.slice(0, 2).map((cert) => {
            const progress = (cert.currentStep / cert.totalSteps) * 100;
            return (
              <div key={cert.systemName} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-sm">{cert.systemName}</p>
                    <p className="text-xs text-muted-foreground">{cert.certificationPath}</p>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    {cert.currentStep}/{cert.totalSteps}
                  </Badge>
                </div>
                <Progress value={progress} className="h-1.5" />
                <div className="flex gap-1">
                  {cert.steps.slice(0, 6).map((step) => (
                    <div key={step.id} className="flex-1 flex justify-center">
                      {getStatusIcon(step.status)}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        
        <Link href="/dashboard/certification">
          <Button variant="ghost" size="sm" className="w-full mt-3">
            {language === "de" ? "Alle Zertifizierungen" : "All certifications"}
            <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}

export default CertificationProgressWidget;
