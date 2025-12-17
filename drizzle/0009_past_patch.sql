CREATE TABLE `complianceReportSchedules` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`frequency` enum('daily','weekly','monthly') NOT NULL,
	`dayOfWeek` int,
	`dayOfMonth` int,
	`time` varchar(5) NOT NULL DEFAULT '09:00',
	`timezone` varchar(50) NOT NULL DEFAULT 'Europe/Berlin',
	`reportType` enum('summary','detailed','executive') NOT NULL DEFAULT 'summary',
	`includeCharts` boolean NOT NULL DEFAULT true,
	`includeTrends` boolean NOT NULL DEFAULT true,
	`includeRecommendations` boolean NOT NULL DEFAULT true,
	`recipients` text NOT NULL,
	`isActive` boolean NOT NULL DEFAULT true,
	`lastSentAt` timestamp,
	`nextSendAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `complianceReportSchedules_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `dashboardLayouts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`layout` text NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `dashboardLayouts_id` PRIMARY KEY(`id`),
	CONSTRAINT `dashboardLayouts_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE TABLE `externalIntegrations` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`integrationType` enum('jira','confluence','sharepoint','slack','teams') NOT NULL,
	`baseUrl` varchar(500),
	`apiKey` varchar(500),
	`accessToken` varchar(1000),
	`refreshToken` varchar(1000),
	`tokenExpiresAt` timestamp,
	`projectKey` varchar(100),
	`spaceKey` varchar(100),
	`siteId` varchar(100),
	`syncEnabled` boolean NOT NULL DEFAULT true,
	`autoCreateIssues` boolean NOT NULL DEFAULT false,
	`autoSyncDocuments` boolean NOT NULL DEFAULT false,
	`status` enum('connected','disconnected','error','pending') NOT NULL DEFAULT 'pending',
	`lastSyncAt` timestamp,
	`lastError` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `externalIntegrations_id` PRIMARY KEY(`id`)
);
