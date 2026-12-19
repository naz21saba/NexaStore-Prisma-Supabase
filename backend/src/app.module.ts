import { Module } from "@nestjs/common";
import { PrismaModule } from "./prisma/prisma.module";
import { ProductsModule } from "./products/products.module";
import { UsersModule } from "./users/users.module";
import { CartModule } from "./cart/cart.module";
import { ReviewsModule } from "./reviews/reviews.module";
import { OrdersModule } from "./orders/orders.module";
import { HealthController } from "./health.controller";

@Module({
  imports: [
    PrismaModule,
    ProductsModule,
    UsersModule,
    CartModule,
    ReviewsModule,
    OrdersModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
