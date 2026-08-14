import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { conversations, type RiskLevel } from '../data/conversations'
import {
  SearchIcon,
  SortIcon,
  FilterIcon,
  SettingsIcon,
  ExportIcon,
  ArrowDownIcon,
  ArrowUpIcon,
  FlagIcon,
  AlertTriangleIcon,
  EyeIcon,
  WalletIcon,
  HighRiskIcon,
  WatchIcon,
  StableIcon,
  HighRiskDot,
  WatchDot,
  StableDot,
  ChatContactIcon,
  MailContactIcon,
} from '../icons'

const filterOptions = ['All', 'High risk', 'Watch', 'Stable'] as const
type FilterOption = (typeof filterOptions)[number]

const filterIcons: Partial<Record<FilterOption, typeof HighRiskIcon>> = {
  'High risk': HighRiskIcon,
  Watch: WatchIcon,
  Stable: StableIcon,
}

const filterToRisk: Partial<Record<FilterOption, RiskLevel>> = {
  'High risk': 'high',
  Watch: 'watch',
  Stable: 'stable',
}

const riskGroups: { risk: RiskLevel; label: string; Icon: typeof HighRiskDot }[] = [
  { risk: 'high', label: 'High risk', Icon: HighRiskDot },
  { risk: 'watch', label: 'Watch', Icon: WatchDot },
  { risk: 'stable', label: 'Stable', Icon: StableDot },
]

const healthStyles: Record<RiskLevel, { badge: string; dot: string }> = {
  high: { badge: 'bg-red-50 text-red-600', dot: 'bg-red-500' },
  watch: { badge: 'bg-amber-50 text-amber-600', dot: 'bg-amber-500' },
  stable: { badge: 'bg-green-50 text-green-600', dot: 'bg-green-500' },
}

const healthLabel: Record<RiskLevel, string> = {
  high: 'High risk',
  watch: 'Watch',
  stable: 'Stable',
}

const portraitIds: Record<string, number> = {
  'tobias-reiter': 220453,
  'lena-vogt': 774909,
  'david-kern': 1043471,
  'marco-brunner': 2379004,
  'anna-weiss': 733872,
  'sophie-dubois': 1239291,
}

type SortField = 'name' | 'health' | 'ltv' | 'trend'

const sortOptions: { field: SortField; label: string }[] = [
  { field: 'name', label: 'Name' },
  { field: 'health', label: 'Health score' },
  { field: 'ltv', label: 'LTV' },
  { field: 'trend', label: 'Trend' },
]

const segmentOptions = ['VIP', 'Repeat buyer', 'First-time buyer']

type ColumnKey = 'segment' | 'company' | 'ltv' | 'trend' | 'activity' | 'contact'

const columnOptions: { key: ColumnKey; label: string }[] = [
  { key: 'segment', label: 'Segment' },
  { key: 'company', label: 'Company' },
  { key: 'ltv', label: 'LTV' },
  { key: 'trend', label: 'Trend' },
  { key: 'activity', label: 'Activity' },
  { key: 'contact', label: 'Contact' },
]

function parseLtv(ltv: string): number {
  return Number(ltv.replace(/[^0-9.-]/g, '')) || 0
}

function parseTrend(trend: string): number {
  if (trend === 'n/a') return 0
  return Number(trend.replace('%', '')) || 0
}

function csvEscape(value: string): string {
  return /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

function buildCsv(header: string[], rows: string[][]): string {
  return [header, ...rows].map((row) => row.map(csvEscape).join(',')).join('\n')
}

function excelXmlEscape(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

function buildExcelXml(sheetName: string, header: string[], rows: string[][]): string {
  const cellsRow = (values: string[]) =>
    `<Row>${values.map((value) => `<Cell><Data ss:Type="String">${excelXmlEscape(value)}</Data></Cell>`).join('')}</Row>`

  return `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Worksheet ss:Name="${excelXmlEscape(sheetName)}">
  <Table>
   ${cellsRow(header)}
   ${rows.map(cellsRow).join('\n   ')}
  </Table>
 </Worksheet>
</Workbook>`
}

type Sentiment = 'positive' | 'negative' | 'neutral'

const sentimentClasses: Record<Sentiment, string> = {
  positive: 'bg-green-50 text-green-600',
  negative: 'bg-red-50 text-red-600',
  neutral: 'bg-amber-50 text-amber-600',
}

interface StatCardProps {
  label: string
  value: string
  comparison: string
  changeValue: string
  changeDirection: 'up' | 'down'
  sentiment: Sentiment
  Icon: typeof FlagIcon
}

function StatCard({ label, value, comparison, changeValue, changeDirection, sentiment, Icon }: StatCardProps) {
  const ChangeArrow = changeDirection === 'up' ? ArrowUpIcon : ArrowDownIcon
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="text-base font-medium text-gray-900">{label}</div>
        <span className="text-brand">
          <Icon />
        </span>
      </div>
      <div className="mt-4 flex items-center gap-2">
        <span className="text-3xl font-bold text-gray-900">{value}</span>
        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${sentimentClasses[sentiment]}`}>
          <ChangeArrow />
          {changeValue}
        </span>
      </div>
      <div className="mt-2 text-sm text-gray-400">vs. {comparison} last period</div>
    </div>
  )
}

type OpenMenu = 'sort' | 'filter' | 'view' | 'export' | null

export default function DetectPage() {
  const [activeFilter, setActiveFilter] = useState<FilterOption>('All')

  const filterRefs = useRef<Partial<Record<FilterOption, HTMLButtonElement>>>({})
  const [filterIndicator, setFilterIndicator] = useState({ left: 0, width: 0 })

  useLayoutEffect(() => {
    const node = filterRefs.current[activeFilter]
    if (node) {
      setFilterIndicator({ left: node.offsetLeft, width: node.offsetWidth })
    }
  }, [activeFilter])

  const [openMenu, setOpenMenu] = useState<OpenMenu>(null)
  const actionsRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (actionsRef.current && !actionsRef.current.contains(event.target as Node)) {
        setOpenMenu(null)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const [sortField, setSortField] = useState<SortField | null>(null)
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc')

  function handleSortClick(field: SortField) {
    if (sortField === field) {
      setSortDirection((direction) => (direction === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortField(field)
      setSortDirection(field === 'name' ? 'asc' : 'desc')
    }
  }

  const [segmentFilter, setSegmentFilter] = useState<Set<string>>(new Set())

  function toggleSegment(segment: string) {
    setSegmentFilter((prev) => {
      const next = new Set(prev)
      if (next.has(segment)) {
        next.delete(segment)
      } else {
        next.add(segment)
      }
      return next
    })
  }

  const [visibleColumns, setVisibleColumns] = useState<Record<ColumnKey, boolean>>({
    segment: true,
    company: true,
    ltv: true,
    trend: true,
    activity: true,
    contact: true,
  })

  function toggleColumn(key: ColumnKey) {
    setVisibleColumns((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const flaggedToday = conversations.length
  const highRiskCount = conversations.filter((c) => c.risk === 'high').length
  const watchingCount = 3
  const ltvAtRisk = '€4,270'

  const visibleGroups =
    activeFilter === 'All' ? riskGroups : riskGroups.filter((group) => group.risk === filterToRisk[activeFilter])

  function getRowsForGroup(risk: RiskLevel) {
    let rows = conversations.filter((c) => c.risk === risk)
    if (segmentFilter.size > 0) {
      rows = rows.filter((row) => segmentFilter.has(row.segment))
    }
    if (sortField) {
      rows = [...rows].sort((a, b) => {
        let comparison = 0
        if (sortField === 'name') comparison = a.name.localeCompare(b.name)
        else if (sortField === 'health') comparison = a.healthScore - b.healthScore
        else if (sortField === 'ltv') comparison = parseLtv(a.ltv) - parseLtv(b.ltv)
        else if (sortField === 'trend') comparison = parseTrend(a.trend) - parseTrend(b.trend)
        return sortDirection === 'asc' ? comparison : -comparison
      })
    }
    return rows
  }

  function getExportData() {
    const header = ['Name', 'Segment', 'Company', 'Health', 'Score', 'LTV', 'Trend', 'Contact method']
    const rows = visibleGroups.flatMap((group) =>
      getRowsForGroup(group.risk).map((row) => [
        row.name,
        row.segment,
        row.company,
        healthLabel[row.risk],
        String(row.healthScore),
        row.ltv,
        row.trend,
        row.contactMethod,
      ]),
    )
    return { header, rows }
  }

  function handleExportCsv() {
    const { header, rows } = getExportData()
    const blob = new Blob([buildCsv(header, rows)], { type: 'text/csv;charset=utf-8;' })
    triggerDownload(blob, 'signal-detect-export.csv')
    setOpenMenu(null)
  }

  function handleExportXls() {
    const { header, rows } = getExportData()
    const blob = new Blob([buildExcelXml('Signal Export', header, rows)], { type: 'application/vnd.ms-excel' })
    triggerDownload(blob, 'signal-detect-export.xls')
    setOpenMenu(null)
  }

  function handleExportPdf() {
    const { header, rows } = getExportData()
    const doc = new jsPDF()
    doc.setFontSize(14)
    doc.text('Signal — Detect Export', 14, 16)
    autoTable(doc, {
      head: [header],
      body: rows,
      startY: 22,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [67, 97, 238] },
    })
    doc.save('signal-detect-export.pdf')
    setOpenMenu(null)
  }

  const visibleColumnCount = 2 + columnOptions.filter((column) => visibleColumns[column.key]).length

  return (
    <div className="flex-1 px-8 py-8">
      <div className="flex items-start justify-between gap-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Detect</h1>
          <p className="mt-1 text-gray-500">Conversations where churn risk is rising, ranked by signal strength.</p>
        </div>
        <div className="relative">
          <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-gray-400">
            <SearchIcon />
          </span>
          <input
            type="text"
            placeholder="Search conversations..."
            className="w-64 rounded-lg border border-gray-200 py-2 pl-9 pr-3 text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand/20"
          />
        </div>
      </div>

      <div className="mt-6 grid grid-cols-4 gap-4">
        <StatCard
          label="Flagged today"
          value={String(flaggedToday)}
          comparison="4"
          changeValue="+50%"
          changeDirection="up"
          sentiment="negative"
          Icon={FlagIcon}
        />
        <StatCard
          label="High risk"
          value={String(highRiskCount)}
          comparison="3"
          changeValue="-33%"
          changeDirection="down"
          sentiment="positive"
          Icon={AlertTriangleIcon}
        />
        <StatCard
          label="Watching"
          value={String(watchingCount)}
          comparison="2"
          changeValue="+50%"
          changeDirection="up"
          sentiment="neutral"
          Icon={EyeIcon}
        />
        <StatCard
          label="LTV at risk"
          value={ltvAtRisk}
          comparison="€3,100"
          changeValue="+38%"
          changeDirection="up"
          sentiment="negative"
          Icon={WalletIcon}
        />
      </div>

      <div className="mt-10 flex items-center justify-between">
        <div className="relative inline-flex gap-1 rounded-lg border border-[#EBE6E7] bg-white p-1">
          <span
            className="pointer-events-none absolute inset-y-1 rounded bg-brand shadow-[0_2px_4px_0_rgba(0,0,0,0.15)] transition-all duration-300 ease-out"
            style={{ left: filterIndicator.left, width: filterIndicator.width }}
          />
          {filterOptions.map((option) => {
            const isActive = option === activeFilter
            const Icon = filterIcons[option]
            return (
              <button
                key={option}
                ref={(node) => {
                  filterRefs.current[option] = node ?? undefined
                }}
                type="button"
                onClick={() => setActiveFilter(option)}
                className={`relative z-10 flex cursor-pointer items-center gap-1.5 rounded px-4 py-1.5 text-sm font-medium transition-colors ${
                  isActive ? 'text-white' : 'text-gray-800 hover:text-gray-900'
                }`}
              >
                {Icon && <Icon />}
                {option}
              </button>
            )
          })}
        </div>

        <div ref={actionsRef} className="flex items-center gap-2">
          <div className="flex items-center rounded-lg border border-gray-200 bg-white">
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenMenu(openMenu === 'sort' ? null : 'sort')}
                className={`flex cursor-pointer items-center gap-1.5 rounded-l-lg px-3 py-1.5 text-sm hover:bg-gray-50 ${
                  sortField ? 'text-brand' : 'text-gray-700'
                }`}
              >
                <SortIcon />
                Sort
              </button>
              {openMenu === 'sort' && (
                <div className="absolute right-0 top-full z-20 mt-2 w-48 rounded-lg border border-gray-200 bg-white p-1 shadow-lg">
                  {sortOptions.map((option) => (
                    <button
                      key={option.field}
                      type="button"
                      onClick={() => handleSortClick(option.field)}
                      className={`flex w-full cursor-pointer items-center justify-between rounded-md px-3 py-1.5 text-left text-sm hover:bg-gray-50 ${
                        sortField === option.field ? 'font-medium text-brand' : 'text-gray-700'
                      }`}
                    >
                      {option.label}
                      {sortField === option.field &&
                        (sortDirection === 'asc' ? <ArrowUpIcon /> : <ArrowDownIcon />)}
                    </button>
                  ))}
                  {sortField && (
                    <>
                      <div className="my-1 h-px bg-gray-100" />
                      <button
                        type="button"
                        onClick={() => setSortField(null)}
                        className="flex w-full cursor-pointer items-center rounded-md px-3 py-1.5 text-left text-sm text-gray-500 hover:bg-gray-50"
                      >
                        Clear sort
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>

            <div className="h-5 w-px bg-gray-200" />

            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenMenu(openMenu === 'filter' ? null : 'filter')}
                className={`flex cursor-pointer items-center gap-1.5 rounded-r-lg px-3 py-1.5 text-sm hover:bg-gray-50 ${
                  segmentFilter.size > 0 ? 'text-brand' : 'text-gray-700'
                }`}
              >
                <FilterIcon />
                Filter
                {segmentFilter.size > 0 && (
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-brand text-[10px] font-medium text-white">
                    {segmentFilter.size}
                  </span>
                )}
              </button>
              {openMenu === 'filter' && (
                <div className="absolute right-0 top-full z-20 mt-2 w-52 rounded-lg border border-gray-200 bg-white p-1 shadow-lg">
                  <div className="px-3 py-1.5 text-xs font-medium uppercase tracking-wide text-gray-400">Segment</div>
                  {segmentOptions.map((segment) => (
                    <label
                      key={segment}
                      className="flex cursor-pointer items-center gap-2 rounded-md px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
                    >
                      <input
                        type="checkbox"
                        checked={segmentFilter.has(segment)}
                        onChange={() => toggleSegment(segment)}
                        className="h-3.5 w-3.5 accent-brand"
                      />
                      {segment}
                    </label>
                  ))}
                  {segmentFilter.size > 0 && (
                    <>
                      <div className="my-1 h-px bg-gray-100" />
                      <button
                        type="button"
                        onClick={() => setSegmentFilter(new Set())}
                        className="flex w-full cursor-pointer items-center rounded-md px-3 py-1.5 text-left text-sm text-gray-500 hover:bg-gray-50"
                      >
                        Clear filters
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'view' ? null : 'view')}
              className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
            >
              <SettingsIcon />
              View settings
            </button>
            {openMenu === 'view' && (
              <div className="absolute right-0 top-full z-20 mt-2 w-52 rounded-lg border border-gray-200 bg-white p-1 shadow-lg">
                <div className="px-3 py-1.5 text-xs font-medium uppercase tracking-wide text-gray-400">Columns</div>
                {columnOptions.map((column) => (
                  <label
                    key={column.key}
                    className="flex cursor-pointer items-center gap-2 rounded-md px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
                  >
                    <input
                      type="checkbox"
                      checked={visibleColumns[column.key]}
                      onChange={() => toggleColumn(column.key)}
                      className="h-3.5 w-3.5 accent-brand"
                    />
                    {column.label}
                  </label>
                ))}
              </div>
            )}
          </div>

          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'export' ? null : 'export')}
              className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
            >
              <ExportIcon />
              Export
            </button>
            {openMenu === 'export' && (
              <div className="absolute right-0 top-full z-20 mt-2 w-44 rounded-lg border border-gray-200 bg-white p-1 shadow-lg">
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="flex w-full cursor-pointer items-center rounded-md px-3 py-1.5 text-left text-sm text-gray-700 hover:bg-gray-50"
                >
                  Export as CSV
                </button>
                <button
                  type="button"
                  onClick={handleExportXls}
                  className="flex w-full cursor-pointer items-center rounded-md px-3 py-1.5 text-left text-sm text-gray-700 hover:bg-gray-50"
                >
                  Export as Excel (.xls)
                </button>
                <button
                  type="button"
                  onClick={handleExportPdf}
                  className="flex w-full cursor-pointer items-center rounded-md px-3 py-1.5 text-left text-sm text-gray-700 hover:bg-gray-50"
                >
                  Export as PDF
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-4 overflow-hidden rounded-xl border border-gray-200">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="bg-gray-50 text-xs font-medium uppercase tracking-wide text-gray-400">
              <th className="px-4 py-2.5 font-medium">Name</th>
              {visibleColumns.segment && <th className="px-4 py-2.5 font-medium">Segment</th>}
              {visibleColumns.company && <th className="px-4 py-2.5 font-medium">Company</th>}
              <th className="px-4 py-2.5 font-medium">Health</th>
              {visibleColumns.ltv && <th className="px-4 py-2.5 font-medium">LTV</th>}
              {visibleColumns.trend && <th className="px-4 py-2.5 font-medium">Trend</th>}
              {visibleColumns.activity && <th className="px-4 py-2.5 font-medium">Activity</th>}
              {visibleColumns.contact && <th className="px-4 py-2.5 font-medium">Contact</th>}
            </tr>
          </thead>
          <tbody>
            {visibleGroups.map((group) => {
              const rows = getRowsForGroup(group.risk)
              return (
                <>
                  <tr key={`${group.risk}-header`} className="border-t border-gray-100">
                    <td colSpan={visibleColumnCount} className="px-4 py-2.5">
                      <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
                        <group.Icon />
                        {group.label} ({rows.length})
                      </div>
                    </td>
                  </tr>
                  {rows.map((row) => {
                    const health = healthStyles[row.risk]
                    return (
                      <tr key={row.id} className="border-t border-gray-100">
                        <td className="px-10 py-3">
                          <div className="flex items-center gap-2.5">
                            <img
                              src={`https://images.pexels.com/photos/${portraitIds[row.id]}/pexels-photo-${portraitIds[row.id]}.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&dpr=2`}
                              alt={row.name}
                              className="h-7 w-7 shrink-0 rounded-full bg-gray-100 object-cover"
                            />
                            <span className="font-medium text-gray-900">{row.name}</span>
                          </div>
                        </td>
                        {visibleColumns.segment && <td className="px-4 py-3 text-gray-500">{row.segment}</td>}
                        {visibleColumns.company && <td className="px-4 py-3 text-gray-900">{row.company}</td>}
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${health.badge}`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${health.dot}`} />
                            {healthLabel[row.risk]} · {row.healthScore}
                          </span>
                        </td>
                        {visibleColumns.ltv && <td className="px-4 py-3 text-gray-900">{row.ltv}</td>}
                        {visibleColumns.trend && (
                          <td
                            className={`px-4 py-3 ${
                              row.trendDirection === 'down'
                                ? 'text-red-600'
                                : row.trendDirection === 'up'
                                  ? 'text-green-600'
                                  : 'text-gray-400'
                            }`}
                          >
                            {row.trend}
                          </td>
                        )}
                        {visibleColumns.activity && (
                          <td className="px-4 py-3">
                            {row.trendDirection === 'down' && (
                              <span className="text-red-500">
                                <ArrowDownIcon />
                              </span>
                            )}
                            {row.trendDirection === 'up' && (
                              <span className="text-green-500">
                                <ArrowUpIcon />
                              </span>
                            )}
                            {row.trendDirection === 'flat' && <span className="text-gray-300">–</span>}
                          </td>
                        )}
                        {visibleColumns.contact && (
                          <td className="px-4 py-3">
                            <button
                              type="button"
                              className="flex cursor-pointer items-center gap-1.5 rounded-full border border-gray-200 px-3 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50"
                            >
                              {row.contactMethod === 'chat' ? <ChatContactIcon /> : <MailContactIcon />}
                              Contact
                            </button>
                          </td>
                        )}
                      </tr>
                    )
                  })}
                </>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
