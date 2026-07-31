import { PrismaClient, AuthProvider, UserStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const permissions = [
    { resource: 'users', action: 'read' },
    { resource: 'users', action: 'write' },
    { resource: 'users', action: 'delete' },
    { resource: 'emails', action: 'read' },
    { resource: 'emails', action: 'write' },
    { resource: 'emails', action: 'delete' },
    { resource: 'emails', action: 'send' },
    { resource: 'admin', action: 'read' },
    { resource: 'admin', action: 'write' },
    { resource: 'teams', action: 'read' },
    { resource: 'teams', action: 'write' },
    { resource: 'ai', action: 'use' },
  ];

  for (const perm of permissions) {
    await prisma.permission.upsert({
      where: { resource_action: { resource: perm.resource, action: perm.action } },
      update: {},
      create: perm,
    });
  }

  const org = await prisma.organization.upsert({
    where: { slug: 'mailsphere' },
    update: {},
    create: {
      name: 'MailSphere',
      slug: 'mailsphere',
      plan: 'enterprise',
    },
  });

  const adminRole = await prisma.role.upsert({
    where: { organizationId_slug: { organizationId: org.id, slug: 'admin' } },
    update: {},
    create: {
      organizationId: org.id,
      name: 'Administrator',
      slug: 'admin',
      description: 'Full system access',
      isSystem: true,
    },
  });

  const userRole = await prisma.role.upsert({
    where: { organizationId_slug: { organizationId: org.id, slug: 'user' } },
    update: {},
    create: {
      organizationId: org.id,
      name: 'User',
      slug: 'user',
      description: 'Standard user access',
      isSystem: true,
    },
  });

  const allPermissions = await prisma.permission.findMany();
  for (const perm of allPermissions) {
    await prisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId: adminRole.id, permissionId: perm.id } },
      update: {},
      create: { roleId: adminRole.id, permissionId: perm.id },
    });
  }

  const userPerms = allPermissions.filter(
    (p) => !p.resource.startsWith('admin') || p.action === 'read',
  );
  for (const perm of userPerms) {
    await prisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId: userRole.id, permissionId: perm.id } },
      update: {},
      create: { roleId: userRole.id, permissionId: perm.id },
    });
  }

  const passwordHash = await bcrypt.hash('MailSphere123!', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@mailsphere.ai' },
    update: {},
    create: {
      organizationId: org.id,
      email: 'admin@mailsphere.ai',
      emailVerified: true,
      passwordHash,
      firstName: 'Admin',
      lastName: 'User',
      displayName: 'Admin User',
      status: UserStatus.ACTIVE,
      authProvider: AuthProvider.LOCAL,
    },
  });

  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: admin.id, roleId: adminRole.id } },
    update: {},
    create: { userId: admin.id, roleId: adminRole.id },
  });

  const demoPasswordHash = await bcrypt.hash('Demo1234!', 12);
  const demo = await prisma.user.upsert({
    where: { email: 'demo@mailsphere.ai' },
    update: {},
    create: {
      organizationId: org.id,
      email: 'demo@mailsphere.ai',
      emailVerified: true,
      passwordHash: demoPasswordHash,
      firstName: 'Demo',
      lastName: 'User',
      displayName: 'Demo User',
      status: UserStatus.ACTIVE,
      authProvider: AuthProvider.LOCAL,
    },
  });

  await prisma.userRole.upsert({
    where: { userId_roleId: { userId: demo.id, roleId: userRole.id } },
    update: {},
    create: { userId: demo.id, roleId: userRole.id },
  });

  console.log('Seed complete:');
  console.log('  admin@mailsphere.ai / MailSphere123!');
  console.log('  demo@mailsphere.ai / Demo1234!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
