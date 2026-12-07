import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ClubsService {
  constructor(private readonly prisma: PrismaService) {}

  private accessibleWhere(userId: string): Prisma.ClubWhereInput {
    return {
      deletedAt: null,
      OR: [
        { admins: { some: { userId } } },
        { members: { some: { userId, deletedAt: null } } },
        { roleAssignments: { some: { userId, deletedAt: null } } },
      ],
    };
  }

  list(userId: string) {
    return this.prisma.club.findMany({
      where: this.accessibleWhere(userId),
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: {
            members: { where: { deletedAt: null } },
            divisions: { where: { deletedAt: null } },
          },
        },
      },
    });
  }

  async create(userId: string, name: string) {
    return this.prisma.club.create({
      data: {
        name,
        admins: { create: { userId } },
      },
      include: {
        _count: {
          select: {
            members: { where: { deletedAt: null } },
            divisions: { where: { deletedAt: null } },
          },
        },
      },
    });
  }

  async get(userId: string, clubId: string) {
    const club = await this.prisma.club.findFirst({
      where: { id: clubId, ...this.accessibleWhere(userId) },
      include: {
        divisions: {
          where: { deletedAt: null },
          orderBy: { name: 'asc' },
          include: {
            teams: {
              where: { deletedAt: null },
              orderBy: { name: 'asc' },
              include: {
                _count: {
                  select: { memberships: { where: { deletedAt: null } } },
                },
              },
            },
            _count: {
              select: { memberships: { where: { deletedAt: null } } },
            },
          },
        },
        members: {
          where: { deletedAt: null },
          orderBy: [{ lastName: 'asc' }, { firstName: 'asc' }],
          select: {
            id: true,
            firstName: true,
            lastName: true,
            birthDate: true,
            email: true,
            status: true,
          },
        },
      },
    });
    if (!club) throw new NotFoundException('CLUB_NOT_FOUND');
    return club;
  }

  async getDivision(clubId: string, divisionId: string) {
    const division = await this.prisma.division.findFirst({
      where: { id: divisionId, clubId, deletedAt: null },
      include: {
        teams: {
          where: { deletedAt: null },
          orderBy: { name: 'asc' },
          include: {
            _count: {
              select: { memberships: { where: { deletedAt: null } } },
            },
          },
        },
        memberships: {
          where: { deletedAt: null },
          orderBy: [{ member: { lastName: 'asc' } }, { member: { firstName: 'asc' } }],
          include: {
            member: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                birthDate: true,
                email: true,
                status: true,
              },
            },
            function: { select: { id: true, name: true } },
          },
        },
      },
    });
    if (!division) throw new NotFoundException('DIVISION_NOT_FOUND');
    return division;
  }

  async getTeam(clubId: string, divisionId: string, teamId: string) {
    const team = await this.prisma.team.findFirst({
      where: {
        id: teamId,
        divisionId,
        deletedAt: null,
        division: { clubId, deletedAt: null },
      },
      include: {
        division: { select: { id: true, name: true } },
        memberships: {
          where: { deletedAt: null },
          orderBy: [{ member: { lastName: 'asc' } }, { member: { firstName: 'asc' } }],
          include: {
            member: {
              select: {
                id: true,
                firstName: true,
                lastName: true,
                birthDate: true,
                email: true,
                status: true,
              },
            },
            function: { select: { id: true, name: true } },
          },
        },
      },
    });
    if (!team) throw new NotFoundException('TEAM_NOT_FOUND');
    return team;
  }

  async getMember(clubId: string, memberId: string) {
    const member = await this.prisma.member.findFirst({
      where: { id: memberId, clubId, deletedAt: null },
      include: {
        function: { select: { id: true, name: true } },
        divisionMemberships: {
          where: { deletedAt: null },
          include: {
            division: { select: { id: true, name: true } },
            function: { select: { id: true, name: true } },
          },
        },
        teamMemberships: {
          where: { deletedAt: null },
          include: {
            team: {
              select: {
                id: true,
                name: true,
                divisionId: true,
                division: { select: { id: true, name: true } },
              },
            },
            function: { select: { id: true, name: true } },
          },
        },
      },
    });
    if (!member) throw new NotFoundException('MEMBER_NOT_FOUND');
    return member;
  }
}
