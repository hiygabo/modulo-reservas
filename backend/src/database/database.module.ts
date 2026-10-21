import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { crearOpcionesTypeOrm } from './typeorm.options';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        ...crearOpcionesTypeOrm({
          host: configService.get<string>('DB_HOST', 'localhost'),
          port: Number(configService.get<string>('DB_PORT', '5432')),
          username: configService.get<string>('DB_USERNAME', 'reservas'),
          password: configService.get<string>('DB_PASSWORD', 'reservas'),
          database: configService.get<string>('DB_DATABASE', 'reservas'),
          ssl: configService.get<string>('DB_SSL', 'false') === 'true',
        }),
        autoLoadEntities: true,
      }),
    }),
  ],
})
export class DatabaseModule {}
