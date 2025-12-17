/**
 * Notified Bodies Integration Service
 * API-Anbindung an akkreditierte Prüfstellen für direkte Zertifizierungsanträge
 */

import { db } from './db';
import { aiSystems, certificationWorkflows, users } from '../drizzle/schema';
import { eq, and } from 'drizzle-orm';

// Notified Body Types
export interface NotifiedBody {
  id: string;
  name: string;
  country: string;
  accreditationNumber: string;
  website: string;
  email: string;
  phone?: string;
  services: NotifiedBodyService[];
  specializations: string[];
  languages: string[];
  averageProcessingTime: string;
  certificationFees: {
    selfAssessment?: { min: number; max: number; currency: string };
    thirdParty?: { min: number; max: number; currency: string };
    fullCertification?: { min: number; max: number; currency: string };
  };
  rating?: number;
  reviewCount?: number;
}

export type NotifiedBodyService = 
  | 'conformity_assessment'
  | 'quality_management_audit'
  | 'technical_documentation_review'
  | 'risk_assessment_validation'
  | 'post_market_surveillance'
  | 'incident_investigation';

export interface CertificationApplication {
  id: number;
  userId: number;
  aiSystemId: number;
  workflowId: number;
  notifiedBodyId: string;
  applicationType: 'conformity_assessment' | 'audit' | 'certification';
  status: 'draft' | 'submitted' | 'under_review' | 'additional_info_required' | 'approved' | 'rejected';
  submittedAt?: Date;
  estimatedCompletionDate?: Date;
  documents: ApplicationDocument[];
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ApplicationDocument {
  id: string;
  name: string;
  type: string;
  url: string;
  uploadedAt: Date;
  status: 'pending' | 'approved' | 'rejected';
  feedback?: string;
}

// EU Notified Bodies Database (Sample data - in production would be from official EU database)
export const NOTIFIED_BODIES: NotifiedBody[] = [
  {
    id: 'nb-de-001',
    name: 'TÜV Rheinland',
    country: 'Germany',
    accreditationNumber: 'NB-0035',
    website: 'https://www.tuv.com',
    email: 'ai-certification@tuv.com',
    phone: '+49 221 806-0',
    services: ['conformity_assessment', 'quality_management_audit', 'technical_documentation_review', 'risk_assessment_validation'],
    specializations: ['Automotive AI', 'Industrial AI', 'Medical AI'],
    languages: ['German', 'English', 'French'],
    averageProcessingTime: '8-12 weeks',
    certificationFees: {
      selfAssessment: { min: 5000, max: 15000, currency: 'EUR' },
      thirdParty: { min: 15000, max: 50000, currency: 'EUR' },
      fullCertification: { min: 50000, max: 150000, currency: 'EUR' },
    },
    rating: 4.8,
    reviewCount: 245,
  },
  {
    id: 'nb-de-002',
    name: 'TÜV SÜD',
    country: 'Germany',
    accreditationNumber: 'NB-0123',
    website: 'https://www.tuvsud.com',
    email: 'ai-services@tuvsud.com',
    phone: '+49 89 5791-0',
    services: ['conformity_assessment', 'quality_management_audit', 'technical_documentation_review', 'post_market_surveillance'],
    specializations: ['Consumer AI', 'Healthcare AI', 'Financial AI'],
    languages: ['German', 'English', 'Spanish', 'Chinese'],
    averageProcessingTime: '6-10 weeks',
    certificationFees: {
      selfAssessment: { min: 4500, max: 12000, currency: 'EUR' },
      thirdParty: { min: 12000, max: 45000, currency: 'EUR' },
      fullCertification: { min: 45000, max: 120000, currency: 'EUR' },
    },
    rating: 4.7,
    reviewCount: 312,
  },
  {
    id: 'nb-fr-001',
    name: 'Bureau Veritas',
    country: 'France',
    accreditationNumber: 'NB-0062',
    website: 'https://www.bureauveritas.com',
    email: 'ai-certification@bureauveritas.com',
    phone: '+33 1 55 24 70 00',
    services: ['conformity_assessment', 'quality_management_audit', 'risk_assessment_validation', 'incident_investigation'],
    specializations: ['Maritime AI', 'Energy AI', 'Construction AI'],
    languages: ['French', 'English', 'Spanish', 'Portuguese'],
    averageProcessingTime: '10-14 weeks',
    certificationFees: {
      selfAssessment: { min: 4000, max: 10000, currency: 'EUR' },
      thirdParty: { min: 10000, max: 40000, currency: 'EUR' },
      fullCertification: { min: 40000, max: 100000, currency: 'EUR' },
    },
    rating: 4.6,
    reviewCount: 189,
  },
  {
    id: 'nb-nl-001',
    name: 'DEKRA',
    country: 'Netherlands',
    accreditationNumber: 'NB-0344',
    website: 'https://www.dekra.com',
    email: 'ai@dekra.com',
    phone: '+31 88 96 83 000',
    services: ['conformity_assessment', 'technical_documentation_review', 'risk_assessment_validation', 'post_market_surveillance'],
    specializations: ['Automotive AI', 'Logistics AI', 'Safety Systems'],
    languages: ['Dutch', 'German', 'English'],
    averageProcessingTime: '8-12 weeks',
    certificationFees: {
      selfAssessment: { min: 5500, max: 14000, currency: 'EUR' },
      thirdParty: { min: 14000, max: 48000, currency: 'EUR' },
      fullCertification: { min: 48000, max: 130000, currency: 'EUR' },
    },
    rating: 4.5,
    reviewCount: 156,
  },
  {
    id: 'nb-it-001',
    name: 'RINA',
    country: 'Italy',
    accreditationNumber: 'NB-0474',
    website: 'https://www.rina.org',
    email: 'ai-certification@rina.org',
    phone: '+39 010 5385 1',
    services: ['conformity_assessment', 'quality_management_audit', 'technical_documentation_review'],
    specializations: ['Maritime AI', 'Energy AI', 'Infrastructure AI'],
    languages: ['Italian', 'English', 'Spanish'],
    averageProcessingTime: '10-16 weeks',
    certificationFees: {
      selfAssessment: { min: 3500, max: 9000, currency: 'EUR' },
      thirdParty: { min: 9000, max: 35000, currency: 'EUR' },
      fullCertification: { min: 35000, max: 90000, currency: 'EUR' },
    },
    rating: 4.4,
    reviewCount: 98,
  },
  {
    id: 'nb-at-001',
    name: 'Austrian Standards',
    country: 'Austria',
    accreditationNumber: 'NB-0408',
    website: 'https://www.austrian-standards.at',
    email: 'certification@austrian-standards.at',
    phone: '+43 1 213 00',
    services: ['conformity_assessment', 'quality_management_audit', 'technical_documentation_review', 'risk_assessment_validation'],
    specializations: ['Industrial AI', 'Smart City AI', 'Environmental AI'],
    languages: ['German', 'English'],
    averageProcessingTime: '8-14 weeks',
    certificationFees: {
      selfAssessment: { min: 4000, max: 11000, currency: 'EUR' },
      thirdParty: { min: 11000, max: 42000, currency: 'EUR' },
      fullCertification: { min: 42000, max: 110000, currency: 'EUR' },
    },
    rating: 4.6,
    reviewCount: 67,
  },
];

// Get all notified bodies
export function getAllNotifiedBodies(): NotifiedBody[] {
  return NOTIFIED_BODIES;
}

// Get notified body by ID
export function getNotifiedBodyById(id: string): NotifiedBody | undefined {
  return NOTIFIED_BODIES.find(nb => nb.id === id);
}

// Search notified bodies by criteria
export function searchNotifiedBodies(criteria: {
  country?: string;
  service?: NotifiedBodyService;
  specialization?: string;
  language?: string;
  maxFee?: number;
}): NotifiedBody[] {
  return NOTIFIED_BODIES.filter(nb => {
    if (criteria.country && nb.country !== criteria.country) return false;
    if (criteria.service && !nb.services.includes(criteria.service)) return false;
    if (criteria.specialization && !nb.specializations.some(s => s.toLowerCase().includes(criteria.specialization!.toLowerCase()))) return false;
    if (criteria.language && !nb.languages.includes(criteria.language)) return false;
    if (criteria.maxFee && nb.certificationFees.thirdParty && nb.certificationFees.thirdParty.min > criteria.maxFee) return false;
    return true;
  });
}

// Get recommended notified bodies for a system
export async function getRecommendedNotifiedBodies(
  aiSystemId: number,
  userId: number
): Promise<{ body: NotifiedBody; matchScore: number; reasons: string[] }[]> {
  const [system] = await db
    .select()
    .from(aiSystems)
    .where(and(eq(aiSystems.id, aiSystemId), eq(aiSystems.userId, userId)))
    .limit(1);

  if (!system) {
    throw new Error('AI System not found');
  }

  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  const recommendations = NOTIFIED_BODIES.map(body => {
    let matchScore = 50; // Base score
    const reasons: string[] = [];

    // Match by industry/specialization
    if (system.category) {
      const categoryMatch = body.specializations.some(s => 
        s.toLowerCase().includes(system.category!.toLowerCase()) ||
        system.category!.toLowerCase().includes(s.toLowerCase().replace(' ai', ''))
      );
      if (categoryMatch) {
        matchScore += 20;
        reasons.push('Spezialisierung passt zu Ihrer Branche');
      }
    }

    // Match by user's country (prefer local bodies)
    if (user?.companyName) {
      // Simple heuristic - in production would use actual location data
      if (body.country === 'Germany') {
        matchScore += 10;
        reasons.push('Lokaler Anbieter in Deutschland');
      }
    }

    // Rating bonus
    if (body.rating && body.rating >= 4.5) {
      matchScore += 10;
      reasons.push(`Hohe Bewertung (${body.rating}/5)`);
    }

    // Processing time bonus for faster bodies
    if (body.averageProcessingTime.includes('6-10')) {
      matchScore += 5;
      reasons.push('Schnelle Bearbeitungszeit');
    }

    // Language support
    if (body.languages.includes('German')) {
      matchScore += 5;
      reasons.push('Deutschsprachiger Support');
    }

    return { body, matchScore, reasons };
  });

  // Sort by match score descending
  return recommendations.sort((a, b) => b.matchScore - a.matchScore);
}

// Get certification fee estimate
export function getCertificationFeeEstimate(
  notifiedBodyId: string,
  certificationType: 'selfAssessment' | 'thirdParty' | 'fullCertification',
  riskLevel: string
): { min: number; max: number; currency: string } | null {
  const body = getNotifiedBodyById(notifiedBodyId);
  if (!body) return null;

  const baseFee = body.certificationFees[certificationType];
  if (!baseFee) return null;

  // Adjust based on risk level
  let multiplier = 1;
  switch (riskLevel) {
    case 'high':
      multiplier = 1.5;
      break;
    case 'limited':
      multiplier = 1.2;
      break;
    case 'minimal':
      multiplier = 1;
      break;
  }

  return {
    min: Math.round(baseFee.min * multiplier),
    max: Math.round(baseFee.max * multiplier),
    currency: baseFee.currency,
  };
}

// Get available countries
export function getAvailableCountries(): string[] {
  const countries: string[] = [];
  NOTIFIED_BODIES.forEach(nb => {
    if (!countries.includes(nb.country)) countries.push(nb.country);
  });
  return countries.sort();
}

// Get available services
export function getAvailableServices(): NotifiedBodyService[] {
  const services: NotifiedBodyService[] = [];
  NOTIFIED_BODIES.forEach(nb => nb.services.forEach(s => {
    if (!services.includes(s)) services.push(s);
  }));
  return services;
}

// Get available specializations
export function getAvailableSpecializations(): string[] {
  const specs: string[] = [];
  NOTIFIED_BODIES.forEach(nb => nb.specializations.forEach(s => {
    if (!specs.includes(s)) specs.push(s);
  }));
  return specs.sort();
}

// Format service name for display
export function formatServiceName(service: NotifiedBodyService): string {
  const names: Record<NotifiedBodyService, string> = {
    conformity_assessment: 'Konformitätsbewertung',
    quality_management_audit: 'Qualitätsmanagement-Audit',
    technical_documentation_review: 'Technische Dokumentationsprüfung',
    risk_assessment_validation: 'Risikobewertungs-Validierung',
    post_market_surveillance: 'Post-Market-Überwachung',
    incident_investigation: 'Vorfalluntersuchung',
  };
  return names[service] || service;
}
