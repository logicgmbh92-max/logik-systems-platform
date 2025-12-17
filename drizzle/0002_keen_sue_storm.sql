ALTER TABLE `payments` ADD `stripeCustomerId` varchar(255);--> statement-breakpoint
ALTER TABLE `subscriptions` ADD `amount` int;--> statement-breakpoint
ALTER TABLE `subscriptions` ADD `interval` enum('month','year');