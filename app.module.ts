import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthenticationModule } from './modules/authentication/authentication.module.js';
import { UserModule } from './modules/user/user.module.js';
import { ConfigModule } from '@nestjs/config';
import { ProductService } from './product/product.service.js';
import { ProductController } from './product/product.controller.js';
import { ProductModule } from './product/product.module.js';
import { CategoryModule } from './category/category.module.js';
import { Connection } from 'mongoose';
import { MongooseModule } from '@nestjs/mongoose';
import { SharedAuthModule } from './common/module/auth/auth.module.js';
import { CloudService } from './common/services/cloud.service.js';
import { S3Client } from '@aws-sdk/client-s3';
@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: ['.env.development', '.env.production'],
      isGlobal: true
    }),
   MongooseModule.forRoot(process.env.DB_URI as string, {
    onConnectionCreate: (connection: Connection) => {
      connection.on('connected', () => console.log('DB connected 👌'));
      connection.on('open', () => console.log('open'));
      connection.on('disconnected', () => console.log('disconnected'));
      connection.on('reconnected', () => console.log('reconnected'));
      connection.on('disconnecting', () => console.log('disconnecting'));

      return connection;
    },
  }),
    AuthenticationModule, UserModule, ProductModule, CategoryModule,SharedAuthModule],
  controllers: [AppController, ProductController],
  providers: [AppService, ProductService,CloudService,S3Client],
})
export class AppModule { }