export declare class SendOtpDto {
    email: string;
    type: 'register' | 'forgot_password';
}
export declare class RegisterDto {
    email: string;
    phone: string;
    password: string;
    otp: string;
}
export declare class ResetPasswordDto {
    email: string;
    otp: string;
    newPassword: string;
}
export declare class LoginDto {
    identifier: string;
    password: string;
}
export declare class GoogleLoginDto {
    email: string;
    displayName?: string;
}
