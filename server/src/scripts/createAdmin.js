import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { createUsersRepository } from '../repositories/users.repository.js';
import { createAuthService } from '../services/auth.service.js';

function parseArgs(argv) {
  const flags = {};
  for (const token of argv) {
    if (!token.startsWith('--')) continue;
    const idx = token.indexOf('=');
    if (idx !== -1) {
      flags[token.slice(2, idx)] = token.slice(idx + 1);
    }
  }
  return flags;
}

async function main() {
  const flags = parseArgs(process.argv.slice(2));
  const email = flags.email;
  const password = flags.password;
  const displayName = flags.name || 'Platform Admin';
  const role = flags.role || 'admin';

  if (!email || !password) {
    throw new Error(
      'Usage: node src/scripts/createAdmin.js --email=admin@example.com --password=... [--name="Admin"] [--role=admin|moderator]'
    );
  }

  const prisma = new PrismaClient();
  try {
    const usersRepository = createUsersRepository(prisma);
    const authService = createAuthService({ usersRepository, envSource: process.env });
    const created = await authService.createPrivilegedUser({
      displayName,
      email: email.toLowerCase(),
      password,
      role,
    });
    console.info('[createAdmin] Privileged user created:', {
      id: created.id,
      email: created.email,
      role: created.role,
    });
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error('[createAdmin] Failed:', err.message);
  process.exitCode = 1;
});
