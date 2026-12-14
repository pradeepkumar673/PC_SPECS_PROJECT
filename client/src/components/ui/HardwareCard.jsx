import { Cpu, HardDrive, Laptop, Monitor, Zap } from 'lucide-react';
import { Badge } from './Badge.jsx';

export function HardwareCard({
  modelCode,
  familyName,
  manufacturer,
  cpuModel,
  gpuModel,
  deviceClass,
  ramGb,
  storageGb,
  gpuTgpW,
  displayResolution,
  verificationStatus = 'unverified',
  surface = 'light',
  actions = null,
  className = '',
}) {
  const isLight = surface === 'light';

  return (
    <article
      className={`flex flex-col justify-between rounded-xl border p-5 transition ${
        isLight
          ? 'border-[#AA8950]/50 bg-[#FAF6EC] text-[#211F1B] shadow-[0_14px_34px_-14px_rgba(33,31,27,0.22)] hover:border-[#AA8950]'
          : 'border-[#AA8950]/35 bg-[#192D21] text-[#FAF6EC] shadow-[0_18px_42px_-16px_rgba(10,18,13,0.72)] hover:border-[#E9A6B7]/55'
      } ${className}`}
    >
      <div>
        <div className="flex items-start justify-between gap-2">
          <div>
            <span
              className={`font-numeric text-xs font-semibold tracking-wider uppercase ${
                isLight ? 'text-[#A94C36]' : 'text-[#E9A6B7]'
              }`}
            >
              {manufacturer || 'Hardware SKU'}
            </span>
            <h3 className="font-display mt-0.5 text-xl font-bold tracking-tight">
              {modelCode || familyName || 'Custom Rig'}
            </h3>
            {familyName && modelCode && (
              <p className={`text-xs ${isLight ? 'text-[#5A5244]' : 'text-[#C9D2C4]'}`}>
                {familyName}
              </p>
            )}
          </div>
          <Badge variant={verificationStatus === 'verified' ? 'jade' : 'stone'}>
            {verificationStatus}
          </Badge>
        </div>

        <dl
          className={`mt-4 grid gap-2.5 border-t pt-4 text-xs ${
            isLight ? 'border-[#AA8950]/25' : 'border-[#AA8950]/20'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <dt
              className={`inline-flex items-center gap-1.5 ${isLight ? 'text-[#5A5244]' : 'text-[#8F9B8A]'}`}
            >
              <Cpu className="h-3.5 w-3.5 text-[#AA8950]" aria-hidden="true" />
              <span>Processor</span>
            </dt>
            <dd className="text-right font-medium">{cpuModel || 'Not specified'}</dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt
              className={`inline-flex items-center gap-1.5 ${isLight ? 'text-[#5A5244]' : 'text-[#8F9B8A]'}`}
            >
              <Monitor className="h-3.5 w-3.5 text-[#AA8950]" aria-hidden="true" />
              <span>Graphics</span>
            </dt>
            <dd className="text-right font-medium">
              {gpuModel || 'Not specified'}
              {deviceClass ? ` [${deviceClass}]` : ''}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt
              className={`inline-flex items-center gap-1.5 ${isLight ? 'text-[#5A5244]' : 'text-[#8F9B8A]'}`}
            >
              <Zap className="h-3.5 w-3.5 text-[#AA8950]" aria-hidden="true" />
              <span>GPU TGP</span>
            </dt>
            <dd className="font-numeric text-right font-semibold">
              {gpuTgpW ? `${gpuTgpW} W` : <Badge variant="stone">TGP Unknown</Badge>}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt
              className={`inline-flex items-center gap-1.5 ${isLight ? 'text-[#5A5244]' : 'text-[#8F9B8A]'}`}
            >
              <HardDrive className="h-3.5 w-3.5 text-[#AA8950]" aria-hidden="true" />
              <span>Memory &amp; Panel</span>
            </dt>
            <dd className="font-numeric text-right">
              {ramGb ? `${ramGb} GB` : '—'}
              {storageGb ? ` / ${storageGb} GB` : ''}
              {displayResolution ? ` • ${displayResolution}` : ''}
            </dd>
          </div>
        </dl>
      </div>

      {actions && (
        <div
          className={`mt-4 flex items-center justify-between gap-2 border-t pt-3 ${
            isLight ? 'border-[#AA8950]/25' : 'border-[#AA8950]/20'
          }`}
        >
          <span
            className={`inline-flex items-center gap-1 text-[11px] ${isLight ? 'text-[#5A5244]' : 'text-[#8F9B8A]'}`}
          >
            <Laptop className="h-3.5 w-3.5 text-[#AA8950]" aria-hidden="true" />
            <span>No magic overall score</span>
          </span>
          <div>{actions}</div>
        </div>
      )}
    </article>
  );
}
