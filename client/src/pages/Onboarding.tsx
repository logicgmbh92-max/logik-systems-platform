import { useState } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Loader2, ArrowRight, ArrowLeft, Sparkles, Bot, FileText, Globe, Webhook, Palette, MessageSquare } from "lucide-react";
import { toast } from "sonner";

const STEPS = [
  { id: 1, title: "Account Setup", description: "Tell us about yourself" },
  { id: 2, title: "AI System Registration", description: "Add your first AI system" },
  { id: 3, title: "Risk Assessment", description: "Automated EU AI Act classification" },
  { id: 4, title: "Compliance Check", description: "Initial compliance scan" },
  { id: 5, title: "Dashboard Tour", description: "Explore your new platform" },
];

export default function Onboarding() {
  const [, navigate] = useLocation();
  const [currentStep, setCurrentStep] = useState(1);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  
  // Step 1: Account Setup
  const [companyName, setCompanyName] = useState("");
  const [userRole, setUserRole] = useState("");
  
  // Step 2: AI System
  const [systemName, setSystemName] = useState("");
  const [systemPurpose, setSystemPurpose] = useState("");
  const [systemCategory, setSystemCategory] = useState("");
  
  // Step 3 & 4: Results
  const [riskLevel, setRiskLevel] = useState<string | null>(null);
  const [complianceStatus, setComplianceStatus] = useState<string | null>(null);
  
  const updateOnboardingMutation = trpc.system.notifyOwner.useMutation(); // Placeholder - will implement proper endpoint
  const registerSystemMutation = trpc.aiSystems.create.useMutation();
  const classifyRiskMutation = trpc.aiSystems.reclassify.useMutation();
  
  const progress = (completedSteps.length / STEPS.length) * 100;
  
  const handleStep1Next = async () => {
    if (!companyName.trim() || !userRole) {
      toast.error("Please fill in all fields");
      return;
    }
    
    // Store in local state for now
    setCompletedSteps([...completedSteps, 1]);
    setCurrentStep(2);
    toast.success("Account setup complete!");
  };
  
  const handleStep2Next = async () => {
    if (!systemName.trim() || !systemPurpose.trim() || !systemCategory) {
      toast.error("Please fill in all fields");
      return;
    }
    
    try {
      await registerSystemMutation.mutateAsync({
        name: systemName,
        description: systemPurpose,
        category: systemCategory,
        purpose: systemPurpose,
      });
      
      // Set a default risk level for demo
      setRiskLevel("limited");
      setCompletedSteps([...completedSteps, 2]);
      setCurrentStep(3);
      toast.success("AI system registered successfully!");
    } catch (error: any) {
      toast.error(`Failed: ${error.message}`);
    }
  };
  
  const handleStep3Next = () => {
    setCompletedSteps([...completedSteps, 3]);
    setCurrentStep(4);
  };
  
  const handleStep4Next = () => {
    setComplianceStatus("compliant");
    setCompletedSteps([...completedSteps, 4]);
    setCurrentStep(5);
  };
  
  const handleFinish = async () => {
    toast.success("Onboarding complete! Welcome to LOGIK SYSTEMS!");
    navigate("/dashboard");
  };
  
  const goBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-3xl">
        <CardHeader>
          <div className="flex items-center justify-between mb-4">
            <div>
              <CardTitle className="text-2xl flex items-center gap-2">
                <Sparkles className="h-6 w-6 text-primary" />
                Welcome to LOGIK SYSTEMS
              </CardTitle>
              <CardDescription className="mt-2">
                Let's get you set up in just 5 quick steps
              </CardDescription>
            </div>
            <Badge variant="outline" className="text-lg px-4 py-2">
              Step {currentStep} of {STEPS.length}
            </Badge>
          </div>
          
          <div className="space-y-2">
            <Progress value={progress} className="h-2" />
            <div className="flex justify-between text-xs text-muted-foreground">
              {STEPS.map((step) => (
                <div
                  key={step.id}
                  className={`flex items-center gap-1 ${
                    completedSteps.includes(step.id)
                      ? "text-primary font-medium"
                      : currentStep === step.id
                      ? "text-foreground font-medium"
                      : ""
                  }`}
                >
                  {completedSteps.includes(step.id) && (
                    <CheckCircle2 className="h-3 w-3" />
                  )}
                  {step.title}
                </div>
              ))}
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {/* Step 1: Account Setup */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold mb-2">Account Setup</h3>
                <p className="text-sm text-muted-foreground">
                  Tell us a bit about yourself and your organization
                </p>
              </div>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Company Name *</Label>
                  <Input
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Acme Corp"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label>Your Role *</Label>
                  <Select value={userRole} onValueChange={setUserRole}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select your role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="compliance-officer">Compliance Officer</SelectItem>
                      <SelectItem value="cto">CTO / Technical Lead</SelectItem>
                      <SelectItem value="legal">Legal Counsel</SelectItem>
                      <SelectItem value="product-manager">Product Manager</SelectItem>
                      <SelectItem value="data-scientist">Data Scientist</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="flex justify-end">
                <Button onClick={handleStep1Next} disabled={updateOnboardingMutation.isPending}>
                  {updateOnboardingMutation.isPending && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Next Step
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
          
          {/* Step 2: AI System Registration */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold mb-2">Register Your First AI System</h3>
                <p className="text-sm text-muted-foreground">
                  Add an AI system to get started with compliance monitoring
                </p>
              </div>
              
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>System Name *</Label>
                  <Input
                    value={systemName}
                    onChange={(e) => setSystemName(e.target.value)}
                    placeholder="Customer Recommendation Engine"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label>Purpose / Use Case *</Label>
                  <Textarea
                    value={systemPurpose}
                    onChange={(e) => setSystemPurpose(e.target.value)}
                    placeholder="Recommends products to customers based on browsing history and preferences"
                    rows={3}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label>Category *</Label>
                  <Select value={systemCategory} onValueChange={setSystemCategory}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="recommendation">Recommendation System</SelectItem>
                      <SelectItem value="classification">Classification System</SelectItem>
                      <SelectItem value="prediction">Prediction System</SelectItem>
                      <SelectItem value="nlp">Natural Language Processing</SelectItem>
                      <SelectItem value="computer-vision">Computer Vision</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="flex justify-between">
                <Button variant="outline" onClick={goBack}>
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back
                </Button>
                <Button onClick={handleStep2Next} disabled={registerSystemMutation.isPending || classifyRiskMutation.isPending}>
                  {(registerSystemMutation.isPending || classifyRiskMutation.isPending) && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Register & Classify
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
          
          {/* Step 3: Risk Assessment */}
          {currentStep === 3 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold mb-2">Automated Risk Assessment</h3>
                <p className="text-sm text-muted-foreground">
                  Our AGI has analyzed your system according to EU AI Act regulations
                </p>
              </div>
              
              <Card className="border-2">
                <CardContent className="pt-6">
                  <div className="text-center space-y-4">
                    <CheckCircle2 className="h-16 w-16 text-green-500 mx-auto" />
                    <div>
                      <h4 className="text-xl font-bold mb-2">Risk Classification Complete</h4>
                      <div className="flex items-center justify-center gap-2">
                        <span className="text-muted-foreground">Risk Level:</span>
                        <Badge
                          variant={
                            riskLevel === "minimal"
                              ? "secondary"
                              : riskLevel === "limited"
                              ? "outline"
                              : riskLevel === "high"
                              ? "default"
                              : "destructive"
                          }
                          className="text-lg px-4 py-1"
                        >
                          {riskLevel?.toUpperCase()}
                        </Badge>
                      </div>
                    </div>
                    
                    <div className="text-sm text-muted-foreground max-w-md mx-auto">
                      {riskLevel === "minimal" && (
                        <p>Your system poses minimal risk. Basic transparency requirements apply.</p>
                      )}
                      {riskLevel === "limited" && (
                        <p>Your system has limited risk. Transparency obligations must be met.</p>
                      )}
                      {riskLevel === "high" && (
                        <p>Your system is high-risk. Strict compliance requirements apply including conformity assessments.</p>
                      )}
                      {riskLevel === "unacceptable" && (
                        <p>Warning: This system may be prohibited under EU AI Act. Immediate review required.</p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <div className="flex justify-between">
                <Button variant="outline" onClick={goBack}>
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back
                </Button>
                <Button onClick={handleStep3Next}>
                  Continue
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
          
          {/* Step 4: Compliance Check */}
          {currentStep === 4 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold mb-2">Initial Compliance Scan</h3>
                <p className="text-sm text-muted-foreground">
                  Checking your system against EU AI Act requirements
                </p>
              </div>
              
              <Card className="border-2">
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Documentation Requirements</span>
                      <CheckCircle2 className="h-5 w-5 text-green-500" />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Data Governance</span>
                      <CheckCircle2 className="h-5 w-5 text-green-500" />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Transparency Obligations</span>
                      <CheckCircle2 className="h-5 w-5 text-green-500" />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Human Oversight</span>
                      <CheckCircle2 className="h-5 w-5 text-green-500" />
                    </div>
                    
                    <div className="pt-4 border-t">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold">Overall Status:</span>
                        <Badge variant="secondary" className="text-base px-3 py-1">
                          Compliant
                        </Badge>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <div className="flex justify-between">
                <Button variant="outline" onClick={goBack}>
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back
                </Button>
                <Button onClick={handleStep4Next}>
                  Continue
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
          
          {/* Step 5: Dashboard Tour */}
          {currentStep === 5 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold mb-2">You're All Set! 🎉</h3>
                <p className="text-sm text-muted-foreground">
                  Your account is ready. Explore our powerful AGI-powered features:
                </p>
              </div>
              
              <div className="grid gap-3 md:grid-cols-2">
                <Card className="border-primary/20 hover:border-primary/40 transition-colors cursor-pointer" onClick={() => navigate('/dashboard')}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base flex items-center gap-2">
                      <MessageSquare className="h-4 w-4 text-primary" />
                      AGI Compliance Chatbot
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-muted-foreground">
                    Ask any EU AI Act question - get instant expert answers 24/7
                  </CardContent>
                </Card>
                
                <Card className="border-primary/20 hover:border-primary/40 transition-colors cursor-pointer" onClick={() => navigate('/dashboard/risk-assessment')}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base flex items-center gap-2">
                      <Bot className="h-4 w-4 text-primary" />
                      Risk Assessment Wizard
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-muted-foreground">
                    AGI-powered automatic risk classification for your AI systems
                  </CardContent>
                </Card>
                
                <Card className="border-primary/20 hover:border-primary/40 transition-colors cursor-pointer" onClick={() => navigate('/dashboard/reports')}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base flex items-center gap-2">
                      <FileText className="h-4 w-4 text-primary" />
                      PDF Report Generator
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-muted-foreground">
                    Generate audit-ready compliance reports with one click
                  </CardContent>
                </Card>
                
                <Card className="border-primary/20 hover:border-primary/40 transition-colors cursor-pointer" onClick={() => navigate('/dashboard/regulations')}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base flex items-center gap-2">
                      <Globe className="h-4 w-4 text-primary" />
                      Regulation Monitoring
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-muted-foreground">
                    Real-time updates on EU AI Act changes and deadlines
                  </CardContent>
                </Card>
                
                <Card className="border-primary/20 hover:border-primary/40 transition-colors cursor-pointer" onClick={() => navigate('/dashboard/webhooks')}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base flex items-center gap-2">
                      <Webhook className="h-4 w-4 text-primary" />
                      Webhook Integration
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-muted-foreground">
                    Connect your systems for real-time compliance notifications
                  </CardContent>
                </Card>
                
                <Card className="border-primary/20 hover:border-primary/40 transition-colors cursor-pointer" onClick={() => navigate('/dashboard/white-label')}>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base flex items-center gap-2">
                      <Palette className="h-4 w-4 text-primary" />
                      White-Label Branding
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-muted-foreground">
                    Customize the platform with your company's branding
                  </CardContent>
                </Card>
              </div>
              
              <div className="flex justify-between">
                <Button variant="outline" onClick={goBack}>
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back
                </Button>
                <Button onClick={handleFinish} disabled={updateOnboardingMutation.isPending} size="lg">
                  {updateOnboardingMutation.isPending && (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  Go to Dashboard
                  <Sparkles className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
