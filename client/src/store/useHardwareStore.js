import { create } from 'zustand';
import {
  createHardwareProfile,
  deleteHardwareProfile,
  fetchMyProfiles,
  updateHardwareProfile,
} from '../api/profiles.js';

export const useHardwareStore = create((set, get) => ({
  profiles: [],
  profilesLoading: false,
  profilesError: null,
  activeProfileId: null,
  activeHardware: null, // { mode: 'exact' | 'manual', name, laptopConfiguration, customSpecsJson }

  setActiveHardware(hardware) {
    set({ activeHardware: hardware, activeProfileId: hardware?.profileId || null });
  },

  clearActiveHardware() {
    set({ activeHardware: null, activeProfileId: null });
  },

  async loadProfiles() {
    set({ profilesLoading: true, profilesError: null });
    try {
      const profiles = await fetchMyProfiles();
      set({ profiles, profilesLoading: false, profilesError: null });
      return profiles;
    } catch (err) {
      const msg =
        err?.response?.data?.error?.message || err?.message || 'Unable to load saved profiles.';
      set({ profilesLoading: false, profilesError: msg });
      return [];
    }
  },

  async saveProfile(payload) {
    const created = await createHardwareProfile(payload);
    set((state) => ({
      profiles: [created, ...state.profiles],
      activeProfileId: created.id,
      activeHardware: {
        profileId: created.id,
        mode: created.laptopConfigurationId ? 'exact' : 'manual',
        name: created.name,
        laptopConfiguration: created.laptopConfiguration || null,
        customSpecsJson: created.customSpecsJson || null,
      },
    }));
    return created;
  },

  async editProfile(id, patch) {
    const updated = await updateHardwareProfile(id, patch);
    set((state) => ({
      profiles: state.profiles.map((p) => (p.id === id ? updated : p)),
      activeHardware:
        state.activeProfileId === id
          ? {
              profileId: updated.id,
              mode: updated.laptopConfigurationId ? 'exact' : 'manual',
              name: updated.name,
              laptopConfiguration: updated.laptopConfiguration || null,
              customSpecsJson: updated.customSpecsJson || null,
            }
          : state.activeHardware,
    }));
    return updated;
  },

  async removeProfile(id) {
    await deleteHardwareProfile(id);
    const wasActive = get().activeProfileId === id;
    set((state) => ({
      profiles: state.profiles.filter((p) => p.id !== id),
      activeProfileId: wasActive ? null : state.activeProfileId,
      activeHardware: wasActive ? null : state.activeHardware,
    }));
  },

  selectProfile(profile) {
    set({
      activeProfileId: profile.id,
      activeHardware: {
        profileId: profile.id,
        mode: profile.laptopConfigurationId ? 'exact' : 'manual',
        name: profile.name,
        laptopConfiguration: profile.laptopConfiguration || null,
        customSpecsJson: profile.customSpecsJson || null,
      },
    });
  },
}));
