/**
 * Onboarding Wizard Service
 * Guided setup assistant for new users
 */

export type OnboardingStep = 
  | 'welcome'
  | 'company_profile'
  | 'first_system'
  | 'risk_assessment'
  | 'documentation'
  | 'team_setup'
  | 'notifications'
  | 'completion';

export interface OnboardingProgress {
  userId: number;
  currentStep: OnboardingStep;
  completedSteps: OnboardingStep[];
  startedAt: Date;
  completedAt?: Date;
  skippedSteps: OnboardingStep[];
  data: OnboardingData;
}

export interface OnboardingData {
  companyName?: string;
  industry?: string;
  companySize?: string;
  aiSystemCount?: string;
  primaryUseCase?: string;
  firstSystemName?: string;
  firstSystemDescription?: string;
  firstSystemRiskLevel?: string;
  teamMembers?: string[];
  notificationPreferences?: {
    email: boolean;
    push: boolean;
    slack: boolean;
  };
}

export interface OnboardingStepConfig {
  id: OnboardingStep;
  title: string;
  description: string;
  icon: string;
  required: boolean;
  estimatedMinutes: number;
  fields?: OnboardingField[];
  tips?: string[];
}

export interface OnboardingField {
  id: string;
  type: 'text' | 'select' | 'multiselect' | 'textarea' | 'toggle' | 'email';
  label: string;
  placeholder?: string;
  required: boolean;
  options?: { value: string; label: string }[];
  helpText?: string;
}

// Onboarding steps configuration
const onboardingSteps: OnboardingStepConfig[] = [
  {
    id: 'welcome',
    title: 'Willkommen bei LOGIK SYSTEMS',
    description: 'Erfahren Sie, wie Sie Ihre KI-Systeme EU AI Act-konform verwalten können.',
    icon: '👋',
    required: true,
    estimatedMinutes: 1,
    tips: [
      'Der Einrichtungsassistent dauert ca. 10-15 Minuten',
      'Sie können jederzeit pausieren und später fortfahren',
      'Alle Eingaben können später geändert werden',
    ],
  },
  {
    id: 'company_profile',
    title: 'Unternehmensprofil',
    description: 'Erzählen Sie uns von Ihrem Unternehmen, um personalisierte Empfehlungen zu erhalten.',
    icon: '🏢',
    required: true,
    estimatedMinutes: 2,
    fields: [
      {
        id: 'companyName',
        type: 'text',
        label: 'Unternehmensname',
        placeholder: 'Ihr Unternehmen GmbH',
        required: true,
      },
      {
        id: 'industry',
        type: 'select',
        label: 'Branche',
        required: true,
        options: [
          { value: 'healthcare', label: 'Gesundheitswesen' },
          { value: 'finance', label: 'Finanzdienstleistungen' },
          { value: 'automotive', label: 'Automotive' },
          { value: 'manufacturing', label: 'Fertigung' },
          { value: 'retail', label: 'Einzelhandel' },
          { value: 'technology', label: 'Technologie' },
          { value: 'government', label: 'Öffentlicher Sektor' },
          { value: 'education', label: 'Bildung' },
          { value: 'other', label: 'Sonstiges' },
        ],
      },
      {
        id: 'companySize',
        type: 'select',
        label: 'Unternehmensgröße',
        required: true,
        options: [
          { value: '1-10', label: '1-10 Mitarbeiter' },
          { value: '11-50', label: '11-50 Mitarbeiter' },
          { value: '51-200', label: '51-200 Mitarbeiter' },
          { value: '201-1000', label: '201-1000 Mitarbeiter' },
          { value: '1000+', label: 'Über 1000 Mitarbeiter' },
        ],
      },
      {
        id: 'aiSystemCount',
        type: 'select',
        label: 'Anzahl KI-Systeme',
        required: true,
        helpText: 'Wie viele KI-Systeme setzen Sie derzeit ein oder planen Sie einzusetzen?',
        options: [
          { value: '1-2', label: '1-2 Systeme' },
          { value: '3-5', label: '3-5 Systeme' },
          { value: '6-10', label: '6-10 Systeme' },
          { value: '11-20', label: '11-20 Systeme' },
          { value: '20+', label: 'Mehr als 20 Systeme' },
        ],
      },
    ],
    tips: [
      'Diese Informationen helfen uns, relevante Compliance-Anforderungen zu identifizieren',
      'Ihre Branche beeinflusst die spezifischen Regulierungen, die für Sie gelten',
    ],
  },
  {
    id: 'first_system',
    title: 'Erstes KI-System registrieren',
    description: 'Registrieren Sie Ihr erstes KI-System, um mit der Compliance-Verwaltung zu beginnen.',
    icon: '🤖',
    required: false,
    estimatedMinutes: 3,
    fields: [
      {
        id: 'firstSystemName',
        type: 'text',
        label: 'Systemname',
        placeholder: 'z.B. Kundenservice-Chatbot',
        required: true,
      },
      {
        id: 'firstSystemDescription',
        type: 'textarea',
        label: 'Beschreibung',
        placeholder: 'Beschreiben Sie kurz den Zweck und die Funktionen des Systems...',
        required: true,
      },
      {
        id: 'primaryUseCase',
        type: 'select',
        label: 'Hauptanwendungsfall',
        required: true,
        options: [
          { value: 'customer_service', label: 'Kundenservice' },
          { value: 'decision_support', label: 'Entscheidungsunterstützung' },
          { value: 'automation', label: 'Prozessautomatisierung' },
          { value: 'analytics', label: 'Datenanalyse' },
          { value: 'content_generation', label: 'Content-Generierung' },
          { value: 'recommendation', label: 'Empfehlungssysteme' },
          { value: 'monitoring', label: 'Überwachung' },
          { value: 'other', label: 'Sonstiges' },
        ],
      },
    ],
    tips: [
      'Sie können später weitere Systeme hinzufügen',
      'Die Risikostufe wird automatisch basierend auf dem Anwendungsfall vorgeschlagen',
    ],
  },
  {
    id: 'risk_assessment',
    title: 'Erste Risikobewertung',
    description: 'Führen Sie eine erste Risikobewertung für Ihr KI-System durch.',
    icon: '⚠️',
    required: false,
    estimatedMinutes: 3,
    fields: [
      {
        id: 'firstSystemRiskLevel',
        type: 'select',
        label: 'Geschätzte Risikostufe',
        required: true,
        helpText: 'Basierend auf dem EU AI Act gibt es vier Risikostufen',
        options: [
          { value: 'minimal', label: 'Minimal - Keine besonderen Anforderungen' },
          { value: 'limited', label: 'Begrenzt - Transparenzpflichten' },
          { value: 'high', label: 'Hoch - Strenge Anforderungen' },
          { value: 'unacceptable', label: 'Unzulässig - Verboten' },
        ],
      },
    ],
    tips: [
      'Die meisten KI-Systeme fallen in die Kategorien "Minimal" oder "Begrenzt"',
      'Hochrisiko-Systeme erfordern umfangreiche Dokumentation und Prüfungen',
      'Unser AGI-Berater kann Ihnen bei der genauen Klassifizierung helfen',
    ],
  },
  {
    id: 'documentation',
    title: 'Dokumentationsübersicht',
    description: 'Lernen Sie die wichtigsten Dokumentationsanforderungen kennen.',
    icon: '📝',
    required: true,
    estimatedMinutes: 2,
    tips: [
      'Technische Dokumentation ist für alle Hochrisiko-Systeme erforderlich',
      'Nutzen Sie unsere Vorlagen, um Zeit zu sparen',
      'Die Dokumentation muss während des gesamten Lebenszyklus aktuell gehalten werden',
    ],
  },
  {
    id: 'team_setup',
    title: 'Team einladen',
    description: 'Laden Sie Teammitglieder ein, um gemeinsam an der Compliance zu arbeiten.',
    icon: '👥',
    required: false,
    estimatedMinutes: 2,
    fields: [
      {
        id: 'teamMembers',
        type: 'email',
        label: 'E-Mail-Adressen',
        placeholder: 'kollege@unternehmen.de',
        required: false,
        helpText: 'Geben Sie die E-Mail-Adressen Ihrer Teammitglieder ein (kommagetrennt)',
      },
    ],
    tips: [
      'Teammitglieder erhalten eine Einladung per E-Mail',
      'Sie können Rollen und Berechtigungen später anpassen',
      'Empfohlen: Mindestens einen Compliance-Verantwortlichen benennen',
    ],
  },
  {
    id: 'notifications',
    title: 'Benachrichtigungen einrichten',
    description: 'Konfigurieren Sie, wie Sie über wichtige Updates informiert werden möchten.',
    icon: '🔔',
    required: false,
    estimatedMinutes: 1,
    fields: [
      {
        id: 'emailNotifications',
        type: 'toggle',
        label: 'E-Mail-Benachrichtigungen',
        required: false,
        helpText: 'Tägliche Zusammenfassungen und wichtige Alerts',
      },
      {
        id: 'pushNotifications',
        type: 'toggle',
        label: 'Push-Benachrichtigungen',
        required: false,
        helpText: 'Sofortige Benachrichtigungen im Browser',
      },
      {
        id: 'slackNotifications',
        type: 'toggle',
        label: 'Slack/Teams-Integration',
        required: false,
        helpText: 'Benachrichtigungen in Ihrem Team-Chat',
      },
    ],
    tips: [
      'Sie können die Einstellungen jederzeit in den Profileinstellungen ändern',
      'Wir empfehlen mindestens E-Mail-Benachrichtigungen zu aktivieren',
    ],
  },
  {
    id: 'completion',
    title: 'Einrichtung abgeschlossen!',
    description: 'Sie sind bereit, mit der EU AI Act Compliance zu starten.',
    icon: '🎉',
    required: true,
    estimatedMinutes: 1,
    tips: [
      'Erkunden Sie das Dashboard für eine Übersicht Ihrer Compliance-Status',
      'Nutzen Sie den AGI-Berater für Fragen zur Compliance',
      'Besuchen Sie die Dokumentation für detaillierte Anleitungen',
    ],
  },
];

// Get all onboarding steps
export function getOnboardingSteps(): OnboardingStepConfig[] {
  return onboardingSteps;
}

// Get step by ID
export function getStepById(stepId: OnboardingStep): OnboardingStepConfig | undefined {
  return onboardingSteps.find(s => s.id === stepId);
}

// Get step index
export function getStepIndex(stepId: OnboardingStep): number {
  return onboardingSteps.findIndex(s => s.id === stepId);
}

// Get next step
export function getNextStep(currentStep: OnboardingStep): OnboardingStep | null {
  const currentIndex = getStepIndex(currentStep);
  if (currentIndex === -1 || currentIndex >= onboardingSteps.length - 1) {
    return null;
  }
  return onboardingSteps[currentIndex + 1].id;
}

// Get previous step
export function getPreviousStep(currentStep: OnboardingStep): OnboardingStep | null {
  const currentIndex = getStepIndex(currentStep);
  if (currentIndex <= 0) {
    return null;
  }
  return onboardingSteps[currentIndex - 1].id;
}

// Calculate progress percentage
export function calculateProgressPercentage(completedSteps: OnboardingStep[]): number {
  const requiredSteps = onboardingSteps.filter(s => s.required);
  const completedRequired = completedSteps.filter(s => {
    const step = getStepById(s);
    return step?.required;
  });
  return Math.round((completedRequired.length / requiredSteps.length) * 100);
}

// Get estimated remaining time
export function getEstimatedRemainingTime(completedSteps: OnboardingStep[]): number {
  const remainingSteps = onboardingSteps.filter(s => !completedSteps.includes(s.id));
  return remainingSteps.reduce((total, step) => total + step.estimatedMinutes, 0);
}

// Initialize onboarding progress
export function initializeOnboardingProgress(userId: number): OnboardingProgress {
  return {
    userId,
    currentStep: 'welcome',
    completedSteps: [],
    startedAt: new Date(),
    skippedSteps: [],
    data: {},
  };
}

// Update onboarding progress
export function updateOnboardingProgress(
  progress: OnboardingProgress,
  stepId: OnboardingStep,
  data?: Partial<OnboardingData>,
  skipped: boolean = false
): OnboardingProgress {
  const updatedProgress = { ...progress };
  
  if (skipped) {
    if (!updatedProgress.skippedSteps.includes(stepId)) {
      updatedProgress.skippedSteps.push(stepId);
    }
  } else {
    if (!updatedProgress.completedSteps.includes(stepId)) {
      updatedProgress.completedSteps.push(stepId);
    }
    // Remove from skipped if previously skipped
    updatedProgress.skippedSteps = updatedProgress.skippedSteps.filter(s => s !== stepId);
  }
  
  if (data) {
    updatedProgress.data = { ...updatedProgress.data, ...data };
  }
  
  const nextStep = getNextStep(stepId);
  if (nextStep) {
    updatedProgress.currentStep = nextStep;
  } else {
    updatedProgress.completedAt = new Date();
  }
  
  return updatedProgress;
}

// Check if onboarding is complete
export function isOnboardingComplete(progress: OnboardingProgress): boolean {
  const requiredSteps = onboardingSteps.filter(s => s.required);
  return requiredSteps.every(step => 
    progress.completedSteps.includes(step.id) || progress.skippedSteps.includes(step.id)
  );
}

// Get onboarding summary
export function getOnboardingSummary(progress: OnboardingProgress): {
  totalSteps: number;
  completedSteps: number;
  skippedSteps: number;
  progressPercentage: number;
  estimatedRemainingMinutes: number;
  isComplete: boolean;
} {
  return {
    totalSteps: onboardingSteps.length,
    completedSteps: progress.completedSteps.length,
    skippedSteps: progress.skippedSteps.length,
    progressPercentage: calculateProgressPercentage(progress.completedSteps),
    estimatedRemainingMinutes: getEstimatedRemainingTime(progress.completedSteps),
    isComplete: isOnboardingComplete(progress),
  };
}
