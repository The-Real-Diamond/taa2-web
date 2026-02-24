import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFile,
  UploadedFiles,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { FileUploadService } from '../common/file-upload.service';

@Controller('uploads')
export class UploadController {
  constructor(private readonly fileUploadService: FileUploadService) {}

  @Post('single')
  @UseInterceptors(FileInterceptor('file'))
  async uploadSingleFile(@UploadedFile() file: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    // Validate file type (images and PDFs only)
    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      'application/pdf',
    ];

    if (!this.fileUploadService.validateFileType(file, allowedTypes)) {
      throw new BadRequestException(
        'Invalid file type. Only images and PDFs are allowed.',
      );
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (!this.fileUploadService.validateFileSize(file, maxSize)) {
      throw new BadRequestException('File too large. Maximum size is 5MB.');
    }

    const result = await this.fileUploadService.uploadFile(file, 'clinic-documents');

    return {
      success: true,
      data: result,
    };
  }

  @Post('multiple')
  @UseInterceptors(FilesInterceptor('files', 10)) // Max 10 files
  async uploadMultipleFiles(@UploadedFiles() files: Express.Multer.File[]) {
    if (!files || files.length === 0) {
      throw new BadRequestException('No files uploaded');
    }

    // Validate all files
    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
      'application/pdf',
    ];

    const maxSize = 5 * 1024 * 1024; // 5MB

    for (const file of files) {
      if (!this.fileUploadService.validateFileType(file, allowedTypes)) {
        throw new BadRequestException(
          `Invalid file type for ${file.originalname}. Only images and PDFs are allowed.`,
        );
      }

      if (!this.fileUploadService.validateFileSize(file, maxSize)) {
        throw new BadRequestException(
          `File ${file.originalname} too large. Maximum size is 5MB.`,
        );
      }
    }

    const results = await this.fileUploadService.uploadMultipleFiles(files, 'clinic-documents');

    return {
      success: true,
      data: results,
    };
  }
}
