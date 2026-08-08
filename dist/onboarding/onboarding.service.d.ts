import { DatabaseService } from '../database/database.service';
import { CloudinaryService } from '../common/cloudinary/cloudinary.service';
import { OnboardingDto } from './dto/onboarding.dto';
export declare class OnboardingService {
    private readonly dbService;
    private readonly cloudinaryService;
    constructor(dbService: DatabaseService, cloudinaryService: CloudinaryService);
    saveOnboarding(uid: string, dto: OnboardingDto): Promise<{
        message: string;
        avatar: string;
    }>;
}
