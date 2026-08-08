import { Injectable, OnModuleInit } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';

export interface UserRecord {
  _id: string;
  uid: string;
  displayName: string;
  userName: string;
  email: string;
  phone: string;
  password?: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  avatar?: string;
  bio?: string;
  banner?: string;
  dob?: string;
  country?: string;
  state?: string;
  followersCount?: number;
  followingCount?: number;
  matchCount?: number;
  socialLinks?: Record<string, any>;
  userGames?: any[];
  userTeam?: any;
  games?: string[];
}

export interface OtpRecord {
  email: string;
  otp: string;
  type: 'register' | 'forgot_password';
  expiresAt: number;
}

export interface TeamRecord {
  _id: string;
  id: string;
  name: string;
  flagEmoji: string;
  regionOrIso: string;
  games: any[];
  memberCount: number;
  logoType: string;
  socialLinks: Record<string, any>;
  creatorUid: string;
  members: string[];
  createdAt: string;
  updatedAt: string;
  [key: string]: any;
}

export interface DatabaseSchema {
  users: UserRecord[];
  otps: OtpRecord[];
  teams: TeamRecord[];
}

@Injectable()
export class DatabaseService implements OnModuleInit {
  private readonly dbFile = path.resolve(process.cwd(), 'db.json');

  onModuleInit() {
    if (!fs.existsSync(this.dbFile)) {
      const initialDb: DatabaseSchema = { users: [], otps: [], teams: [] };
      fs.writeFileSync(this.dbFile, JSON.stringify(initialDb, null, 2));
    }
  }

  public readDB(): DatabaseSchema {
    try {
      if (!fs.existsSync(this.dbFile)) {
        return { users: [], otps: [], teams: [] };
      }
      const data = fs.readFileSync(this.dbFile, 'utf-8');
      const parsed = JSON.parse(data);
      return {
        users: parsed.users || [],
        otps: parsed.otps || [],
        teams: parsed.teams || [],
      };
    } catch (error) {
      console.error('[DATABASE] Error reading db.json:', error);
      return { users: [], otps: [], teams: [] };
    }
  }

  public writeDB(data: DatabaseSchema): void {
    try {
      fs.writeFileSync(this.dbFile, JSON.stringify(data, null, 2), 'utf-8');
    } catch (error) {
      console.error('[DATABASE] Error writing to db.json:', error);
    }
  }
}
