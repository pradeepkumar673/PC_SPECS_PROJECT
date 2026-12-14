import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Cpu, Laptop, MemoryStick, Monitor } from 'lucide-react';
import { searchCpus, searchGpus, searchLaptops } from '../../api/hardware.js';
import { useAuthStore } from '../../store/useAuthStore.js';
import { useHardwareStore } from '../../store/useHardwareStore.js';
import { Badge } from '../ui/Badge.jsx';
import { Button } from '../ui/Button.jsx';
import { RPGStatPanel } from '../ui/RPGStatPanel.jsx';
import { Select } from '../ui/Select.jsx';

const VRAM_OPTIONS = [
  { value: '4', label: '4 GB VRAM' },
  { value: '6', label: '6 GB VRAM' },
  { value: '8', label: '8 GB VRAM' },
  { value: '12', label: '12 GB VRAM' },
  { value: '16', label: '16 GB VRAM' },
  { value: '24', label: '24 GB VRAM' },
];

const RAM_OPTIONS = [
  { value: '8', label: '8 GB RAM' },
  { value: '16', label: '16 GB RAM' },
  { value: '32', label: '32 GB RAM' },
  { value: '64', label: '64 GB RAM' },
];

/**
 * Interactive hardware selector displayed on Game Detail (Prompt 6).
 * Syncs with saved user profiles, exact catalog laptop SKUs, and manual CPU/GPU/VRAM/RAM choices
 * in useHardwareStore so Compatibility, FPS, Settings, and Requirements Comparison react together.
 */
export function HardwareContextSelector() {
  const user = useAuthStore((s) => s.user);
  const {
    profiles,
    activeProfileId,
    activeHardware,
    loadProfiles,
    selectProfile,
    setActiveHardware,
  } = useHardwareStore();

  const [laptops, setLaptops] = useState([]);
  const [cpus, setCpus] = useState([]);
  const [gpus, setGpus] = useState([]);

  const [selectedLaptopId, setSelectedLaptopId] = useState('');
  const [selectedCpuId, setSelectedCpuId] = useState('');
  const [selectedGpuId, setSelectedGpuId] = useState('');
  const [vramGb, setVramGb] = useState('8');
  const [ramGb, setRamGb] = useState('16');

  useEffect(() => {
    if (user && profiles.length === 0) {
      loadProfiles().catch(() => {});
    }
  }, [loadProfiles, profiles.length, user]);

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      searchLaptops({ limit: 15 }),
      searchCpus({ limit: 20 }),
      searchGpus({ limit: 20 }),
    ])
      .then(([laptopRes, cpuRes, gpuRes]) => {
        if (cancelled) return;
        const laptopList = laptopRes?.data || [];
        const cpuList = cpuRes?.data || [];
        const gpuList = gpuRes?.data || [];
        setLaptops(laptopList);
        setCpus(cpuList);
        setGpus(gpuList);

        if (laptopList.length > 0) setSelectedLaptopId(laptopList[0].id);
        if (cpuList.length > 0) setSelectedCpuId(cpuList[0].id);
        if (gpuList.length > 0) setSelectedGpuId(gpuList[0].id);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  function handleSelectSavedProfile(profileId) {
    const found = profiles.find((p) => p.id === profileId);
    if (found) {
      selectProfile(found);
    }
  }

  function handleSelectLaptopModel(cfgId) {
    setSelectedLaptopId(cfgId);
    const cfg = laptops.find((l) => l.id === cfgId);
    if (!cfg) return;
    if (cfg.cpu?.id) setSelectedCpuId(cfg.cpu.id);
    if (cfg.gpu?.id) setSelectedGpuId(cfg.gpu.id);
    if (cfg.gpu?.vramGb) setVramGb(String(cfg.gpu.vramGb));
    if (cfg.ramGb) setRamGb(String(cfg.ramGb));

    setActiveHardware({
      mode: 'exact',
      name: `${cfg.family?.manufacturer?.name || ''} ${cfg.exactModelCode}`.trim(),
      laptopConfiguration: cfg,
    });
  }

  function handleApplyCustomSpecs() {
    const cpuObj = cpus.find((c) => c.id === selectedCpuId);
    const gpuObj = gpus.find((g) => g.id === selectedGpuId);

    setActiveHardware({
      mode: 'manual',
      name: `Custom Selection (${gpuObj?.model || 'Manual GPU'})`,
      customSpecsJson: {
        cpuId: cpuObj?.id || null,
        cpuLabel: cpuObj ? `${cpuObj.vendor} ${cpuObj.model}` : 'Custom CPU',
        gpuId: gpuObj?.id || null,
        gpuLabel: gpuObj ? `${gpuObj.vendor} ${gpuObj.model}` : 'Custom GPU',
        deviceClass: gpuObj?.deviceClass || 'laptop',
        vramGb: Number(vramGb),
        ramGb: Number(ramGb),
        displayResolution: '1920x1080',
      },
    });
  }

  const activeSummary = activeHardware
    ? activeHardware.mode === 'exact' && activeHardware.laptopConfiguration
      ? `${activeHardware.laptopConfiguration.exactModelCode} • ${activeHardware.laptopConfiguration.cpu?.model || 'CPU N/A'} • ${activeHardware.laptopConfiguration.gpu?.model || 'GPU N/A'} (${activeHardware.laptopConfiguration.ramGb || '?'} GB RAM)`
      : `${activeHardware.customSpecsJson?.cpuLabel || 'Custom CPU'} • ${activeHardware.customSpecsJson?.gpuLabel || 'Custom GPU'} (${activeHardware.customSpecsJson?.vramGb || '?'} GB VRAM, ${activeHardware.customSpecsJson?.ramGb || '?'} GB RAM)`
    : 'Default catalog SKU will be used unless you choose a specific machine below.';

  return (
    <RPGStatPanel
      surface="light"
      title="SELECT YOUR HARDWARE"
      tamilLabel="Saved Profiles, Laptop Models & Custom Specs"
      badge={
        activeHardware ? (
          <Badge variant="moss">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Active Machine Bound</span>
          </Badge>
        ) : (
          <Badge variant="parchment">No Saved Rig Bound</Badge>
        )
      }
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#AA8950]/40 bg-[#F1E8D2] px-4 py-3 text-xs text-[#211F1B]">
        <div className="flex items-center gap-2.5">
          <Laptop className="h-4 w-4 shrink-0 text-[#203B2B]" aria-hidden="true" />
          <span>
            <strong className="uppercase">Selected Rig:</strong> {activeSummary}
          </span>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/hardware" className="font-semibold text-[#203B2B] underline">
            Hardware Studio
          </Link>
          {!user && (
            <Link to="/account" className="font-semibold text-[#A94C36] underline">
              Sign In for Saved Profiles
            </Link>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {user && profiles.length > 0 && (
          <Select
            surface="light"
            id="selector-saved-profile"
            label="Saved Laptop Profile"
            value={activeProfileId || ''}
            onChange={handleSelectSavedProfile}
            options={[
              { value: '', label: 'Choose saved profile…' },
              ...profiles.map((p) => ({ value: p.id, label: p.name })),
            ]}
          />
        )}

        <Select
          surface="light"
          id="selector-laptop-model"
          label="Laptop Model"
          value={selectedLaptopId}
          onChange={handleSelectLaptopModel}
          options={
            laptops.length > 0
              ? laptops.map((cfg) => ({
                  value: cfg.id,
                  label: `${cfg.exactModelCode} (${cfg.gpu?.model || 'GPU'})`,
                }))
              : [{ value: '', label: 'Loading catalog laptops…' }]
          }
        />

        <Select
          surface="light"
          id="selector-cpu"
          label="CPU"
          value={selectedCpuId}
          onChange={setSelectedCpuId}
          options={
            cpus.length > 0
              ? cpus.map((c) => ({ value: c.id, label: `${c.vendor} ${c.model}` }))
              : [{ value: '', label: 'Select CPU…' }]
          }
        />

        <Select
          surface="light"
          id="selector-gpu"
          label="GPU"
          value={selectedGpuId}
          onChange={setSelectedGpuId}
          options={
            gpus.length > 0
              ? gpus.map((g) => ({
                  value: g.id,
                  label: `${g.vendor} ${g.model} (${g.vramGb ?? '?'} GB)`,
                }))
              : [{ value: '', label: 'Select GPU…' }]
          }
        />

        <Select
          surface="light"
          id="selector-vram"
          label="VRAM"
          value={vramGb}
          onChange={setVramGb}
          options={VRAM_OPTIONS}
        />

        <Select
          surface="light"
          id="selector-ram"
          label="RAM"
          value={ramGb}
          onChange={setRamGb}
          options={RAM_OPTIONS}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#AA8950]/25 pt-3 text-xs text-[#5A5244]">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1">
            <Cpu className="h-3.5 w-3.5 text-[#294C36]" aria-hidden="true" />
            <span>Selecting a Laptop Model binds exact SKU &amp; TGP.</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <Monitor className="h-3.5 w-3.5 text-[#294C36]" aria-hidden="true" />
            <span>Custom CPU/GPU/VRAM/RAM combinations run without fake equivalents.</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <MemoryStick className="h-3.5 w-3.5 text-[#294C36]" aria-hidden="true" />
            <span className="font-numeric">
              {vramGb} GB VRAM / {ramGb} GB RAM
            </span>
          </span>
        </div>

        <Button variant="primary" size="sm" onClick={handleApplyCustomSpecs}>
          Apply Custom CPU / GPU / RAM
        </Button>
      </div>
    </RPGStatPanel>
  );
}
