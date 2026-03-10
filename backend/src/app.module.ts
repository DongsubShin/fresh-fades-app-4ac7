import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './modules/auth/auth.module';
import { UserModule } from './modules/users/user.module';
import { BarberModule } from './modules/barbers/barber.module';
import { ClientModule } from './modules/clients/client.module';
import { BookingModule } from './modules/bookings/booking.module';
import { QueueModule } from './modules/queue/queue.module';
import { ServiceModule } from './modules/services/service.module';
import { PaymentModule } from './modules/payments/payment.module';
import { NotificationModule } from './modules/notifications/notification.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT),
      username: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      autoLoadEntities: true,
      synchronize: process.env.NODE_ENV !== 'production', // Use migrations in production
    }),
    AuthModule,
    UserModule,
    BarberModule,
    ClientModule,
    BookingModule,
    QueueModule,
    ServiceModule,
    PaymentModule,
    NotificationModule,
  ],
})
export class AppModule {}