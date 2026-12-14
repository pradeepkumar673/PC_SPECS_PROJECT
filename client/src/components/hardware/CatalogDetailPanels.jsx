import { useEffect, useState } from 'react';
import { Cpu, Monitor, Search } from 'lucide-react';
import { searchCpus, searchGpus } from '../../api/hardware.js';
import { RPGStatPanel } from '../ui/RPGStatPanel.jsx';
import { Badge } from '../ui/Badge.jsx';
import { HardwareStat } from '../ui/HardwareStat.jsx';
import { Select } from '../ui/Select.jsx';
import { Tabs } from '../ui/Tabs.jsx';
import { ErrorState } from '../ui/ErrorState.jsx';

export function CatalogDetailPanels() {
  const [cpuQuery, setCpuQuery] = useState('');
  const [cpus, setCpus] = useState([]);
  const [selectedCpu, setSelectedCpu] = useState(null);
  const [cpuError, setCpuError] = useState(null);

  const [gpuQuery, setGpuQuery] = useState('');
  const [gpuClassFilter, setGpuClassFilter] = useState('');
  const [gpus, setGpus] = useState([]);
  const [selectedGpu, setSelectedGpu] = useState(null);
  const [gpuError, setGpuError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    searchCpus({ q: cpuQuery.trim(), limit: 20 })
      .then((res) => {
        if (cancelled) return;
        const list = res.data || [];
        setCpus(list);
        setSelectedCpu((prev) => list.find((c) => c.id === prev?.id) || list[0] || null);
        setCpuError(null);
      })
      .catch((err) => {
        if (!cancelled) setCpuError(err?.message || 'Unable to load CPU catalog.');
      });
    return () => {
      cancelled = true;
    };
  }, [cpuQuery]);

  useEffect(() => {
    let cancelled = false;
    searchGpus({ q: gpuQuery.trim(), deviceClass: gpuClassFilter, limit: 20 })
      .then((res) => {
        if (cancelled) return;
        const list = res.data || [];
        setGpus(list);
        setSelectedGpu((prev) => list.find((g) => g.id === prev?.id) || list[0] || null);
        setGpuError(null);
      })
      .catch((err) => {
        if (!cancelled) setGpuError(err?.message || 'Unable to load GPU catalog.');
      });
    return () => {
      cancelled = true;
    };
  }, [gpuClassFilter, gpuQuery]);

  const cpuPanel = (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-3 lg:col-span-5">
        <div className="relative">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#c8a25a]"
          />
          <input
            type="search"
            aria-label="Filter CPU catalog"
            value={cpuQuery}
            onChange={(e) => setCpuQuery(e.target.value)}
            placeholder="Search CPUs (e.g. Ryzen 7, Core i7)…"
            className="w-full rounded-lg border border-[#c8a25a]/35 bg-[#171411] py-2 pr-3 pl-9 text-sm text-[#f2e8d2]"
          />
        </div>

        {cpuError && <ErrorState title="CPU Catalog Error" message={cpuError} />}

        <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
          {cpus.map((cpu) => {
            const active = selectedCpu?.id === cpu.id;
            return (
              <button
                key={cpu.id}
                type="button"
                onClick={() => setSelectedCpu(cpu)}
                className={`flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition ${
                  active
                    ? 'border-[#c8a25a] bg-[#231f1a] text-[#f2e8d2]'
                    : 'border-[#c8a25a]/20 bg-[#171411] text-[#cbbda2] hover:border-[#c8a25a]/50'
                }`}
              >
                <span className="font-medium">
                  {cpu.vendor} {cpu.model}
                </span>
                <Badge variant={cpu.verificationStatus === 'verified' ? 'jade' : 'stone'}>
                  {cpu.verificationStatus}
                </Badge>
              </button>
            );
          })}
        </div>
      </div>

      <div className="lg:col-span-7">
        {selectedCpu ? (
          <RPGStatPanel
            title={`${selectedCpu.vendor} ${selectedCpu.model}`}
            tamilLabel="CPU விவரங்கள்"
            badge={
              <Badge variant={selectedCpu.verificationStatus === 'verified' ? 'jade' : 'stone'}>
                {selectedCpu.verificationStatus}
              </Badge>
            }
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <HardwareStat
                label="Cores / Threads"
                value={`${selectedCpu.cores}C / ${selectedCpu.threads}T`}
                icon={Cpu}
              />
              <HardwareStat
                label="Clocks (Base / Boost)"
                value={
                  selectedCpu.baseClockMhz
                    ? `${selectedCpu.baseClockMhz} / ${selectedCpu.boostClockMhz || '?'} MHz`
                    : null
                }
                unknownText="Not recorded"
                icon={Cpu}
              />
              <HardwareStat
                label="Benchmark Score"
                value={selectedCpu.benchmarkScore ? String(selectedCpu.benchmarkScore) : null}
                subvalue={selectedCpu.benchmarkSource || 'No synthetic score'}
                unknownText="Not recorded"
              />
              <HardwareStat
                label="Source & Date"
                value={selectedCpu.source?.name || 'Catalog'}
                subvalue={
                  selectedCpu.source?.retrievedAt || selectedCpu.createdAt
                    ? new Date(selectedCpu.source?.retrievedAt || selectedCpu.createdAt)
                        .toISOString()
                        .slice(0, 10)
                    : 'Date unknown'
                }
              />
            </div>
          </RPGStatPanel>
        ) : (
          <p className="text-sm text-[#8f8574]">Select a CPU to view normalized specifications.</p>
        )}
      </div>
    </div>
  );

  const gpuPanel = (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-3 lg:col-span-5">
        <div className="grid gap-2 sm:grid-cols-2">
          <div className="relative sm:col-span-2">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#c8a25a]"
            />
            <input
              type="search"
              aria-label="Filter GPU catalog"
              value={gpuQuery}
              onChange={(e) => setGpuQuery(e.target.value)}
              placeholder="Search GPUs (e.g. RTX 4060, Radeon 780M)…"
              className="w-full rounded-lg border border-[#c8a25a]/35 bg-[#171411] py-2 pr-3 pl-9 text-sm text-[#f2e8d2]"
            />
          </div>
          <div className="sm:col-span-2">
            <Select
              label="Filter GPU Device Class"
              value={gpuClassFilter}
              onChange={setGpuClassFilter}
              options={[
                { value: '', label: 'All Classes (Laptop, Desktop, Integrated)' },
                { value: 'laptop', label: 'Laptop GPU Only' },
                { value: 'desktop', label: 'Desktop GPU Only' },
                { value: 'integrated', label: 'Integrated Graphics Only' },
              ]}
            />
          </div>
        </div>

        {gpuError && <ErrorState title="GPU Catalog Error" message={gpuError} />}

        <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
          {gpus.map((gpu) => {
            const active = selectedGpu?.id === gpu.id;
            return (
              <button
                key={gpu.id}
                type="button"
                onClick={() => setSelectedGpu(gpu)}
                className={`flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-left text-xs transition ${
                  active
                    ? 'border-[#c8a25a] bg-[#231f1a] text-[#f2e8d2]'
                    : 'border-[#c8a25a]/20 bg-[#171411] text-[#cbbda2] hover:border-[#c8a25a]/50'
                }`}
              >
                <span className="font-medium">
                  {gpu.vendor} {gpu.model}
                </span>
                <div className="flex shrink-0 items-center gap-1.5">
                  <Badge variant="gold">{gpu.deviceClass}</Badge>
                  <Badge variant={gpu.verificationStatus === 'verified' ? 'jade' : 'stone'}>
                    {gpu.verificationStatus}
                  </Badge>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="lg:col-span-7">
        {selectedGpu ? (
          <RPGStatPanel
            title={`${selectedGpu.vendor} ${selectedGpu.model}`}
            tamilLabel="GPU விவரங்கள்"
            badge={
              <div className="flex gap-1.5">
                <Badge variant="gold">{selectedGpu.deviceClass} GPU</Badge>
                <Badge variant={selectedGpu.verificationStatus === 'verified' ? 'jade' : 'stone'}>
                  {selectedGpu.verificationStatus}
                </Badge>
              </div>
            }
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <HardwareStat
                label="Device Class"
                value={selectedGpu.deviceClass}
                subvalue="Laptop & desktop GPUs never merge"
                icon={Monitor}
              />
              <HardwareStat
                label="VRAM / Architecture"
                value={`${selectedGpu.vramGb} GB`}
                subvalue={selectedGpu.architecture || 'Architecture unrecorded'}
                icon={Monitor}
              />
              <HardwareStat
                label="TGP Range (Min–Max)"
                value={
                  selectedGpu.tgpMinW
                    ? `${selectedGpu.tgpMinW}–${selectedGpu.tgpMaxW || selectedGpu.tgpMinW} W`
                    : null
                }
                unknownText="Not applicable / Unknown"
              />
              <HardwareStat
                label="Benchmark Source & Date"
                value={selectedGpu.benchmarkSource || null}
                subvalue={
                  selectedGpu.source?.retrievedAt || selectedGpu.createdAt
                    ? `Catalog date: ${new Date(
                        selectedGpu.source?.retrievedAt || selectedGpu.createdAt
                      )
                        .toISOString()
                        .slice(0, 10)}`
                    : 'Date unknown'
                }
                unknownText="No benchmark score"
              />
            </div>
          </RPGStatPanel>
        ) : (
          <p className="text-sm text-[#8f8574]">Select a GPU to view normalized specifications.</p>
        )}
      </div>
    </div>
  );

  return (
    <Tabs
      tabs={[
        {
          id: 'gpus',
          label: 'GPU Catalog (Class-Separated)',
          tamilLabel: 'GPU',
          content: gpuPanel,
        },
        { id: 'cpus', label: 'CPU Catalog', tamilLabel: 'CPU', content: cpuPanel },
      ]}
      defaultTabId="gpus"
    />
  );
}
