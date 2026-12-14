import { useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertCircle } from 'lucide-react';
import { searchCpus, searchGpus } from '../../api/hardware.js';
import { RPGStatPanel } from '../ui/RPGStatPanel.jsx';
import { Badge } from '../ui/Badge.jsx';
import { Select } from '../ui/Select.jsx';
import { SakugaButton } from '../ui/SakugaButton.jsx';

const manualSchema = z.object({
  profileName: z.string().trim().min(2, 'Enter a profile name').max(80),
  deviceClass: z.enum(['laptop', 'desktop', 'integrated']),
  cpuId: z.string().optional().default(''),
  cpuLabel: z.string().trim().min(2, 'Select a catalog CPU or enter your CPU model').max(120),
  gpuId: z.string().optional().default(''),
  gpuLabel: z.string().trim().min(2, 'Select a catalog GPU or enter your GPU model').max(120),
  ramGb: z.coerce.number().int().min(1, 'RAM must be at least 1 GB').max(512),
  vramGb: z.preprocess(
    (val) => (val === '' || val === null || val === undefined ? null : Number(val)),
    z.number().min(0).max(128).nullable()
  ),
  gpuTgpW: z.preprocess(
    (val) => (val === '' || val === null || val === undefined ? null : Number(val)),
    z.number().int().min(5).max(600).nullable()
  ),
  displayResolution: z
    .string()
    .trim()
    .regex(/^\d{3,4}x\d{3,4}$/, 'Use WxH format (e.g. 1920x1080)'),
  storageGb: z.preprocess(
    (val) => (val === '' || val === null || val === undefined ? null : Number(val)),
    z.number().int().min(1).max(32768).nullable()
  ),
});

export function ManualHardwareForm({
  initialValues = null,
  onUseActive,
  onSaveProfile,
  isAuthenticated = false,
  saving = false,
  submitLabel = 'Apply Manual Configuration',
}) {
  const [cpus, setCpus] = useState([]);
  const [gpus, setGpus] = useState([]);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(manualSchema),
    defaultValues: {
      profileName: initialValues?.name || 'Custom Manual Rig',
      deviceClass: initialValues?.deviceClass || 'laptop',
      cpuId: initialValues?.cpuId || '',
      cpuLabel: initialValues?.cpuLabel || '',
      gpuId: initialValues?.gpuId || '',
      gpuLabel: initialValues?.gpuLabel || '',
      ramGb: initialValues?.ramGb ?? 16,
      vramGb: initialValues?.vramGb ?? '',
      gpuTgpW: initialValues?.gpuTgpW ?? '',
      displayResolution: initialValues?.displayResolution || '1920x1080',
      storageGb: initialValues?.storageGb ?? '',
    },
  });

  const selectedDeviceClass = useWatch({ control, name: 'deviceClass' });

  useEffect(() => {
    let cancelled = false;
    searchCpus({ limit: 30 })
      .then((res) => {
        if (!cancelled) setCpus(res.data || []);
      })
      .catch(() => {
        if (!cancelled) setCpus([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    searchGpus({ deviceClass: selectedDeviceClass, limit: 30 })
      .then((res) => {
        if (!cancelled) setGpus(res.data || []);
      })
      .catch(() => {
        if (!cancelled) setGpus([]);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedDeviceClass]);

  function handleSelectCatalogCpu(cpuId) {
    setValue('cpuId', cpuId);
    const match = cpus.find((c) => c.id === cpuId);
    if (match) {
      setValue('cpuLabel', `${match.vendor} ${match.model}`, { shouldValidate: true });
    }
  }

  function handleSelectCatalogGpu(gpuId) {
    setValue('gpuId', gpuId);
    const match = gpus.find((g) => g.id === gpuId);
    if (match) {
      setValue('gpuLabel', `${match.vendor} ${match.model}`, { shouldValidate: true });
      setValue('vramGb', match.vramGb);
    }
  }

  function buildCustomPayload(values) {
    return {
      name: values.profileName,
      customSpecsJson: {
        deviceClass: values.deviceClass,
        cpuId: values.cpuId || null,
        gpuId: values.gpuId || null,
        cpuLabel: values.cpuLabel,
        gpuLabel: values.gpuLabel,
        ramGb: values.ramGb,
        vramGb: values.vramGb,
        gpuTgpW: values.gpuTgpW,
        displayResolution: values.displayResolution,
        storageGb: values.storageGb,
      },
    };
  }

  async function submitActive(values) {
    const payload = buildCustomPayload(values);
    onUseActive?.({
      mode: 'manual',
      name: payload.name,
      laptopConfiguration: null,
      customSpecsJson: payload.customSpecsJson,
    });
  }

  async function submitSave(values) {
    const payload = buildCustomPayload(values);
    await onSaveProfile?.(payload);
  }

  return (
    <RPGStatPanel
      title="Guided Manual Hardware Configuration"
      tamilLabel="Manual Hardware Config"
      badge={<Badge variant="vermilion">User-Entered • Unverified</Badge>}
    >
      <div className="mb-4 flex items-start gap-2.5 rounded-lg border border-[#AA8950]/30 bg-[#14231B] p-3 text-xs text-[#C9D2C4]">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#AA8950]" aria-hidden="true" />
        <p>
          Manual entries are visibly flagged as <strong>unverified</strong>. Laptop, desktop, and
          integrated GPU classes remain strictly separated. Leave GPU TGP or VRAM blank if
          unknown—we never guess power limits or RAM channels.
        </p>
      </div>

      <form onSubmit={handleSubmit(submitActive)} className="space-y-4" noValidate>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="manual-profile-name"
              className="mb-1 block text-xs font-semibold tracking-wide text-[#C9D2C4] uppercase"
            >
              Profile Name
            </label>
            <input
              id="manual-profile-name"
              type="text"
              {...register('profileName')}
              className="w-full rounded-lg border border-[#AA8950]/35 bg-[#14231B] px-3 py-2 text-sm text-[#FAF6EC]"
            />
            {errors.profileName && (
              <p role="alert" className="mt-1 text-xs text-[#ee8b7e]">
                {errors.profileName.message}
              </p>
            )}
          </div>

          <Select
            id="manual-device-class"
            label="GPU / System Class"
            value={selectedDeviceClass}
            onChange={(val) => {
              setValue('deviceClass', val);
              setValue('gpuId', '');
            }}
            options={[
              { value: 'laptop', label: 'Laptop Discrete GPU' },
              { value: 'desktop', label: 'Desktop GPU' },
              { value: 'integrated', label: 'Integrated Graphics' },
            ]}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            id="manual-cpu-catalog"
            label="Pick Catalog CPU (Optional)"
            value={useWatch({ control, name: 'cpuId' }) || ''}
            onChange={handleSelectCatalogCpu}
            options={[
              { value: '', label: '-- Enter custom CPU below --' },
              ...cpus.map((c) => ({
                value: c.id,
                label: `${c.vendor} ${c.model} (${c.cores}C/${c.threads}T)`,
              })),
            ]}
          />

          <div>
            <label
              htmlFor="manual-cpu-label"
              className="mb-1 block text-xs font-semibold tracking-wide text-[#C9D2C4] uppercase"
            >
              CPU Model Name *
            </label>
            <input
              id="manual-cpu-label"
              type="text"
              placeholder="e.g. AMD Ryzen 7 7840HS"
              {...register('cpuLabel')}
              className="w-full rounded-lg border border-[#AA8950]/35 bg-[#14231B] px-3 py-2 text-sm text-[#FAF6EC]"
            />
            {errors.cpuLabel && (
              <p role="alert" className="mt-1 text-xs text-[#ee8b7e]">
                {errors.cpuLabel.message}
              </p>
            )}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            id="manual-gpu-catalog"
            label={`Pick Catalog ${selectedDeviceClass} GPU (Optional)`}
            value={useWatch({ control, name: 'gpuId' }) || ''}
            onChange={handleSelectCatalogGpu}
            options={[
              { value: '', label: '-- Enter custom GPU below --' },
              ...gpus.map((g) => ({
                value: g.id,
                label: `${g.vendor} ${g.model} [${g.deviceClass}] (${g.vramGb} GB VRAM)`,
              })),
            ]}
          />

          <div>
            <label
              htmlFor="manual-gpu-label"
              className="mb-1 block text-xs font-semibold tracking-wide text-[#C9D2C4] uppercase"
            >
              GPU Model Name *
            </label>
            <input
              id="manual-gpu-label"
              type="text"
              placeholder="e.g. NVIDIA GeForce RTX 4060 Laptop GPU"
              {...register('gpuLabel')}
              className="w-full rounded-lg border border-[#AA8950]/35 bg-[#14231B] px-3 py-2 text-sm text-[#FAF6EC]"
            />
            {errors.gpuLabel && (
              <p role="alert" className="mt-1 text-xs text-[#ee8b7e]">
                {errors.gpuLabel.message}
              </p>
            )}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <div>
            <label
              htmlFor="manual-ram-gb"
              className="mb-1 block text-xs font-semibold tracking-wide text-[#C9D2C4] uppercase"
            >
              RAM (GB) *
            </label>
            <input
              id="manual-ram-gb"
              type="number"
              {...register('ramGb')}
              className="w-full rounded-lg border border-[#AA8950]/35 bg-[#14231B] px-3 py-2 text-sm text-[#FAF6EC]"
            />
            {errors.ramGb && (
              <p role="alert" className="mt-1 text-xs text-[#ee8b7e]">
                {errors.ramGb.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="manual-vram-gb"
              className="mb-1 block text-xs font-semibold tracking-wide text-[#C9D2C4] uppercase"
            >
              VRAM (GB)
            </label>
            <input
              id="manual-vram-gb"
              type="number"
              step="0.5"
              placeholder="Unknown"
              {...register('vramGb')}
              className="w-full rounded-lg border border-[#AA8950]/35 bg-[#14231B] px-3 py-2 text-sm text-[#FAF6EC]"
            />
            {errors.vramGb && (
              <p role="alert" className="mt-1 text-xs text-[#ee8b7e]">
                {errors.vramGb.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="manual-gpu-tgp"
              className="mb-1 block text-xs font-semibold tracking-wide text-[#C9D2C4] uppercase"
            >
              GPU TGP (W)
            </label>
            <input
              id="manual-gpu-tgp"
              type="number"
              placeholder="Unknown"
              {...register('gpuTgpW')}
              className="w-full rounded-lg border border-[#AA8950]/35 bg-[#14231B] px-3 py-2 text-sm text-[#FAF6EC]"
            />
            {errors.gpuTgpW && (
              <p role="alert" className="mt-1 text-xs text-[#ee8b7e]">
                {errors.gpuTgpW.message}
              </p>
            )}
          </div>

          <Select
            id="manual-resolution"
            label="Resolution *"
            value={useWatch({ control, name: 'displayResolution' }) || '1920x1080'}
            onChange={(val) => setValue('displayResolution', val)}
            options={[
              { value: '1920x1080', label: '1920x1080 (FHD)' },
              { value: '1920x1200', label: '1920x1200 (WUXGA)' },
              { value: '2560x1440', label: '2560x1440 (QHD)' },
              { value: '2560x1600', label: '2560x1600 (WQXGA)' },
              { value: '3840x2160', label: '3840x2160 (4K UHD)' },
            ]}
          />

          <div>
            <label
              htmlFor="manual-storage-gb"
              className="mb-1 block text-xs font-semibold tracking-wide text-[#C9D2C4] uppercase"
            >
              Storage (GB)
            </label>
            <input
              id="manual-storage-gb"
              type="number"
              placeholder="Optional"
              {...register('storageGb')}
              className="w-full rounded-lg border border-[#AA8950]/35 bg-[#14231B] px-3 py-2 text-sm text-[#FAF6EC]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <SakugaButton type="submit">{submitLabel}</SakugaButton>

          {onSaveProfile && (
            <SakugaButton
              type="button"
              variant="secondary"
              disabled={!isAuthenticated || saving}
              onClick={handleSubmit(submitSave)}
            >
              {saving ? 'Saving…' : isAuthenticated ? 'Save to My Profiles' : 'Sign In to Save'}
            </SakugaButton>
          )}
        </div>
      </form>
    </RPGStatPanel>
  );
}
