import { DatabaseService, UserRecord } from '../database/database.service';
import { MailService } from '../mail/mail.service';
import { SendOtpDto, RegisterDto, ResetPasswordDto, LoginDto, GoogleLoginDto } from './dto/auth.dto';
export declare class AuthService {
    private readonly dbService;
    private readonly mailService;
    constructor(dbService: DatabaseService, mailService: MailService);
    private getJwtSecret;
    private generateOTP;
    private sanitizeUser;
    sendOtp(dto: SendOtpDto): Promise<{
        message: string;
    }>;
    register(dto: RegisterDto): Promise<{
        user: Omit<UserRecord, "password">;
        token: string;
    }>;
    resetPassword(dto: ResetPasswordDto): Promise<{
        message: string;
    }>;
    login(dto: LoginDto): Promise<{
        user: Omit<UserRecord, "password">;
        token: string;
    }>;
    googleLogin(dto: GoogleLoginDto): Promise<{
        user: Omit<UserRecord, "password">;
        token: string;
    }>;
    getMe(uid: string): Omit<UserRecord, "password">;
    logout(): {
        message: string;
    };
}
