import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MulterModule } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { MarketplaceController } from './marketplace.controller';
import { CategoriesService } from './categories.service';
import { ProductsService } from './products.service';
import { ServiceProvidersService } from './service-providers.service';
import { Category } from './entities/category.entity';
import { Product } from './entities/product.entity';
import { ServiceProvider } from './entities/service-provider.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Category, Product, ServiceProvider]),
    MulterModule.register({
      storage: diskStorage({
        destination: './uploads/products',
        filename: (req, file, cb) => {
          const randomName = Array(32)
            .fill(null)
            .map(() => Math.round(Math.random() * 16).toString(16))
            .join('');
          cb(null, `${randomName}${extname(file.originalname)}`);
        },
      }),
    }),
  ],
  controllers: [MarketplaceController],
  providers: [CategoriesService, ProductsService, ServiceProvidersService],
  exports: [CategoriesService, ProductsService, ServiceProvidersService],
})
export class MarketplaceModule {}
