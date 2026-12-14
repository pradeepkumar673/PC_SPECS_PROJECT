export function createProfilesRepository(prisma) {
  const selectShape = {
    id: true,
    userId: true,
    name: true,
    laptopConfigurationId: true,
    customSpecsJson: true,
    createdAt: true,
    updatedAt: true,
    laptopConfiguration: {
      select: {
        id: true,
        exactModelCode: true,
        ramGb: true,
        storageGb: true,
        displayResolution: true,
        gpuTgpW: true,
        verificationStatus: true,
        cpu: { select: { id: true, vendor: true, model: true } },
        gpu: { select: { id: true, vendor: true, model: true, deviceClass: true, vramGb: true } },
      },
    },
  };

  async function findAllByUserId(userId) {
    return prisma.userHardwareProfile.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
      select: selectShape,
    });
  }

  async function findById(id) {
    return prisma.userHardwareProfile.findUnique({
      where: { id },
      select: selectShape,
    });
  }

  async function createProfile({ userId, name, laptopConfigurationId, customSpecsJson }) {
    return prisma.userHardwareProfile.create({
      data: {
        userId,
        name,
        laptopConfigurationId: laptopConfigurationId ?? null,
        customSpecsJson: customSpecsJson ?? null,
      },
      select: selectShape,
    });
  }

  async function updateProfile(id, data) {
    return prisma.userHardwareProfile.update({
      where: { id },
      data,
      select: selectShape,
    });
  }

  async function deleteProfile(id) {
    await prisma.userHardwareProfile.delete({ where: { id } });
  }

  return {
    findAllByUserId,
    findById,
    createProfile,
    updateProfile,
    deleteProfile,
  };
}
