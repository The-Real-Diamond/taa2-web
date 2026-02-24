import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ServicesService } from './services.service';
import { ServicesController } from './services.controller';
import { Service } from './entities/service.entity';
import { ServiceDetailsLaser } from './entities/service-details-laser.entity';
import { ServiceDetailsInjection } from './entities/service-details-injection.entity';
import { ServiceDetailsSkin } from './entities/service-details-skin.entity';
import { ServicePackage } from './entities/service-package.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Service,
      ServiceDetailsLaser,
      ServiceDetailsInjection,
      ServiceDetailsSkin,
      ServicePackage,
    ]),
  ],
  controllers: [ServicesController],
  providers: [ServicesService],
  exports: [ServicesService],
})
export class ServicesModule {}
