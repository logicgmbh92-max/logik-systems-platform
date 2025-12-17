-- Migration: Add Performance Indexes
-- Created: 2025-12-14
-- Purpose: Optimize frequently queried tables with strategic indexes

-- Users table indexes
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_created_at ON users(createdAt);

-- Subscriptions table indexes
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON subscriptions(userId);
CREATE INDEX IF NOT EXISTS idx_subscriptions_status ON subscriptions(status);
CREATE INDEX IF NOT EXISTS idx_subscriptions_stripe_customer_id ON subscriptions(stripeCustomerId);
CREATE INDEX IF NOT EXISTS idx_subscriptions_stripe_subscription_id ON subscriptions(stripeSubscriptionId);
CREATE INDEX IF NOT EXISTS idx_subscriptions_tier_status ON subscriptions(tier, status); -- Composite index for analytics

-- AI Systems table indexes
CREATE INDEX IF NOT EXISTS idx_ai_systems_user_id ON aiSystems(userId);
CREATE INDEX IF NOT EXISTS idx_ai_systems_risk_level ON aiSystems(riskLevel);
CREATE INDEX IF NOT EXISTS idx_ai_systems_compliance_status ON aiSystems(complianceStatus);
CREATE INDEX IF NOT EXISTS idx_ai_systems_is_active ON aiSystems(isActive);
CREATE INDEX IF NOT EXISTS idx_ai_systems_user_active ON aiSystems(userId, isActive); -- Composite for user's active systems

-- Compliance Checks table indexes
CREATE INDEX IF NOT EXISTS idx_compliance_checks_ai_system_id ON complianceChecks(aiSystemId);
CREATE INDEX IF NOT EXISTS idx_compliance_checks_status ON complianceChecks(status);
CREATE INDEX IF NOT EXISTS idx_compliance_checks_created_at ON complianceChecks(createdAt);

-- Alerts table indexes
CREATE INDEX IF NOT EXISTS idx_alerts_user_id ON alerts(userId);
CREATE INDEX IF NOT EXISTS idx_alerts_ai_system_id ON alerts(aiSystemId);
CREATE INDEX IF NOT EXISTS idx_alerts_severity ON alerts(severity);
CREATE INDEX IF NOT EXISTS idx_alerts_is_read ON alerts(isRead);
CREATE INDEX IF NOT EXISTS idx_alerts_created_at ON alerts(createdAt);
CREATE INDEX IF NOT EXISTS idx_alerts_user_unread ON alerts(userId, isRead); -- Composite for unread alerts

-- Audit Reports table indexes
CREATE INDEX IF NOT EXISTS idx_audit_reports_ai_system_id ON auditReports(aiSystemId);
CREATE INDEX IF NOT EXISTS idx_audit_reports_created_at ON auditReports(createdAt);

-- API Keys table indexes
CREATE INDEX IF NOT EXISTS idx_api_keys_user_id ON apiKeys(userId);
CREATE INDEX IF NOT EXISTS idx_api_keys_is_active ON apiKeys(isActive);
CREATE INDEX IF NOT EXISTS idx_api_keys_user_active ON apiKeys(userId, isActive); -- Composite for user's active keys

-- Payments table indexes
CREATE INDEX IF NOT EXISTS idx_payments_user_id ON payments(userId);
CREATE INDEX IF NOT EXISTS idx_payments_subscription_id ON payments(subscriptionId);
CREATE INDEX IF NOT EXISTS idx_payments_stripe_customer_id ON payments(stripeCustomerId);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);
CREATE INDEX IF NOT EXISTS idx_payments_payment_date ON payments(paymentDate);
CREATE INDEX IF NOT EXISTS idx_payments_user_date ON payments(userId, paymentDate); -- Composite for user payment history

-- Performance optimization notes:
-- 1. Single-column indexes for frequently filtered columns
-- 2. Composite indexes for common query patterns (e.g., userId + status)
-- 3. Indexes on foreign keys to speed up JOINs
-- 4. Indexes on timestamp columns for time-based queries
-- 5. Covering indexes for analytics queries (tier + status)
