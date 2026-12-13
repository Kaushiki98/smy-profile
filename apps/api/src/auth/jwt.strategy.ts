import { Injectable, UnauthorizedException } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { Request } from "express";
import { ExtractJwt, Strategy } from "passport-jwt";
import { AuthUser } from "../common/auth-user";
import { readCookie } from "../common/crypto.util";
import { PrismaService } from "../prisma/prisma.service";

type AccessPayload = { sub: string; purpose?: string; tv?: number };

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly prisma: PrismaService) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (req: Request) => req?.cookies?.le_access || readCookie(req?.headers?.cookie, "le_access"),
        ExtractJwt.fromAuthHeaderAsBearerToken(),
      ]),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_ACCESS_SECRET || "development-only-access-secret",
    });
  }

  async validate(payload: AccessPayload): Promise<AuthUser> {
    if (!payload?.sub || payload.purpose === "mfa") throw new UnauthorizedException("Sign in is required");
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      include: {
        company: true,
        roles: { include: { role: { include: { permissions: { include: { permission: true } } } } } },
      },
    });
    if (!user || user.deletedAt || user.tokenVersion !== (payload.tv ?? 0)) {
      throw new UnauthorizedException("Sign in is required");
    }
    return {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      status: user.status,
      companyId: user.companyId,
      companyStatus: user.company?.status ?? null,
      companyType: user.company?.type ?? null,
      isDemonstration: user.company?.isDemonstration ?? false,
      roles: user.roles.map((item) => item.role.name),
      permissions: [
        ...new Set(user.roles.flatMap((item) => item.role.permissions.map((entry) => entry.permission.key))),
      ],
    };
  }
}
