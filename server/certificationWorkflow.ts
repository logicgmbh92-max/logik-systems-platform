/**
 * EU AI Act Zertifizierungs-Workflow
 * Schritt-für-Schritt Anleitung zur offiziellen Zertifizierung
 */

import { db } from './db';
import { certificationWorkflows, certificationSteps, aiSystems } from '../drizzle/schema';
import { eq, and, desc } from 'drizzle-orm';

export type WorkflowType = 'self_assessment' | 'third_party' | 'notified_body';
export type CertificationType = 'ce_marking' | 'conformity_assessment' | 'quality_management' | 'full_certification';
export type RiskClass = 'minimal' | 'limited' | 'high' | 'unacceptable';

// Pre-defined certification steps based on EU AI Act requirements
export const CERTIFICATION_STEPS = {
  self_assessment: [
    {
      stepNumber: 1,
      title: 'Risikoklassifizierung',
      description: 'Bestimmen Sie die Risikoklasse Ihres KI-Systems gemäß EU AI Act Anhang III.',
      requirements: [
        'Analyse des Anwendungsbereichs',
        'Prüfung gegen Anhang III Kriterien',
        'Dokumentation der Klassifizierungsentscheidung',
      ],
      requiredDocuments: ['risk_classification_report'],
    },
    {
      stepNumber: 2,
      title: 'Risikomanagement-System',
      description: 'Etablieren Sie ein kontinuierliches Risikomanagement-System nach Art. 9.',
      requirements: [
        'Risikoidentifikation und -analyse',
        'Risikominderungsmaßnahmen definieren',
        'Restrisiken bewerten und dokumentieren',
        'Kontinuierliche Überwachung einrichten',
      ],
      requiredDocuments: ['risk_management_plan', 'risk_assessment_report'],
    },
    {
      stepNumber: 3,
      title: 'Daten-Governance',
      description: 'Implementieren Sie Datenqualitätsmanagement nach Art. 10.',
      requirements: [
        'Trainingsdaten dokumentieren',
        'Datenqualitätskriterien definieren',
        'Bias-Prüfung durchführen',
        'Datenschutzmaßnahmen implementieren',
      ],
      requiredDocuments: ['data_governance_policy', 'data_quality_report'],
    },
    {
      stepNumber: 4,
      title: 'Technische Dokumentation',
      description: 'Erstellen Sie die technische Dokumentation nach Anhang IV.',
      requirements: [
        'Allgemeine Systembeschreibung',
        'Design- und Entwicklungsprozess',
        'Überwachungs- und Kontrollfunktionen',
        'Validierungs- und Testverfahren',
      ],
      requiredDocuments: ['technical_documentation'],
    },
    {
      stepNumber: 5,
      title: 'Protokollierung',
      description: 'Implementieren Sie automatische Protokollierung nach Art. 12.',
      requirements: [
        'Logging-Infrastruktur einrichten',
        'Ereignisse definieren und erfassen',
        'Aufbewahrungsfristen festlegen',
        'Zugriffskontrolle implementieren',
      ],
      requiredDocuments: ['logging_specification'],
    },
    {
      stepNumber: 6,
      title: 'Transparenz',
      description: 'Stellen Sie Transparenz für Nutzer sicher nach Art. 13.',
      requirements: [
        'Gebrauchsanweisung erstellen',
        'Fähigkeiten und Grenzen dokumentieren',
        'Kontaktinformationen bereitstellen',
        'KI-Kennzeichnung implementieren',
      ],
      requiredDocuments: ['user_instructions', 'transparency_notice'],
    },
    {
      stepNumber: 7,
      title: 'Menschliche Aufsicht',
      description: 'Implementieren Sie menschliche Aufsichtsmaßnahmen nach Art. 14.',
      requirements: [
        'Aufsichtsprozesse definieren',
        'Eingriffsmöglichkeiten schaffen',
        'Schulungen durchführen',
        'Eskalationswege festlegen',
      ],
      requiredDocuments: ['human_oversight_plan'],
    },
    {
      stepNumber: 8,
      title: 'Genauigkeit & Robustheit',
      description: 'Gewährleisten Sie Genauigkeit, Robustheit und Cybersicherheit nach Art. 15.',
      requirements: [
        'Leistungsmetriken definieren',
        'Robustheitstests durchführen',
        'Cybersicherheitsmaßnahmen implementieren',
        'Resilienztests durchführen',
      ],
      requiredDocuments: ['performance_report', 'security_assessment'],
    },
    {
      stepNumber: 9,
      title: 'Qualitätsmanagement',
      description: 'Etablieren Sie ein Qualitätsmanagementsystem nach Art. 17.',
      requirements: [
        'QMS-Prozesse definieren',
        'Verantwortlichkeiten festlegen',
        'Interne Audits planen',
        'Korrekturmaßnahmen-Prozess einrichten',
      ],
      requiredDocuments: ['quality_management_manual'],
    },
    {
      stepNumber: 10,
      title: 'Konformitätserklärung',
      description: 'Erstellen Sie die EU-Konformitätserklärung nach Art. 48.',
      requirements: [
        'Alle Anforderungen prüfen',
        'Konformitätserklärung ausfüllen',
        'CE-Kennzeichnung anbringen',
        'In EU-Datenbank registrieren',
      ],
      requiredDocuments: ['eu_declaration_of_conformity'],
    },
  ],

  third_party: [
    {
      stepNumber: 1,
      title: 'Vorbereitung',
      description: 'Bereiten Sie alle Unterlagen für die externe Prüfung vor.',
      requirements: [
        'Self-Assessment abschließen',
        'Dokumentation zusammenstellen',
        'Prüfstelle auswählen',
        'Prüfungsumfang abstimmen',
      ],
      requiredDocuments: ['preparation_checklist'],
    },
    {
      stepNumber: 2,
      title: 'Dokumentenprüfung',
      description: 'Die Prüfstelle prüft Ihre Dokumentation.',
      requirements: [
        'Technische Dokumentation einreichen',
        'Risikomanagement-Unterlagen bereitstellen',
        'Testberichte vorlegen',
        'Auf Rückfragen reagieren',
      ],
      requiredDocuments: ['document_submission_confirmation'],
    },
    {
      stepNumber: 3,
      title: 'Vor-Ort-Audit',
      description: 'Die Prüfstelle führt ein Audit vor Ort durch.',
      requirements: [
        'Audit-Termin koordinieren',
        'Zugang zu Systemen gewähren',
        'Mitarbeiter für Interviews bereitstellen',
        'Demonstrationen vorbereiten',
      ],
      requiredDocuments: ['audit_schedule'],
    },
    {
      stepNumber: 4,
      title: 'Mängelbehebung',
      description: 'Beheben Sie identifizierte Mängel.',
      requirements: [
        'Audit-Bericht analysieren',
        'Korrekturmaßnahmen planen',
        'Maßnahmen umsetzen',
        'Nachweise dokumentieren',
      ],
      requiredDocuments: ['corrective_action_plan'],
    },
    {
      stepNumber: 5,
      title: 'Zertifikatserteilung',
      description: 'Nach erfolgreicher Prüfung erhalten Sie das Zertifikat.',
      requirements: [
        'Abschlussprüfung bestehen',
        'Zertifikat entgegennehmen',
        'Gültigkeitsdauer beachten',
        'Überwachungsaudits planen',
      ],
      requiredDocuments: ['certificate'],
    },
  ],

  notified_body: [
    {
      stepNumber: 1,
      title: 'Antragstellung',
      description: 'Stellen Sie einen Antrag bei einer benannten Stelle.',
      requirements: [
        'Benannte Stelle identifizieren',
        'Antragsformular ausfüllen',
        'Gebühren klären',
        'Zeitplan abstimmen',
      ],
      requiredDocuments: ['application_form'],
    },
    {
      stepNumber: 2,
      title: 'Vollständigkeitsprüfung',
      description: 'Die benannte Stelle prüft die Vollständigkeit Ihrer Unterlagen.',
      requirements: [
        'Alle Pflichtdokumente einreichen',
        'Technische Dokumentation nach Anhang IV',
        'QMS-Dokumentation',
        'Testberichte und Validierungen',
      ],
      requiredDocuments: ['completeness_confirmation'],
    },
    {
      stepNumber: 3,
      title: 'Konformitätsbewertung',
      description: 'Durchführung der Konformitätsbewertung nach Anhang VI oder VII.',
      requirements: [
        'Bewertungsverfahren festlegen',
        'Technische Prüfung durchführen',
        'QMS-Audit durchführen',
        'Produktprüfung durchführen',
      ],
      requiredDocuments: ['conformity_assessment_report'],
    },
    {
      stepNumber: 4,
      title: 'Prüfbericht',
      description: 'Die benannte Stelle erstellt einen Prüfbericht.',
      requirements: [
        'Prüfbericht entgegennehmen',
        'Feststellungen analysieren',
        'Bei Bedarf nachbessern',
        'Stellungnahme abgeben',
      ],
      requiredDocuments: ['assessment_report'],
    },
    {
      stepNumber: 5,
      title: 'Zertifikatsentscheidung',
      description: 'Entscheidung über die Zertifikatserteilung.',
      requirements: [
        'Entscheidung abwarten',
        'Bei Ablehnung: Einspruch prüfen',
        'Bei Genehmigung: Zertifikat erhalten',
        'Auflagen beachten',
      ],
      requiredDocuments: ['certificate_decision'],
    },
    {
      stepNumber: 6,
      title: 'EU-Datenbank-Registrierung',
      description: 'Registrierung in der EU-Datenbank für Hochrisiko-KI-Systeme.',
      requirements: [
        'Registrierungsformular ausfüllen',
        'Zertifikatsnummer eintragen',
        'Systeminformationen bereitstellen',
        'Registrierung bestätigen',
      ],
      requiredDocuments: ['database_registration'],
    },
    {
      stepNumber: 7,
      title: 'Überwachung',
      description: 'Kontinuierliche Überwachung und Aufrechterhaltung der Zertifizierung.',
      requirements: [
        'Überwachungsaudits planen',
        'Änderungen melden',
        'Rezertifizierung vorbereiten',
        'Marktüberwachung beachten',
      ],
      requiredDocuments: ['surveillance_plan'],
    },
  ],
};

// Create new certification workflow
export async function createCertificationWorkflow(
  userId: number,
  aiSystemId: number,
  workflowType: WorkflowType,
  targetCertification: CertificationType
) {
  const steps = CERTIFICATION_STEPS[workflowType];

  // Create workflow
  const [workflowResult] = await db.insert(certificationWorkflows).values({
    userId,
    aiSystemId,
    workflowType,
    targetCertification,
    status: 'not_started',
    currentStep: 1,
    totalSteps: steps.length,
    completedSteps: JSON.stringify([]),
    submittedDocuments: JSON.stringify([]),
    evidencePackage: JSON.stringify({}),
  });

  const workflowId = workflowResult.insertId;

  // Create steps
  for (const step of steps) {
    await db.insert(certificationSteps).values({
      workflowId,
      stepNumber: step.stepNumber,
      title: step.title,
      description: step.description,
      requirements: JSON.stringify(step.requirements),
      requiredDocuments: JSON.stringify(step.requiredDocuments),
      status: step.stepNumber === 1 ? 'available' : 'locked',
      uploadedDocuments: JSON.stringify([]),
    });
  }

  return workflowId;
}

// Get user's certification workflows
export async function getUserCertificationWorkflows(userId: number) {
  const workflows = await db
    .select()
    .from(certificationWorkflows)
    .where(eq(certificationWorkflows.userId, userId))
    .orderBy(desc(certificationWorkflows.createdAt));

  // Enrich with AI system info
  const enrichedWorkflows = await Promise.all(
    workflows.map(async (workflow) => {
      const [system] = await db
        .select()
        .from(aiSystems)
        .where(eq(aiSystems.id, workflow.aiSystemId))
        .limit(1);

      return {
        ...workflow,
        aiSystem: system || null,
      };
    })
  );

  return enrichedWorkflows;
}

// Get single workflow with steps
export async function getCertificationWorkflow(workflowId: number, userId: number) {
  const [workflow] = await db
    .select()
    .from(certificationWorkflows)
    .where(and(eq(certificationWorkflows.id, workflowId), eq(certificationWorkflows.userId, userId)))
    .limit(1);

  if (!workflow) return null;

  const steps = await db
    .select()
    .from(certificationSteps)
    .where(eq(certificationSteps.workflowId, workflowId))
    .orderBy(certificationSteps.stepNumber);

  const [system] = await db
    .select()
    .from(aiSystems)
    .where(eq(aiSystems.id, workflow.aiSystemId))
    .limit(1);

  return {
    ...workflow,
    steps,
    aiSystem: system || null,
  };
}

// Start workflow
export async function startWorkflow(workflowId: number, userId: number) {
  await db
    .update(certificationWorkflows)
    .set({
      status: 'in_progress',
      startedAt: new Date(),
    })
    .where(and(eq(certificationWorkflows.id, workflowId), eq(certificationWorkflows.userId, userId)));
}

// Complete a step
export async function completeStep(
  workflowId: number,
  stepId: number,
  userId: number,
  completionNotes?: string,
  uploadedDocuments?: string[]
) {
  // Verify ownership
  const [workflow] = await db
    .select()
    .from(certificationWorkflows)
    .where(and(eq(certificationWorkflows.id, workflowId), eq(certificationWorkflows.userId, userId)))
    .limit(1);

  if (!workflow) throw new Error('Workflow not found');

  // Update step
  await db
    .update(certificationSteps)
    .set({
      status: 'completed',
      completedAt: new Date(),
      completionNotes,
      uploadedDocuments: JSON.stringify(uploadedDocuments || []),
    })
    .where(eq(certificationSteps.id, stepId));

  // Get step info
  const [step] = await db
    .select()
    .from(certificationSteps)
    .where(eq(certificationSteps.id, stepId))
    .limit(1);

  // Update completed steps in workflow
  const completedSteps = JSON.parse(workflow.completedSteps || '[]');
  completedSteps.push(step.stepNumber);

  // Unlock next step
  const nextStepNumber = step.stepNumber + 1;
  if (nextStepNumber <= workflow.totalSteps) {
    await db
      .update(certificationSteps)
      .set({ status: 'available' })
      .where(and(eq(certificationSteps.workflowId, workflowId), eq(certificationSteps.stepNumber, nextStepNumber)));
  }

  // Update workflow progress
  const isComplete = completedSteps.length >= workflow.totalSteps;
  await db
    .update(certificationWorkflows)
    .set({
      currentStep: isComplete ? workflow.totalSteps : nextStepNumber,
      completedSteps: JSON.stringify(completedSteps),
      status: isComplete ? 'completed' : 'in_progress',
      completedAt: isComplete ? new Date() : undefined,
    })
    .where(eq(certificationWorkflows.id, workflowId));

  return { isComplete, nextStep: nextStepNumber };
}

// Get workflow progress
export async function getWorkflowProgress(workflowId: number, userId: number) {
  const workflow = await getCertificationWorkflow(workflowId, userId);
  if (!workflow) return null;

  const completedSteps = JSON.parse(workflow.completedSteps || '[]');
  const progress = Math.round((completedSteps.length / workflow.totalSteps) * 100);

  return {
    workflowId,
    status: workflow.status,
    currentStep: workflow.currentStep,
    totalSteps: workflow.totalSteps,
    completedSteps: completedSteps.length,
    progress,
    steps: workflow.steps.map((step) => ({
      id: step.id,
      stepNumber: step.stepNumber,
      title: step.title,
      status: step.status,
      isCompleted: step.status === 'completed',
    })),
  };
}

// Delete workflow
export async function deleteCertificationWorkflow(workflowId: number, userId: number) {
  // Delete steps first
  await db.delete(certificationSteps).where(eq(certificationSteps.workflowId, workflowId));

  // Delete workflow
  await db
    .delete(certificationWorkflows)
    .where(and(eq(certificationWorkflows.id, workflowId), eq(certificationWorkflows.userId, userId)));
}

// Get recommended workflow type based on risk class
export function getRecommendedWorkflowType(riskClass: RiskClass): WorkflowType {
  switch (riskClass) {
    case 'unacceptable':
      return 'notified_body'; // Should not be deployed
    case 'high':
      return 'notified_body';
    case 'limited':
      return 'third_party';
    case 'minimal':
    default:
      return 'self_assessment';
  }
}

// Get certification requirements summary
export function getCertificationRequirements(workflowType: WorkflowType) {
  const steps = CERTIFICATION_STEPS[workflowType];
  const allRequirements = steps.flatMap((s) => s.requirements);
  const allDocuments = Array.from(new Set(steps.flatMap((s) => s.requiredDocuments)));

  return {
    workflowType,
    totalSteps: steps.length,
    estimatedDuration: workflowType === 'self_assessment' ? '2-4 Wochen' : workflowType === 'third_party' ? '2-3 Monate' : '4-6 Monate',
    requirements: allRequirements,
    requiredDocuments: allDocuments,
    steps: steps.map((s) => ({ stepNumber: s.stepNumber, title: s.title })),
  };
}
