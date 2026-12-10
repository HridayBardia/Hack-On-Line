CREATE TABLE `code_reviews` (
	`team_id` varchar(36) NOT NULL,
	`status` varchar(16) NOT NULL,
	`repo_url` varchar(500) NOT NULL,
	`commit_sha` varchar(64),
	`report` json,
	`model` varchar(120),
	`error` text,
	`requested_by` varchar(255) NOT NULL,
	`created_at` timestamp(3) NOT NULL,
	`updated_at` timestamp(3) NOT NULL,
	CONSTRAINT `code_reviews_team_id` PRIMARY KEY(`team_id`)
);
--> statement-breakpoint
ALTER TABLE `submissions` ADD `live_url` varchar(500);--> statement-breakpoint
ALTER TABLE `submissions` ADD `repo_url` varchar(500);