CREATE TABLE `players` (
	`code` text NOT NULL,
	`seat` integer NOT NULL,
	`secret` text NOT NULL,
	`ts` integer NOT NULL,
	`pulse` text NOT NULL,
	PRIMARY KEY(`code`, `seat`)
);
--> statement-breakpoint
CREATE TABLE `rooms` (
	`code` text PRIMARY KEY NOT NULL,
	`secret` text NOT NULL,
	`ts` integer NOT NULL,
	`rev` integer NOT NULL,
	`scene` text NOT NULL,
	`pulse` text NOT NULL
);
