import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1731519600000 implements MigrationInterface {
  name = 'InitialSchema1731519600000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE EXTENSION IF NOT EXISTS "uuid-ossp"
    `);
    await queryRunner.query(`
      CREATE TABLE "departments" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "name" character varying NOT NULL,
        CONSTRAINT "PK_departments" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "branches" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "name" character varying NOT NULL,
        CONSTRAINT "PK_branches" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      CREATE TYPE "users_role_enum" AS ENUM('ADMIN', 'EMPLOYEE')
    `);
    await queryRunner.query(`
      CREATE TABLE "employees" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "name" character varying NOT NULL,
        "department_id" uuid NOT NULL,
        "branch_id" uuid NOT NULL,
        "user_id" uuid,
        CONSTRAINT "PK_employees" PRIMARY KEY ("id"),
        CONSTRAINT "FK_employees_department" FOREIGN KEY ("department_id") REFERENCES "departments"("id") ON DELETE RESTRICT,
        CONSTRAINT "FK_employees_branch" FOREIGN KEY ("branch_id") REFERENCES "branches"("id") ON DELETE RESTRICT
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "users" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "email" character varying NOT NULL,
        "password_hash" character varying NOT NULL,
        "role" "users_role_enum" NOT NULL,
        "employee_id" uuid,
        CONSTRAINT "UQ_users_email" UNIQUE ("email"),
        CONSTRAINT "PK_users" PRIMARY KEY ("id"),
        CONSTRAINT "FK_users_employee" FOREIGN KEY ("employee_id") REFERENCES "employees"("id")
      )
    `);
    await queryRunner.query(`
      ALTER TABLE "employees" ADD CONSTRAINT "FK_employees_user" FOREIGN KEY ("user_id") REFERENCES "users"("id")
    `);
    await queryRunner.query(`
      CREATE TYPE "assets_current_status_enum" AS ENUM('REGISTERED', 'ASSIGNED', 'IN_REPAIR', 'LOST', 'WRITTEN_OFF')
    `);
    await queryRunner.query(`
      CREATE TYPE "assets_owner_type_enum" AS ENUM('EMPLOYEE', 'DEPARTMENT', 'BRANCH')
    `);
    await queryRunner.query(`
      CREATE TABLE "assets" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "name" character varying NOT NULL,
        "type" character varying NOT NULL,
        "category" character varying NOT NULL,
        "serial_number" character varying NOT NULL,
        "current_status" "assets_current_status_enum" NOT NULL DEFAULT 'REGISTERED',
        "owner_type" "assets_owner_type_enum",
        "owner_id" uuid,
        "registration_date" date NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_assets_serial_number" UNIQUE ("serial_number"),
        CONSTRAINT "PK_assets" PRIMARY KEY ("id")
      )
    `);
    await queryRunner.query(`
      CREATE TABLE "asset_logs" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "asset_id" uuid NOT NULL,
        "action" character varying NOT NULL,
        "old_value" text,
        "new_value" text,
        "changed_by_user_id" uuid NOT NULL,
        "timestamp" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_asset_logs" PRIMARY KEY ("id"),
        CONSTRAINT "FK_asset_logs_asset" FOREIGN KEY ("asset_id") REFERENCES "assets"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_asset_logs_user" FOREIGN KEY ("changed_by_user_id") REFERENCES "users"("id")
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "asset_logs"`);
    await queryRunner.query(`DROP TABLE "assets"`);
    await queryRunner.query(`DROP TYPE "assets_owner_type_enum"`);
    await queryRunner.query(`DROP TYPE "assets_current_status_enum"`);
    await queryRunner.query(`ALTER TABLE "employees" DROP CONSTRAINT "FK_employees_user"`);
    await queryRunner.query(`DROP TABLE "users"`);
    await queryRunner.query(`DROP TYPE "users_role_enum"`);
    await queryRunner.query(`DROP TABLE "employees"`);
    await queryRunner.query(`DROP TABLE "branches"`);
    await queryRunner.query(`DROP TABLE "departments"`);
  }
}
