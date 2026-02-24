import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Blog, BlogStatus } from './entities/blog.entity';
import { Comment } from './entities/comment.entity';
import { CreateBlogDto } from './dto/create-blog.dto';
import { UpdateBlogDto } from './dto/update-blog.dto';

@Injectable()
export class BlogsService {
  constructor(
    @InjectRepository(Blog)
    private blogsRepository: Repository<Blog>,
    @InjectRepository(Comment)
    private commentsRepository: Repository<Comment>,
  ) {}

  async create(authorId: number, createBlogDto: CreateBlogDto): Promise<Blog> {
    const blog = this.blogsRepository.create({
      ...createBlogDto,
      authorId,
    });
    return this.blogsRepository.save(blog);
  }

  async findAll(filters?: {
    status?: BlogStatus;
    clinicId?: number;
    search?: string;
  }): Promise<Blog[]> {
    const query = this.blogsRepository
      .createQueryBuilder('blog')
      .leftJoinAndSelect('blog.clinic', 'clinic')
      .leftJoinAndSelect('blog.author', 'author')
      .loadRelationCountAndMap('blog.commentCount', 'blog.comments');

    if (filters?.status) {
      query.andWhere('blog.status = :status', { status: filters.status });
    }

    if (filters?.clinicId) {
      query.andWhere('blog.clinicId = :clinicId', { clinicId: filters.clinicId });
    }

    if (filters?.search) {
      query.andWhere('(blog.title LIKE :search OR blog.content LIKE :search)', {
        search: `%${filters.search}%`,
      });
    }

    query.orderBy('blog.createdAt', 'DESC');

    return query.getMany();
  }

  async findOne(id: number): Promise<Blog> {
    const blog = await this.blogsRepository.findOne({
      where: { id },
      relations: ['clinic', 'author', 'comments', 'comments.user', 'comments.replies'],
    });

    if (!blog) {
      throw new NotFoundException('Blog not found');
    }

    return blog;
  }

  async update(id: number, updateBlogDto: UpdateBlogDto): Promise<Blog> {
    const blog = await this.findOne(id);
    Object.assign(blog, updateBlogDto);
    return this.blogsRepository.save(blog);
  }

  async remove(id: number): Promise<void> {
    const blog = await this.findOne(id);
    await this.blogsRepository.remove(blog);
  }

  async removeComment(commentId: number): Promise<void> {
    const comment = await this.commentsRepository.findOne({
      where: { id: commentId },
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    await this.commentsRepository.remove(comment);
  }

  async getStatistics() {
    const [totalBlogs, publishedBlogs, draftBlogs] = await Promise.all([
      this.blogsRepository.count(),
      this.blogsRepository.count({ where: { status: BlogStatus.PUBLISHED } }),
      this.blogsRepository.count({ where: { status: BlogStatus.DRAFT } }),
    ]);

    const totalComments = await this.commentsRepository.count();

    const topBlogs = await this.blogsRepository
      .createQueryBuilder('blog')
      .leftJoinAndSelect('blog.clinic', 'clinic')
      .loadRelationCountAndMap('blog.commentCount', 'blog.comments')
      .orderBy('blog.commentCount', 'DESC')
      .limit(5)
      .getMany();

    return {
      totalBlogs,
      publishedBlogs,
      draftBlogs,
      totalComments,
      topBlogs,
    };
  }
}
