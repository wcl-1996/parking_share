import { Module } from '@nestjs/common';
import { AppController } from '@/app.controller';
import { AppService } from '@/app.service';
import { UsersController } from '@/modules/users.controller';
import { UsersService } from '@/modules/users.service';
import { ParkingLotsController } from '@/modules/parking-lots.controller';
import { ParkingLotsService } from '@/modules/parking-lots.service';
import { MonthlyCardsController } from '@/modules/monthly-cards.controller';
import { MonthlyCardsService } from '@/modules/monthly-cards.service';
import { VehiclesController } from '@/modules/vehicles.controller';
import { VehiclesService } from '@/modules/vehicles.service';
import { OrdersController } from '@/modules/orders.controller';
import { OrdersService } from '@/modules/orders.service';
import { NotificationsController } from '@/modules/notifications.controller';
import { NotificationsService } from '@/modules/notifications.service';

@Module({
  imports: [],
  controllers: [
    AppController,
    UsersController,
    ParkingLotsController,
    MonthlyCardsController,
    VehiclesController,
    OrdersController,
    NotificationsController,
  ],
  providers: [
    AppService,
    UsersService,
    ParkingLotsService,
    MonthlyCardsService,
    VehiclesService,
    OrdersService,
    NotificationsService,
  ],
})
export class AppModule {}
