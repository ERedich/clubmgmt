import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Permission } from '@vm/shared';
import { AccessService } from './access.service';
import { PERMISSION_KEY } from './require-permission.decorator';

// Erwartet: request.user.id (Auth folgt in Phase 2) und Route-Param :clubId.
// Optional: :divisionId und :teamId (Team-Ziele brauchen beide).
@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly access: AccessService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const permission = this.reflector.get<Permission | undefined>(PERMISSION_KEY, context.getHandler());
    if (!permission) return true;

    const req = context.switchToHttp().getRequest();
    const userId: string | undefined = req.user?.id;
    const { clubId, divisionId, teamId } = req.params ?? {};
    if (!userId || !clubId) throw new ForbiddenException('FORBIDDEN');

    const ok = await this.access.can(userId, clubId, permission, { divisionId, teamId });
    if (!ok) throw new ForbiddenException('FORBIDDEN');
    return true;
  }
}
