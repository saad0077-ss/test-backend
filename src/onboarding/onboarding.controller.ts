import {
  Controller,
  Post,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { OnboardingService } from './onboarding.service';
import { JwtAuthGuard } from '../auth/auth.guard';
import { GetUser } from '../common/decorators/get-user.decorator';
import { OnboardingDto } from './dto/onboarding.dto';

@UseGuards(JwtAuthGuard)
@Controller()
export class OnboardingController {
  constructor(private readonly onboardingService: OnboardingService) {}

  @Post('onboarding')
  @HttpCode(HttpStatus.OK)
  async saveOnboarding(
    @GetUser() uid: string,
    @Body() dto: OnboardingDto,
  ) {
    return this.onboardingService.saveOnboarding(uid, dto);
  }

  @Post('auth/onboarding')
  @HttpCode(HttpStatus.OK)
  async saveAuthOnboarding(
    @GetUser() uid: string,
    @Body() dto: OnboardingDto,
  ) {
    return this.onboardingService.saveOnboarding(uid, dto);
  }
}
