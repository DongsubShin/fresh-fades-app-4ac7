import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1715000000000 implements MigrationInterface {
    name = 'InitialSchema1715000000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Create Enums
        await queryRunner.query(`CREATE TYPE "users_role_enum" AS ENUM('admin', 'barber', 'client')`);
        await queryRunner.query(`CREATE TYPE "loyalty_cards_tier_enum" AS ENUM('bronze', 'silver', 'gold', 'platinum')`);
        await queryRunner.query(`CREATE TYPE "bookings_status_enum" AS ENUM('pending', 'confirmed', 'completed', 'cancelled', 'no_show')`);
        await queryRunner.query(`CREATE TYPE "queue_entries_status_enum" AS ENUM('waiting', 'in_progress', 'completed', 'cancelled')`);
        await queryRunner.query(`CREATE TYPE "payments_status_enum" AS ENUM('pending', 'paid', 'failed', 'refunded')`);
        await queryRunner.query(`CREATE TYPE "notifications_type_enum" AS ENUM('sms', 'email')`);
        await queryRunner.query(`CREATE TYPE "notifications_status_enum" AS ENUM('scheduled', 'sent', 'failed')`);

        // Create Tables
        await queryRunner.query(`
            CREATE TABLE "users" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP,
                "email" character varying NOT NULL,
                "password_hash" character varying NOT NULL,
                "full_name" character varying NOT NULL,
                "role" "users_role_enum" NOT NULL DEFAULT 'client',
                CONSTRAINT "UQ_users_email" UNIQUE ("email"),
                CONSTRAINT "PK_users" PRIMARY KEY ("id")
            )
        `);

        await queryRunner.query(`
            CREATE TABLE "barbers" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP,
                "user_id" uuid NOT NULL,
                "specialties" text[] NOT NULL DEFAULT '{}',
                "working_hours" jsonb NOT NULL DEFAULT '{}',
                "is_active" boolean NOT NULL DEFAULT true,
                CONSTRAINT "PK_barbers" PRIMARY KEY ("id"),
                CONSTRAINT "FK_barbers_users" FOREIGN KEY ("user_id") REFERENCES "users"("id")
            )
        `);

        await queryRunner.query(`
            CREATE TABLE "services" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP,
                "name" character varying NOT NULL,
                "description" text,
                "duration_minutes" integer NOT NULL,
                "price" decimal(10,2) NOT NULL,
                "category" character varying NOT NULL DEFAULT 'General',
                CONSTRAINT "PK_services" PRIMARY KEY ("id")
            )
        `);

        await queryRunner.query(`
            CREATE TABLE "clients" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP,
                "user_id" uuid,
                "phone" character varying NOT NULL,
                "visit_count" integer NOT NULL DEFAULT 0,
                "notes" text,
                CONSTRAINT "UQ_clients_phone" UNIQUE ("phone"),
                CONSTRAINT "PK_clients" PRIMARY KEY ("id"),
                CONSTRAINT "FK_clients_users" FOREIGN KEY ("user_id") REFERENCES "users"("id")
            )
        `);

        await queryRunner.query(`
            CREATE TABLE "loyalty_cards" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP,
                "client_id" uuid NOT NULL,
                "points" integer NOT NULL DEFAULT 0,
                "tier" "loyalty_cards_tier_enum" NOT NULL DEFAULT 'bronze',
                "rewards_available" integer NOT NULL DEFAULT 0,
                CONSTRAINT "PK_loyalty_cards" PRIMARY KEY ("id"),
                CONSTRAINT "FK_loyalty_cards_clients" FOREIGN KEY ("client_id") REFERENCES "clients"("id")
            )
        `);

        await queryRunner.query(`
            CREATE TABLE "bookings" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP,
                "client_id" uuid NOT NULL,
                "barber_id" uuid NOT NULL,
                "service_id" uuid NOT NULL,
                "scheduled_at" TIMESTAMP NOT NULL,
                "status" "bookings_status_enum" NOT NULL DEFAULT 'pending',
                CONSTRAINT "PK_bookings" PRIMARY KEY ("id"),
                CONSTRAINT "FK_bookings_clients" FOREIGN KEY ("client_id") REFERENCES "clients"("id"),
                CONSTRAINT "FK_bookings_barbers" FOREIGN KEY ("barber_id") REFERENCES "barbers"("id"),
                CONSTRAINT "FK_bookings_services" FOREIGN KEY ("service_id") REFERENCES "services"("id")
            )
        `);

        await queryRunner.query(`
            CREATE TABLE "queue_entries" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP,
                "client_id" uuid NOT NULL,
                "barber_id" uuid,
                "position" integer NOT NULL,
                "status" "queue_entries_status_enum" NOT NULL DEFAULT 'waiting',
                "estimated_wait_minutes" integer NOT NULL,
                CONSTRAINT "PK_queue_entries" PRIMARY KEY ("id"),
                CONSTRAINT "FK_queue_entries_clients" FOREIGN KEY ("client_id") REFERENCES "clients"("id"),
                CONSTRAINT "FK_queue_entries_barbers" FOREIGN KEY ("barber_id") REFERENCES "barbers"("id")
            )
        `);

        await queryRunner.query(`
            CREATE TABLE "payments" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP,
                "booking_id" uuid NOT NULL,
                "amount" decimal(10,2) NOT NULL,
                "stripe_id" character varying,
                "status" "payments_status_enum" NOT NULL DEFAULT 'pending',
                CONSTRAINT "PK_payments" PRIMARY KEY ("id"),
                CONSTRAINT "FK_payments_bookings" FOREIGN KEY ("booking_id") REFERENCES "bookings"("id")
            )
        `);

        await queryRunner.query(`
            CREATE TABLE "notifications" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
                "deleted_at" TIMESTAMP,
                "client_id" uuid NOT NULL,
                "type" "notifications_type_enum" NOT NULL,
                "message" text NOT NULL,
                "scheduled_at" TIMESTAMP NOT NULL,
                "sent_at" TIMESTAMP,
                "status" "notifications_status_enum" NOT NULL DEFAULT 'scheduled',
                CONSTRAINT "PK_notifications" PRIMARY KEY ("id"),
                CONSTRAINT "FK_notifications_clients" FOREIGN KEY ("client_id") REFERENCES "clients"("id")
            )
        `);

        // Create Indexes
        await queryRunner.query(`CREATE INDEX "idx_user_email" ON "users" ("email")`);
        await queryRunner.query(`CREATE INDEX "idx_barber_user_id" ON "barbers" ("user_id")`);
        await queryRunner.query(`CREATE INDEX "idx_client_user_id" ON "clients" ("user_id")`);
        await queryRunner.query(`CREATE INDEX "idx_client_phone" ON "clients" ("phone")`);
        await queryRunner.query(`CREATE INDEX "idx_loyalty_client_id" ON "loyalty_cards" ("client_id")`);
        await queryRunner.query(`CREATE INDEX "idx_booking_client_id" ON "bookings" ("client_id")`);
        await queryRunner.query(`CREATE INDEX "idx_booking_barber_id" ON "bookings" ("barber_id")`);
        await queryRunner.query(`CREATE INDEX "idx_booking_schedule" ON "bookings" ("scheduled_at")`);
        await queryRunner.query(`CREATE INDEX "idx_queue_status" ON "queue_entries" ("status")`);
        await queryRunner.query(`CREATE INDEX "idx_payment_booking_id" ON "payments" ("booking_id")`);
        await queryRunner.query(`CREATE INDEX "idx_notification_schedule" ON "notifications" ("scheduled_at")`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "notifications"`);
        await queryRunner.query(`DROP TABLE "payments"`);
        await queryRunner.query(`DROP TABLE "queue_entries"`);
        await queryRunner.query(`DROP TABLE "bookings"`);
        await queryRunner.query(`DROP TABLE "loyalty_cards"`);
        await queryRunner.query(`DROP TABLE "clients"`);
        await queryRunner.query(`DROP TABLE "services"`);
        await queryRunner.query(`DROP TABLE "barbers"`);
        await queryRunner.query(`DROP TABLE "users"`);
        
        await queryRunner.query(`DROP TYPE "notifications_status_enum"`);
        await queryRunner.query(`DROP TYPE "notifications_type_enum"`);
        await queryRunner.query(`DROP TYPE "payments_status_enum"`);
        await queryRunner.query(`DROP TYPE "queue_entries_status_enum"`);
        await queryRunner.query(`DROP TYPE "bookings_status_enum"`);
        await queryRunner.query(`DROP TYPE "loyalty_cards_tier_enum"`);
        await queryRunner.query(`DROP TYPE "users_role_enum"`);
    }
}