import { Injectable } from '@nestjs/common';
import { AccessContext, Permission, can as canShared, AccessTarget } from '@vm/shared';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AccessService {
  constructor(private readonly prisma: PrismaService) {}

  async buildContext(userId: string, clubId: string): Promise<AccessContext> {
    const [admin, assignments] = await Promise.all([
      this.prisma.clubAdmin.findUnique({ where: { clubId_userId: { clubId, userId } } }),
      this.prisma.roleAssignment.findMany({
        where: { userId, clubId, deletedAt: null, role: { deletedAt: null } },
        include: { role: { include: { permissions: true } } },
      }),
    ]);

    return {
      isClubAdmin: !!admin,
      assignments: assignments.map((a) => ({
        scope: a.scope,
        divisionId: a.divisionId,
        teamId: a.teamId,
        permissions: a.role.permissions.map((p) => p.permission as Permission),
      })),
    };
  }

  async can(userId: string, clubId: string, permission: Permission, target: AccessTarget = {}) {
    return canShared(await this.buildContext(userId, clubId), permission, target);
  }
}
