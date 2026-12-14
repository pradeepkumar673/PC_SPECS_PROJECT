export function DataTable({
  columns = [],
  rows = [],
  rowKey = (row, index) => row.id || index,
  emptyMessage = 'No records available.',
  surface = 'dark',
  className = '',
}) {
  const isLight = surface === 'light';

  return (
    <div
      className={`overflow-x-auto rounded-xl border ${
        isLight
          ? 'border-[#AA8950]/45 bg-[#FAF6EC] text-[#211F1B]'
          : 'border-[#AA8950]/30 bg-[#14231B] text-[#FAF6EC]'
      } ${className}`}
    >
      <table className="w-full text-left text-xs">
        <thead
          className={`border-b text-[11px] font-semibold tracking-wider uppercase ${
            isLight
              ? 'border-[#AA8950]/30 bg-[#E5D7B9] text-[#211F1B]'
              : 'border-[#AA8950]/25 bg-[#203B2B] text-[#E5C98F]'
          }`}
        >
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                className={`px-4 py-3 ${col.align === 'right' ? 'text-right' : 'text-left'}`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className={`divide-y ${isLight ? 'divide-[#AA8950]/20' : 'divide-[#AA8950]/15'}`}>
          {rows.length === 0 ? (
            <tr>
              <td
                colSpan={Math.max(1, columns.length)}
                className={`px-4 py-6 text-center ${isLight ? 'text-[#5A5244]' : 'text-[#8F9B8A]'}`}
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            rows.map((row, idx) => (
              <tr
                key={rowKey(row, idx)}
                className={isLight ? 'hover:bg-[#F1E8D2]/70' : 'hover:bg-[#203B2B]/55'}
              >
                {columns.map((col) => {
                  const val = row[col.key];
                  return (
                    <td
                      key={col.key}
                      className={`px-4 py-3 ${col.numeric ? 'font-numeric' : ''} ${
                        col.align === 'right' ? 'text-right' : 'text-left'
                      }`}
                    >
                      {col.render ? col.render(val, row) : (val ?? '—')}
                    </td>
                  );
                })}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
