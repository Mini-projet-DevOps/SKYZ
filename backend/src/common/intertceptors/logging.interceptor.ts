import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import { Request } from 'express';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private logger = new Logger('HTTP');

  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<Record<string, unknown>> {
    const req = context.switchToHttp().getRequest<Request>();
    const method: string = req.method;
    const url: string = req.url;
    const now = Date.now();

    return next.handle().pipe(
      // Transformation de la réponse
      map((data: unknown) => {
        return {
          status: 'success', // statut uniforme
          data, // données originales
          path: url, // url de la requête
          timestamp: new Date().toISOString(), // timestamp
        };
      }),
      // Logging après exécution du handler
      tap(() => this.logger.log(`${method} ${url} - ${Date.now() - now}ms`)),
    );
  }
}
