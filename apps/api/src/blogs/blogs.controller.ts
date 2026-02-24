import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  ParseIntPipe,
  UseGuards,
} from '@nestjs/common';
import { BlogsService } from './blogs.service';
import { CreateBlogDto } from './dto/create-blog.dto';
import { UpdateBlogDto } from './dto/update-blog.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '../users/entities/user.entity';
import { BlogStatus } from './entities/blog.entity';

@Controller('admin/blogs')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.SUPER_ADMIN)
export class BlogsController {
  constructor(private readonly blogsService: BlogsService) {}

  @Post()
  create(@CurrentUser() user: any, @Body() createBlogDto: CreateBlogDto) {
    return this.blogsService.create(user.id, createBlogDto);
  }

  @Get()
  findAll(
    @Query('status') status?: BlogStatus,
    @Query('clinicId') clinicId?: string,
    @Query('search') search?: string,
  ) {
    return this.blogsService.findAll({
      status,
      clinicId: clinicId ? parseInt(clinicId) : undefined,
      search,
    });
  }

  @Get('statistics')
  getStatistics() {
    return this.blogsService.getStatistics();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.blogsService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() updateBlogDto: UpdateBlogDto) {
    return this.blogsService.update(id, updateBlogDto);
  }

  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.blogsService.remove(id);
  }

  @Delete('comments/:id')
  removeComment(@Param('id', ParseIntPipe) id: number) {
    return this.blogsService.removeComment(id);
  }
}
