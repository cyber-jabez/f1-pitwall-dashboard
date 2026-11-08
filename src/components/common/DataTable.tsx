import React, { useState } from 'react'

export interface Column<T> {
  key: string
  header: React.ReactNode
  align?: 'left' | 'center' | 'right'
  width?: string
  sortable?: boolean
  render: (item: T, index: number) => React.ReactNode
}

export interface DataTableProps<T> {
  columns: Column<T>[]
  data: T[]
  keyExtractor: (item: T, index: number) => string
  teamColorExtractor?: (item: T) => string | undefined
  highlightLeader?: boolean
  selectedKey?: string
  onRowClick?: (item: T) => void
  density?: 'standard' | 'compact'
  emptyMessage?: string
  className?: string
}

export function DataTable<T>({
  columns,
  data,
  keyExtractor,
  teamColorExtractor,
  selectedKey,
  onRowClick,
  density = 'standard',
  emptyMessage = 'No telemetry records available.',
  className = '',
}: DataTableProps<T>) {
  const [sortKey, setSortKey] = useState<string | null>(null)
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc')

  const rowHeight = density === 'compact' ? 'h-8 py-1' : 'h-10 py-2'

  const handleHeaderClick = (col: Column<T>) => {
    if (!col.sortable) return
    if (sortKey === col.key) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortKey(col.key)
      setSortOrder('asc')
    }
  }

  return (
    <div className={`w-full overflow-x-auto border-t border-b border-white/[0.08] select-none ${className}`}>
      <table className="w-full text-left font-mono text-xs border-collapse">
        {/* Sticky Header with Hairline Rule */}
        <thead className="sticky top-14 z-20 bg-ink border-b border-white/[0.08]">
          <tr>
            {/* 3px team color column gutter */}
            {teamColorExtractor && <th className="w-[3px] p-0" />}

            {columns.map((col) => {
              const alignClass =
                col.align === 'right'
                  ? 'text-right'
                  : col.align === 'center'
                  ? 'text-center'
                  : 'text-left'

              const isSorted = sortKey === col.key

              return (
                <th
                  key={col.key}
                  style={col.width ? { width: col.width } : undefined}
                  onClick={() => handleHeaderClick(col)}
                  className={`px-3 py-2.5 text-[10px] font-mono font-bold uppercase tracking-wider text-graphite-400 bg-ink ${alignClass} ${
                    col.sortable ? 'cursor-pointer hover:text-white transition-colors' : ''
                  }`}
                >
                  <span className="inline-flex items-center gap-1">
                    {col.header}
                    {col.sortable && isSorted && (
                      <span className="text-rosso">{sortOrder === 'asc' ? '▲' : '▼'}</span>
                    )}
                  </span>
                </th>
              )
            })}
          </tr>
        </thead>

        {/* Hairline Row Rules, Right-Aligned Tabular Numerals, 3px Team Bar, Red Left Hover Marker */}
        <tbody className="divide-y divide-white/[0.05]">
          {data.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length + (teamColorExtractor ? 1 : 0)}
                className="py-12 text-center text-graphite-400 font-mono text-xs uppercase"
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            data.map((item, index) => {
              const rowKey = keyExtractor(item, index)
              const isSelected = selectedKey === rowKey
              const teamColor = teamColorExtractor ? teamColorExtractor(item) : undefined

              return (
                <tr
                  key={rowKey}
                  onClick={() => onRowClick && onRowClick(item)}
                  tabIndex={onRowClick ? 0 : undefined}
                  onKeyDown={(e) => {
                    if (onRowClick && (e.key === 'Enter' || e.key === ' ')) {
                      onRowClick(item)
                    }
                  }}
                  className={`group relative transition-colors duration-100 ${
                    onRowClick ? 'cursor-pointer focus-visible:outline-none focus-visible:bg-graphite-800' : ''
                  } ${
                    isSelected
                      ? 'bg-graphite-800'
                      : 'hover:bg-graphite-800/60'
                  }`}
                >
                  {/* 3px Team Identification Bar at Row Start */}
                  {teamColorExtractor && (
                    <td className="w-[3px] p-0 relative">
                      <div
                        className="w-[3px] h-full absolute inset-0"
                        style={{ backgroundColor: teamColor || 'transparent' }}
                      />
                    </td>
                  )}

                  {/* Columns */}
                  {columns.map((col, colIdx) => {
                    const alignClass =
                      col.align === 'right'
                        ? 'text-right tabular-nums'
                        : col.align === 'center'
                        ? 'text-center'
                        : 'text-left'

                    return (
                      <td
                        key={col.key}
                        className={`relative px-3 ${rowHeight} text-graphite-200 ${alignClass}`}
                      >
                        {/* 2px Red Left Marker on Row Hover */}
                        {colIdx === 0 && (
                          <span className="absolute left-0 top-0 bottom-0 w-[2px] bg-rosso opacity-0 group-hover:opacity-100 transition-opacity" />
                        )}
                        {col.render(item, index)}
                      </td>
                    )
                  })}
                </tr>
              )
            })
          )}
        </tbody>
      </table>
    </div>
  )
}

export default DataTable

