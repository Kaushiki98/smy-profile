import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import { User } from "@prisma/client";
import bcrypt from "bcryptjs";
import { Response } from "express";
import { authenticator } from "otplib";
import { AuditService } from "../common/audit.service";
import { decryptString, durationMs, encryptString, randomToken, sha256 } from "../common/crypto.util";
import { NotifyService } from "../common/notify.service";
import { MailService } from "../integrations/mail.service";
import { PrismaService } from "../prisma/prisma.service";
import { ChangePasswordDto, EnableMfaDto, MfaDto, RegisterBuyerDto, RegisterSupplierDto, ResetDto } from "./dto";

authenticator.options = { window: 1 };

@Injectable()
export class AuthService {
  private readonly accessTtl = process.env.JWT_ACCESS_TTL || "15m";
  private readonly refreshTtl = process.env.JWT_REFRESH_TTL || "7d";

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly audit: AuditService,
    private readonly notify: NotifyService,
    private readonly mail: MailService,
  ) {}

  async registerBuyer(dto: RegisterBuyerDto) {
    const user = await this.createAccount({
      email: dto.email,
      password: dto.password,
      fullName: dto.fullName,
      phone: dto.phone,
      role: "BUYER",
      company: {
        legalName: dto.companyName,
        type: "BUYER",
        country: dto.country,
        gstin: dto.gstin || null,
        registrationNumber: dto.registrationNumber || null,
        businessType: dto.businessType,
      },
      address: { line1: dto.businessAddress, city: dto.city, state: dto.state, country: dto.country },
      profile: { kind: "buyer", businessType: dto.businessType, contactPerson: dto.fullName },
    });
    await this.notify.staff("New buyer registration", `${dto.companyName} asked for a buyer account.`, "/admin/buyers");
    return user;
  }

  async registerSupplier(dto: RegisterSupplierDto) {
    const user = await this.createAccount({
      email: dto.email,
      password: dto.password,
      fullName: dto.supplierName,
      phone: dto.phone,
      role: "SUPPLIER",
      company: {
        legalName: dto.companyName,
        type: "SUPPLIER",
        country: dto.country,
        gstin: dto.gstin,
        pan: dto.pan || null,
        registrationNumber: dto.registrationNumber || null,
        businessType: dto.businessCategory,
      },
      address: { line1: dto.address, district: dto.district, state: dto.state, country: dto.country },
      profile: {
        kind: "supplier",
        contactPerson: dto.contactPerson,
        businessCategory: dto.businessCategory,
        materialSourcingLocation: dto.materialSourcingLocation,
        district: dto.district,
      },
    });
    await this.notify.staff(
      "New supplier registration",
      `${dto.companyName} asked for a supplier account.`,
      "/admin/suppliers",
    );
    return user;
  }

  async login(email: string, password: string, meta: { ip?: string; userAgent?: string }) {
    const user = await this.prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    const valid = user ? await bcrypt.compare(password, user.passwordHash) : false;
    if (!user || user.deletedAt || !valid) throw new UnauthorizedException("Invalid email or password");
    if (user.status === "SUSPENDED" || user.status === "REJECTED")
      throw new ForbiddenException("This account cannot sign in");
    if (user.status === "PENDING_VERIFICATION") throw new ForbiddenException("Verify your email before signing in");
    if (user.mfaEnabled) {
      const mfaToken = await this.jwt.signAsync(
        { sub: user.id, purpose: "mfa" },
        { secret: this.secret(), expiresIn: "5m" },
      );
      return { mfaRequired: true as const, mfaToken };
    }
    return this.issueSession(user, meta);
  }

  async verifyMfa(dto: MfaDto, meta: { ip?: string; userAgent?: string }) {
    let payload: { sub?: string; purpose?: string };
    try {
      payload = await this.jwt.verifyAsync(dto.mfaToken, { secret: this.secret() });
    } catch {
      throw new UnauthorizedException("The verification step expired. Sign in again.");
    }
    if (payload.purpose !== "mfa" || !payload.sub)
      throw new UnauthorizedException("The verification step expired. Sign in again.");
    const user = await this.prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user?.mfaEnabled || !user.mfaSecret)
      throw new UnauthorizedException("Multi-factor authentication is not active");
    const secret = decryptString(user.mfaSecret);
    if (!authenticator.verify({ token: dto.code, secret })) throw new UnauthorizedException("That code is not valid");
    return this.issueSession(user, meta);
  }

  async refresh(refreshToken: string | null, meta: { ip?: string; userAgent?: string }) {
    if (!refreshToken) throw new UnauthorizedException("Sign in is required");
    const session = await this.prisma.session.findFirst({
      where: { refreshTokenHash: sha256(refreshToken), revokedAt: null, expiresAt: { gt: new Date() } },
      include: { user: true },
    });
    if (!session || session.user.deletedAt) throw new UnauthorizedException("Sign in is required");
    await this.prisma.session.update({ where: { id: session.id }, data: { revokedAt: new Date() } });
    return this.issueSession(session.user, meta);
  }

  async logout(refreshToken: string | null) {
    if (!refreshToken) return { ok: true };
    await this.prisma.session.updateMany({
      where: { refreshTokenHash: sha256(refreshToken), revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return { ok: true };
  }

  async verifyEmail(token: string) {
    const record = await this.consumeToken(token, "EMAIL_VERIFY");
    const user = await this.prisma.user.findUnique({ where: { id: record.userId }, include: { company: true } });
    if (!user) throw new BadRequestException("This verification link is not valid");
    const nextStatus = user.company?.status === "APPROVED" ? "ACTIVE" : "PENDING_APPROVAL";
    await this.prisma.user.update({
      where: { id: user.id },
      data: { emailVerifiedAt: new Date(), status: user.status === "SUSPENDED" ? user.status : nextStatus },
    });
    await this.audit.log(user.id, "auth.email_verified", "user", user.id);
    return { ok: true, status: nextStatus };
  }

  async forgot(email: string) {
    const user = await this.prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (user && !user.deletedAt) {
      const preview = await this.issueToken(user.id, "PASSWORD_RESET", "/reset-password");
      await this.mail.send(
        user.email,
        "Reset your Lakshmi Enterprises password",
        `Use this link within one hour to choose a new password:\n${preview.url}`,
      );
      return { ok: true, devResetUrl: this.devUrl(preview.url) };
    }
    return { ok: true };
  }

  async reset(dto: ResetDto) {
    const record = await this.consumeToken(dto.token, "PASSWORD_RESET");
    await this.prisma.user.update({
      where: { id: record.userId },
      data: { passwordHash: await bcrypt.hash(dto.password, 12), tokenVersion: { increment: 1 } },
    });
    await this.prisma.session.updateMany({
      where: { userId: record.userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    await this.audit.log(record.userId, "auth.password_reset", "user", record.userId);
    return { ok: true };
  }

  async changePassword(userId: string, dto: ChangePasswordDto) {
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });
    if (!(await bcrypt.compare(dto.currentPassword, user.passwordHash)))
      throw new UnauthorizedException("Current password is incorrect");
    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash: await bcrypt.hash(dto.newPassword, 12), tokenVersion: { increment: 1 } },
    });
    await this.prisma.session.updateMany({ where: { userId, revokedAt: null }, data: { revokedAt: new Date() } });
    await this.audit.log(userId, "auth.password_changed", "user", userId);
    return { ok: true };
  }

  async setupMfa(userId: string) {
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });
    const staff = await this.prisma.userRole.findFirst({
      where: { userId, role: { name: { in: ["SUPER_ADMIN", "ADMIN", "SALES", "PROCUREMENT", "FINANCE"] } } },
    });
    if (!staff) throw new ForbiddenException("Multi-factor authentication is available for staff accounts");
    const secret = authenticator.generateSecret();
    await this.prisma.user.update({
      where: { id: userId },
      data: { mfaSecret: encryptString(secret), mfaEnabled: false },
    });
    const otpauthUrl = authenticator.keyuri(user.email, "Lakshmi Enterprises", secret);
    return { otpauthUrl, secret };
  }

  async enableMfa(userId: string, dto: EnableMfaDto) {
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId } });
    if (!user.mfaSecret) throw new BadRequestException("Start multi-factor setup first");
    const secret = decryptString(user.mfaSecret);
    if (!authenticator.verify({ token: dto.code, secret })) throw new BadRequestException("That code is not valid");
    await this.prisma.user.update({ where: { id: userId }, data: { mfaEnabled: true } });
    await this.audit.log(userId, "auth.mfa_enabled", "user", userId);
    return { ok: true };
  }

  attachCookies(res: Response, tokens: { accessToken: string; refreshToken: string }) {
    const secure = process.env.NODE_ENV === "production";
    res.cookie("le_access", tokens.accessToken, {
      httpOnly: true,
      sameSite: "lax",
      secure,
      path: "/",
      maxAge: durationMs(this.accessTtl, 900000),
    });
    res.cookie("le_refresh", tokens.refreshToken, {
      httpOnly: true,
      sameSite: "lax",
      secure,
      path: "/",
      maxAge: durationMs(this.refreshTtl, 604800000),
    });
  }

  clearCookies(res: Response) {
    res.clearCookie("le_access", { path: "/" });
    res.clearCookie("le_refresh", { path: "/" });
  }

  private async createAccount(input: {
    email: string;
    password: string;
    fullName: string;
    phone: string;
    role: "BUYER" | "SUPPLIER";
    company: {
      legalName: string;
      type: "BUYER" | "SUPPLIER";
      country: string;
      gstin: string | null;
      pan?: string | null;
      registrationNumber: string | null;
      businessType: string;
    };
    address: { line1: string; city?: string; state?: string; district?: string; country: string };
    profile: {
      kind: "buyer" | "supplier";
      businessType?: string;
      contactPerson: string;
      businessCategory?: string;
      materialSourcingLocation?: string;
      district?: string;
    };
  }) {
    const email = input.email.toLowerCase();
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) throw new ConflictException("An account with this email already exists");
    const role = await this.prisma.role.findUnique({ where: { name: input.role } });
    if (!role) throw new BadRequestException("Registration is not available until roles are seeded");
    const passwordHash = await bcrypt.hash(input.password, 12);
    const user = await this.prisma.$transaction(async (tx) => {
      const company = await tx.company.create({ data: { ...input.company, status: "PENDING" } });
      const created = await tx.user.create({
        data: {
          email,
          passwordHash,
          fullName: input.fullName,
          phone: input.phone,
          status: "PENDING_VERIFICATION",
          companyId: company.id,
        },
      });
      if (input.profile.kind === "buyer") {
        await tx.buyerProfile.create({
          data: { companyId: company.id, primaryUserId: created.id, businessType: input.profile.businessType },
        });
      } else {
        await tx.supplierProfile.create({
          data: {
            companyId: company.id,
            primaryUserId: created.id,
            contactPerson: input.profile.contactPerson,
            businessCategory: input.profile.businessCategory,
            materialSourcingLocation: input.profile.materialSourcingLocation,
            district: input.profile.district,
          },
        });
      }
      await tx.address.create({
        data: { companyId: company.id, label: "Registered", isPrimary: true, ...input.address },
      });
      await tx.contact.create({
        data: {
          companyId: company.id,
          name: input.profile.contactPerson,
          email,
          phone: input.phone,
          title: "Primary",
          isPrimary: true,
        },
      });
      await tx.userRole.create({ data: { userId: created.id, roleId: role.id } });
      return created;
    });
    const preview = await this.issueToken(user.id, "EMAIL_VERIFY", "/verify-email");
    await this.mail.send(
      email,
      "Verify your Lakshmi Enterprises email",
      `Confirm your email to continue registration:\n${preview.url}`,
    );
    await this.audit.log(user.id, `${input.role.toLowerCase()}.registered`, "user", user.id);
    return { id: user.id, status: user.status, devVerificationUrl: this.devUrl(preview.url) };
  }

  private async issueSession(user: User, meta: { ip?: string; userAgent?: string }) {
    const profile = await this.prisma.user.findUniqueOrThrow({
      where: { id: user.id },
      include: { company: true, roles: { include: { role: true } } },
    });
    const roles = profile.roles.map((item) => item.role.name);
    const refreshToken = randomToken(48);
    const accessToken = await this.jwt.signAsync(
      { sub: user.id, tv: user.tokenVersion, purpose: "access", roles },
      { secret: this.secret(), expiresIn: Math.floor(durationMs(this.accessTtl, 900000) / 1000) },
    );
    await this.prisma.session.create({
      data: {
        userId: user.id,
        refreshTokenHash: sha256(refreshToken),
        expiresAt: new Date(Date.now() + durationMs(this.refreshTtl, 604800000)),
        ip: meta.ip,
        userAgent: meta.userAgent?.slice(0, 300),
      },
    });
    return {
      mfaRequired: false as const,
      accessToken,
      refreshToken,
      user: {
        id: profile.id,
        email: profile.email,
        fullName: profile.fullName,
        status: profile.status,
        companyId: profile.companyId,
        companyName: profile.company?.legalName ?? null,
        companyStatus: profile.company?.status ?? null,
        companyType: profile.company?.type ?? null,
        roles,
        mfaEnabled: profile.mfaEnabled,
      },
    };
  }

  private async issueToken(userId: string, purpose: "EMAIL_VERIFY" | "PASSWORD_RESET", pathName: string) {
    const token = randomToken(32);
    await this.prisma.authToken.create({
      data: {
        userId,
        purpose,
        tokenHash: sha256(token),
        expiresAt: new Date(Date.now() + (purpose === "EMAIL_VERIFY" ? 1000 * 60 * 60 * 24 : 1000 * 60 * 60)),
      },
    });
    const url = `${process.env.WEB_ORIGIN || "http://localhost:3000"}${pathName}?token=${token}`;
    return { token, url };
  }

  private async consumeToken(token: string, purpose: string) {
    const record = await this.prisma.authToken.findFirst({
      where: { tokenHash: sha256(token), purpose, usedAt: null, expiresAt: { gt: new Date() } },
    });
    if (!record) throw new BadRequestException("This link is invalid or has expired");
    await this.prisma.authToken.update({ where: { id: record.id }, data: { usedAt: new Date() } });
    return record;
  }

  private secret() {
    return process.env.JWT_ACCESS_SECRET || "development-only-access-secret";
  }

  private devUrl(url: string) {
    return process.env.NODE_ENV === "production" ? undefined : url;
  }
}
