export function createUsersRepository(prisma) {
  async function findByEmail(email) {
    return prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        displayName: true,
        email: true,
        passwordHash: true,
        role: true,
        createdAt: true,
      },
    });
  }

  async function findPublicById(id) {
    return prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        displayName: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });
  }

  async function createUser({ displayName, email, passwordHash, role = 'user' }) {
    return prisma.user.create({
      data: {
        displayName,
        email,
        passwordHash,
        role,
      },
      select: {
        id: true,
        displayName: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });
  }

  return {
    findByEmail,
    findPublicById,
    createUser,
  };
}
