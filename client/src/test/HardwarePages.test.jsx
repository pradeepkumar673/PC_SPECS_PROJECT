import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import * as hardwareApi from '../api/hardware.js';
import * as authApi from '../api/auth.js';
import * as profilesApi from '../api/profiles.js';
import { useAuthStore } from '../store/useAuthStore.js';
import { useHardwareStore } from '../store/useHardwareStore.js';
import { ToastProvider } from '../components/ui/Toast.jsx';
import { HardwarePage } from '../pages/HardwarePage.jsx';

const SAMPLE_LAPTOP_1 = {
  id: 'cfg-1',
  exactModelCode: 'SAMPLE-82Y90001US',
  ramGb: 16,
  ramType: 'DDR5-5600',
  storageGb: 512,
  displayResolution: '2560x1600',
  refreshRateHz: 165,
  gpuTgpW: 140,
  verificationStatus: 'sample',
  family: {
    series: 'Legion',
    modelFamily: 'Legion 5 (Sample Family)',
    manufacturer: { name: 'Lenovo (Sample)' },
  },
  cpu: { vendor: 'AMD', model: 'Ryzen 7 7840HS [Sample]', cores: 8, threads: 16 },
  gpu: {
    vendor: 'NVIDIA',
    model: 'GeForce RTX 4060 Laptop GPU [Sample]',
    deviceClass: 'laptop',
    vramGb: 8,
  },
};

const SAMPLE_LAPTOP_2 = {
  id: 'cfg-2',
  exactModelCode: 'SAMPLE-82Y90002US',
  ramGb: 32,
  ramType: 'DDR5-5200',
  storageGb: 1024,
  displayResolution: '1920x1080',
  refreshRateHz: 144,
  gpuTgpW: 115,
  verificationStatus: 'sample',
  family: {
    series: 'Legion',
    modelFamily: 'Legion 5 (Sample Family)',
    manufacturer: { name: 'Lenovo (Sample)' },
  },
  cpu: { vendor: 'Intel', model: 'Core i7-13620H [Sample]', cores: 10, threads: 16 },
  gpu: {
    vendor: 'NVIDIA',
    model: 'GeForce RTX 4060 Laptop GPU [Sample]',
    deviceClass: 'laptop',
    vramGb: 8,
  },
};

describe('Step 07 HardwarePage: exact SKU, disambiguation, unknown model, manual & profiles', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    useAuthStore.setState({ user: null, initialized: true, loading: false, error: null });
    useHardwareStore.setState({
      profiles: [],
      profilesLoading: false,
      profilesError: null,
      activeProfileId: null,
      activeHardware: null,
    });
  });

  it('requires confirmation on ambiguous family results and handles unknown models without guessing', async () => {
    const searchSpy = vi
      .spyOn(hardwareApi, 'searchLaptops')
      .mockResolvedValueOnce({ data: [SAMPLE_LAPTOP_1, SAMPLE_LAPTOP_2] })
      .mockResolvedValueOnce({ data: [] });

    vi.spyOn(hardwareApi, 'fetchLaptopById').mockResolvedValue(SAMPLE_LAPTOP_1);
    vi.spyOn(hardwareApi, 'searchCpus').mockResolvedValue({ data: [] });
    vi.spyOn(hardwareApi, 'searchGpus').mockResolvedValue({ data: [] });

    render(
      <MemoryRouter>
        <ToastProvider>
          <HardwarePage />
        </ToastProvider>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(
        screen.getByText(/Multiple variants matched \(2 exact configurations\)/i)
      ).toBeInTheDocument();
    });

    // Confirm first variant explicitly
    const confirmButtons = screen.getAllByText(/Confirm Exact SKU/i);
    fireEvent.click(confirmButtons[0]);

    await waitFor(
      () => {
        expect(screen.getByText('Confirmed Active SKU')).toBeInTheDocument();
        expect(screen.getByText(/No synthetic overall hardware score/i)).toBeInTheDocument();
      },
      { timeout: 3000 }
    );

    // Search unknown model -> offers manual configuration instead of silent guess
    fireEvent.change(screen.getByLabelText(/Search Manufacturer, Family, or Exact Model Code/i), {
      target: { value: 'UnknownModelXYZ' },
    });
    fireEvent.submit(
      screen.getByLabelText(/Search Manufacturer, Family, or Exact Model Code/i).closest('form')
    );

    await waitFor(() => {
      expect(searchSpy).toHaveBeenCalledTimes(2);
      expect(screen.getByText('No Exact Laptop SKU Found')).toBeInTheDocument();
    });

    // Switch to manual configuration tab and keep unknown TGP as null
    fireEvent.click(screen.getByText(/Configure Hardware Manually/i));
    fireEvent.change(screen.getByLabelText(/CPU Model Name/i), {
      target: { value: 'Custom Test CPU' },
    });
    fireEvent.change(screen.getByLabelText(/GPU Model Name/i), {
      target: { value: 'Custom Test GPU' },
    });

    fireEvent.submit(screen.getByLabelText(/Profile Name/i).closest('form'));

    await waitFor(() => {
      expect(screen.getAllByText('User-Entered • Unverified').length).toBeGreaterThanOrEqual(2);
      expect(screen.getByText('Custom Test CPU')).toBeInTheDocument();
      expect(screen.getByText('TGP Unknown')).toBeInTheDocument();
    });
  });

  it('keeps laptop and desktop GPU queries strictly separate and supports profile save/rename/delete', async () => {
    useAuthStore.setState({
      user: { id: 'u1', displayName: 'Arjun', email: 'arjun@example.com', role: 'user' },
      initialized: true,
      loading: false,
      error: null,
    });

    vi.spyOn(hardwareApi, 'searchLaptops').mockResolvedValue({ data: [SAMPLE_LAPTOP_1] });
    vi.spyOn(hardwareApi, 'searchCpus').mockResolvedValue({
      data: [
        {
          id: 'cpu1',
          vendor: 'AMD',
          model: 'Ryzen 7 7840HS [Sample]',
          cores: 8,
          threads: 16,
          verificationStatus: 'sample',
        },
      ],
    });
    const gpuSpy = vi.spyOn(hardwareApi, 'searchGpus').mockResolvedValue({
      data: [
        {
          id: 'gpu1',
          vendor: 'NVIDIA',
          model: 'GeForce RTX 4060 Laptop GPU [Sample]',
          deviceClass: 'laptop',
          vramGb: 8,
          verificationStatus: 'sample',
        },
      ],
    });

    vi.spyOn(authApi, 'fetchCurrentUser').mockResolvedValue({
      id: 'u1',
      displayName: 'Arjun',
      email: 'arjun@example.com',
      role: 'user',
    });
    vi.spyOn(profilesApi, 'fetchMyProfiles').mockResolvedValue([
      {
        id: 'prof-1',
        userId: 'u1',
        name: 'Legion Work Rig',
        laptopConfigurationId: null,
        customSpecsJson: {
          deviceClass: 'laptop',
          cpuLabel: 'Ryzen 7',
          gpuLabel: 'RTX 4060 Laptop',
          ramGb: 16,
          gpuTgpW: null,
          displayResolution: '1920x1080',
        },
      },
    ]);
    const updateSpy = vi.spyOn(profilesApi, 'updateHardwareProfile').mockResolvedValue({
      id: 'prof-1',
      userId: 'u1',
      name: 'Renamed Rig',
      laptopConfigurationId: null,
      customSpecsJson: {
        deviceClass: 'laptop',
        cpuLabel: 'Ryzen 7',
        gpuLabel: 'RTX 4060 Laptop',
        ramGb: 16,
        gpuTgpW: null,
        displayResolution: '1920x1080',
      },
    });
    const deleteSpy = vi.spyOn(profilesApi, 'deleteHardwareProfile').mockResolvedValue();

    render(
      <MemoryRouter>
        <ToastProvider>
          <HardwarePage />
        </ToastProvider>
      </MemoryRouter>
    );

    // Open CPU & GPU Catalog tab and verify deviceClass filter passes desktop vs laptop separately
    fireEvent.click(screen.getByRole('tab', { name: /CPU & GPU Catalog/i }));
    await waitFor(() => {
      expect(screen.getByLabelText(/Filter GPU Device Class/i)).toBeInTheDocument();
    });
    fireEvent.change(screen.getByLabelText(/Filter GPU Device Class/i), {
      target: { value: 'desktop' },
    });
    await waitFor(() => {
      expect(gpuSpy).toHaveBeenCalledWith(expect.objectContaining({ deviceClass: 'desktop' }));
    });

    // Open My Profiles tab -> select, rename, delete
    fireEvent.click(screen.getByRole('tab', { name: /My Profiles/i }));
    await waitFor(() => {
      expect(screen.getByText('Legion Work Rig')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Rename Legion Work Rig/i }));
    fireEvent.change(screen.getByLabelText('Edit profile name'), {
      target: { value: 'Renamed Rig' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Save profile name/i }));

    await waitFor(() => {
      expect(updateSpy).toHaveBeenCalledWith('prof-1', { name: 'Renamed Rig' });
      expect(screen.getByText('Renamed Rig')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Delete Renamed Rig/i }));
    await waitFor(() => {
      expect(deleteSpy).toHaveBeenCalledWith('prof-1');
    });
  });
});
