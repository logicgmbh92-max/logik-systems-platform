CREATE TABLE `auditTrail` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`tenantId` int,
	`entityType` varchar(50) NOT NULL,
	`entityId` int NOT NULL,
	`action` enum('create','update','delete','view','export','approve','reject','submit','archive') NOT NULL,
	`previousValue` text,
	`newValue` text,
	`changedFields` text,
	`ipAddress` varchar(45),
	`userAgent` varchar(500),
	`sessionId` varchar(100),
	`description` text,
	`category` enum('system_management','compliance','certification','user_management','settings','billing','api_access','document','security') NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `auditTrail_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `complianceDeadlines` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`aiSystemId` int,
	`title` varchar(255) NOT NULL,
	`description` text,
	`deadlineType` enum('certification_renewal','audit_due','documentation_update','risk_assessment_review','incident_report','regulatory_deadline','custom') NOT NULL,
	`dueDate` timestamp NOT NULL,
	`reminderDays` int NOT NULL DEFAULT 7,
	`status` enum('pending','completed','overdue','cancelled') NOT NULL DEFAULT 'pending',
	`completedAt` timestamp,
	`isRecurring` boolean NOT NULL DEFAULT false,
	`recurringInterval` enum('monthly','quarterly','semi_annual','annual'),
	`priority` enum('low','medium','high','critical') NOT NULL DEFAULT 'medium',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `complianceDeadlines_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `tenantUsers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`tenantId` int NOT NULL,
	`userId` int NOT NULL,
	`role` enum('owner','admin','member','viewer') NOT NULL DEFAULT 'member',
	`invitedBy` int,
	`invitedAt` timestamp,
	`acceptedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `tenantUsers_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `tenants` (
	`id` int AUTO_INCREMENT NOT NULL,
	`ownerId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`slug` varchar(100) NOT NULL,
	`logoUrl` varchar(500),
	`primaryColor` varchar(20),
	`secondaryColor` varchar(20),
	`faviconUrl` varchar(500),
	`customDomain` varchar(255),
	`domainVerified` boolean NOT NULL DEFAULT false,
	`companyName` varchar(255),
	`supportEmail` varchar(320),
	`privacyPolicyUrl` varchar(500),
	`termsUrl` varchar(500),
	`maxUsers` int NOT NULL DEFAULT 10,
	`maxAiSystems` int NOT NULL DEFAULT 50,
	`status` enum('active','suspended','trial') NOT NULL DEFAULT 'trial',
	`trialEndsAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `tenants_id` PRIMARY KEY(`id`),
	CONSTRAINT `tenants_slug_unique` UNIQUE(`slug`)
);
