export function createHardwareController(hardwareService) {
  async function searchLaptops(req, res, next) {
    try {
      const result = await hardwareService.searchLaptops(req.validated.query);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  }

  async function getLaptopById(req, res, next) {
    try {
      const laptop = await hardwareService.getLaptopById(req.validated.params.id);
      res.status(200).json({ data: laptop });
    } catch (err) {
      next(err);
    }
  }

  async function searchCpus(req, res, next) {
    try {
      const result = await hardwareService.searchCpus(req.validated.query);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  }

  async function searchGpus(req, res, next) {
    try {
      const result = await hardwareService.searchGpus(req.validated.query);
      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  }

  return {
    searchLaptops,
    getLaptopById,
    searchCpus,
    searchGpus,
  };
}
