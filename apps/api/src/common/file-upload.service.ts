import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as path from 'path';

export interface UploadResult {
  filename: string;
  url: string;
  path: string;
  size: number;
  mimetype: string;
}

@Injectable()
export class FileUploadService {
  constructor(private configService: ConfigService) {}

  private getUploadPath(): string {
    const uploadPath = this.configService.get('UPLOAD_PATH', './uploads');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    return uploadPath;
  }

  private getUploadUrl(): string {
    return this.configService.get('API_URL', 'http://localhost:3001');
  }

  async uploadFile(file: Express.Multer.File, subfolder = 'general'): Promise<UploadResult> {
    const uploadPath = path.join(this.getUploadPath(), subfolder);

    // Create subfolder if it doesn't exist
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }

    // Generate unique filename
    const timestamp = Date.now();
    const random = Math.random().toString(36).substring(2, 15);
    const extension = path.extname(file.originalname);
    const filename = `${timestamp}-${random}${extension}`;
    const filePath = path.join(uploadPath, filename);

    // Write file to disk
    fs.writeFileSync(filePath, file.buffer);

    // Generate URL
    const url = `${this.getUploadUrl()}/uploads/${subfolder}/${filename}`;

    return {
      filename,
      url,
      path: filePath,
      size: file.size,
      mimetype: file.mimetype,
    };
  }

  async uploadMultipleFiles(files: Express.Multer.File[], subfolder = 'general'): Promise<UploadResult[]> {
    const results: UploadResult[] = [];

    for (const file of files) {
      const result = await this.uploadFile(file, subfolder);
      results.push(result);
    }

    return results;
  }

  deleteFile(filePath: string): boolean {
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error deleting file:', error);
      return false;
    }
  }

  validateFileType(file: Express.Multer.File, allowedTypes: string[]): boolean {
    return allowedTypes.includes(file.mimetype);
  }

  validateFileSize(file: Express.Multer.File, maxSizeBytes: number): boolean {
    return file.size <= maxSizeBytes;
  }
}
