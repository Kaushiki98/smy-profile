import {
  ArgumentsHost,
  CallHandler,
  Catch,
  ExceptionFilter,
  ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
  NestInterceptor,
  StreamableFile,
} from "@nestjs/common";
import { Prisma } from "@prisma/client";
import { Observable, map } from "rxjs";
import { stripSecrets } from "../trading/redact";

function rewrite(value: unknown): unknown {
  if (Array.isArray(value)) return value.map((item) => rewrite(item));
  if (value instanceof Date) return value.toISOString();
  if (value && typeof value === "object") {
    const record = value as {
      constructor?: { name?: string };
      toString?: () => string;
      toFixed?: unknown;
      s?: unknown;
      e?: unknown;
      d?: unknown;
    };
    const name = record.constructor?.name;
    const asText = record.toString;
    const decimal =
      typeof asText === "function" &&
      (name === "Decimal" || (typeof record.toFixed === "function" && "d" in record && "s" in record && "e" in record));
    if (decimal) return asText.call(value);
    const output: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value as Record<string, unknown>)) output[key] = rewrite(entry);
    return output;
  }
  return value;
}

@Injectable()
export class ResponseInterceptor implements NestInterceptor {
  intercept(_context: ExecutionContext, next: CallHandler): Observable<unknown> {
    return next.handle().pipe(map((data) => (data instanceof StreamableFile ? data : rewrite(stripSecrets(data)))));
  }
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<{ status: (code: number) => { json: (body: unknown) => void } }>();
    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | string[] = "Something went wrong";

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const body = exception.getResponse();
      if (typeof body === "string") message = body;
      else if (body && typeof body === "object" && "message" in body) {
        message = (body as { message: string | string[] }).message;
      }
    } else if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      if (exception.code === "P2002") {
        status = HttpStatus.CONFLICT;
        message = "A record with this value already exists";
      } else if (exception.code === "P2025") {
        status = HttpStatus.NOT_FOUND;
        message = "Record not found";
      } else {
        this.logger.error(exception.message);
      }
    } else {
      this.logger.error(exception instanceof Error ? exception.stack : exception);
      if (process.env.SENTRY_DSN) {
        void import("@sentry/node").then((sentry) => sentry.captureException(exception));
      }
    }

    response.status(status).json({
      statusCode: status,
      message,
      error: HttpStatus[status] ?? "Error",
    });
  }
}
