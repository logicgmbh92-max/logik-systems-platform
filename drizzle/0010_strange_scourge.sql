CREATE TABLE `custom_dashboard_templates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(100) NOT NULL,
	`description` text,
	`icon` varchar(10) NOT NULL DEFAULT '📊',
	`layout` json NOT NULL,
	`isPublic` boolean NOT NULL DEFAULT false,
	`isTeamTemplate` boolean NOT NULL DEFAULT false,
	`usageCount` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `custom_dashboard_templates_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `report_history` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`reportType` enum('compliance_summary','risk_assessment','audit_report','custom') NOT NULL,
	`reportTitle` varchar(255) NOT NULL,
	`recipients` json NOT NULL,
	`recipientCount` int NOT NULL,
	`status` enum('pending','sending','sent','failed','partial') NOT NULL DEFAULT 'pending',
	`sentAt` timestamp,
	`deliveredCount` int NOT NULL DEFAULT 0,
	`failedCount` int NOT NULL DEFAULT 0,
	`openedCount` int NOT NULL DEFAULT 0,
	`systemsIncluded` int NOT NULL DEFAULT 0,
	`complianceScore` int,
	`reportPeriodStart` timestamp,
	`reportPeriodEnd` timestamp,
	`pdfUrl` varchar(500),
	`fileSize` int,
	`lastError` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `report_history_id` PRIMARY KEY(`id`)
);
