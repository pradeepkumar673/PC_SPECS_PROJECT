const LAPTOP_SORT_MAP = {
  model_asc: { exactModelCode: 'asc' },
  ram_desc: [{ ramGb: 'desc' }, { exactModelCode: 'asc' }],
  tgp_desc: [{ gpuTgpW: 'desc' }, { exactModelCode: 'asc' }],
};

export function createHardwareRepository(prisma) {
  async function searchLaptops({ q, manufacturer, page, limit, sort }) {
    const where = {};
    if (q) {
      where.OR = [
        { exactModelCode: { contains: q, mode: 'insensitive' } },
        { family: { modelFamily: { contains: q, mode: 'insensitive' } } },
        { family: { series: { contains: q, mode: 'insensitive' } } },
        { family: { manufacturer: { name: { contains: q, mode: 'insensitive' } } } },
        { cpu: { model: { contains: q, mode: 'insensitive' } } },
        { gpu: { model: { contains: q, mode: 'insensitive' } } },
      ];
    }
    if (manufacturer) {
      where.family = {
        ...(where.family || {}),
        manufacturer: {
          normalizedName: { contains: manufacturer.toLowerCase(), mode: 'insensitive' },
        },
      };
    }

    const skip = (page - 1) * limit;
    const orderBy = LAPTOP_SORT_MAP[sort] || LAPTOP_SORT_MAP.model_asc;

    const selectShape = {
      id: true,
      exactModelCode: true,
      ramGb: true,
      ramType: true,
      storageGb: true,
      displayResolution: true,
      refreshRateHz: true,
      gpuTgpW: true,
      region: true,
      verificationStatus: true,
      updatedAt: true,
      family: {
        select: {
          id: true,
          series: true,
          modelFamily: true,
          manufacturer: { select: { id: true, name: true, normalizedName: true } },
        },
      },
      cpu: {
        select: {
          id: true,
          vendor: true,
          model: true,
          cores: true,
          threads: true,
          verificationStatus: true,
        },
      },
      gpu: {
        select: {
          id: true,
          vendor: true,
          model: true,
          deviceClass: true,
          vramGb: true,
          tgpMinW: true,
          tgpMaxW: true,
          verificationStatus: true,
        },
      },
    };

    const [items, total] = await Promise.all([
      prisma.laptopConfiguration.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        select: selectShape,
      }),
      prisma.laptopConfiguration.count({ where }),
    ]);

    return { items, total };
  }

  async function findLaptopById(id) {
    return prisma.laptopConfiguration.findUnique({
      where: { id },
      select: {
        id: true,
        exactModelCode: true,
        ramGb: true,
        ramType: true,
        storageGb: true,
        displayResolution: true,
        refreshRateHz: true,
        gpuTgpW: true,
        region: true,
        verificationStatus: true,
        createdAt: true,
        updatedAt: true,
        family: {
          select: {
            id: true,
            series: true,
            modelFamily: true,
            manufacturer: { select: { id: true, name: true, normalizedName: true } },
          },
        },
        cpu: {
          select: {
            id: true,
            vendor: true,
            model: true,
            normalizedModelKey: true,
            cores: true,
            threads: true,
            baseClockMhz: true,
            boostClockMhz: true,
            verificationStatus: true,
          },
        },
        gpu: {
          select: {
            id: true,
            vendor: true,
            model: true,
            deviceClass: true,
            normalizedModelKey: true,
            vramGb: true,
            architecture: true,
            tgpMinW: true,
            tgpMaxW: true,
            verificationStatus: true,
          },
        },
        source: {
          select: {
            id: true,
            name: true,
            url: true,
            licenseNotes: true,
            retrievedAt: true,
          },
        },
      },
    });
  }

  async function searchCpus({ q, vendor, page, limit }) {
    const where = {};
    if (q) {
      where.OR = [
        { model: { contains: q, mode: 'insensitive' } },
        { vendor: { contains: q, mode: 'insensitive' } },
        { normalizedModelKey: { contains: q, mode: 'insensitive' } },
      ];
    }
    if (vendor) {
      where.vendor = { equals: vendor, mode: 'insensitive' };
    }

    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      prisma.cPU.findMany({
        where,
        orderBy: [{ vendor: 'asc' }, { model: 'asc' }],
        skip,
        take: limit,
        select: {
          id: true,
          vendor: true,
          model: true,
          normalizedModelKey: true,
          cores: true,
          threads: true,
          baseClockMhz: true,
          boostClockMhz: true,
          benchmarkScore: true,
          benchmarkSource: true,
          verificationStatus: true,
          createdAt: true,
          source: {
            select: {
              name: true,
              url: true,
              retrievedAt: true,
            },
          },
        },
      }),
      prisma.cPU.count({ where }),
    ]);

    return { items, total };
  }

  async function searchGpus({ q, deviceClass, vendor, page, limit }) {
    const where = {};
    if (q) {
      where.OR = [
        { model: { contains: q, mode: 'insensitive' } },
        { vendor: { contains: q, mode: 'insensitive' } },
        { normalizedModelKey: { contains: q, mode: 'insensitive' } },
      ];
    }
    if (deviceClass) {
      where.deviceClass = deviceClass;
    }
    if (vendor) {
      where.vendor = { equals: vendor, mode: 'insensitive' };
    }

    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      prisma.gPU.findMany({
        where,
        orderBy: [{ vendor: 'asc' }, { model: 'asc' }],
        skip,
        take: limit,
        select: {
          id: true,
          vendor: true,
          model: true,
          deviceClass: true,
          normalizedModelKey: true,
          vramGb: true,
          architecture: true,
          tgpMinW: true,
          tgpMaxW: true,
          benchmarkScore: true,
          benchmarkSource: true,
          verificationStatus: true,
          createdAt: true,
          source: {
            select: {
              name: true,
              url: true,
              retrievedAt: true,
            },
          },
        },
      }),
      prisma.gPU.count({ where }),
    ]);

    return { items, total };
  }

  async function findCpuById(id) {
    return prisma.cPU.findUnique({
      where: { id },
      select: {
        id: true,
        vendor: true,
        model: true,
        cores: true,
        threads: true,
        benchmarkScore: true,
        benchmarkSource: true,
        verificationStatus: true,
      },
    });
  }

  async function findGpuById(id) {
    return prisma.gPU.findUnique({
      where: { id },
      select: {
        id: true,
        vendor: true,
        model: true,
        deviceClass: true,
        vramGb: true,
        tgpMinW: true,
        tgpMaxW: true,
        benchmarkScore: true,
        benchmarkSource: true,
        verificationStatus: true,
      },
    });
  }

  return {
    searchLaptops,
    findLaptopById,
    searchCpus,
    searchGpus,
    findCpuById,
    findGpuById,
  };
}
