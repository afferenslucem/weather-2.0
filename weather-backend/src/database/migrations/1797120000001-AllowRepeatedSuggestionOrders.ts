import { MigrationInterface, QueryRunner } from 'typeorm';

export class AllowRepeatedSuggestionOrders1797120000001 implements MigrationInterface {
  name = 'AllowRepeatedSuggestionOrders1797120000001';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "suggestion"
        DROP CONSTRAINT "UQ_suggestion_order",
        ADD COLUMN "orderTieBreaker" integer
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "suggestion"
        ADD CONSTRAINT "UQ_suggestion_order" UNIQUE ("order"),
        DROP COLUMN "orderTieBreaker"
    `);
  }
}
