import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER } from '@nestjs/core';
import { AuthModule } from './auth/auth.module';
import { CanchasModule } from './canchas/canchas.module';
import { DatabaseModule } from './database/database.module';
import { DatabaseExceptionFilter } from './common/filters/database-exception.filter';
import { MulterExceptionFilter } from './common/filters/multer-exception.filter';
import { PagosModule } from './pagos/pagos.module';
import { ReservasModule } from './reservas/reservas.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    DatabaseModule,
    AuthModule,
    CanchasModule,
    ReservasModule,
    PagosModule,
  ],
  providers: [
    {
      provide: APP_FILTER,
      useClass: DatabaseExceptionFilter,
    },
    {
      provide: APP_FILTER,
      useClass: MulterExceptionFilter,
    },
  ],
})
export class AppModule {}
