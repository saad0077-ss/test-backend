import { OnboardingService } from './onboarding.service';
import { OnboardingDto } from './dto/onboarding.dto';
export declare class OnboardingController {
    private readonly onboardingService;
    constructor(onboardingService: OnboardingService);
    saveOnboarding(uid: string, dto: OnboardingDto): Promise<{
        message: string;
    }>;
    saveAuthOnboarding(uid: string, dto: OnboardingDto): Promise<{
        message: string;
    }>;
}
