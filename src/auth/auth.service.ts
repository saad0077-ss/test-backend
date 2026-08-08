import {
  Injectable,
  BadRequestException,
  ConflictException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import * as bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';
import { DatabaseService, UserRecord } from '../database/database.service';
import { MailService } from '../mail/mail.service';
import {
  SendOtpDto,
  RegisterDto,
  ResetPasswordDto,
  LoginDto,
  GoogleLoginDto,
} from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly dbService: DatabaseService,
    private readonly mailService: MailService,
  ) {}

  private getJwtSecret(): string {
    return process.env.JWT_SECRET || 'test-secret-change-in-real-backend';
  }

  private generateOTP(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  private sanitizeUser(user: UserRecord): Omit<UserRecord, 'password'> {
    const { password, ...safeUser } = user;
    return safeUser;
  }

  async sendOtp(dto: SendOtpDto) {
    const db = this.dbService.readDB();
    const { email, type } = dto;

    const userExists = db.users.find((u) => u.email === email);

    if (type === 'register' && userExists) {
      throw new ConflictException({ message: 'Email is already registered' });
    }
    if (type === 'forgot_password' && !userExists) {
      throw new NotFoundException({ message: 'No account found with this email' });
    }

    const otp = this.generateOTP();
    const expiresAt = Date.now() + 10 * 60 * 1000;

    if (!db.otps) db.otps = [];
    db.otps = db.otps.filter((o) => o.email !== email);
    db.otps.push({ email, otp, type, expiresAt });
    this.dbService.writeDB(db);

    console.log(`\n========================================`);
    console.log(`  📧  OTP FOR: ${email}`);
    console.log(`  🔑  CODE:    ${otp}`);
    console.log(`  🏷️  TYPE:    ${type}`);
    console.log(`========================================\n`);

    if (this.mailService.devMode) {
      return { message: 'OTP sent successfully (DEV MODE - check server console)' };
    }

    // Trigger non-blocking email
    this.mailService.sendOtpEmail(email, otp);

    return { message: 'OTP sent successfully' };
  }

  async register(dto: RegisterDto) {
    const db = this.dbService.readDB();
    const { email, phone, password, otp } = dto;

    const validOtpRecord = (db.otps || []).find(
      (o) => o.email === email && o.otp === otp && o.type === 'register',
    );
    if (!validOtpRecord) {
      throw new BadRequestException({ message: 'Invalid OTP' });
    }
    if (Date.now() > validOtpRecord.expiresAt) {
      throw new BadRequestException({ message: 'OTP has expired' });
    }

    const exists = db.users.find((u) => u.email === email || u.phone === phone);
    if (exists) {
      throw new ConflictException({ message: 'Email or phone already registered' });
    }

    const now = new Date().toISOString();
    const passwordHash = await bcrypt.hash(password, 10);

    const newUser: UserRecord = {
      _id: uuidv4(),
      uid: uuidv4(),
      displayName: '',
      userName: `user_${Math.random().toString(36).substring(2, 8)}`,
      email,
      phone,
      password: passwordHash,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    };

    db.users.push(newUser);
    db.otps = db.otps.filter((o) => o.email !== email);
    this.dbService.writeDB(db);

    const token = jwt.sign({ uid: newUser.uid }, this.getJwtSecret(), {
      expiresIn: '7d',
    });

    return { user: this.sanitizeUser(newUser), token };
  }

  async resetPassword(dto: ResetPasswordDto) {
    const db = this.dbService.readDB();
    const { email, otp, newPassword } = dto;

    const validOtpRecord = (db.otps || []).find(
      (o) => o.email === email && o.otp === otp && o.type === 'forgot_password',
    );
    if (!validOtpRecord) {
      throw new BadRequestException({ message: 'Invalid OTP' });
    }
    if (Date.now() > validOtpRecord.expiresAt) {
      throw new BadRequestException({ message: 'OTP has expired' });
    }

    const userIndex = db.users.findIndex((u) => u.email === email);
    if (userIndex === -1) {
      throw new NotFoundException({ message: 'User not found' });
    }

    db.users[userIndex].password = await bcrypt.hash(newPassword, 10);
    db.users[userIndex].updatedAt = new Date().toISOString();

    db.otps = db.otps.filter((o) => o.email !== email);
    this.dbService.writeDB(db);

    return { message: 'Password reset successfully!' };
  }

  async login(dto: LoginDto) {
    const db = this.dbService.readDB();
    const { identifier, password } = dto;

    const user = db.users.find((u) => u.email === identifier || u.phone === identifier);
    if (!user) {
      throw new NotFoundException({ message: 'User not found' });
    }

    const valid = await bcrypt.compare(password, user.password || '');
    if (!valid) {
      throw new UnauthorizedException({ message: 'Invalid password' });
    }

    const token = jwt.sign({ uid: user.uid }, this.getJwtSecret(), {
      expiresIn: '7d',
    });

    return { user: this.sanitizeUser(user), token };
  }

  async googleLogin(dto: GoogleLoginDto) {
    const db = this.dbService.readDB();
    const { email, displayName } = dto;

    let user = db.users.find((u) => u.email === email);
    const now = new Date().toISOString();

    if (!user) {
      user = {
        _id: uuidv4(),
        uid: uuidv4(),
        displayName: displayName || email.split('@')[0],
        userName: email.split('@')[0] + Math.floor(Math.random() * 1000),
        email,
        phone: '',
        password: null,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      };
      db.users.push(user);
      this.dbService.writeDB(db);
    }

    const token = jwt.sign({ uid: user.uid }, this.getJwtSecret(), {
      expiresIn: '7d',
    });

    return { user: this.sanitizeUser(user), token };
  }

  getMe(uid: string) {
    const db = this.dbService.readDB();
    const user = db.users.find((u) => u.uid === uid);
    if (!user) {
      throw new NotFoundException({ message: 'User not found' });
    }
    return this.sanitizeUser(user);
  }

  logout() {
    return {
      message: 'Logged out successfully. Please remove the token on the client.',
    };
  }
}
