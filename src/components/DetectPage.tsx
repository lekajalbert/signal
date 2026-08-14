import { conversations } from '../data/conversations'
import { SearchIcon } from '../icons'

function StatCard({ label, value, valueClassName = 'text-gray-900' }: { label: string; value: string; valueClassName?: string }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5">
      <div className="text-sm text-gray-500">{label}</div>
      <div className={`mt-1 text-3xl font-bold ${valueClassName}`}>{value}</div>
    </div>
  )
}

export default function DetectPage() {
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
        <StatCard label="Flagged today" value={String(flaggedToday)} />
        <StatCard label="High risk" value={String(highRiskCount)} valueClassName="text-red-600" />
        <StatCard label="Watching" value={String(watchingCount)} valueClassName="text-amber-500" />
        <StatCard label="LTV at risk" value={ltvAtRisk} />
      </div>
    </div>
  )
}
