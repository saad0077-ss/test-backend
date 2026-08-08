import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const req = context.switchToHttp().getRequest();
    const res = context.switchToHttp().getResponse();
    const start = Date.now();
    const time = new Date().toLocaleTimeString('en-IN', { hour12: false });
    const method = req.method;
    const path = req.url || req.path;

    return next.handle().pipe(
      tap(() => {
        const ms = Date.now() - start;
        const statusCode = res.statusCode;
        const statusColor = statusCode >= 400 ? '\x1b[31m' : '\x1b[32m';
        const reset = '\x1b[0m';
        console.log(
          `[${time}] ${statusColor}${statusCode}${reset} ${method.padEnd(6)} ${path.padEnd(25)} ${ms}ms`,
        );
      }),
    );
  }
}
