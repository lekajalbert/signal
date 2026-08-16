import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { conversations, type Conversation, type RiskLevel } from '../data/conversations'
import { healthStyles, healthLabel, engagementStyles, companyLogos, portraitIds, portraitUrl } from '../lib/conversationDisplay'
import { parseLtv, parseTrend, formatDate } from '../lib/format'
import FlowSteps from './FlowSteps'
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
  ContactIcon,
  CloseIcon,
  TagIcon,
  BuildingIcon,
  ChecklistIcon,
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

type SortField = 'name' | 'health' | 'ltv' | 'trend'

const sortOptions: { field: SortField; label: string }[] = [
  { field: 'name', label: 'Name' },
  { field: 'health', label: 'Health score' },
  { field: 'ltv', label: 'LTV' },
  { field: 'trend', label: 'Trend' },
]

const segmentOptions = ['VIP', 'Repeat buyer', 'First-time buyer']

type ColumnKey = 'segment' | 'company' | 'ltv' | 'trend' | 'activity' | 'status' | 'contact'

const columnOptions: { key: ColumnKey; label: string }[] = [
  { key: 'segment', label: 'Segment' },
  { key: 'company', label: 'Company' },
  { key: 'ltv', label: 'LTV' },
  { key: 'trend', label: 'Trend' },
  { key: 'activity', label: 'Activity' },
  { key: 'status', label: 'Status' },
  { key: 'contact', label: 'Contact' },
]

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
    <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
      <div className="flex items-center justify-between">
        <div className="text-sm font-medium text-gray-900 sm:text-base">{label}</div>
        <span className="text-brand">
          <Icon />
        </span>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-2xl font-bold text-gray-900 sm:text-3xl">{value}</span>
        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${sentimentClasses[sentiment]}`}>
          <ChangeArrow />
          {changeValue}
        </span>
      </div>
      <div className="mt-2 text-sm text-gray-400">vs. {comparison} last period</div>
    </div>
  )
}

function DetailStat({ label, value, valueClassName = 'text-gray-900' }: { label: string; value: string; valueClassName?: string }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-gray-50/60 p-3">
      <div className="text-xs text-gray-400">{label}</div>
      <div className={`mt-1 text-base font-semibold ${valueClassName}`}>{value}</div>
    </div>
  )
}

function DetailRow({ label, value, Icon }: { label: string; value: string; Icon: typeof WalletIcon }) {
  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand">
        <Icon />
      </span>
      <div className="flex flex-1 items-center justify-between gap-3">
        <span className="text-sm text-gray-500">{label}</span>
        <span className="text-sm font-medium text-gray-900">{value}</span>
      </div>
    </div>
  )
}

type OpenMenu = 'sort' | 'filter' | 'view' | 'export' | null

export default function DetectPage({ onContact }: { onContact: (clientId: string) => void }) {
  const [activeFilter, setActiveFilter] = useState<FilterOption>('All')

  const filterRefs = useRef<Partial<Record<FilterOption, HTMLButtonElement>>>({})
  const [filterIndicator, setFilterIndicator] = useState({ left: 0, width: 0 })
  const [indicatorAnimated, setIndicatorAnimated] = useState(false)

  useLayoutEffect(() => {
    const node = filterRefs.current[activeFilter]
    if (node) {
      setFilterIndicator({ left: node.offsetLeft, width: node.offsetWidth })
    }
  }, [activeFilter])

  function handleFilterClick(option: FilterOption) {
    setIndicatorAnimated(true)
    setActiveFilter(option)
  }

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
    status: true,
    contact: true,
  })

  function toggleColumn(key: ColumnKey) {
    setVisibleColumns((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const [searchTerm, setSearchTerm] = useState('')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')

  const [selectedClient, setSelectedClient] = useState<Conversation | null>(null)
  const [isPanelOpen, setIsPanelOpen] = useState(false)

  function openClientPanel(row: Conversation) {
    setSelectedClient(row)
    setIsPanelOpen(true)
  }

  function closeClientPanel() {
    setIsPanelOpen(false)
  }

  const flaggedToday = conversations.length
  const highRiskCount = conversations.filter((c) => c.risk === 'high').length
  const watchingCount = conversations.filter((c) => c.risk === 'watch').length
  const ltvAtRisk = '€4,270'

  const visibleGroups =
    activeFilter === 'All' ? riskGroups : riskGroups.filter((group) => group.risk === filterToRisk[activeFilter])

  function getRowsForGroup(risk: RiskLevel) {
    let rows = conversations.filter((c) => c.risk === risk)
    if (segmentFilter.size > 0) {
      rows = rows.filter((row) => segmentFilter.has(row.segment))
    }
    if (dateFrom) {
      rows = rows.filter((row) => row.lastActivityDate >= dateFrom)
    }
    if (dateTo) {
      rows = rows.filter((row) => row.lastActivityDate <= dateTo)
    }
    if (searchTerm.trim()) {
      const term = searchTerm.trim().toLowerCase()
      rows = rows.filter(
        (row) =>
          row.name.toLowerCase().includes(term) ||
          row.company.toLowerCase().includes(term) ||
          row.segment.toLowerCase().includes(term),
      )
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
    const header = ['Name', 'Segment', 'Company', 'Health', 'Score', 'LTV', 'Trend', 'Status', 'Last activity', 'Contact method']
    const rows = visibleGroups.flatMap((group) =>
      getRowsForGroup(group.risk).map((row) => [
        row.name,
        row.segment,
        row.company,
        healthLabel[row.risk],
        String(row.healthScore),
        row.ltv,
        row.trend,
        engagementStyles[row.engagementStatus].label,
        row.lastActivityDate,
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

  const activeDateFilterCount = (dateFrom ? 1 : 0) + (dateTo ? 1 : 0)
  const activeFilterCount = segmentFilter.size + activeDateFilterCount

  return (
    <div className="flex-1 px-4 py-6 sm:px-8 sm:py-8">
      <div className="flex items-start justify-between gap-6">
        <div>
          <FlowSteps current="detect" />
          <h1 className="mt-2 text-3xl font-bold text-gray-900">Detect</h1>
          <p className="mt-1 text-gray-500">Conversations where churn risk is rising, ranked by signal strength.</p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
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

      <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
        <div className="relative inline-flex max-w-full gap-1 self-start overflow-x-auto rounded-lg border border-[#EBE6E7] bg-white p-1">
          <span
            className={`pointer-events-none absolute inset-y-1 rounded bg-brand shadow-[0_2px_4px_0_rgba(0,0,0,0.15)] ${
              indicatorAnimated ? 'transition-all duration-300 ease-out' : ''
            }`}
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
                onClick={() => handleFilterClick(option)}
                className={`relative z-10 flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded px-2.5 py-1.5 text-sm font-medium transition-colors sm:px-4 ${
                  isActive ? 'text-white' : 'text-gray-800 hover:text-gray-900'
                }`}
              >
                {Icon && <Icon />}
                {option}
              </button>
            )
          })}
        </div>

        <div ref={actionsRef} className="flex flex-wrap items-center gap-2">
          <div className="relative w-full sm:w-auto">
            <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-gray-400">
              <SearchIcon />
            </span>
            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search conversations..."
              className="w-full rounded-lg border border-gray-200 py-1.5 pl-9 pr-3 text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand/20 sm:w-56"
            />
          </div>

          <div className="flex items-center rounded-lg border border-gray-200 bg-white">
            <div className="relative">
              <button
                type="button"
                onClick={() => setOpenMenu(openMenu === 'sort' ? null : 'sort')}
                className={`flex cursor-pointer items-center gap-1.5 rounded-l-lg px-3 py-1.5 text-sm hover:bg-brand/10 ${
                  sortField ? 'text-brand' : 'text-gray-700'
                }`}
              >
                <SortIcon />
                Sort
              </button>
              {openMenu === 'sort' && (
                <div className="absolute left-0 top-full z-20 mt-2 w-48 rounded-lg border border-gray-200 bg-white p-1 shadow-lg sm:left-auto sm:right-0">
                  {sortOptions.map((option) => (
                    <button
                      key={option.field}
                      type="button"
                      onClick={() => handleSortClick(option.field)}
                      className={`flex w-full cursor-pointer items-center justify-between rounded-md px-3 py-1.5 text-left text-sm hover:bg-brand/10 ${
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
                        className="flex w-full cursor-pointer items-center rounded-md px-3 py-1.5 text-left text-sm text-gray-500 hover:bg-brand/10"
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
                className={`flex cursor-pointer items-center gap-1.5 rounded-r-lg px-3 py-1.5 text-sm hover:bg-brand/10 ${
                  activeFilterCount > 0 ? 'text-brand' : 'text-gray-700'
                }`}
              >
                <FilterIcon />
                Filter
                {activeFilterCount > 0 && (
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-brand text-[10px] font-medium text-white">
                    {activeFilterCount}
                  </span>
                )}
              </button>
              {openMenu === 'filter' && (
                <div className="absolute left-0 top-full z-20 mt-2 w-64 max-w-[calc(100vw-2rem)] rounded-lg border border-gray-200 bg-white p-1 shadow-lg sm:left-auto sm:right-0">
                  <div className="px-3 py-1.5 text-xs font-medium uppercase tracking-wide text-gray-400">Segment</div>
                  {segmentOptions.map((segment) => (
                    <label
                      key={segment}
                      className="flex cursor-pointer items-center gap-2 rounded-md px-3 py-1.5 text-sm text-gray-700 hover:bg-brand/10"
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
                  <div className="my-1 h-px bg-gray-100" />
                  <div className="px-3 py-1.5 text-xs font-medium uppercase tracking-wide text-gray-400">Date range</div>
                  <div className="flex flex-col gap-2 px-3 pb-2">
                    <label className="flex flex-col gap-1">
                      <span className="text-xs text-gray-500">From</span>
                      <input
                        type="date"
                        value={dateFrom}
                        onChange={(event) => setDateFrom(event.target.value)}
                        max={dateTo || undefined}
                        className="w-full rounded-md border border-gray-200 px-2 py-1.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-brand/20"
                      />
                    </label>
                    <label className="flex flex-col gap-1">
                      <span className="text-xs text-gray-500">To</span>
                      <input
                        type="date"
                        value={dateTo}
                        onChange={(event) => setDateTo(event.target.value)}
                        min={dateFrom || undefined}
                        className="w-full rounded-md border border-gray-200 px-2 py-1.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-brand/20"
                      />
                    </label>
                  </div>
                  {activeFilterCount > 0 && (
                    <>
                      <div className="my-1 h-px bg-gray-100" />
                      <button
                        type="button"
                        onClick={() => {
                          setSegmentFilter(new Set())
                          setDateFrom('')
                          setDateTo('')
                        }}
                        className="flex w-full cursor-pointer items-center rounded-md px-3 py-1.5 text-left text-sm text-gray-500 hover:bg-brand/10"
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
              className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-700 hover:bg-brand/10"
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
                    className="flex cursor-pointer items-center gap-2 rounded-md px-3 py-1.5 text-sm text-gray-700 hover:bg-brand/10"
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
              className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-700 hover:bg-brand/10"
            >
              <ExportIcon />
              Export
            </button>
            {openMenu === 'export' && (
              <div className="absolute left-0 top-full z-20 mt-2 w-44 rounded-lg border border-gray-200 bg-white p-1 shadow-lg sm:left-auto sm:right-0">
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="flex w-full cursor-pointer items-center rounded-md px-3 py-1.5 text-left text-sm text-gray-700 hover:bg-brand/10"
                >
                  Export as CSV
                </button>
                <button
                  type="button"
                  onClick={handleExportXls}
                  className="flex w-full cursor-pointer items-center rounded-md px-3 py-1.5 text-left text-sm text-gray-700 hover:bg-brand/10"
                >
                  Export as Excel (.xls)
                </button>
                <button
                  type="button"
                  onClick={handleExportPdf}
                  className="flex w-full cursor-pointer items-center rounded-md px-3 py-1.5 text-left text-sm text-gray-700 hover:bg-brand/10"
                >
                  Export as PDF
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-4 overflow-x-auto rounded-xl border border-gray-200">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead>
            <tr className="bg-gray-50 text-xs font-medium uppercase tracking-wide text-gray-400">
              <th className="px-4 py-2.5 font-medium">Name</th>
              {visibleColumns.segment && <th className="px-4 py-2.5 font-medium">Segment</th>}
              {visibleColumns.company && <th className="px-4 py-2.5 font-medium">Company</th>}
              <th className="px-4 py-2.5 font-medium">Health</th>
              {visibleColumns.ltv && <th className="px-4 py-2.5 font-medium">LTV</th>}
              {visibleColumns.trend && <th className="px-4 py-2.5 font-medium">Trend</th>}
              {visibleColumns.activity && <th className="px-4 py-2.5 font-medium">Activity</th>}
              {visibleColumns.status && <th className="px-4 py-2.5 font-medium">Status</th>}
              {visibleColumns.contact && <th className="px-4 py-2.5 font-medium">Contact</th>}
            </tr>
          </thead>
          <tbody>
            {visibleGroups.map((group) => {
              const rows = getRowsForGroup(group.risk)
              if (rows.length === 0) return null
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
                    const CompanyLogo = companyLogos[row.company]
                    const engagement = engagementStyles[row.engagementStatus]
                    const portraitId = portraitIds[row.id]
                    return (
                      <tr
                        key={row.id}
                        onClick={() => openClientPanel(row)}
                        className="cursor-pointer border-t border-gray-100 transition-colors hover:bg-brand/10"
                      >
                        <td className="whitespace-nowrap px-10 py-3">
                          <div className="flex items-center gap-2.5">
                            {portraitId ? (
                              <img
                                src={portraitUrl(portraitId)}
                                alt={row.name}
                                className="h-7 w-7 shrink-0 rounded-full bg-gray-100 object-cover"
                              />
                            ) : (
                              <span
                                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-medium text-white ${row.avatarColor}`}
                              >
                                {row.initials}
                              </span>
                            )}
                            <span className="font-medium text-gray-900">{row.name}</span>
                          </div>
                        </td>
                        {visibleColumns.segment && <td className="whitespace-nowrap px-4 py-3 text-gray-500">{row.segment}</td>}
                        {visibleColumns.company && (
                          <td className="whitespace-nowrap px-4 py-3 text-gray-900">
                            <div className="flex items-center gap-2">
                              {CompanyLogo && <CompanyLogo />}
                              {row.company}
                            </div>
                          </td>
                        )}
                        <td className="whitespace-nowrap px-4 py-3">
                          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${health.badge}`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${health.dot}`} />
                            {healthLabel[row.risk]} · {row.healthScore}
                          </span>
                        </td>
                        {visibleColumns.ltv && <td className="whitespace-nowrap px-4 py-3 text-gray-900">{row.ltv}</td>}
                        {visibleColumns.trend && (
                          <td
                            className={`whitespace-nowrap px-4 py-3 ${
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
                          <td className="whitespace-nowrap px-4 py-3">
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
                        {visibleColumns.status && (
                          <td className="whitespace-nowrap px-4 py-3">
                            <span
                              className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${engagement.className}`}
                            >
                              {engagement.label}
                            </span>
                          </td>
                        )}
                        {visibleColumns.contact && (
                          <td className="whitespace-nowrap px-4 py-3">
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation()
                                onContact(row.id)
                              }}
                              className="flex cursor-pointer items-center gap-1.5 rounded-sm bg-brand px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand/90"
                            >
                              <ContactIcon />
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
            {visibleGroups.every((group) => getRowsForGroup(group.risk).length === 0) && (
              <tr>
                <td colSpan={visibleColumnCount} className="px-4 py-10 text-center text-sm text-gray-400">
                  No conversations match your filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div
        className={`fixed inset-0 z-40 transition-opacity duration-300 ${
          isPanelOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <div className="absolute inset-0 bg-gray-900/30" onClick={closeClientPanel} />

        <div
          className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-white shadow-2xl transition-transform duration-300 ease-out ${
            isPanelOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          {selectedClient && (
            <>
              <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
                <span className="text-sm font-medium text-gray-400">Client details</span>
                <button
                  type="button"
                  onClick={closeClientPanel}
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-gray-400 hover:bg-brand/10 hover:text-gray-700"
                >
                  <CloseIcon />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-6">
                <div className="flex items-center gap-4">
                  {portraitIds[selectedClient.id] ? (
                    <img
                      src={portraitUrl(portraitIds[selectedClient.id])}
                      alt={selectedClient.name}
                      className="h-16 w-16 shrink-0 rounded-full bg-gray-100 object-cover"
                    />
                  ) : (
                    <span
                      className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-full text-lg font-medium text-white ${selectedClient.avatarColor}`}
                    >
                      {selectedClient.initials}
                    </span>
                  )}
                  <div>
                    <div className="text-xl font-bold text-gray-900">{selectedClient.name}</div>
                    <div className="mt-1 flex items-center gap-1.5 text-sm text-gray-500">
                      {companyLogos[selectedClient.company] &&
                        (() => {
                          const CompanyLogo = companyLogos[selectedClient.company]
                          return <CompanyLogo />
                        })()}
                      {selectedClient.company}
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${healthStyles[selectedClient.risk].badge}`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${healthStyles[selectedClient.risk].dot}`} />
                    {healthLabel[selectedClient.risk]} · {selectedClient.healthScore}
                  </span>
                  <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600">
                    {selectedClient.segment}
                  </span>
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${engagementStyles[selectedClient.engagementStatus].className}`}
                  >
                    {engagementStyles[selectedClient.engagementStatus].label}
                  </span>
                </div>

                <div className="my-6 h-px bg-gray-100" />

                <div className="grid grid-cols-2 gap-3">
                  <DetailStat label="Lifetime value" value={selectedClient.ltv} />
                  <DetailStat
                    label="Trend"
                    value={selectedClient.trend}
                    valueClassName={
                      selectedClient.trendDirection === 'down'
                        ? 'text-red-600'
                        : selectedClient.trendDirection === 'up'
                          ? 'text-green-600'
                          : 'text-gray-900'
                    }
                  />
                  <DetailStat label="Health score" value={String(selectedClient.healthScore)} />
                  <DetailStat label="Last activity" value={formatDate(selectedClient.lastActivityDate)} />
                </div>

                <div className="my-6 h-px bg-gray-100" />

                <div className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-400">Details</div>
                <div className="divide-y divide-gray-100 overflow-hidden rounded-xl border border-gray-200">
                  <DetailRow Icon={TagIcon} label="Segment" value={selectedClient.segment} />
                  <DetailRow Icon={BuildingIcon} label="Company" value={selectedClient.company} />
                  <DetailRow
                    Icon={ContactIcon}
                    label="Preferred contact"
                    value={selectedClient.contactMethod === 'chat' ? 'Chat (WhatsApp)' : 'Email'}
                  />
                  <DetailRow
                    Icon={ChecklistIcon}
                    label="Engagement status"
                    value={engagementStyles[selectedClient.engagementStatus].label}
                  />
                </div>
              </div>

              <div className="border-t border-gray-100 px-6 py-5">
                <button
                  type="button"
                  onClick={() => {
                    closeClientPanel()
                    onContact(selectedClient.id)
                  }}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand px-4 py-3 text-sm font-semibold text-white hover:bg-brand/90"
                >
                  <ContactIcon />
                  Contact {selectedClient.name.split(' ')[0]}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
