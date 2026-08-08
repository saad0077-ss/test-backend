import {
  Controller,
  Get,
  Put,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ProfileService } from './profile.service';
import { JwtAuthGuard } from '../auth/auth.guard';
import { GetUser } from '../common/decorators/get-user.decorator';
import { UpdateProfileDto } from './dto/update-profile.dto';

@UseGuards(JwtAuthGuard)
@Controller('profile')
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Get()
  async getProfile(@GetUser() uid: string) {
    return this.profileService.getProfile(uid);
  }

  @Put()
  @HttpCode(HttpStatus.OK)
  async updateProfile(
    @GetUser() uid: string,
    @Body() dto: UpdateProfileDto,
  ) {
    return this.profileService.updateProfile(uid, dto);
  }
}
