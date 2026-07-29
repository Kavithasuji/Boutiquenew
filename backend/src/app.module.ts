import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AdminAuthModule } from './admin-auth/admin-auth.module';
import { CustomerAuthModule } from './customer-auth/customer-auth.module';
import { CategoriesModule } from './categories/categories.module';
import { ProductsModule } from './products/products.module';
import { CartModule } from './cart/cart.module';
import { AddressModule } from './address/address.module';
import { CheckoutModule } from './checkout/checkout.module';
import { PaymentModule } from './payment/payment.module';
import { OrdersModule } from './orders/orders.module';
import { AdminOrderModule } from './admin-order/admin-order.module';
import { AdminInventoryModule } from './admin-inventory/admin-inventory.module';
import { AdminDashboardModule } from './admin-dashboard/admin-dashboard.module';
import { SearchModule } from './search/search.module';
import { AiModule } from './ai/ai.module';
// import { MeiliSearchModule } from './meilisearch/meilisearch.module';
import { AISearchModule } from './ai-search/ai-search.module';
import { SearchHistoryModule } from './search-history/search-history.module';
import { MeiliSearchModule } from './meilisearch/meilisearch.module';
import { RecommendationModule } from './recommendation/recommendation.module';
import { QueueModule } from './queue/queue.module';
import { ProductEmbeddingModule } from './product-embedding/product-embedding.module';
import { AiAgentModule } from './ai-agent/ai-agent.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    PrismaModule,

    AdminAuthModule,
    CustomerAuthModule,
    CategoriesModule,
    ProductsModule,
    CartModule,
    AddressModule,
    CheckoutModule,
    PaymentModule,
    OrdersModule,
    AdminOrderModule,
    AdminInventoryModule,
    AdminDashboardModule,
    SearchModule,
    AiModule,
    MeiliSearchModule,
    AISearchModule,
    SearchHistoryModule,
    RecommendationModule,
    QueueModule,
    ProductEmbeddingModule,
    AiAgentModule,
  ],

  controllers: [AppController],

  providers: [AppService],
})
export class AppModule {}
