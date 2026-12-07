import { resolve } from 'node:path';
import { config as loadEnv } from 'dotenv';
import { hash } from 'bcrypt';
import { PrismaClient } from '@prisma/client';
import { ROLE_TEMPLATES } from '@vm/shared';

loadEnv({ path: resolve(process.cwd(), '../../.env') });
loadEnv({ path: resolve(process.cwd(), '.env') });

const prisma = new PrismaClient();

const ADMIN_EMAIL = 'admin';
const ADMIN_PASSWORD = 'admin';

async function seedRoleTemplates() {
  for (const template of ROLE_TEMPLATES) {
    const existing = await prisma.roleTemplate.upsert({
      where: { key: template.key },
      create: {
        key: template.key,
        name: template.name,
        permissions: {
          create: template.permissions.map((permission) => ({ permission })),
        },
      },
      update: { name: template.name },
      include: { permissions: true },
    });

    const wanted = new Set(template.permissions);
    const current = new Set(existing.permissions.map((p) => p.permission));

    const toCreate = template.permissions.filter((p) => !current.has(p));
    const toDelete = existing.permissions
      .filter((p) => !wanted.has(p.permission as (typeof template.permissions)[number]))
      .map((p) => p.permission);

    if (toCreate.length > 0) {
      await prisma.roleTemplatePermission.createMany({
        data: toCreate.map((permission) => ({ templateId: existing.id, permission })),
        skipDuplicates: true,
      });
    }

    if (toDelete.length > 0) {
      await prisma.roleTemplatePermission.deleteMany({
        where: { templateId: existing.id, permission: { in: toDelete } },
      });
    }
  }
}

async function seedAdminUser() {
  const passwordHash = await hash(ADMIN_PASSWORD, 10);
  const user = await prisma.user.upsert({
    where: { email: ADMIN_EMAIL },
    create: {
      email: ADMIN_EMAIL,
      passwordHash,
      locale: 'de',
    },
    update: {
      passwordHash,
      deletedAt: null,
    },
  });
  return user;
}

const SAMPLE_CLUB_NAME = 'Beispielverein Musterstadt';
const SAMPLE_DIVISION_NAME = 'Handball';
const SAMPLE_TEAM_NAME = 'Männer 1';

const SAMPLE_MEMBERS = [
  { firstName: 'Anna', lastName: 'Schmidt', birthDate: '1998-03-12', email: 'anna.schmidt@example.com' },
  { firstName: 'Ben', lastName: 'Meier', birthDate: '1995-07-21', email: 'ben.meier@example.com' },
  { firstName: 'Clara', lastName: 'Weber', birthDate: '2008-11-04', email: null },
  { firstName: 'David', lastName: 'Fischer', birthDate: '2001-01-30', email: 'david.fischer@example.com' },
] as const;

async function seedSampleClub(adminUserId: string) {
  let club = await prisma.club.findFirst({
    where: { name: SAMPLE_CLUB_NAME, deletedAt: null },
  });
  if (!club) {
    club = await prisma.club.create({
      data: { name: SAMPLE_CLUB_NAME, minorAccountAge: 12 },
    });
  }

  await prisma.clubAdmin.upsert({
    where: { clubId_userId: { clubId: club.id, userId: adminUserId } },
    create: { clubId: club.id, userId: adminUserId },
    update: {},
  });

  let division = await prisma.division.findFirst({
    where: { clubId: club.id, name: SAMPLE_DIVISION_NAME, deletedAt: null },
  });
  if (!division) {
    division = await prisma.division.create({
      data: { clubId: club.id, name: SAMPLE_DIVISION_NAME },
    });
  }

  let team = await prisma.team.findFirst({
    where: { divisionId: division.id, name: SAMPLE_TEAM_NAME, deletedAt: null },
  });
  if (!team) {
    team = await prisma.team.create({
      data: {
        divisionId: division.id,
        name: SAMPLE_TEAM_NAME,
        birthYearFrom: 1985,
        birthYearTo: 2005,
      },
    });
  }

  const members = [];
  for (const sample of SAMPLE_MEMBERS) {
    let member = await prisma.member.findFirst({
      where: {
        clubId: club.id,
        firstName: sample.firstName,
        lastName: sample.lastName,
        deletedAt: null,
      },
    });
    if (!member) {
      member = await prisma.member.create({
        data: {
          clubId: club.id,
          firstName: sample.firstName,
          lastName: sample.lastName,
          birthDate: new Date(sample.birthDate),
          email: sample.email,
          status: 'ACTIVE',
        },
      });
    }

    const divisionMembership = await prisma.divisionMembership.findFirst({
      where: { divisionId: division.id, memberId: member.id, deletedAt: null },
    });
    if (!divisionMembership) {
      await prisma.divisionMembership.create({
        data: {
          divisionId: division.id,
          memberId: member.id,
          status: 'ACTIVE',
        },
      });
    }

    const teamMembership = await prisma.teamMembership.findFirst({
      where: { teamId: team.id, memberId: member.id, deletedAt: null },
    });
    if (!teamMembership) {
      await prisma.teamMembership.create({
        data: { teamId: team.id, memberId: member.id },
      });
    }

    members.push(member);
  }

  return { club, division, team, members };
}

async function main() {
  await seedRoleTemplates();
  const admin = await seedAdminUser();
  const sample = await seedSampleClub(admin.id);
  console.log(`Seeded role templates (${ROLE_TEMPLATES.length})`);
  console.log(`Seeded admin user: ${admin.email} (id=${admin.id})`);
  console.log(`Seeded club: ${sample.club.name} (id=${sample.club.id})`);
  console.log(`Seeded division: ${sample.division.name} (id=${sample.division.id})`);
  console.log(`Seeded team: ${sample.team.name} (id=${sample.team.id})`);
  console.log(`Seeded members: ${sample.members.length}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
