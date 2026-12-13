import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { AuthGuard } from "@nestjs/passport";
import { ALLOW_PENDING, ANY_PERMISSIONS, IS_PUBLIC, PERMISSIONS_KEY } from "./decorators";
import { AuthUser } from "./auth-user";

@Injectable()
export class JwtAuthGuard extends AuthGuard("jwt") {
  constructor(private readonly reflector: Reflector) {
    super();
  }

  canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [context.getHandler(), context.getClass()]);
    const request = context
      .switchToHttp()
      .getRequest<{ headers: Record<string, string | undefined>; cookies?: Record<string, string> }>();
    const hasAuth = Boolean(request.cookies?.le_access || request.headers?.authorization);
    if (isPublic && !hasAuth) return true;
    return super.canActivate(context);
  }

  handleRequest<TUser = AuthUser>(err: unknown, user: TUser, _info: unknown, context: ExecutionContext): TUser {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [context.getHandler(), context.getClass()]);
    if (user) return user;
    if (isPublic) return null as TUser;
    throw err instanceof Error ? err : new UnauthorizedException("Sign in is required");
  }
}

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext) {
    const required = this.reflector.getAllAndOverride<string[]>(PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    const anyOf = this.reflector.getAllAndOverride<string[]>(ANY_PERMISSIONS, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!required?.length && !anyOf?.length) return true;
    const request = context.switchToHttp().getRequest<{ user?: AuthUser }>();
    const user = request.user;
    if (!user) throw new UnauthorizedException("Sign in is required");
    const allowPending = this.reflector.getAllAndOverride<boolean>(ALLOW_PENDING, [
      context.getHandler(),
      context.getClass(),
    ]);
    const allowedStatuses = allowPending ? ["ACTIVE", "PENDING_APPROVAL"] : ["ACTIVE"];
    if (!allowedStatuses.includes(user.status)) {
      throw new ForbiddenException("This account is not active yet");
    }
    const isSuper = user.roles.includes("SUPER_ADMIN");
    if (anyOf?.length) {
      const portalOk =
        (anyOf.includes("buyer.portal") && user.permissions.includes("buyer.portal") && user.companyType === "BUYER") ||
        (anyOf.includes("supplier.portal") &&
          user.permissions.includes("supplier.portal") &&
          user.companyType === "SUPPLIER");
      const otherOk = anyOf.some(
        (permission) =>
          permission !== "buyer.portal" && permission !== "supplier.portal" && user.permissions.includes(permission),
      );
      if (!isSuper && !portalOk && !otherOk) throw new ForbiddenException("You do not have permission for this action");
      return true;
    }
    if (required.includes("buyer.portal") && user.companyType !== "BUYER") {
      throw new ForbiddenException("Buyer access is required");
    }
    if (required.includes("supplier.portal") && user.companyType !== "SUPPLIER") {
      throw new ForbiddenException("Supplier access is required");
    }
    if (!isSuper && !required.every((permission) => user.permissions.includes(permission))) {
      throw new ForbiddenException("You do not have permission for this action");
    }
    return true;
  }
}
