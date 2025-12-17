import { describe, it, expect } from 'vitest';

// Test Roadmap Generator
describe('Roadmap Generator Service', () => {
  it('should export roadmap functions', async () => {
    const roadmapGenerator = await import('./roadmapGenerator');
    
    expect(typeof roadmapGenerator.generateRoadmap).toBe('function');
    expect(typeof roadmapGenerator.getCategoryName).toBe('function');
    expect(typeof roadmapGenerator.getPriorityName).toBe('function');
    expect(typeof roadmapGenerator.getTimeFrameName).toBe('function');
  });

  it('should return correct category names in German', async () => {
    const { getCategoryName } = await import('./roadmapGenerator');
    
    expect(getCategoryName('documentation')).toBe('Dokumentation');
    expect(getCategoryName('risk_assessment')).toBe('Risikobewertung');
    expect(getCategoryName('certification')).toBe('Zertifizierung');
    expect(getCategoryName('monitoring')).toBe('Monitoring');
    expect(getCategoryName('training')).toBe('Schulung');
    expect(getCategoryName('technical')).toBe('Technisch');
  });

  it('should return correct priority names in German', async () => {
    const { getPriorityName } = await import('./roadmapGenerator');
    
    expect(getPriorityName('critical')).toBe('Kritisch');
    expect(getPriorityName('high')).toBe('Hoch');
    expect(getPriorityName('medium')).toBe('Mittel');
    expect(getPriorityName('low')).toBe('Niedrig');
  });

  it('should return correct timeframe names in German', async () => {
    const { getTimeFrameName } = await import('./roadmapGenerator');
    
    expect(getTimeFrameName('immediate')).toBe('Sofort (1-2 Wochen)');
    expect(getTimeFrameName('short_term')).toBe('Kurzfristig (3-6 Wochen)');
    expect(getTimeFrameName('medium_term')).toBe('Mittelfristig (7-12 Wochen)');
    expect(getTimeFrameName('long_term')).toBe('Langfristig (13+ Wochen)');
  });
});

// Test Messenger Integration
describe('Messenger Integration Service', () => {
  it('should export messenger functions', async () => {
    const messengerIntegration = await import('./messengerIntegration');
    
    expect(typeof messengerIntegration.sendAlert).toBe('function');
    expect(typeof messengerIntegration.broadcastAlert).toBe('function');
    expect(typeof messengerIntegration.validateWebhookUrl).toBe('function');
    expect(typeof messengerIntegration.testWebhook).toBe('function');
    expect(typeof messengerIntegration.getAlertTypeName).toBe('function');
    expect(typeof messengerIntegration.getMessengerTypeName).toBe('function');
  });

  it('should return correct alert type names', async () => {
    const { getAlertTypeName } = await import('./messengerIntegration');
    
    expect(getAlertTypeName('compliance_warning')).toBe('Compliance-Warnung');
    expect(getAlertTypeName('risk_change')).toBe('Risikostufen-Änderung');
    expect(getAlertTypeName('deadline')).toBe('Frist-Erinnerung');
    expect(getAlertTypeName('certification')).toBe('Zertifizierungs-Update');
    expect(getAlertTypeName('system_status')).toBe('System-Status');
  });

  it('should return correct messenger type names', async () => {
    const { getMessengerTypeName } = await import('./messengerIntegration');
    
    expect(getMessengerTypeName('slack')).toBe('Slack');
    expect(getMessengerTypeName('teams')).toBe('Microsoft Teams');
    expect(getMessengerTypeName('discord')).toBe('Discord');
  });

  it('should validate Slack webhook URLs', async () => {
    const { validateWebhookUrl } = await import('./messengerIntegration');
    
    expect(validateWebhookUrl('slack', 'https://hooks.slack.com/services/T00/B00/XXX')).toBe(true);
    expect(validateWebhookUrl('slack', 'https://example.com/webhook')).toBe(false);
    expect(validateWebhookUrl('slack', 'invalid-url')).toBe(false);
  });

  it('should validate Discord webhook URLs', async () => {
    const { validateWebhookUrl } = await import('./messengerIntegration');
    
    expect(validateWebhookUrl('discord', 'https://discord.com/api/webhooks/123/abc')).toBe(true);
    expect(validateWebhookUrl('discord', 'https://example.com/webhook')).toBe(false);
  });
});

// Test Gamification
describe('Gamification Service', () => {
  it('should export gamification functions', async () => {
    const gamification = await import('./gamification');
    
    expect(typeof gamification.getAllBadges).toBe('function');
    expect(typeof gamification.getBadgesByCategory).toBe('function');
    expect(typeof gamification.getBadgeById).toBe('function');
    expect(typeof gamification.getUserGamificationProfile).toBe('function');
    expect(typeof gamification.awardBadge).toBe('function');
    expect(typeof gamification.getLeaderboard).toBe('function');
    expect(typeof gamification.getLevelFromPoints).toBe('function');
    expect(typeof gamification.getCategoryName).toBe('function');
    expect(typeof gamification.getRarityName).toBe('function');
    expect(typeof gamification.getRarityColor).toBe('function');
  });

  it('should return all badges', async () => {
    const { getAllBadges } = await import('./gamification');
    
    const badges = getAllBadges();
    
    expect(Array.isArray(badges)).toBe(true);
    expect(badges.length).toBeGreaterThan(0);
    
    // Check structure of first badge
    const firstBadge = badges[0];
    expect(firstBadge).toHaveProperty('id');
    expect(firstBadge).toHaveProperty('name');
    expect(firstBadge).toHaveProperty('description');
    expect(firstBadge).toHaveProperty('icon');
    expect(firstBadge).toHaveProperty('category');
    expect(firstBadge).toHaveProperty('rarity');
    expect(firstBadge).toHaveProperty('points');
  });

  it('should filter badges by category', async () => {
    const { getBadgesByCategory } = await import('./gamification');
    
    const complianceBadges = getBadgesByCategory('compliance');
    expect(complianceBadges.every(b => b.category === 'compliance')).toBe(true);
    
    const documentationBadges = getBadgesByCategory('documentation');
    expect(documentationBadges.every(b => b.category === 'documentation')).toBe(true);
  });

  it('should calculate correct level from points', async () => {
    const { getLevelFromPoints } = await import('./gamification');
    
    expect(getLevelFromPoints(0).level).toBe(1);
    expect(getLevelFromPoints(0).name).toBe('Neuling');
    
    expect(getLevelFromPoints(50).level).toBe(2);
    expect(getLevelFromPoints(50).name).toBe('Anfänger');
    
    expect(getLevelFromPoints(500).level).toBe(5);
    expect(getLevelFromPoints(500).name).toBe('Kompetent');
    
    expect(getLevelFromPoints(3000).level).toBe(10);
    expect(getLevelFromPoints(3000).name).toBe('Legende');
  });

  it('should return correct category names in German', async () => {
    const { getCategoryName } = await import('./gamification');
    
    expect(getCategoryName('compliance')).toBe('Compliance');
    expect(getCategoryName('documentation')).toBe('Dokumentation');
    expect(getCategoryName('certification')).toBe('Zertifizierung');
    expect(getCategoryName('monitoring')).toBe('Monitoring');
    expect(getCategoryName('community')).toBe('Community');
    expect(getCategoryName('special')).toBe('Spezial');
  });

  it('should return correct rarity names in German', async () => {
    const { getRarityName } = await import('./gamification');
    
    expect(getRarityName('common')).toBe('Gewöhnlich');
    expect(getRarityName('uncommon')).toBe('Ungewöhnlich');
    expect(getRarityName('rare')).toBe('Selten');
    expect(getRarityName('epic')).toBe('Episch');
    expect(getRarityName('legendary')).toBe('Legendär');
  });

  it('should return leaderboard with correct structure', async () => {
    const { getLeaderboard } = await import('./gamification');
    
    const leaderboard = await getLeaderboard(5);
    
    expect(Array.isArray(leaderboard)).toBe(true);
    expect(leaderboard.length).toBeLessThanOrEqual(5);
    
    if (leaderboard.length > 0) {
      const firstEntry = leaderboard[0];
      expect(firstEntry).toHaveProperty('userId');
      expect(firstEntry).toHaveProperty('username');
      expect(firstEntry).toHaveProperty('points');
      expect(firstEntry).toHaveProperty('level');
      expect(firstEntry).toHaveProperty('badgeCount');
    }
  });
});
