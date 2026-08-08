import 'multer';
import { CloudinaryService } from './cloudinary.service';
export declare class UploadController {
    private readonly cloudinaryService;
    constructor(cloudinaryService: CloudinaryService);
    uploadImage(file: Express.Multer.File): Promise<{
        url: string;
        public_id: string;
        format: string;
        bytes: number;
    }>;
    uploadBase64(body: {
        image: string;
        folder?: string;
    }): Promise<{
        url: string;
    }>;
}
