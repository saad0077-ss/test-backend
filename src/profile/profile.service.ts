import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class ProfileService {
  constructor(private readonly dbService: DatabaseService) {}

  getProfile(uid: string) {
    const db = this.dbService.readDB();
    const user = db.users.find((u) => u.uid === uid);
    if (!user) {
      throw new NotFoundException({ message: 'User not found' });
    }

    return {
      displayName: user.displayName || 'Player',
      username: user.userName || '@player',
      avatar:
        user.avatar ||
        'https://ui-avatars.com/api/?name=P&background=2962FF&color=fff',
      bio: user.bio || '',
      banner: user.banner || '0xFFE65C00',
      dob: user.dob || '2000-01-01',
      country: user.country || 'Unknown',
      state: user.state || 'Unknown',
      followersCount: user.followersCount || 0,
      followingCount: user.followingCount || 0,
      matchCount: user.matchCount || 0,
      socialLinks: user.socialLinks || {},
      userGames: user.userGames || [],
      userTeam: user.userTeam || null,
    };
  }

  updateProfile(uid: string, updates: UpdateProfileDto) {
    const db = this.dbService.readDB();
    const userIndex = db.users.findIndex((u) => u.uid === uid);
    if (userIndex === -1) {
      throw new NotFoundException({ message: 'User not found' });
    }

    console.log(
      `[PUT /profile] Received updates for ${uid}:`,
      JSON.stringify(updates, null, 2),
    );

    const allowedFields: (keyof UpdateProfileDto)[] = [
      'displayName',
      'username',
      'bio',
      'country',
      'state',
      'banner',
      'avatar',
      'socialLinks',
      'userGames',
      'userTeam',
    ];

    allowedFields.forEach((field) => {
      if (updates[field] !== undefined) {
        const targetField = field === 'username' ? 'userName' : field;
        db.users[userIndex][targetField] = updates[field];
      }
    });

    if (updates.userGames !== undefined) {
      db.users[userIndex].games = updates.userGames.map(
        (g: any) => g.gameName || g,
      );
    }

    this.dbService.writeDB(db);
    return { message: 'Profile updated successfully' };
  }
}
