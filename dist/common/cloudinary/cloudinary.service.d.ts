import 'multer';
import { UploadApiResponse, v2 as CloudinaryType } from 'cloudinary';
export declare class CloudinaryService {
    private readonly cloudinary;
    constructor(cloudinary: typeof CloudinaryType);
    uploadFile(file: Express.Multer.File, folder?: string): Promise<UploadApiResponse>;
    uploadImageString(image: string, folder?: string): Promise<string>;
    deleteFile(publicId: string): Promise<any>;
}
