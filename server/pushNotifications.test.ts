import { describe, it, expect } from 'vitest';
import { getVapidPublicKey } from './pushNotifications';

describe('Push Notifications', () => {
  it('should have VAPID public key configured', () => {
    const publicKey = getVapidPublicKey();
    expect(publicKey).toBeTruthy();
    expect(typeof publicKey).toBe('string');
    expect(publicKey!.length).toBeGreaterThan(50); // VAPID keys are typically 87 chars
  });

  it('should have valid VAPID key format', () => {
    const publicKey = getVapidPublicKey();
    expect(publicKey).toBeTruthy();
    // VAPID public keys are base64url encoded
    const base64urlRegex = /^[A-Za-z0-9_-]+$/;
    expect(base64urlRegex.test(publicKey!)).toBe(true);
  });
});
