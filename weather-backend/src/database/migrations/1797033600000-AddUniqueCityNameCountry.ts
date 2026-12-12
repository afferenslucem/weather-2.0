import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUniqueCityNameCountry1797033600000 implements MigrationInterface {
  name = 'AddUniqueCityNameCountry1797033600000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE UNIQUE INDEX "UQ_city_name_country" ON "city" ("name", "country")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX "public"."UQ_city_name_country"`);
  }
}
