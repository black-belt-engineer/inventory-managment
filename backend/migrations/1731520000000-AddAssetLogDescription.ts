import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddAssetLogDescription1731520000000 implements MigrationInterface {
  name = 'AddAssetLogDescription1731520000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "asset_logs"
      ADD COLUMN "description" text
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "asset_logs"
      DROP COLUMN "description"
    `);
  }
}
