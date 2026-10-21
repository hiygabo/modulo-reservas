import { MigrationInterface, QueryRunner } from "typeorm";

export class Inicial1792532791010 implements MigrationInterface {
    name = 'Inicial1792532791010'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);
        await queryRunner.query(`CREATE TABLE "horarios" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "canchaId" uuid NOT NULL, "diaSemana" smallint NOT NULL, "horaInicio" character varying(5) NOT NULL, "horaFin" character varying(5) NOT NULL, "activo" boolean NOT NULL DEFAULT true, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_horarios_cancha_dia_horas" UNIQUE ("canchaId", "diaSemana", "horaInicio", "horaFin"), CONSTRAINT "PK_c69b602fc8441125f1310a4858d" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_dc5ccf22eb79c577fe109973a4" ON "horarios" ("canchaId", "diaSemana") `);
        await queryRunner.query(`CREATE TABLE "detalles_reserva" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "codigo" character varying(50) NOT NULL, "reservaId" uuid NOT NULL, "clienteNombre" character varying(120) NOT NULL, "clienteEmail" character varying(150) NOT NULL, "canchaNombre" character varying(100) NOT NULL, "fecha" date NOT NULL, "horaInicio" character varying(5) NOT NULL, "horaFin" character varying(5) NOT NULL, "duracionMinutos" integer NOT NULL, "precioHora" numeric(12,2) NOT NULL, "total" numeric(12,2) NOT NULL, "generadoEn" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_2bf485de4214101d773e58ca829" UNIQUE ("codigo"), CONSTRAINT "REL_97dbd3f0c9f28bc0ad709021dc" UNIQUE ("reservaId"), CONSTRAINT "PK_3373bc4b5cb8594aea06c255e00" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."rol_usuario" AS ENUM('CLIENTE', 'EMPLEADO')`);
        await queryRunner.query(`CREATE TABLE "usuarios" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "nombre" character varying(120) NOT NULL, "email" character varying(150) NOT NULL, "password" character varying(255) NOT NULL, "rol" "public"."rol_usuario" NOT NULL DEFAULT 'CLIENTE', "activo" boolean NOT NULL DEFAULT true, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_446adfc18b35418aac32ae0b7b5" UNIQUE ("email"), CONSTRAINT "PK_d7281c63c176e152e4c531594a8" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TYPE "public"."estado_pago" AS ENUM('PENDIENTE', 'APROBADO', 'RECHAZADO')`);
        await queryRunner.query(`CREATE TABLE "pagos" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "reservaId" uuid NOT NULL, "monto" numeric(12,2) NOT NULL, "comprobante" character varying(255) NOT NULL, "referencia" character varying(100), "estado" "public"."estado_pago" NOT NULL DEFAULT 'PENDIENTE', "observacion" character varying(500), "verificadoPorId" uuid, "verificadoEn" TIMESTAMP WITH TIME ZONE, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_37321ca70a2ed50885dc205beb2" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_f9b08d4001933ed10b808f6d2e" ON "pagos" ("estado") `);
        await queryRunner.query(`CREATE INDEX "IDX_6dfdd0be04377c89116537cc6b" ON "pagos" ("reservaId") `);
        await queryRunner.query(`CREATE TYPE "public"."estado_reserva" AS ENUM('PENDIENTE_PAGO', 'PENDIENTE', 'ACEPTADO', 'RECHAZADO', 'CANCELADO')`);
        await queryRunner.query(`CREATE TABLE "reservas" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "codigo" character varying(50) NOT NULL, "clienteId" uuid NOT NULL, "canchaId" uuid NOT NULL, "fecha" date NOT NULL, "horaInicio" character varying(5) NOT NULL, "horaFin" character varying(5) NOT NULL, "duracionMinutos" integer NOT NULL, "precioHora" numeric(12,2) NOT NULL, "total" numeric(12,2) NOT NULL, "estado" "public"."estado_reserva" NOT NULL DEFAULT 'PENDIENTE_PAGO', "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_f1168a0adfa9811118846cc8fb5" UNIQUE ("codigo"), CONSTRAINT "PK_309c659053bcf5e56f8e40a2b42" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "IDX_51f716d2186808829382ea015e" ON "reservas" ("estado") `);
        await queryRunner.query(`CREATE INDEX "IDX_9943d03edc9047e074ff740d67" ON "reservas" ("canchaId", "fecha") `);
        await queryRunner.query(`CREATE INDEX "IDX_1ccde3e0a54bc34208e15af3f4" ON "reservas" ("clienteId", "estado") `);
        await queryRunner.query(`CREATE TABLE "canchas" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "nombre" character varying(100) NOT NULL, "descripcion" character varying(500), "precioHora" numeric(12,2) NOT NULL, "activa" boolean NOT NULL DEFAULT true, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_230f654bdd9bebf9e33d644be0f" UNIQUE ("nombre"), CONSTRAINT "PK_b0895a3e86f4558816d42e8b1d1" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "horarios" ADD CONSTRAINT "FK_296e22955996025753c7ef5d54f" FOREIGN KEY ("canchaId") REFERENCES "canchas"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "detalles_reserva" ADD CONSTRAINT "FK_97dbd3f0c9f28bc0ad709021dcf" FOREIGN KEY ("reservaId") REFERENCES "reservas"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "pagos" ADD CONSTRAINT "FK_6dfdd0be04377c89116537cc6b9" FOREIGN KEY ("reservaId") REFERENCES "reservas"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "pagos" ADD CONSTRAINT "FK_bf0c6686f2267aacc3909d62aca" FOREIGN KEY ("verificadoPorId") REFERENCES "usuarios"("id") ON DELETE SET NULL ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "reservas" ADD CONSTRAINT "FK_8ee0c58de71f30301e1b6994695" FOREIGN KEY ("clienteId") REFERENCES "usuarios"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "reservas" ADD CONSTRAINT "FK_5ef21c9dc6a04f2128d062b7a25" FOREIGN KEY ("canchaId") REFERENCES "canchas"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "reservas" DROP CONSTRAINT "FK_5ef21c9dc6a04f2128d062b7a25"`);
        await queryRunner.query(`ALTER TABLE "reservas" DROP CONSTRAINT "FK_8ee0c58de71f30301e1b6994695"`);
        await queryRunner.query(`ALTER TABLE "pagos" DROP CONSTRAINT "FK_bf0c6686f2267aacc3909d62aca"`);
        await queryRunner.query(`ALTER TABLE "pagos" DROP CONSTRAINT "FK_6dfdd0be04377c89116537cc6b9"`);
        await queryRunner.query(`ALTER TABLE "detalles_reserva" DROP CONSTRAINT "FK_97dbd3f0c9f28bc0ad709021dcf"`);
        await queryRunner.query(`ALTER TABLE "horarios" DROP CONSTRAINT "FK_296e22955996025753c7ef5d54f"`);
        await queryRunner.query(`DROP TABLE "canchas"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_1ccde3e0a54bc34208e15af3f4"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_9943d03edc9047e074ff740d67"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_51f716d2186808829382ea015e"`);
        await queryRunner.query(`DROP TABLE "reservas"`);
        await queryRunner.query(`DROP TYPE "public"."estado_reserva"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_6dfdd0be04377c89116537cc6b"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_f9b08d4001933ed10b808f6d2e"`);
        await queryRunner.query(`DROP TABLE "pagos"`);
        await queryRunner.query(`DROP TYPE "public"."estado_pago"`);
        await queryRunner.query(`DROP TABLE "usuarios"`);
        await queryRunner.query(`DROP TYPE "public"."rol_usuario"`);
        await queryRunner.query(`DROP TABLE "detalles_reserva"`);
        await queryRunner.query(`DROP INDEX "public"."IDX_dc5ccf22eb79c577fe109973a4"`);
        await queryRunner.query(`DROP TABLE "horarios"`);
    }

}
