import { useState } from 'react'
import { conversations } from '../data/conversations'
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
} from '../icons'

const filterOptions = ['All', 'High risk', 'Watch', 'Stable'] as const
type FilterOption = (typeof filterOptions)[number]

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

function ActionButton({ Icon, label }: { Icon: typeof SortIcon; label: string }) {
  return (
    <button
      type="button"
      className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
    >
      <Icon />
      {label}
    </button>
  )
}

export default function DetectPage() {
  const [activeFilter, setActiveFilter] = useState<FilterOption>('All')

  const flaggedToday = conversations.length
  const highRiskCount = conversations.filter((c) => c.risk === 'high').length
  const watchingCount = 3
  const ltvAtRisk = '€4,270'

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
        <div className="inline-flex gap-1">
          {filterOptions.map((option) => {
            const isActive = option === activeFilter
            return (
              <button
                key={option}
                type="button"
                onClick={() => setActiveFilter(option)}
                className={`cursor-pointer rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                  isActive ? 'bg-brand text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {option}
              </button>
            )
          })}
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center overflow-hidden rounded-lg border border-gray-200 bg-white">
            <button
              type="button"
              className="flex cursor-pointer items-center gap-1.5 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
            >
              <SortIcon />
              Sort
            </button>
            <div className="h-5 w-px bg-gray-200" />
            <button
              type="button"
              className="flex cursor-pointer items-center gap-1.5 px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-50"
            >
              <FilterIcon />
              Filter
            </button>
          </div>
          <ActionButton Icon={SettingsIcon} label="View settings" />
          <ActionButton Icon={ExportIcon} label="Export" />
        </div>
      </div>
    </div>
  )
}
