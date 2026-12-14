import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts';

const DEFAULT_PALETTE = ['#294C36', '#718A5D', '#AA8950', '#E9A6B7'];

function ChartTooltipContent({ active, payload }) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0];
  return (
    <div className="rounded-lg border border-[#AA8950]/70 bg-[#14231B] px-3 py-2 text-xs text-[#FAF6EC] shadow-xl">
      <div className="font-display text-sm font-semibold text-[#F4C8D2]">
        {item?.payload?.label}
      </div>
      <div className="font-numeric mt-0.5 text-[#FAF6EC]">{item?.value} FPS</div>
      {item?.payload?.note && <div className="text-[11px] text-[#C9D2C4]">{item.payload.note}</div>}
    </div>
  );
}

export function FantasyChart({
  data = [],
  dataKey = 'fps',
  xKey = 'label',
  targetLine = null,
  height = 220,
  className = '',
}) {
  if (!data || data.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[#AA8950]/40 bg-[#14231B]/70 p-6 text-center text-xs text-[#8F9B8A]">
        No verified telemetry points available to chart.
      </div>
    );
  }

  return (
    <div className={`w-full min-w-0 ${className}`} style={{ height }}>
      <ResponsiveContainer width="100%" height={height} minWidth={0}>
        <BarChart data={data} margin={{ top: 10, right: 14, left: 0, bottom: 4 }}>
          <CartesianGrid stroke="#AA8950" strokeOpacity={0.14} strokeDasharray="3 3" />
          <XAxis dataKey={xKey} stroke="#C9D2C4" fontSize={12} />
          <YAxis stroke="#C9D2C4" fontSize={12} unit=" FPS" />
          <RechartsTooltip content={<ChartTooltipContent />} />
          {targetLine !== null && (
            <ReferenceLine
              y={Number(targetLine)}
              stroke="#E9A6B7"
              strokeDasharray="4 4"
              label={{ value: `${targetLine} FPS`, fill: '#F4C8D2', fontSize: 11 }}
            />
          )}
          <Bar dataKey={dataKey} radius={[4, 4, 0, 0]}>
            {data.map((entry, idx) => (
              <Cell
                key={entry[xKey] || idx}
                fill={entry.color || DEFAULT_PALETTE[idx % DEFAULT_PALETTE.length]}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
