CREATE TABLE `account` (
	`id` varchar(36) NOT NULL,
	`user_id` varchar(36) NOT NULL,
	`account_id` varchar(255) NOT NULL,
	`provider_id` varchar(64) NOT NULL,
	`access_token` text,
	`refresh_token` text,
	`id_token` text,
	`access_token_expires_at` timestamp(3),
	`refresh_token_expires_at` timestamp(3),
	`scope` text,
	`password` text,
	`created_at` timestamp(3) NOT NULL,
	`updated_at` timestamp(3) NOT NULL,
	CONSTRAINT `account_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `announcements` (
	`id` varchar(36) NOT NULL,
	`title` varchar(150) NOT NULL,
	`body` text NOT NULL,
	`pinned` boolean NOT NULL DEFAULT false,
	`created_by` varchar(255) NOT NULL,
	`created_at` timestamp(3) NOT NULL,
	CONSTRAINT `announcements_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `assignments` (
	`id` varchar(36) NOT NULL,
	`team_id` varchar(36) NOT NULL,
	`juror_email` varchar(255) NOT NULL,
	`round` int NOT NULL,
	`starts_at` timestamp(3) NOT NULL,
	`minutes` int NOT NULL,
	`meeting_link` varchar(500) NOT NULL,
	`created_at` timestamp(3) NOT NULL,
	CONSTRAINT `assignments_id` PRIMARY KEY(`id`),
	CONSTRAINT `assignments_uq` UNIQUE(`team_id`,`juror_email`,`round`)
);
--> statement-breakpoint
CREATE TABLE `jurors` (
	`email` varchar(255) NOT NULL,
	`name` varchar(100) NOT NULL,
	`created_at` timestamp(3) NOT NULL,
	CONSTRAINT `jurors_email` PRIMARY KEY(`email`)
);
--> statement-breakpoint
CREATE TABLE `mentor_assignments` (
	`team_id` varchar(36) NOT NULL,
	`mentor_email` varchar(255) NOT NULL,
	`created_at` timestamp(3) NOT NULL,
	CONSTRAINT `mentor_assignments_team_id` PRIMARY KEY(`team_id`)
);
--> statement-breakpoint
CREATE TABLE `mentors` (
	`email` varchar(255) NOT NULL,
	`name` varchar(100) NOT NULL,
	`meeting_link` varchar(500),
	`created_at` timestamp(3) NOT NULL,
	CONSTRAINT `mentors_email` PRIMARY KEY(`email`)
);
--> statement-breakpoint
CREATE TABLE `profiles` (
	`user_id` varchar(36) NOT NULL,
	`full_name` varchar(100) NOT NULL,
	`phone` varchar(20) NOT NULL,
	`college` varchar(150),
	`status` varchar(20) NOT NULL,
	`study_year` int,
	`grad_year` int,
	`github` varchar(200),
	`consent_at` timestamp(3) NOT NULL,
	`created_at` timestamp(3) NOT NULL,
	`updated_at` timestamp(3) NOT NULL,
	CONSTRAINT `profiles_user_id` PRIMARY KEY(`user_id`)
);
--> statement-breakpoint
CREATE TABLE `scores` (
	`assignment_id` varchar(36) NOT NULL,
	`criteria` json NOT NULL,
	`feedback` text,
	`updated_at` timestamp(3) NOT NULL,
	CONSTRAINT `scores_assignment_id` PRIMARY KEY(`assignment_id`)
);
--> statement-breakpoint
CREATE TABLE `session` (
	`id` varchar(36) NOT NULL,
	`user_id` varchar(36) NOT NULL,
	`token` varchar(255) NOT NULL,
	`expires_at` timestamp(3) NOT NULL,
	`ip_address` varchar(64),
	`user_agent` text,
	`created_at` timestamp(3) NOT NULL,
	`updated_at` timestamp(3) NOT NULL,
	CONSTRAINT `session_id` PRIMARY KEY(`id`),
	CONSTRAINT `session_token_unique` UNIQUE(`token`)
);
--> statement-breakpoint
CREATE TABLE `submissions` (
	`team_id` varchar(36) NOT NULL,
	`readme` mediumtext NOT NULL,
	`uploaded_by` varchar(36) NOT NULL,
	`updated_at` timestamp(3) NOT NULL,
	CONSTRAINT `submissions_team_id` PRIMARY KEY(`team_id`)
);
--> statement-breakpoint
CREATE TABLE `team_invites` (
	`id` varchar(36) NOT NULL,
	`team_id` varchar(36) NOT NULL,
	`email` varchar(255) NOT NULL,
	`token_hash` varchar(64) NOT NULL,
	`invited_by` varchar(36) NOT NULL,
	`expires_at` timestamp(3) NOT NULL,
	`accepted_at` timestamp(3),
	`created_at` timestamp(3) NOT NULL,
	CONSTRAINT `team_invites_id` PRIMARY KEY(`id`),
	CONSTRAINT `team_invites_team_email_uq` UNIQUE(`team_id`,`email`),
	CONSTRAINT `team_invites_token_uq` UNIQUE(`token_hash`)
);
--> statement-breakpoint
CREATE TABLE `team_members` (
	`user_id` varchar(36) NOT NULL,
	`team_id` varchar(36) NOT NULL,
	`created_at` timestamp(3) NOT NULL,
	CONSTRAINT `team_members_user_id` PRIMARY KEY(`user_id`)
);
--> statement-breakpoint
CREATE TABLE `teams` (
	`id` varchar(36) NOT NULL,
	`name` varchar(60) NOT NULL,
	`code` varchar(12) NOT NULL,
	`leader_id` varchar(36) NOT NULL,
	`member_count` int NOT NULL DEFAULT 0,
	`unstop_ref` varchar(191),
	`created_at` timestamp(3) NOT NULL,
	CONSTRAINT `teams_id` PRIMARY KEY(`id`),
	CONSTRAINT `teams_name_uq` UNIQUE(`name`),
	CONSTRAINT `teams_code_uq` UNIQUE(`code`),
	CONSTRAINT `teams_unstop_uq` UNIQUE(`unstop_ref`)
);
--> statement-breakpoint
CREATE TABLE `unstop_records` (
	`email` varchar(255) NOT NULL,
	`name` varchar(100),
	`phone` varchar(20),
	`college` varchar(150),
	`team_name` varchar(60),
	`raw` json,
	`updated_at` timestamp(3) NOT NULL,
	CONSTRAINT `unstop_records_email` PRIMARY KEY(`email`)
);
--> statement-breakpoint
CREATE TABLE `user` (
	`id` varchar(36) NOT NULL,
	`name` varchar(255) NOT NULL,
	`email` varchar(255) NOT NULL,
	`email_verified` boolean NOT NULL DEFAULT false,
	`image` text,
	`created_at` timestamp(3) NOT NULL,
	`updated_at` timestamp(3) NOT NULL,
	CONSTRAINT `user_id` PRIMARY KEY(`id`),
	CONSTRAINT `user_email_unique` UNIQUE(`email`)
);
--> statement-breakpoint
CREATE TABLE `verification` (
	`id` varchar(36) NOT NULL,
	`identifier` varchar(255) NOT NULL,
	`value` text NOT NULL,
	`expires_at` timestamp(3) NOT NULL,
	`created_at` timestamp(3) NOT NULL,
	`updated_at` timestamp(3) NOT NULL,
	CONSTRAINT `verification_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `account_user_idx` ON `account` (`user_id`);--> statement-breakpoint
CREATE INDEX `announcements_created_idx` ON `announcements` (`created_at`);--> statement-breakpoint
CREATE INDEX `assignments_juror_idx` ON `assignments` (`juror_email`);--> statement-breakpoint
CREATE INDEX `mentor_assignments_mentor_idx` ON `mentor_assignments` (`mentor_email`);--> statement-breakpoint
CREATE INDEX `session_user_idx` ON `session` (`user_id`);--> statement-breakpoint
CREATE INDEX `team_members_team_idx` ON `team_members` (`team_id`);--> statement-breakpoint
CREATE INDEX `verification_identifier_idx` ON `verification` (`identifier`);