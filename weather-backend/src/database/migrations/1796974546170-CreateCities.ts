import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateCities1796974546170 implements MigrationInterface {
  name = 'CreateCities1796974546170';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "city_import" ("digest" varchar(64) PRIMARY KEY)`,
    );
    await queryRunner.query(
      `CREATE TABLE "coordinate" ("id" SERIAL NOT NULL, "lon" double precision NOT NULL, "lat" double precision NOT NULL, CONSTRAINT "UQ_coordinate_lat_lon" UNIQUE ("lat", "lon"), CONSTRAINT "PK_c7f6c82f80f35a69eea93f36f8b" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "city" ("id" SERIAL NOT NULL, "name" character varying(256) NOT NULL, "country" character varying(2) NOT NULL, "coordinateId" integer NOT NULL, CONSTRAINT "CHK_city_country_format" CHECK ("country" COLLATE "C" ~ '^[A-Z]{2}$'), CONSTRAINT "PK_b222f51ce26f7e5ca86944a6739" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_f8c0858628830a35f19efdc0ec" ON "city"  ("name") `,
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_962c89fb9b146a0bc345eb3301" ON "city"  ("country") `,
    );
    await queryRunner.query(
      `ALTER TABLE "city" ADD CONSTRAINT "FK_2851d1948c623e13dd1efe34ec0" FOREIGN KEY ("coordinateId") REFERENCES "coordinate"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "city_import"`);
    await queryRunner.query(
      `ALTER TABLE "city" DROP CONSTRAINT "FK_2851d1948c623e13dd1efe34ec0"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_962c89fb9b146a0bc345eb3301"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."IDX_f8c0858628830a35f19efdc0ec"`,
    );
    await queryRunner.query(`DROP TABLE "city"`);
    await queryRunner.query(`DROP TABLE "coordinate"`);
  }
}
