import { createParamDecorator, ExecutionContext, SetMetadata } from "@nestjs/common";
import { AuthUser } from "./auth-user";

export const IS_PUBLIC = "isPublic";
export const PERMISSIONS_KEY = "permissions";
export const ANY_PERMISSIONS = "anyPermissions";
export const ALLOW_PENDING = "allowPending";

export const Public = () => SetMetadata(IS_PUBLIC, true);
export const Permissions = (...permissions: string[]) => SetMetadata(PERMISSIONS_KEY, permissions);
export const AnyPermissions = (...permissions: string[]) => SetMetadata(ANY_PERMISSIONS, permissions);
export const AllowPending = () => SetMetadata(ALLOW_PENDING, true);

export const CurrentUser = createParamDecorator((_data: unknown, ctx: ExecutionContext): AuthUser => {
  return ctx.switchToHttp().getRequest().user as AuthUser;
});
