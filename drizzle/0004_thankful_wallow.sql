CREATE TABLE `complianceRules` (
	`id` int AUTO_INCREMENT NOT NULL,
	`ruleName` varchar(255) NOT NULL,
	`ruleDescription` text,
	`ruleType` varchar(100) NOT NULL,
	`applicableRiskClasses` text,
	`requiredActions` text,
	`validationCriteria` text,
	`effectiveDate` timestamp NOT NULL,
	`source` varchar(255),
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `complianceRules_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `knowledgeGraph` (
	`id` int AUTO_INCREMENT NOT NULL,
	`entityType` varchar(100) NOT NULL,
	`entityId` varchar(255) NOT NULL,
	`entityName` varchar(500) NOT NULL,
	`properties` text,
	`relationships` text,
	`version` int NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `knowledgeGraph_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `learningJournal` (
	`id` int AUTO_INCREMENT NOT NULL,
	`category` enum('performance','accuracy','regulatory','customer','system','experiment') NOT NULL,
	`event` varchar(255) NOT NULL,
	`description` text,
	`metrics` text,
	`insights` text,
	`actionsTaken` text,
	`success` boolean,
	`impact` enum('positive','negative','neutral'),
	`timestamp` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `learningJournal_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `regulatoryUpdates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`source` varchar(100) NOT NULL,
	`title` varchar(500) NOT NULL,
	`description` text,
	`changeType` enum('new_article','amended_article','deleted_article','new_definition','amended_definition','new_requirement','deadline_change','guidance_update') NOT NULL,
	`impactSeverity` enum('critical','high','medium','low') NOT NULL,
	`affectedArticles` text,
	`effectiveDate` timestamp NOT NULL,
	`detectedAt` timestamp NOT NULL DEFAULT (now()),
	`url` varchar(1000),
	`rawContent` text,
	`processedContent` text,
	`affectedCustomers` int NOT NULL DEFAULT 0,
	`actionRequired` boolean NOT NULL DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `regulatoryUpdates_id` PRIMARY KEY(`id`)
);
