import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateSuggestions1797120000000 implements MigrationInterface {
  name = 'CreateSuggestions1797120000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "suggestion" (
        "id" SERIAL NOT NULL,
        "cityId" integer NOT NULL,
        "order" double precision NOT NULL,
        CONSTRAINT "PK_suggestion" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_suggestion_city_id" UNIQUE ("cityId"),
        CONSTRAINT "UQ_suggestion_order" UNIQUE ("order"),
        CONSTRAINT "CHK_suggestion_order" CHECK ("order" > 0 AND "order" < 'Infinity'),
        CONSTRAINT "FK_suggestion_city" FOREIGN KEY ("cityId")
          REFERENCES "city"("id") ON DELETE CASCADE
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "suggestion"`);
  }
}
