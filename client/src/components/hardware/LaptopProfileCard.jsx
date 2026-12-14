import { Cpu, HardDrive, Laptop, MemoryStick, Monitor, Zap } from 'lucide-react';
import { TAMIL_LABELS } from '../../theme/tamilCopy.js';
import { RPGStatPanel } from '../ui/RPGStatPanel.jsx';
import { HardwareStat } from '../ui/HardwareStat.jsx';
import { Badge } from '../ui/Badge.jsx';

/**
 * Displays an exact laptop configuration or manual hardware build using RPG stat-panel
 * framing. Explicitly marks unverified/user-entered fields and avoids synthetic overall scores.
 */
export function LaptopProfileCard({ hardware, actions = null }) {
  if (!hardware) return null;

  const isManual =
    hardware.mode === 'manual' || (!hardware.laptopConfiguration && hardware.customSpecsJson);
  const cfg = hardware.laptopConfiguration;
  const custom = hardware.customSpecsJson;

  const title = hardware.name || cfg?.exactModelCode || 'Custom Hardware Configuration';
  const cpuText = cfg
    ? `${cfg.cpu?.vendor || ''} ${cfg.cpu?.model || ''}`.trim()
    : custom?.cpuLabel || custom?.cpuId || null;
  const gpuText = cfg
    ? `${cfg.gpu?.vendor || ''} ${cfg.gpu?.model || ''}`.trim()
    : custom?.gpuLabel || custom?.gpuId || null;
  const gpuClass = cfg?.gpu?.deviceClass || custom?.deviceClass || null;
  const vramGb = cfg ? cfg.gpu?.vramGb : custom?.vramGb;
  const ramGb = cfg ? cfg.ramGb : custom?.ramGb;
  const tgpW = cfg ? cfg.gpuTgpW : custom?.gpuTgpW;
  const resolution = cfg ? cfg.displayResolution : custom?.displayResolution;
  const storageGb = cfg ? cfg.storageGb : custom?.storageGb;

  const verificationStatus = isManual ? 'unverified' : cfg?.verificationStatus || 'unverified';

  return (
    <RPGStatPanel
      title={title}
      tamilLabel={TAMIL_LABELS.nav.hardware.ta}
      badge={
        <div className="flex flex-wrap items-center gap-1.5">
          {isManual ? (
            <Badge variant="vermilion">User-Entered • Unverified</Badge>
          ) : (
            <Badge variant={verificationStatus === 'verified' ? 'jade' : 'stone'}>
              {verificationStatus}
            </Badge>
          )}
          {gpuClass && <Badge variant="gold">{gpuClass} GPU</Badge>}
        </div>
      }
    >
      {cfg && (
        <div className="mb-3 rounded-lg border border-[#c8a25a]/20 bg-[#171411] px-3.5 py-2 text-xs text-[#cbbda2]">
          <span className="text-[#8f8574]">Family: </span>
          <span>
            {cfg.family?.manufacturer?.name} {cfg.family?.series} {cfg.family?.modelFamily}
          </span>
          <span className="mx-2 text-[#8f8574]">•</span>
          <span className="text-[#8f8574]">Exact SKU: </span>
          <span className="font-mono-spec font-semibold text-[#e0bc72]">{cfg.exactModelCode}</span>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <HardwareStat
          label="Processor (CPU)"
          value={cpuText}
          subvalue={
            isManual
              ? 'Unverified manual entry'
              : cfg?.cpu?.cores
                ? `${cfg.cpu.cores}C / ${cfg.cpu.threads}T`
                : null
          }
          unknownText="CPU Unknown"
          icon={Cpu}
        />
        <HardwareStat
          label="Graphics (GPU)"
          value={gpuText}
          subvalue={gpuClass ? `Device class: ${gpuClass}` : 'Class unverified'}
          unknownText="GPU Unknown"
          icon={Laptop}
        />
        <HardwareStat
          label="VRAM"
          value={vramGb !== null && vramGb !== undefined ? `${vramGb} GB` : null}
          unknownText="VRAM Unknown"
          icon={Monitor}
        />
        <HardwareStat
          label="System RAM"
          value={ramGb ? `${ramGb} GB` : null}
          subvalue={cfg?.ramType || (isManual ? 'Channel/speed not inferred' : null)}
          unknownText="RAM Unknown"
          icon={MemoryStick}
        />
        <HardwareStat
          label="GPU TGP"
          value={tgpW ? `${tgpW} W` : null}
          unknownText="TGP Unknown"
          icon={Zap}
        />
        <HardwareStat
          label="Display"
          value={resolution || null}
          subvalue={cfg?.refreshRateHz ? `${cfg.refreshRateHz} Hz` : null}
          unknownText="Display Unknown"
          icon={Monitor}
        />
        <HardwareStat
          label="Storage"
          value={storageGb ? `${storageGb} GB` : null}
          unknownText="Optional / Unknown"
          icon={HardDrive}
          className="sm:col-span-2"
        />
      </div>

      <p className="mt-3 text-[11px] text-[#8f8574]">
        No synthetic overall hardware score is displayed; TGP, RAM channel, and thermal headroom are
        never silently inferred from a laptop family name.
      </p>

      {actions && <div className="mt-4 flex flex-wrap gap-3">{actions}</div>}
    </RPGStatPanel>
  );
}
