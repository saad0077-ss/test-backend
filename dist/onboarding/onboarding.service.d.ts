import { DatabaseService } from '../database/database.service';
import { OnboardingDto } from './dto/onboarding.dto';
export declare class OnboardingService {
    private readonly dbService;
    constructor(dbService: DatabaseService);
    saveOnboarding(uid: string, dto: OnboardingDto): {
        message: string;
    };
}
