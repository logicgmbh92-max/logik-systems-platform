CREATE TABLE `contactActivityLog` (
	`id` int AUTO_INCREMENT NOT NULL,
	`inquiryId` int NOT NULL,
	`userId` int,
	`activityType` enum('created','status_changed','assigned','note_added','email_sent','call_logged','meeting_scheduled','follow_up') NOT NULL,
	`previousValue` text,
	`newValue` text,
	`description` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `contactActivityLog_id` PRIMARY KEY(`id`)
);
