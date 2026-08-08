import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import * as jwt from 'jsonwebtoken';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException({ message: 'No token provided' });
    }

    const token = authHeader.split(' ')[1];
    const jwtSecret = process.env.JWT_SECRET || 'test-secret-change-in-real-backend';

    try {
      const decoded = jwt.verify(token, jwtSecret) as { uid: string };
      request.uid = decoded.uid;
      return true;
    } catch (err) {
      throw new UnauthorizedException({ message: 'Invalid or expired token' });
    }
  }
}
