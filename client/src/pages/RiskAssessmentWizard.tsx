import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { 
  ArrowLeft, 
  ArrowRight, 
  CheckCircle2, 
  AlertTriangle, 
  AlertOctagon, 
  Info, 
  Shield,
  Loader2,
  Sparkles,
  FileText,
  Download
} from "lucide-react";
import { cn } from "@/lib/utils";

interface WizardStep {
  id: number;
  title: string;
  description: string;
}

const WIZARD_STEPS: WizardStep[] = [
  { id: 1, title: "Basic Information", description: "Tell us about your AI system" },
  { id: 2, title: "Purpose & Use Case", description: "What does your AI system do?" },
  { id: 3, title: "Data & Training", description: "How was your AI trained?" },
  { id: 4, title: "Deployment Context", description: "Where and how is it deployed?" },
  { id: 5, title: "Human Oversight", description: "What controls are in place?" },
  { id: 6, title: "Risk Analysis", description: "AGI-powered risk assessment" },
];

type RiskLevel = "unacceptable" | "high" | "limited" | "minimal";

interface AssessmentData {
  systemName: string;
  systemDescription: string;
  primaryPurpose: string;
  targetUsers: string;
  dataTypes: string;
  trainingData: string;
  deploymentSector: string;
  affectsNaturalPersons: string;
  automatedDecisions: string;
  humanOversight: string;
  transparencyMeasures: string;
}

const RISK_COLORS: Record<RiskLevel, string> = {
  unacceptable: "bg-red-500",
  high: "bg-orange-500",
  limited: "bg-yellow-500",
  minimal: "bg-green-500",
};

const RISK_ICONS: Record<RiskLevel, React.ReactNode> = {
  unacceptable: <AlertOctagon className="h-6 w-6" />,
  high: <AlertTriangle className="h-6 w-6" />,
  limited: <Info className="h-6 w-6" />,
  minimal: <CheckCircle2 className="h-6 w-6" />,
};

export default function RiskAssessmentWizard() {
  const [currentStep, setCurrentStep] = useState(1);
  const [assessmentData, setAssessmentData] = useState<AssessmentData>({
    systemName: "",
    systemDescription: "",
    primaryPurpose: "",
    targetUsers: "",
    dataTypes: "",
    trainingData: "",
    deploymentSector: "",
    affectsNaturalPersons: "",
    automatedDecisions: "",
    humanOversight: "",
    transparencyMeasures: "",
  });
  const [riskResult, setRiskResult] = useState<{
    riskLevel: RiskLevel;
    confidence: number;
    explanation: string;
    requirements: string[];
    recommendations: string[];
  } | null>(null);

  const assessMutation = trpc.agi.assessRisk.useMutation({
    onSuccess: (result) => {
      setRiskResult(result);
      setCurrentStep(6);
    },
    onError: (error) => {
      toast.error("Assessment failed: " + error.message);
    },
  });

  const updateData = (field: keyof AssessmentData, value: string) => {
    setAssessmentData((prev) => ({ ...prev, [field]: value }));
  };

  const handleNext = () => {
    if (currentStep < 5) {
      setCurrentStep(currentStep + 1);
    } else if (currentStep === 5) {
      // Trigger AGI assessment
      assessMutation.mutate({
        systemName: assessmentData.systemName,
        description: assessmentData.systemDescription,
        purpose: assessmentData.primaryPurpose,
        targetUsers: assessmentData.targetUsers,
        dataTypes: assessmentData.dataTypes,
        trainingData: assessmentData.trainingData,
        sector: assessmentData.deploymentSector,
        affectsNaturalPersons: assessmentData.affectsNaturalPersons === "yes",
        automatedDecisions: assessmentData.automatedDecisions === "yes",
        humanOversight: assessmentData.humanOversight,
        transparencyMeasures: assessmentData.transparencyMeasures,
      });
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const progress = (currentStep / WIZARD_STEPS.length) * 100;

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="systemName">AI System Name</Label>
              <Input
                id="systemName"
                placeholder="e.g., Customer Support Chatbot"
                value={assessmentData.systemName}
                onChange={(e) => updateData("systemName", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="systemDescription">System Description</Label>
              <Textarea
                id="systemDescription"
                placeholder="Describe what your AI system does and how it works..."
                rows={4}
                value={assessmentData.systemDescription}
                onChange={(e) => updateData("systemDescription", e.target.value)}
              />
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="primaryPurpose">Primary Purpose</Label>
              <Textarea
                id="primaryPurpose"
                placeholder="What is the main purpose of this AI system?"
                rows={3}
                value={assessmentData.primaryPurpose}
                onChange={(e) => updateData("primaryPurpose", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="targetUsers">Target Users</Label>
              <Input
                id="targetUsers"
                placeholder="e.g., Internal employees, B2B customers, General public"
                value={assessmentData.targetUsers}
                onChange={(e) => updateData("targetUsers", e.target.value)}
              />
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="dataTypes">Types of Data Processed</Label>
              <Textarea
                id="dataTypes"
                placeholder="What types of data does your AI system process? (e.g., personal data, biometric data, financial data)"
                rows={3}
                value={assessmentData.dataTypes}
                onChange={(e) => updateData("dataTypes", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="trainingData">Training Data Sources</Label>
              <Textarea
                id="trainingData"
                placeholder="Describe the data used to train your AI model..."
                rows={3}
                value={assessmentData.trainingData}
                onChange={(e) => updateData("trainingData", e.target.value)}
              />
            </div>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label>Deployment Sector</Label>
              <RadioGroup
                value={assessmentData.deploymentSector}
                onValueChange={(value) => updateData("deploymentSector", value)}
              >
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { value: "healthcare", label: "Healthcare" },
                    { value: "finance", label: "Finance / Banking" },
                    { value: "education", label: "Education" },
                    { value: "employment", label: "Employment / HR" },
                    { value: "law-enforcement", label: "Law Enforcement" },
                    { value: "critical-infrastructure", label: "Critical Infrastructure" },
                    { value: "retail", label: "Retail / E-commerce" },
                    { value: "other", label: "Other" },
                  ].map((sector) => (
                    <div key={sector.value} className="flex items-center space-x-2">
                      <RadioGroupItem value={sector.value} id={sector.value} />
                      <Label htmlFor={sector.value}>{sector.label}</Label>
                    </div>
                  ))}
                </div>
              </RadioGroup>
            </div>
            <div className="space-y-2">
              <Label>Does this AI system affect natural persons?</Label>
              <RadioGroup
                value={assessmentData.affectsNaturalPersons}
                onValueChange={(value) => updateData("affectsNaturalPersons", value)}
              >
                <div className="flex gap-4">
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="yes" id="affects-yes" />
                    <Label htmlFor="affects-yes">Yes</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="no" id="affects-no" />
                    <Label htmlFor="affects-no">No</Label>
                  </div>
                </div>
              </RadioGroup>
            </div>
            <div className="space-y-2">
              <Label>Does this AI make automated decisions?</Label>
              <RadioGroup
                value={assessmentData.automatedDecisions}
                onValueChange={(value) => updateData("automatedDecisions", value)}
              >
                <div className="flex gap-4">
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="yes" id="automated-yes" />
                    <Label htmlFor="automated-yes">Yes</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="no" id="automated-no" />
                    <Label htmlFor="automated-no">No</Label>
                  </div>
                </div>
              </RadioGroup>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="humanOversight">Human Oversight Measures</Label>
              <Textarea
                id="humanOversight"
                placeholder="Describe the human oversight mechanisms in place..."
                rows={3}
                value={assessmentData.humanOversight}
                onChange={(e) => updateData("humanOversight", e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="transparencyMeasures">Transparency Measures</Label>
              <Textarea
                id="transparencyMeasures"
                placeholder="How do you ensure transparency about AI usage to users?"
                rows={3}
                value={assessmentData.transparencyMeasures}
                onChange={(e) => updateData("transparencyMeasures", e.target.value)}
              />
            </div>
          </div>
        );

      case 6:
        if (!riskResult) {
          return (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
              <p className="text-lg font-medium">AGI is analyzing your AI system...</p>
              <p className="text-muted-foreground">This may take a moment</p>
            </div>
          );
        }

        return (
          <div className="space-y-6">
            {/* Risk Level Result */}
            <Card className={cn("border-2", RISK_COLORS[riskResult.riskLevel].replace("bg-", "border-"))}>
              <CardHeader className={cn("text-white", RISK_COLORS[riskResult.riskLevel])}>
                <div className="flex items-center gap-3">
                  {RISK_ICONS[riskResult.riskLevel]}
                  <div>
                    <CardTitle className="text-2xl capitalize">
                      {riskResult.riskLevel} Risk
                    </CardTitle>
                    <CardDescription className="text-white/80">
                      Confidence: {Math.round(riskResult.confidence * 100)}%
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-6">
                <p className="text-muted-foreground">{riskResult.explanation}</p>
              </CardContent>
            </Card>

            {/* Requirements */}
            {riskResult.requirements.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5" />
                    Compliance Requirements
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {riskResult.requirements.map((req, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {/* Recommendations */}
            {riskResult.recommendations.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5" />
                    AGI Recommendations
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {riskResult.recommendations.map((rec, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <Info className="h-5 w-5 text-blue-500 mt-0.5 flex-shrink-0" />
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            {/* Actions */}
            <div className="flex gap-4">
              <Button variant="outline" className="flex-1">
                <FileText className="h-4 w-4 mr-2" />
                Save Assessment
              </Button>
              <Button className="flex-1">
                <Download className="h-4 w-4 mr-2" />
                Generate Report
              </Button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto py-8 px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Sparkles className="h-8 w-8 text-primary" />
            AGI Risk Assessment Wizard
          </h1>
          <p className="text-muted-foreground mt-2">
            Let our AGI analyze your AI system and determine its risk classification under the EU AI Act
          </p>
        </div>

        {/* Progress */}
        <div className="mb-8">
          <div className="flex justify-between mb-2">
            {WIZARD_STEPS.map((step) => (
              <div
                key={step.id}
                className={cn(
                  "flex flex-col items-center",
                  step.id <= currentStep ? "text-primary" : "text-muted-foreground"
                )}
              >
                <div
                  className={cn(
                    "w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium",
                    step.id < currentStep
                      ? "bg-primary text-primary-foreground"
                      : step.id === currentStep
                      ? "border-2 border-primary text-primary"
                      : "border-2 border-muted text-muted-foreground"
                  )}
                >
                  {step.id < currentStep ? <CheckCircle2 className="h-5 w-5" /> : step.id}
                </div>
              </div>
            ))}
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Current Step */}
        <Card>
          <CardHeader>
            <CardTitle>{WIZARD_STEPS[currentStep - 1].title}</CardTitle>
            <CardDescription>{WIZARD_STEPS[currentStep - 1].description}</CardDescription>
          </CardHeader>
          <CardContent>{renderStep()}</CardContent>
        </Card>

        {/* Navigation */}
        {currentStep < 6 && (
          <div className="flex justify-between mt-6">
            <Button
              variant="outline"
              onClick={handleBack}
              disabled={currentStep === 1}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <Button
              onClick={handleNext}
              disabled={assessMutation.isPending}
            >
              {assessMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Analyzing...
                </>
              ) : currentStep === 5 ? (
                <>
                  <Sparkles className="h-4 w-4 mr-2" />
                  Run AGI Assessment
                </>
              ) : (
                <>
                  Next
                  <ArrowRight className="h-4 w-4 ml-2" />
                </>
              )}
            </Button>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
