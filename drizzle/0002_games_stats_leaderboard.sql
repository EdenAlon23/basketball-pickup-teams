-- Games, post-game box scores, and rating history for leaderboard / personal stats.
-- Ratings stay on profiles (1–10); clients never write rating columns directly.
-- Apply with `npm run db:migrate`.

ALTER TABLE "profiles" ADD COLUMN "rating" integer DEFAULT 5 NOT NULL;--> statement-breakpoint
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_rating_range" CHECK ("profiles"."rating" >= 1 AND "profiles"."rating" <= 10);--> statement-breakpoint
CREATE TYPE "public"."game_status" AS ENUM('pending', 'final');--> statement-breakpoint
CREATE TYPE "public"."game_winner" AS ENUM('team_a', 'team_b', 'draw');--> statement-breakpoint
CREATE TYPE "public"."game_team" AS ENUM('team_a', 'team_b');--> statement-breakpoint
CREATE TABLE "games" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"reservation_id" uuid NOT NULL,
	"group_id" uuid,
	"status" "game_status" DEFAULT 'pending' NOT NULL,
	"winner" "game_winner",
	"recorded_by_profile_id" uuid,
	"played_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "games_reservation_id_unique" UNIQUE("reservation_id")
);
--> statement-breakpoint
CREATE TABLE "player_game_stats" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"game_id" uuid NOT NULL,
	"profile_id" uuid NOT NULL,
	"team" "game_team" NOT NULL,
	"points" integer DEFAULT 0 NOT NULL,
	"rebounds" integer,
	"assists" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "player_game_stats_game_profile" UNIQUE("game_id","profile_id"),
	CONSTRAINT "player_game_stats_points_nonneg" CHECK ("player_game_stats"."points" >= 0),
	CONSTRAINT "player_game_stats_rebounds_nonneg" CHECK ("player_game_stats"."rebounds" IS NULL OR "player_game_stats"."rebounds" >= 0),
	CONSTRAINT "player_game_stats_assists_nonneg" CHECK ("player_game_stats"."assists" IS NULL OR "player_game_stats"."assists" >= 0)
);
--> statement-breakpoint
CREATE TABLE "rating_history" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"profile_id" uuid NOT NULL,
	"game_id" uuid NOT NULL,
	"rating_before" integer NOT NULL,
	"rating_after" integer NOT NULL,
	"delta" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "games" ADD CONSTRAINT "games_reservation_id_reservations_id_fk" FOREIGN KEY ("reservation_id") REFERENCES "public"."reservations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "games" ADD CONSTRAINT "games_group_id_groups_id_fk" FOREIGN KEY ("group_id") REFERENCES "public"."groups"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "games" ADD CONSTRAINT "games_recorded_by_profile_id_profiles_id_fk" FOREIGN KEY ("recorded_by_profile_id") REFERENCES "public"."profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "player_game_stats" ADD CONSTRAINT "player_game_stats_game_id_games_id_fk" FOREIGN KEY ("game_id") REFERENCES "public"."games"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "player_game_stats" ADD CONSTRAINT "player_game_stats_profile_id_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rating_history" ADD CONSTRAINT "rating_history_profile_id_profiles_id_fk" FOREIGN KEY ("profile_id") REFERENCES "public"."profiles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "rating_history" ADD CONSTRAINT "rating_history_game_id_games_id_fk" FOREIGN KEY ("game_id") REFERENCES "public"."games"("id") ON DELETE no action ON UPDATE no action;
