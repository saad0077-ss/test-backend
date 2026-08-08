import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { CloudinaryService } from '../common/cloudinary/cloudinary.service';
import { OnboardingDto } from './dto/onboarding.dto';

@Injectable()
export class OnboardingService {
  constructor(
    private readonly dbService: DatabaseService,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  async saveOnboarding(uid: string, dto: OnboardingDto) {
    const db = this.dbService.readDB();
    const userIndex = db.users.findIndex((u) => u.uid === uid);
    if (userIndex === -1) {
      throw new NotFoundException({ message: 'User not found' });
    }

    const { username, displayName, country, state, games, avatar, profilePicturePath } = dto;

    if (username) db.users[userIndex].userName = username;
    if (displayName) db.users[userIndex].displayName = displayName;
    if (country) db.users[userIndex].country = country;
    if (state) db.users[userIndex].state = state;
    if (games) db.users[userIndex].games = games;

    const rawAvatar = avatar || profilePicturePath;
    if (rawAvatar) {
      const cloudinaryUrl = await this.cloudinaryService.uploadImageString(
        rawAvatar,
        'nelt/avatars',
      );
      db.users[userIndex].avatar = cloudinaryUrl;
    }

    this.dbService.writeDB(db);

    console.log(`[ONBOARDING DATA SAVED] for user ${uid}`);
    return {
      message: 'Onboarding data saved successfully',
      avatar: db.users[userIndex].avatar,
    };
  }
}
