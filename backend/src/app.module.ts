import { Module } from '@nestjs/common';
import { ConfigModule } from './config/config.module';
import { ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { Department } from './modules/user/entities/department.entity';
import { Branch } from './modules/user/entities/branch.entity';
import { Employee } from './modules/user/entities/employee.entity';
import { User } from './modules/user/entities/user.entity';
import { Asset } from './modules/asset/entities/asset.entity';
import { AssetLog } from './modules/asset-log/entities/asset-log.entity';
import { AssetLogSubscriber } from './modules/asset-log/asset-log.subscriber';
import { AuthModule } from './modules/auth/auth.module';
import { AssetModule } from './modules/asset/asset.module';
import { RiskModule } from './modules/risk/risk.module';
import { UserModule } from './modules/user/user.module';

@Module({
  imports: [
    ConfigModule,
    AuthModule,
    AssetModule,
    RiskModule,
    UserModule,
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        url: config.get<string>('DATABASE_URL'),
        entities: [
          Department,
          Branch,
          Employee,
          User,
          Asset,
          AssetLog,
        ],
        subscribers: [AssetLogSubscriber],
        synchronize: false,
        logging: config.get('NODE_ENV') === 'development',
      }),
    }),
    TypeOrmModule.forFeature([
      Department,
      Branch,
      Employee,
      User,
      Asset,
      AssetLog,
    ]),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
