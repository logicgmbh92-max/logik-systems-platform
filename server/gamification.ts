/**
 * Gamification Service
 * Badges and Achievements for Compliance Milestones
 */

export type BadgeCategory = 'compliance' | 'documentation' | 'certification' | 'monitoring' | 'community' | 'special';
export type BadgeRarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: BadgeCategory;
  rarity: BadgeRarity;
  points: number;
  requirement: string;
  unlockedAt?: Date;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  progress: number;
  target: number;
  completed: boolean;
  completedAt?: Date;
  reward?: {
    type: 'badge' | 'points' | 'feature';
    value: string | number;
  };
}

export interface UserGamificationProfile {
  userId: number;
  totalPoints: number;
  level: number;
  levelName: string;
  badges: Badge[];
  achievements: Achievement[];
  streak: {
    current: number;
    longest: number;
    lastActivity: Date;
  };
  rank: {
    position: number;
    total: number;
    percentile: number;
  };
}

// All available badges
const allBadges: Omit<Badge, 'unlockedAt'>[] = [
  // Compliance Badges
  {
    id: 'first_system',
    name: 'Erster Schritt',
    description: 'Erstes KI-System registriert',
    icon: '🚀',
    category: 'compliance',
    rarity: 'common',
    points: 10,
    requirement: 'Register your first AI system',
  },
  {
    id: 'five_systems',
    name: 'KI-Portfolio',
    description: '5 KI-Systeme registriert',
    icon: '📊',
    category: 'compliance',
    rarity: 'uncommon',
    points: 50,
    requirement: 'Register 5 AI systems',
  },
  {
    id: 'ten_systems',
    name: 'KI-Experte',
    description: '10 KI-Systeme registriert',
    icon: '🏆',
    category: 'compliance',
    rarity: 'rare',
    points: 100,
    requirement: 'Register 10 AI systems',
  },
  {
    id: 'perfect_score',
    name: 'Compliance Champion',
    description: 'Compliance-Score von 100 erreicht',
    icon: '🌟',
    category: 'compliance',
    rarity: 'legendary',
    points: 500,
    requirement: 'Achieve a compliance score of 100',
  },
  {
    id: 'score_85',
    name: 'Compliance Pro',
    description: 'Compliance-Score von 85+ erreicht',
    icon: '⭐',
    category: 'compliance',
    rarity: 'epic',
    points: 200,
    requirement: 'Achieve a compliance score of 85 or higher',
  },
  {
    id: 'score_70',
    name: 'Compliance Ready',
    description: 'Compliance-Score von 70+ erreicht',
    icon: '✅',
    category: 'compliance',
    rarity: 'uncommon',
    points: 75,
    requirement: 'Achieve a compliance score of 70 or higher',
  },
  
  // Documentation Badges
  {
    id: 'first_doc',
    name: 'Dokumentar',
    description: 'Erste Dokumentation erstellt',
    icon: '📝',
    category: 'documentation',
    rarity: 'common',
    points: 15,
    requirement: 'Create your first documentation',
  },
  {
    id: 'complete_docs',
    name: 'Dokumentations-Meister',
    description: 'Vollständige Dokumentation für ein System',
    icon: '📚',
    category: 'documentation',
    rarity: 'rare',
    points: 100,
    requirement: 'Complete all documentation for one system',
  },
  {
    id: 'risk_assessment',
    name: 'Risiko-Analyst',
    description: 'Erste Risikobewertung abgeschlossen',
    icon: '🔍',
    category: 'documentation',
    rarity: 'common',
    points: 25,
    requirement: 'Complete your first risk assessment',
  },
  
  // Certification Badges
  {
    id: 'cert_started',
    name: 'Zertifizierungs-Starter',
    description: 'Zertifizierungsprozess gestartet',
    icon: '🎯',
    category: 'certification',
    rarity: 'uncommon',
    points: 50,
    requirement: 'Start a certification process',
  },
  {
    id: 'cert_completed',
    name: 'Zertifiziert',
    description: 'Erste Zertifizierung abgeschlossen',
    icon: '🏅',
    category: 'certification',
    rarity: 'epic',
    points: 300,
    requirement: 'Complete your first certification',
  },
  {
    id: 'notified_body',
    name: 'Prüfstellen-Profi',
    description: 'Mit einer benannten Stelle zusammengearbeitet',
    icon: '🏛️',
    category: 'certification',
    rarity: 'rare',
    points: 150,
    requirement: 'Work with a notified body',
  },
  
  // Monitoring Badges
  {
    id: 'first_check',
    name: 'Wächter',
    description: 'Ersten Compliance-Check durchgeführt',
    icon: '👁️',
    category: 'monitoring',
    rarity: 'common',
    points: 10,
    requirement: 'Complete your first compliance check',
  },
  {
    id: 'weekly_checks',
    name: 'Regelmäßiger Prüfer',
    description: '4 Wochen in Folge Compliance-Checks',
    icon: '📅',
    category: 'monitoring',
    rarity: 'uncommon',
    points: 75,
    requirement: 'Complete compliance checks for 4 consecutive weeks',
  },
  {
    id: 'zero_alerts',
    name: 'Null Probleme',
    description: '30 Tage ohne kritische Alerts',
    icon: '🛡️',
    category: 'monitoring',
    rarity: 'rare',
    points: 150,
    requirement: 'No critical alerts for 30 days',
  },
  {
    id: 'alert_resolver',
    name: 'Problem-Löser',
    description: '10 Alerts erfolgreich behoben',
    icon: '🔧',
    category: 'monitoring',
    rarity: 'uncommon',
    points: 50,
    requirement: 'Resolve 10 alerts',
  },
  
  // Community Badges
  {
    id: 'team_player',
    name: 'Teamplayer',
    description: 'Erstes Teammitglied eingeladen',
    icon: '👥',
    category: 'community',
    rarity: 'common',
    points: 20,
    requirement: 'Invite your first team member',
  },
  {
    id: 'knowledge_sharer',
    name: 'Wissens-Teiler',
    description: 'Ersten Report geteilt',
    icon: '📤',
    category: 'community',
    rarity: 'uncommon',
    points: 30,
    requirement: 'Share your first report',
  },
  
  // Special Badges
  {
    id: 'early_adopter',
    name: 'Early Adopter',
    description: 'Einer der ersten 100 Nutzer',
    icon: '🌅',
    category: 'special',
    rarity: 'legendary',
    points: 250,
    requirement: 'Be among the first 100 users',
  },
  {
    id: 'beta_tester',
    name: 'Beta-Tester',
    description: 'An der Beta-Phase teilgenommen',
    icon: '🧪',
    category: 'special',
    rarity: 'epic',
    points: 150,
    requirement: 'Participate in beta testing',
  },
  {
    id: 'feedback_hero',
    name: 'Feedback-Held',
    description: 'Wertvolles Feedback gegeben',
    icon: '💬',
    category: 'special',
    rarity: 'rare',
    points: 100,
    requirement: 'Provide valuable feedback',
  },
];

// Level definitions
const levels = [
  { level: 1, name: 'Neuling', minPoints: 0 },
  { level: 2, name: 'Anfänger', minPoints: 50 },
  { level: 3, name: 'Lehrling', minPoints: 150 },
  { level: 4, name: 'Fortgeschrittener', minPoints: 300 },
  { level: 5, name: 'Kompetent', minPoints: 500 },
  { level: 6, name: 'Erfahren', minPoints: 750 },
  { level: 7, name: 'Experte', minPoints: 1000 },
  { level: 8, name: 'Meister', minPoints: 1500 },
  { level: 9, name: 'Großmeister', minPoints: 2000 },
  { level: 10, name: 'Legende', minPoints: 3000 },
];

// Get level from points
export function getLevelFromPoints(points: number): { level: number; name: string; nextLevel?: { level: number; name: string; pointsNeeded: number } } {
  let currentLevel = levels[0];
  
  for (const level of levels) {
    if (points >= level.minPoints) {
      currentLevel = level;
    } else {
      break;
    }
  }
  
  const nextLevelIndex = levels.findIndex(l => l.level === currentLevel.level) + 1;
  const nextLevel = nextLevelIndex < levels.length ? levels[nextLevelIndex] : undefined;
  
  return {
    level: currentLevel.level,
    name: currentLevel.name,
    nextLevel: nextLevel ? {
      level: nextLevel.level,
      name: nextLevel.name,
      pointsNeeded: nextLevel.minPoints - points,
    } : undefined,
  };
}

// Get all badges
export function getAllBadges(): Omit<Badge, 'unlockedAt'>[] {
  return allBadges;
}

// Get badges by category
export function getBadgesByCategory(category: BadgeCategory): Omit<Badge, 'unlockedAt'>[] {
  return allBadges.filter(b => b.category === category);
}

// Get badge by ID
export function getBadgeById(id: string): Omit<Badge, 'unlockedAt'> | undefined {
  return allBadges.find(b => b.id === id);
}

// Check if user qualifies for a badge (mock implementation)
export async function checkBadgeEligibility(userId: number, badgeId: string): Promise<boolean> {
  // In a real implementation, this would check against actual user data
  return false;
}

// Get user's gamification profile (mock implementation)
export async function getUserGamificationProfile(userId: number): Promise<UserGamificationProfile> {
  // Mock data - in real implementation, fetch from database
  const mockBadges: Badge[] = [
    { ...allBadges[0], unlockedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
    { ...allBadges[6], unlockedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000) },
    { ...allBadges[8], unlockedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) },
  ];
  
  const totalPoints = mockBadges.reduce((sum, b) => sum + b.points, 0);
  const levelInfo = getLevelFromPoints(totalPoints);
  
  return {
    userId,
    totalPoints,
    level: levelInfo.level,
    levelName: levelInfo.name,
    badges: mockBadges,
    achievements: [
      {
        id: 'register_systems',
        name: 'KI-Systeme registrieren',
        description: 'Registrieren Sie 5 KI-Systeme',
        icon: '📊',
        progress: 2,
        target: 5,
        completed: false,
      },
      {
        id: 'complete_docs',
        name: 'Dokumentation vervollständigen',
        description: 'Vervollständigen Sie die Dokumentation für 3 Systeme',
        icon: '📝',
        progress: 1,
        target: 3,
        completed: false,
      },
      {
        id: 'improve_score',
        name: 'Score verbessern',
        description: 'Erreichen Sie einen Compliance-Score von 80',
        icon: '📈',
        progress: 65,
        target: 80,
        completed: false,
      },
    ],
    streak: {
      current: 5,
      longest: 12,
      lastActivity: new Date(),
    },
    rank: {
      position: 42,
      total: 500,
      percentile: 92,
    },
  };
}

// Award badge to user
export async function awardBadge(userId: number, badgeId: string): Promise<Badge | null> {
  const badge = getBadgeById(badgeId);
  if (!badge) return null;
  
  // In real implementation, save to database
  return {
    ...badge,
    unlockedAt: new Date(),
  };
}

// Get leaderboard
export async function getLeaderboard(limit: number = 10): Promise<Array<{ userId: number; username: string; points: number; level: number; badgeCount: number }>> {
  // Mock leaderboard data
  return [
    { userId: 1, username: 'ComplianceKing', points: 2500, level: 9, badgeCount: 15 },
    { userId: 2, username: 'AIExpert', points: 2100, level: 9, badgeCount: 12 },
    { userId: 3, username: 'RiskMaster', points: 1800, level: 8, badgeCount: 11 },
    { userId: 4, username: 'DocPro', points: 1500, level: 8, badgeCount: 10 },
    { userId: 5, username: 'CertChamp', points: 1200, level: 7, badgeCount: 9 },
    { userId: 6, username: 'MonitorGuru', points: 1000, level: 7, badgeCount: 8 },
    { userId: 7, username: 'TeamLeader', points: 850, level: 6, badgeCount: 7 },
    { userId: 8, username: 'AlertHunter', points: 700, level: 6, badgeCount: 6 },
    { userId: 9, username: 'NewStarter', points: 500, level: 5, badgeCount: 5 },
    { userId: 10, username: 'Beginner', points: 300, level: 4, badgeCount: 4 },
  ].slice(0, limit);
}

// Get category name in German
export function getCategoryName(category: BadgeCategory): string {
  const names: Record<BadgeCategory, string> = {
    compliance: 'Compliance',
    documentation: 'Dokumentation',
    certification: 'Zertifizierung',
    monitoring: 'Monitoring',
    community: 'Community',
    special: 'Spezial',
  };
  return names[category];
}

// Get rarity name in German
export function getRarityName(rarity: BadgeRarity): string {
  const names: Record<BadgeRarity, string> = {
    common: 'Gewöhnlich',
    uncommon: 'Ungewöhnlich',
    rare: 'Selten',
    epic: 'Episch',
    legendary: 'Legendär',
  };
  return names[rarity];
}

// Get rarity color
export function getRarityColor(rarity: BadgeRarity): string {
  const colors: Record<BadgeRarity, string> = {
    common: '#9ca3af',
    uncommon: '#22c55e',
    rare: '#3b82f6',
    epic: '#a855f7',
    legendary: '#f59e0b',
  };
  return colors[rarity];
}
