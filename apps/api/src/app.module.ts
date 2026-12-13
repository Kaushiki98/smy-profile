import { MiddlewareConsumer, Module, NestModule, RequestMethod } from "@nestjs/common";
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from "@nestjs/core";
import { ConfigModule } from "@nestjs/config";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";
import { ForbiddenException, Injectable, NestMiddleware } from "@nestjs/common";
import { Request, Response, NextFunction } from "express";
import { AuthModule } from "./auth/auth.module";
import { AllExceptionsFilter, ResponseInterceptor } from "./common/http";
import { JwtAuthGuard, PermissionsGuard } from "./common/guards";
import { CatalogModule } from "./catalog/catalog.module";
import { PartiesModule } from "./parties/parties.module";
import { PlatformModule } from "./platform/platform.module";
import { PrismaModule } from "./prisma/prisma.module";
import { IntegrationsModule } from "./integrations/integrations.module";
import { TradingModule } from "./trading/trading.module";
import { Controller, Get } from "@nestjs/common";
import { Public } from "./common/decorators";

@Controller()
class HealthController {
  @Public()
  @Get("health")
  health() {
    return { ok: true, service: "lakshmi-api" };
  }
}

@Injectable()
class OriginMiddleware implements NestMiddleware {
  use(req: Request, _res: Response, next: NextFunction) {
    if (!["POST", "PUT", "PATCH", "DELETE"].includes(req.method.toUpperCase())) return next();
    const hasCookie = Boolean(req.cookies?.le_access || req.cookies?.le_refresh);
    const bearer = String(req.headers.authorization || "").startsWith("Bearer ");
    if (hasCookie && !bearer) {
      const origin = req.header("origin");
      const expected = process.env.WEB_ORIGIN || "http://localhost:3000";
      if (req.header("x-lakshmi-request") !== "1" || (origin && origin !== expected)) {
        throw new ForbiddenException("Request was rejected");
      }
    }
    next();
  }
}

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: ["../../.env", ".env"] }),
    ThrottlerModule.forRoot({ throttlers: [{ ttl: 60000, limit: process.env.NODE_ENV === "test" ? 10000 : 180 }] }),
    PrismaModule,
    IntegrationsModule,
    AuthModule,
    CatalogModule,
    PartiesModule,
    TradingModule,
    PlatformModule,
  ],
  controllers: [HealthController],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: PermissionsGuard },
    { provide: APP_INTERCEPTOR, useClass: ResponseInterceptor },
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(OriginMiddleware).forRoutes({ path: "*", method: RequestMethod.ALL });
  }
}
