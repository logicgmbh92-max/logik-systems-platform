CREATE TABLE `userPreferences` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`language` enum('de','en') NOT NULL DEFAULT 'de',
	`timezone` varchar(100) DEFAULT 'Europe/Berlin',
	`dateFormat` varchar(50) DEFAULT 'DD.MM.YYYY',
	`emailNotifications` boolean NOT NULL DEFAULT true,
	`webhookNotifications` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `userPreferences_id` PRIMARY KEY(`id`),
	CONSTRAINT `userPreferences_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE TABLE `webhookDeliveries` (
	`id` int AUTO_INCREMENT NOT NULL,
	`webhookId` int NOT NULL,
	`eventType` varchar(100) NOT NULL,
	`payload` text NOT NULL,
	`responseCode` int,
	`responseBody` text,
	`status` enum('pending','delivered','failed') NOT NULL DEFAULT 'pending',
	`attempts` int NOT NULL DEFAULT 0,
	`deliveredAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `webhookDeliveries_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `webhooks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(255) NOT NULL,
	`url` varchar(1000) NOT NULL,
	`secret` varchar(255) NOT NULL,
	`events` text NOT NULL,
	`status` enum('active','paused','failed') NOT NULL DEFAULT 'active',
	`lastTriggeredAt` timestamp,
	`lastResponseCode` int,
	`failureCount` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `webhooks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `whiteLabelSettings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`companyName` varchar(255),
	`logoUrl` varchar(1000),
	`faviconUrl` varchar(1000),
	`primaryColor` varchar(7) DEFAULT '#2563eb',
	`secondaryColor` varchar(7),
	`accentColor` varchar(7),
	`customDomain` varchar(255),
	`domainVerified` boolean NOT NULL DEFAULT false,
	`emailFromName` varchar(255),
	`emailFooterText` text,
	`hidePoweredBy` boolean NOT NULL DEFAULT false,
	`customCss` text,
	`isActive` boolean NOT NULL DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `whiteLabelSettings_id` PRIMARY KEY(`id`),
	CONSTRAINT `whiteLabelSettings_userId_unique` UNIQUE(`userId`)
);
