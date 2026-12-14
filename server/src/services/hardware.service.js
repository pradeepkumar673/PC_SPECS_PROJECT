import { NotFoundError } from '../utils/errors.js';

export function createHardwareService(hardwareRepository) {
  async function searchLaptops({ q, manufacturer, page, limit, sort }) {
    const { items, total } = await hardwareRepository.searchLaptops({
      q,
      manufacturer,
      page,
      limit,
      sort,
    });

    return {
      data: items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  }

  async function getLaptopById(id) {
    const laptop = await hardwareRepository.findLaptopById(id);
    if (!laptop) {
      throw new NotFoundError(`Laptop configuration "${id}" was not found.`);
    }
    return laptop;
  }

  async function searchCpus({ q, vendor, page, limit }) {
    const { items, total } = await hardwareRepository.searchCpus({ q, vendor, page, limit });
    return {
      data: items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  }

  async function searchGpus({ q, deviceClass, vendor, page, limit }) {
    const { items, total } = await hardwareRepository.searchGpus({
      q,
      deviceClass,
      vendor,
      page,
      limit,
    });
    return {
      data: items,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  }

  return {
    searchLaptops,
    getLaptopById,
    searchCpus,
    searchGpus,
  };
}
