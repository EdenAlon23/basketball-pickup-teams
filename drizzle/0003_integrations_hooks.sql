-- Stage 9: integration hooks for Maps/Places, weather (outdoor), Google Calendar, Twilio SMS.
ALTER TABLE "profiles" ADD COLUMN "phone_e164" text;--> statement-breakpoint
ALTER TABLE "profiles" ADD COLUMN "sms_opt_in" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "courts" ADD COLUMN "is_outdoor" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "courts" ADD COLUMN "place_id" text;--> statement-breakpoint
ALTER TABLE "courts" ADD COLUMN "latitude" text;--> statement-breakpoint
ALTER TABLE "courts" ADD COLUMN "longitude" text;--> statement-breakpoint
ALTER TABLE "reservations" ADD COLUMN "google_calendar_event_id" text;
