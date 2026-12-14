export function createProfilesController(profilesService) {
  async function listMine(req, res, next) {
    try {
      const profiles = await profilesService.listMine(req.user.id);
      res.status(200).json({ data: profiles });
    } catch (err) {
      next(err);
    }
  }

  async function create(req, res, next) {
    try {
      const created = await profilesService.createProfile(req.user.id, req.validated.body);
      res.status(201).json({ data: created });
    } catch (err) {
      next(err);
    }
  }

  async function update(req, res, next) {
    try {
      const updated = await profilesService.updateProfile(
        req.user.id,
        req.validated.params.id,
        req.validated.body
      );
      res.status(200).json({ data: updated });
    } catch (err) {
      next(err);
    }
  }

  async function remove(req, res, next) {
    try {
      await profilesService.deleteProfile(req.user.id, req.validated.params.id);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  }

  return {
    listMine,
    create,
    update,
    remove,
  };
}
