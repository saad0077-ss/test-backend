import 'multer';
import * as fs from 'fs';
import { Inject, Injectable, InternalServerErrorException } from '@nestjs/common';
import {
  UploadApiResponse,
  UploadApiErrorResponse,
  v2 as CloudinaryType,
} from 'cloudinary';
import { Readable } from 'stream';
import { CLOUDINARY } from './cloudinary.provider';

@Injectable()
export class CloudinaryService {
  constructor(
    @Inject(CLOUDINARY) private readonly cloudinary: typeof CloudinaryType,
  ) {}

  uploadFile(
    file: Express.Multer.File,
    folder = 'nelt/uploads',
  ): Promise<UploadApiResponse> {
    if (!file?.buffer) {
      throw new InternalServerErrorException('No file buffer found');
    }

    return new Promise((resolve, reject) => {
      const uploadStream = this.cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: 'auto',
        },
        (error: UploadApiErrorResponse | undefined, result?: UploadApiResponse) => {
          if (error || !result) {
            return reject(error ?? new InternalServerErrorException('Cloudinary upload failed'));
          }
          resolve(result);
        },
      );

      Readable.from(file.buffer).pipe(uploadStream);
    });
  }

  async uploadImageString(
    image: string,
    folder = 'nelt/uploads',
  ): Promise<string> {
    if (!image || typeof image !== 'string' || image.trim().length === 0) {
      return image;
    }

    // Return if already a remote HTTP/HTTPS URL
    if (image.startsWith('http://') || image.startsWith('https://')) {
      return image;
    }

    // Base64 Data URI upload to Cloudinary
    if (image.startsWith('data:')) {
      try {
        const result = await this.cloudinary.uploader.upload(image, {
          folder,
          resource_type: 'auto',
        });
        return result.secure_url;
      } catch (error) {
        console.error('[CloudinaryService] Base64 upload error:', error);
        return image;
      }
    }

    // Server-side local file path check
    if (fs.existsSync(image)) {
      try {
        const result = await this.cloudinary.uploader.upload(image, {
          folder,
          resource_type: 'auto',
        });
        return result.secure_url;
      } catch (error) {
        console.error('[CloudinaryService] Local file upload error:', error);
        return image;
      }
    }

    // Device local path (e.g. /data/user/0/...) - cannot be opened by server directly
    console.warn(`[CloudinaryService] Device path received: ${image}. Server cannot open client device file directly.`);
    return image;
  }

  async deleteFile(publicId: string) {
    if (!publicId) return;
    return this.cloudinary.uploader.destroy(publicId);
  }
}