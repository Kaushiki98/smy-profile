import { Body, Controller, Get, Post, Req, Res } from "@nestjs/common";
import { ApiTags } from "@nestjs/swagger";
import { Request, Response } from "express";
import { CurrentUser, Public } from "../common/decorators";
import { AuthUser } from "../common/auth-user";
import { readCookie } from "../common/crypto.util";
import { AuthService } from "./auth.service";
import {
  ChangePasswordDto,
  EmailTokenDto,
  EnableMfaDto,
  ForgotDto,
  LoginDto,
  MfaDto,
  RegisterBuyerDto,
  RegisterSupplierDto,
  ResetDto,
} from "./dto";

@ApiTags("auth")
@Controller("auth")
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Public()
  @Post("register/buyer")
  registerBuyer(@Body() dto: RegisterBuyerDto) {
    return this.auth.registerBuyer(dto);
  }

  @Public()
  @Post("register/supplier")
  registerSupplier(@Body() dto: RegisterSupplierDto) {
    return this.auth.registerSupplier(dto);
  }

  @Public()
  @Post("login")
  async login(@Body() dto: LoginDto, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const result = await this.auth.login(dto.email, dto.password, { ip: req.ip, userAgent: req.header("user-agent") });
    if (result.mfaRequired) return result;
    this.auth.attachCookies(res, result);
    return result;
  }

  @Public()
  @Post("mfa/verify")
  async verifyMfa(@Body() dto: MfaDto, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const result = await this.auth.verifyMfa(dto, { ip: req.ip, userAgent: req.header("user-agent") });
    this.auth.attachCookies(res, result);
    return result;
  }

  @Public()
  @Post("refresh")
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
    @Body() body: { refreshToken?: string },
  ) {
    const token = body.refreshToken || req.cookies?.le_refresh || readCookie(req.header("cookie"), "le_refresh");
    const result = await this.auth.refresh(token, { ip: req.ip, userAgent: req.header("user-agent") });
    this.auth.attachCookies(res, result);
    return result;
  }

  @Public()
  @Post("logout")
  async logout(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
    @Body() body: { refreshToken?: string },
  ) {
    const token = body.refreshToken || req.cookies?.le_refresh || readCookie(req.header("cookie"), "le_refresh");
    this.auth.clearCookies(res);
    return this.auth.logout(token);
  }

  @Public()
  @Post("verify-email")
  verifyEmail(@Body() dto: EmailTokenDto) {
    return this.auth.verifyEmail(dto.token);
  }

  @Public()
  @Post("forgot-password")
  forgot(@Body() dto: ForgotDto) {
    return this.auth.forgot(dto.email);
  }

  @Public()
  @Post("reset-password")
  reset(@Body() dto: ResetDto) {
    return this.auth.reset(dto);
  }

  @Get("me")
  me(@CurrentUser() user: AuthUser) {
    return user;
  }

  @Post("change-password")
  changePassword(@CurrentUser() user: AuthUser, @Body() dto: ChangePasswordDto) {
    return this.auth.changePassword(user.id, dto);
  }

  @Post("mfa/setup")
  setup(@CurrentUser() user: AuthUser) {
    return this.auth.setupMfa(user.id);
  }

  @Post("mfa/enable")
  enable(@CurrentUser() user: AuthUser, @Body() dto: EnableMfaDto) {
    return this.auth.enableMfa(user.id, dto);
  }
}
