CREATE TABLE `visitors` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`suit` integer NOT NULL,
	`x` real NOT NULL,
	`y` real NOT NULL,
	`action` integer NOT NULL,
	`seen` integer NOT NULL
);
CREATE INDEX `last_seen` ON `visitors` (`seen`);
ALTER TABLE `visitors` ADD `room` integer DEFAULT 0 NOT NULL;
CREATE TABLE `chat` (
	`seq` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`sender` text NOT NULL,
	`name` text NOT NULL,
	`suit` integer NOT NULL,
	`message` text NOT NULL,
	`room` integer NOT NULL,
	`sent` integer NOT NULL
);
CREATE INDEX `room_chat` ON `chat` (`room`,`seq`);--> statement-breakpoint
CREATE INDEX `sender_chat` ON `chat` (`sender`,`sent`);--> statement-breakpoint
CREATE INDEX `chat_expiry` ON `chat` (`sent`);--> statement-breakpoint
ALTER TABLE `visitors` ADD `entered` integer DEFAULT 0 NOT NULL;
ALTER TABLE `visitors` ADD `gear` integer DEFAULT 0 NOT NULL;
