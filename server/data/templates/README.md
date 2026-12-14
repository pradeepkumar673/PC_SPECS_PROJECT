# Manual Curated Import Templates

Use these CSV and JSON templates to prepare lawful, verified hardware (`cpus`, `gpus`, `laptops`) and `benchmarks` datasets for import via `npm --workspace=server run import:manual`.

## Mandatory Rules

1. **Attribution & License**: Every row MUST include `sourceName`, `sourceUrl`, `licenseNotes`, and `retrievedAt` (or `observedAt` for benchmarks).
2. **No Fabricated Values**: Leave unknown fields blank (`""` or `null`) — the validator stores unknown values as `null` rather than guessing.
3. **Distinct Device Classes**: `gpus` and `benchmarks` MUST specify `deviceClass` / `gpuDeviceClass` as `laptop`, `desktop`, or `integrated`.
4. **Units**:
   - `baseClockMhz`, `boostClockMhz`: MHz (integer)
   - `vramGb`: GB (number, `0` for unified/integrated GPU memory if dedicated VRAM is absent)
   - `tgpMinW`, `tgpMaxW`, `gpuTgpW`: Watts (integer)
   - `ramGb`, `storageGb`: GB (integer)
   - `displayResolution`, `resolution`: `WIDTHxHEIGHT` (e.g., `1920x1080`, `2560x1600`)
   - `averageFps`, `low1PercentFps`: FPS (`low1PercentFps <= averageFps`)
5. **Template Status**: Rows inside `*.template.csv` / `*.template.json` are illustrative schema templates only (`verificationStatus: sample` or `unverified`). Replace with verified records before importing into production.
