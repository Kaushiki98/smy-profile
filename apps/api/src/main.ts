import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import cookieParser from "cookie-parser";
import helmet from "helmet";
import { AppModule } from "./app.module";
import { StorageService } from "./integrations/storage.service";

async function bootstrap() {
  if (process.env.SENTRY_DSN) {
    const sentry = await import("@sentry/node");
    sentry.init({ dsn: process.env.SENTRY_DSN, tracesSampleRate: 0.1 });
  }
  const app = await NestFactory.create(AppModule);
  app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: { policy: "cross-origin" } }));
  app.use(cookieParser());
  app.getHttpAdapter().getInstance().set("trust proxy", 1);
  app.enableCors({ origin: process.env.WEB_ORIGIN || "http://localhost:3000", credentials: true });
  app.setGlobalPrefix("api/v1", { exclude: ["health"] });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  // API docs describe every route, so they are only served outside production.
  if (process.env.NODE_ENV !== "production") {
    const swagger = new DocumentBuilder()
      .setTitle("Lakshmi Enterprises API")
      .setDescription(
        "B2B quartz and industrial mineral trading platform. Browser clients use httpOnly cookies. Scripts may send a bearer access token.",
      )
      .setVersion("1.0")
      .addBearerAuth()
      .addCookieAuth("le_access")
      .build();
    SwaggerModule.setup("api/docs", app, SwaggerModule.createDocument(app, swagger));
  }
  app.get(StorageService).logDriver();
  const port = Number(process.env.API_PORT || 4000);
  await app.listen(port);
}

void bootstrap();
