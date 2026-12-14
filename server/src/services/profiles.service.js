import { ForbiddenError, NotFoundError, ValidationError } from '../utils/errors.js';

export function createProfilesService({ profilesRepository, hardwareRepository }) {
  async function listMine(userId) {
    return profilesRepository.findAllByUserId(userId);
  }

  async function ensureLaptopExistsIfProvided(laptopConfigurationId) {
    if (!laptopConfigurationId) return;
    const laptop = await hardwareRepository.findLaptopById(laptopConfigurationId);
    if (!laptop) {
      throw new ValidationError('Referenced laptopConfigurationId does not exist.');
    }
  }

  async function createProfile(userId, { name, laptopConfigurationId, customSpecsJson }) {
    await ensureLaptopExistsIfProvided(laptopConfigurationId);
    return profilesRepository.createProfile({
      userId,
      name,
      laptopConfigurationId: laptopConfigurationId ?? null,
      customSpecsJson: customSpecsJson ?? null,
    });
  }

  async function getOwnedProfileOrThrow(userId, profileId) {
    const profile = await profilesRepository.findById(profileId);
    if (!profile) {
      throw new NotFoundError('Hardware profile was not found.');
    }
    if (profile.userId !== userId) {
      throw new ForbiddenError('You do not have permission to access this hardware profile.');
    }
    return profile;
  }

  async function updateProfile(userId, profileId, updates) {
    const existing = await getOwnedProfileOrThrow(userId, profileId);
    if (updates.laptopConfigurationId) {
      await ensureLaptopExistsIfProvided(updates.laptopConfigurationId);
    }

    const nextLaptopId =
      updates.laptopConfigurationId !== undefined
        ? updates.laptopConfigurationId
        : existing.laptopConfigurationId;
    const nextCustomSpecs =
      updates.customSpecsJson !== undefined ? updates.customSpecsJson : existing.customSpecsJson;

    if (!nextLaptopId && !nextCustomSpecs) {
      throw new ValidationError(
        'Profile must retain either a laptopConfigurationId or customSpecsJson.'
      );
    }

    const patch = {};
    if (updates.name !== undefined) patch.name = updates.name;
    if (updates.laptopConfigurationId !== undefined) {
      patch.laptopConfigurationId = updates.laptopConfigurationId;
    }
    if (updates.customSpecsJson !== undefined) {
      patch.customSpecsJson = updates.customSpecsJson;
    }

    return profilesRepository.updateProfile(profileId, patch);
  }

  async function deleteProfile(userId, profileId) {
    await getOwnedProfileOrThrow(userId, profileId);
    await profilesRepository.deleteProfile(profileId);
  }

  return {
    listMine,
    createProfile,
    updateProfile,
    deleteProfile,
  };
}
