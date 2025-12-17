import { useAuth } from "@/_core/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { trpc } from "@/lib/trpc";
import { useTranslation } from "@/lib/i18n";
import { useState } from "react";
import { useLocation } from "wouter";
import { 
  ChevronRight, 
  ChevronLeft,
  Check,
  Clock,
  Lightbulb,
  RefreshCw
} from "lucide-react";

export default function OnboardingWizard() {
  const { user } = useAuth();
  const { language } = useTranslation();
  const [, setLocation] = useLocation();
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [formData, setFormData] = useState<Record<string, any>>({});
  
  const { data: steps, isLoading } = trpc.onboarding.steps.useQuery();

  const currentStep = steps?.[currentStepIndex];
  const isFirstStep = currentStepIndex === 0;
  const isLastStep = currentStepIndex === (steps?.length || 0) - 1;
  const progress = steps ? ((currentStepIndex + 1) / steps.length) * 100 : 0;

  const handleNext = () => {
    if (isLastStep) {
      // Complete onboarding
      setLocation('/dashboard');
    } else {
      setCurrentStepIndex(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (!isFirstStep) {
      setCurrentStepIndex(prev => prev - 1);
    }
  };

  const handleSkip = () => {
    handleNext();
  };

  const updateFormData = (key: string, value: any) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background to-muted flex items-center justify-center">
        <RefreshCw className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!currentStep) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted">
      <div className="container max-w-3xl mx-auto py-8 px-4">
        {/* Progress Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="text-2xl">{currentStep.icon}</span>
              <span className="text-sm text-muted-foreground">
                {language === "de" ? "Schritt" : "Step"} {currentStepIndex + 1} / {steps?.length}
              </span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />
              ~{currentStep.estimatedMinutes} min
            </div>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Step Content */}
        <Card className="mb-6">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-2xl">{currentStep.title}</CardTitle>
            <CardDescription className="text-base">
              {currentStep.description}
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            {/* Form Fields */}
            {currentStep.fields && currentStep.fields.length > 0 && (
              <div className="space-y-6">
                {currentStep.fields.map((field) => (
                  <div key={field.id} className="space-y-2">
                    <Label htmlFor={field.id}>
                      {field.label}
                      {field.required && <span className="text-red-500 ml-1">*</span>}
                    </Label>
                    
                    {field.type === 'text' && (
                      <Input
                        id={field.id}
                        placeholder={field.placeholder}
                        value={formData[field.id] || ''}
                        onChange={(e) => updateFormData(field.id, e.target.value)}
                      />
                    )}
                    
                    {field.type === 'email' && (
                      <Input
                        id={field.id}
                        type="email"
                        placeholder={field.placeholder}
                        value={formData[field.id] || ''}
                        onChange={(e) => updateFormData(field.id, e.target.value)}
                      />
                    )}
                    
                    {field.type === 'textarea' && (
                      <Textarea
                        id={field.id}
                        placeholder={field.placeholder}
                        value={formData[field.id] || ''}
                        onChange={(e) => updateFormData(field.id, e.target.value)}
                        rows={4}
                      />
                    )}
                    
                    {field.type === 'select' && field.options && (
                      <Select
                        value={formData[field.id] || ''}
                        onValueChange={(value) => updateFormData(field.id, value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder={language === "de" ? "Bitte wählen..." : "Please select..."} />
                        </SelectTrigger>
                        <SelectContent>
                          {field.options.map((option) => (
                            <SelectItem key={option.value} value={option.value}>
                              {option.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                    
                    {field.type === 'toggle' && (
                      <div className="flex items-center justify-between rounded-lg border p-4">
                        <div className="space-y-0.5">
                          <Label htmlFor={field.id}>{field.label}</Label>
                          {field.helpText && (
                            <p className="text-sm text-muted-foreground">{field.helpText}</p>
                          )}
                        </div>
                        <Switch
                          id={field.id}
                          checked={formData[field.id] || false}
                          onCheckedChange={(checked) => updateFormData(field.id, checked)}
                        />
                      </div>
                    )}
                    
                    {field.helpText && field.type !== 'toggle' && (
                      <p className="text-sm text-muted-foreground">{field.helpText}</p>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Tips */}
            {currentStep.tips && currentStep.tips.length > 0 && (
              <div className="mt-6 p-4 rounded-lg bg-primary/5 border border-primary/10">
                <div className="flex items-center gap-2 mb-3">
                  <Lightbulb className="h-5 w-5 text-primary" />
                  <span className="font-medium">
                    {language === "de" ? "Tipps" : "Tips"}
                  </span>
                </div>
                <ul className="space-y-2">
                  {currentStep.tips.map((tip, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <Check className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Completion Step */}
            {currentStep.id === 'completion' && (
              <div className="text-center py-8">
                <div className="w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-6">
                  <Check className="h-10 w-10 text-green-600" />
                </div>
                <h3 className="text-xl font-semibold mb-2">
                  {language === "de" ? "Alles eingerichtet!" : "All Set Up!"}
                </h3>
                <p className="text-muted-foreground mb-6">
                  {language === "de" 
                    ? "Sie können jetzt mit der EU AI Act Compliance starten."
                    : "You can now start with EU AI Act compliance."}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={isFirstStep}
          >
            <ChevronLeft className="h-4 w-4 mr-2" />
            {language === "de" ? "Zurück" : "Back"}
          </Button>
          
          <div className="flex items-center gap-3">
            {!currentStep.required && !isLastStep && (
              <Button variant="ghost" onClick={handleSkip}>
                {language === "de" ? "Überspringen" : "Skip"}
              </Button>
            )}
            <Button onClick={handleNext}>
              {isLastStep ? (
                <>
                  {language === "de" ? "Zum Dashboard" : "Go to Dashboard"}
                  <ChevronRight className="h-4 w-4 ml-2" />
                </>
              ) : (
                <>
                  {language === "de" ? "Weiter" : "Continue"}
                  <ChevronRight className="h-4 w-4 ml-2" />
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Step Indicators */}
        <div className="flex justify-center gap-2 mt-8">
          {steps?.map((step, index) => (
            <button
              key={step.id}
              className={`w-2 h-2 rounded-full transition-colors ${
                index === currentStepIndex 
                  ? 'bg-primary' 
                  : index < currentStepIndex 
                    ? 'bg-primary/50' 
                    : 'bg-muted-foreground/30'
              }`}
              onClick={() => setCurrentStepIndex(index)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
