/**
 * Multi-Tenant White-Label Service
 * Manage tenants, branding, and user assignments
 */

import { db } from './db';
import { tenants, tenantUsers, users, aiSystems } from '../drizzle/schema';
import { eq, and, sql, desc } from 'drizzle-orm';

export interface CreateTenantInput {
  ownerId: number;
  name: string;
  slug: string;
  companyName?: string;
  supportEmail?: string;
  maxUsers?: number;
  maxAiSystems?: number;
}

export interface TenantBranding {
  logoUrl?: string;
  primaryColor?: string;
  secondaryColor?: string;
  faviconUrl?: string;
  companyName?: string;
  supportEmail?: string;
  privacyPolicyUrl?: string;
  termsUrl?: string;
}

// Create a new tenant
export async function createTenant(input: CreateTenantInput) {
  // Check if slug is available
  const existing = await db
    .select()
    .from(tenants)
    .where(eq(tenants.slug, input.slug))
    .limit(1);

  if (existing.length > 0) {
    throw new Error('Subdomain already taken');
  }

  const trialEndsAt = new Date();
  trialEndsAt.setDate(trialEndsAt.getDate() + 14); // 14-day trial

  const [tenant] = await db.insert(tenants).values({
    ownerId: input.ownerId,
    name: input.name,
    slug: input.slug,
    companyName: input.companyName,
    supportEmail: input.supportEmail,
    maxUsers: input.maxUsers || 10,
    maxAiSystems: input.maxAiSystems || 50,
    status: 'trial',
    trialEndsAt,
  }).$returningId();

  // Add owner as tenant admin
  await db.insert(tenantUsers).values({
    tenantId: tenant.id,
    userId: input.ownerId,
    role: 'owner',
    acceptedAt: new Date(),
  });

  return tenant;
}

// Get tenant by ID
export async function getTenantById(tenantId: number) {
  const [tenant] = await db
    .select()
    .from(tenants)
    .where(eq(tenants.id, tenantId))
    .limit(1);

  return tenant;
}

// Get tenant by slug (subdomain)
export async function getTenantBySlug(slug: string) {
  const [tenant] = await db
    .select()
    .from(tenants)
    .where(eq(tenants.slug, slug))
    .limit(1);

  return tenant;
}

// Get tenant by custom domain
export async function getTenantByDomain(domain: string) {
  const [tenant] = await db
    .select()
    .from(tenants)
    .where(and(
      eq(tenants.customDomain, domain),
      eq(tenants.domainVerified, true)
    ))
    .limit(1);

  return tenant;
}

// Get all tenants owned by a user
export async function getUserTenants(userId: number) {
  return db
    .select()
    .from(tenants)
    .where(eq(tenants.ownerId, userId))
    .orderBy(desc(tenants.createdAt));
}

// Get tenants a user belongs to
export async function getUserMemberships(userId: number) {
  return db
    .select({
      tenant: tenants,
      membership: tenantUsers,
    })
    .from(tenantUsers)
    .innerJoin(tenants, eq(tenantUsers.tenantId, tenants.id))
    .where(eq(tenantUsers.userId, userId));
}

// Update tenant branding
export async function updateTenantBranding(tenantId: number, ownerId: number, branding: TenantBranding) {
  const [tenant] = await db
    .select()
    .from(tenants)
    .where(and(
      eq(tenants.id, tenantId),
      eq(tenants.ownerId, ownerId)
    ))
    .limit(1);

  if (!tenant) {
    throw new Error('Tenant not found or access denied');
  }

  await db
    .update(tenants)
    .set({
      logoUrl: branding.logoUrl,
      primaryColor: branding.primaryColor,
      secondaryColor: branding.secondaryColor,
      faviconUrl: branding.faviconUrl,
      companyName: branding.companyName,
      supportEmail: branding.supportEmail,
      privacyPolicyUrl: branding.privacyPolicyUrl,
      termsUrl: branding.termsUrl,
    })
    .where(eq(tenants.id, tenantId));

  return { success: true };
}

// Set custom domain
export async function setCustomDomain(tenantId: number, ownerId: number, domain: string) {
  const [tenant] = await db
    .select()
    .from(tenants)
    .where(and(
      eq(tenants.id, tenantId),
      eq(tenants.ownerId, ownerId)
    ))
    .limit(1);

  if (!tenant) {
    throw new Error('Tenant not found or access denied');
  }

  await db
    .update(tenants)
    .set({
      customDomain: domain,
      domainVerified: false,
    })
    .where(eq(tenants.id, tenantId));

  // Return DNS verification instructions
  return {
    success: true,
    verificationInstructions: {
      type: 'CNAME',
      host: domain,
      value: `${tenant.slug}.logik-systems.eu`,
      note: 'Fügen Sie diesen CNAME-Eintrag zu Ihren DNS-Einstellungen hinzu',
    },
  };
}

// Verify custom domain (would check DNS in production)
export async function verifyCustomDomain(tenantId: number, ownerId: number) {
  const [tenant] = await db
    .select()
    .from(tenants)
    .where(and(
      eq(tenants.id, tenantId),
      eq(tenants.ownerId, ownerId)
    ))
    .limit(1);

  if (!tenant || !tenant.customDomain) {
    throw new Error('Tenant not found or no domain configured');
  }

  // In production, would verify DNS here
  // For now, just mark as verified
  await db
    .update(tenants)
    .set({ domainVerified: true })
    .where(eq(tenants.id, tenantId));

  return { success: true, verified: true };
}

// Invite user to tenant
export async function inviteUserToTenant(
  tenantId: number,
  inviterId: number,
  email: string,
  role: 'admin' | 'member' | 'viewer' = 'member'
) {
  // Check if inviter has permission
  const [inviterMembership] = await db
    .select()
    .from(tenantUsers)
    .where(and(
      eq(tenantUsers.tenantId, tenantId),
      eq(tenantUsers.userId, inviterId)
    ))
    .limit(1);

  if (!inviterMembership || !['owner', 'admin'].includes(inviterMembership.role)) {
    throw new Error('No permission to invite users');
  }

  // Find user by email
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (!user) {
    throw new Error('User not found');
  }

  // Check if already a member
  const [existingMembership] = await db
    .select()
    .from(tenantUsers)
    .where(and(
      eq(tenantUsers.tenantId, tenantId),
      eq(tenantUsers.userId, user.id)
    ))
    .limit(1);

  if (existingMembership) {
    throw new Error('User is already a member');
  }

  // Create invitation
  await db.insert(tenantUsers).values({
    tenantId,
    userId: user.id,
    role,
    invitedBy: inviterId,
    invitedAt: new Date(),
  });

  return { success: true, userId: user.id };
}

// Accept tenant invitation
export async function acceptTenantInvitation(tenantId: number, userId: number) {
  await db
    .update(tenantUsers)
    .set({ acceptedAt: new Date() })
    .where(and(
      eq(tenantUsers.tenantId, tenantId),
      eq(tenantUsers.userId, userId)
    ));

  return { success: true };
}

// Remove user from tenant
export async function removeUserFromTenant(tenantId: number, removerId: number, userId: number) {
  // Check if remover has permission
  const [removerMembership] = await db
    .select()
    .from(tenantUsers)
    .where(and(
      eq(tenantUsers.tenantId, tenantId),
      eq(tenantUsers.userId, removerId)
    ))
    .limit(1);

  if (!removerMembership || !['owner', 'admin'].includes(removerMembership.role)) {
    throw new Error('No permission to remove users');
  }

  // Cannot remove owner
  const [targetMembership] = await db
    .select()
    .from(tenantUsers)
    .where(and(
      eq(tenantUsers.tenantId, tenantId),
      eq(tenantUsers.userId, userId)
    ))
    .limit(1);

  if (targetMembership?.role === 'owner') {
    throw new Error('Cannot remove tenant owner');
  }

  await db
    .delete(tenantUsers)
    .where(and(
      eq(tenantUsers.tenantId, tenantId),
      eq(tenantUsers.userId, userId)
    ));

  return { success: true };
}

// Get tenant members
export async function getTenantMembers(tenantId: number) {
  return db
    .select({
      membership: tenantUsers,
      user: users,
    })
    .from(tenantUsers)
    .innerJoin(users, eq(tenantUsers.userId, users.id))
    .where(eq(tenantUsers.tenantId, tenantId));
}

// Get tenant statistics
export async function getTenantStats(tenantId: number) {
  const [memberCount] = await db
    .select({ count: sql<number>`count(*)` })
    .from(tenantUsers)
    .where(eq(tenantUsers.tenantId, tenantId));

  // Get AI systems count for all tenant members
  const members = await db
    .select({ userId: tenantUsers.userId })
    .from(tenantUsers)
    .where(eq(tenantUsers.tenantId, tenantId));

  const memberIds = members.map(m => m.userId);
  
  let aiSystemCount = 0;
  if (memberIds.length > 0) {
    const [systemCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(aiSystems)
      .where(sql`${aiSystems.userId} IN (${memberIds.join(',')})`);
    aiSystemCount = systemCount?.count || 0;
  }

  const [tenant] = await db
    .select()
    .from(tenants)
    .where(eq(tenants.id, tenantId))
    .limit(1);

  return {
    memberCount: memberCount?.count || 0,
    aiSystemCount,
    maxUsers: tenant?.maxUsers || 0,
    maxAiSystems: tenant?.maxAiSystems || 0,
    status: tenant?.status || 'unknown',
    trialEndsAt: tenant?.trialEndsAt,
  };
}

// Update tenant status
export async function updateTenantStatus(
  tenantId: number,
  status: 'active' | 'suspended' | 'trial'
) {
  await db
    .update(tenants)
    .set({ status })
    .where(eq(tenants.id, tenantId));

  return { success: true };
}

// Check if slug is available
export async function isSlugAvailable(slug: string): Promise<boolean> {
  const [existing] = await db
    .select()
    .from(tenants)
    .where(eq(tenants.slug, slug))
    .limit(1);

  return !existing;
}
