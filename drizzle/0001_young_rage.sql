CREATE TABLE "reservations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"submission_id" uuid NOT NULL,
	"reference" text NOT NULL,
	"mission_id" text NOT NULL,
	"cabin_id" text NOT NULL,
	"guest_count" integer NOT NULL,
	"full_name" text NOT NULL,
	"email" text NOT NULL,
	"phone" text,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "reservations_submission_id_unique" UNIQUE("submission_id"),
	CONSTRAINT "reservations_reference_unique" UNIQUE("reference"),
	CONSTRAINT "reservations_guest_count_positive" CHECK ("reservations"."guest_count" > 0)
);
--> statement-breakpoint
ALTER TABLE "reservations" ADD CONSTRAINT "reservations_mission_cabin_fk" FOREIGN KEY ("mission_id","cabin_id") REFERENCES "public"."mission_cabins"("mission_id","cabin_id") ON DELETE no action ON UPDATE no action;