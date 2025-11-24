import { Knex } from "knex";

export async function up(knex: Knex): Promise<void> {
  // Create enums
  await knex.raw(`
    DO $$ BEGIN
      CREATE TYPE role AS ENUM ('student', 'proctor', 'org_admin', 'super_admin');
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;
  `);

  await knex.raw(`
    DO $$ BEGIN
      CREATE TYPE exam_status AS ENUM ('draft', 'scheduled', 'active', 'completed', 'cancelled');
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;
  `);

  await knex.raw(`
    DO $$ BEGIN
      CREATE TYPE session_status AS ENUM ('pending', 'in_progress', 'completed', 'flagged', 'invalidated');
    EXCEPTION
      WHEN duplicate_object THEN null;
    END $$;
  `);

  // Create organizations table
  await knex.schema.createTable("organizations", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.text("name").notNullable();
    table.text("contact_email").notNullable();
    table.text("webhook_url");
    table.boolean("is_active").notNullable().defaultTo(true);
    table.timestamp("created_at").notNullable().defaultTo(knex.fn.now());
    table.timestamp("updated_at").notNullable().defaultTo(knex.fn.now());
  });

  // Create users table
  await knex.schema.createTable("users", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.uuid("org_id").notNullable().references("id").inTable("organizations").onDelete("CASCADE");
    table.text("username").notNullable().unique();
    table.text("email").notNullable();
    table.text("password").notNullable();
    table.specificType("role", "role").notNullable().defaultTo("student");
    table.boolean("is_active").notNullable().defaultTo(true);
    table.timestamp("created_at").notNullable().defaultTo(knex.fn.now());
    table.timestamp("updated_at").notNullable().defaultTo(knex.fn.now());
    table.index("org_id");
    table.index("username");
  });

  // Create exams table
  await knex.schema.createTable("exams", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.uuid("org_id").notNullable().references("id").inTable("organizations").onDelete("CASCADE");
    table.text("title").notNullable();
    table.text("description");
    table.timestamp("scheduled_start");
    table.timestamp("scheduled_end");
    table.integer("duration_minutes").notNullable();
    table.specificType("status", "exam_status").notNullable().defaultTo("draft");
    table.jsonb("proctor_config");
    table.uuid("created_by").notNullable().references("id").inTable("users");
    table.timestamp("created_at").notNullable().defaultTo(knex.fn.now());
    table.timestamp("updated_at").notNullable().defaultTo(knex.fn.now());
    table.index("org_id");
    table.index("status");
  });

  // Create exam_sessions table
  await knex.schema.createTable("exam_sessions", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.uuid("exam_id").notNullable().references("id").inTable("exams").onDelete("CASCADE");
    table.uuid("student_id").notNullable().references("id").inTable("users").onDelete("CASCADE");
    table.specificType("status", "session_status").notNullable().defaultTo("pending");
    table.timestamp("started_at");
    table.timestamp("completed_at");
    table.text("video_id");
    table.text("video_url");
    table.jsonb("proctor_flags");
    table.jsonb("metadata");
    table.timestamp("created_at").notNullable().defaultTo(knex.fn.now());
    table.timestamp("updated_at").notNullable().defaultTo(knex.fn.now());
    table.index("exam_id");
    table.index("student_id");
    table.index("status");
  });

  // Create audit_logs table
  await knex.schema.createTable("audit_logs", (table) => {
    table.uuid("id").primary().defaultTo(knex.raw("gen_random_uuid()"));
    table.uuid("session_id").references("id").inTable("exam_sessions").onDelete("CASCADE");
    table.text("event_type").notNullable();
    table.jsonb("event_data");
    table.text("signature");
    table.timestamp("timestamp").notNullable().defaultTo(knex.fn.now());
    table.index("session_id");
    table.index("event_type");
    table.index("timestamp");
  });
}

export async function down(knex: Knex): Promise<void> {
  await knex.schema.dropTableIfExists("audit_logs");
  await knex.schema.dropTableIfExists("exam_sessions");
  await knex.schema.dropTableIfExists("exams");
  await knex.schema.dropTableIfExists("users");
  await knex.schema.dropTableIfExists("organizations");

  await knex.raw("DROP TYPE IF EXISTS session_status");
  await knex.raw("DROP TYPE IF EXISTS exam_status");
  await knex.raw("DROP TYPE IF EXISTS role");
}
