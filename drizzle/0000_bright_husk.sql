CREATE TABLE "mission_cabins" (
	"mission_id" text NOT NULL,
	"cabin_id" text NOT NULL,
	"available_units" integer NOT NULL,
	CONSTRAINT "mission_cabins_mission_id_cabin_id_pk" PRIMARY KEY("mission_id","cabin_id"),
	CONSTRAINT "mission_cabins_available_units_not_negative" CHECK ("mission_cabins"."available_units" >= 0)
);
--> statement-breakpoint
CREATE TABLE "missions" (
	"id" text PRIMARY KEY NOT NULL,
	"departs_on" date NOT NULL,
	"returns_on" date NOT NULL,
	CONSTRAINT "missions_return_after_departure" CHECK ("missions"."returns_on" > "missions"."departs_on")
);
--> statement-breakpoint
ALTER TABLE "mission_cabins" ADD CONSTRAINT "mission_cabins_mission_id_missions_id_fk" FOREIGN KEY ("mission_id") REFERENCES "public"."missions"("id") ON DELETE no action ON UPDATE no action;