import { AuthService } from './auth.service';
import { SendOtpDto, RegisterDto, ResetPasswordDto, LoginDto, GoogleLoginDto } from './dto/auth.dto';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    sendOtp(dto: SendOtpDto): Promise<{
        message: string;
    }>;
    register(dto: RegisterDto): Promise<{
        user: Omit<import("../database/database.service").UserRecord, "password">;
        token: string;
    }>;
    resetPassword(dto: ResetPasswordDto): Promise<{
        message: string;
    }>;
    login(dto: LoginDto): Promise<{
        user: Omit<import("../database/database.service").UserRecord, "password">;
        token: string;
    }>;
    googleLogin(dto: GoogleLoginDto): Promise<{
        user: Omit<import("../database/database.service").UserRecord, "password">;
        token: string;
    }>;
    getMe(uid: string): Promise<Omit<import("../database/database.service").UserRecord, "password">>;
    logout(): Promise<{
        message: string;
    }>;
}
