import { useState } from 'react'
import { conversations, type RiskLevel } from '../data/conversations'
import { messagesByConversation } from '../data/messages'
import { healthStyles, portraitIds, portraitUrl } from '../lib/conversationDisplay'
import { SearchIcon, HighRiskIcon, WatchIcon } from '../icons'

const signalConversations = conversations.filter((row) => row.risk !== 'stable')

const filterOptions = ['All', 'High risk', 'Watch'] as const
type FilterOption = (typeof filterOptions)[number]

const filterToRisk: Partial<Record<FilterOption, RiskLevel>> = {
  'High risk': 'high',
  Watch: 'watch',
}

const filterIcons: Partial<Record<FilterOption, typeof HighRiskIcon>> = {
  'High risk': HighRiskIcon,
  Watch: WatchIcon,
}

export default function SignalPage() {
  const [activeFilter, setActiveFilter] = useState<FilterOption>('All')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedId, setSelectedId] = useState(signalConversations[0].id)

  const visibleConversations = signalConversations.filter((row) => {
    if (activeFilter !== 'All' && row.risk !== filterToRisk[activeFilter]) return false
    if (searchTerm.trim()) {
      const term = searchTerm.trim().toLowerCase()
      if (!row.name.toLowerCase().includes(term) && !row.company.toLowerCase().includes(term)) return false
    }
    return true
  })

  return (
    <div className="flex h-[calc(100vh-4rem)] bg-white">
      <div className="flex w-80 shrink-0 flex-col border-r border-gray-100">
        <div className="border-b border-gray-100 px-5 py-4">
          <h1 className="text-lg font-bold text-gray-900">Signal</h1>
          <p className="mt-0.5 text-xs text-gray-500">{signalConversations.length} flagged conversations</p>
          <div className="relative mt-3">
            <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-gray-400">
              <SearchIcon />
            </span>
            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search conversations..."
              className="w-full rounded-lg border border-gray-200 py-1.5 pl-9 pr-3 text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-brand/20"
            />
          </div>
        </div>

        <div className="flex gap-1.5 border-b border-gray-100 px-4 py-2.5">
          {filterOptions.map((option) => {
            const isActive = option === activeFilter
            const Icon = filterIcons[option]
            return (
              <button
                key={option}
                type="button"
                onClick={() => setActiveFilter(option)}
                className={`flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                  isActive ? 'bg-brand text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {Icon && <Icon />}
                {option}
              </button>
            )
          })}
        </div>

        <div className="flex-1 overflow-y-auto">
          {visibleConversations.map((row) => {
            const isSelected = row.id === selectedId
            const rowThread = messagesByConversation[row.id] ?? []
            const lastMessage = rowThread[rowThread.length - 1]
            const rowPortraitId = portraitIds[row.id]
            return (
              <button
                key={row.id}
                type="button"
                onClick={() => setSelectedId(row.id)}
                className={`flex w-full items-start gap-3 border-b border-gray-50 px-4 py-3 text-left transition-colors ${
                  isSelected ? 'bg-brand/10' : 'hover:bg-gray-50'
                }`}
              >
                {rowPortraitId ? (
                  <img src={portraitUrl(rowPortraitId)} alt={row.name} className="h-10 w-10 shrink-0 rounded-full bg-gray-100 object-cover" />
                ) : (
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-medium text-white ${row.avatarColor}`}
                  >
                    {row.initials}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-medium text-gray-900">{row.name}</span>
                    {lastMessage && <span className="shrink-0 text-[11px] text-gray-400">{lastMessage.timestamp}</span>}
                  </div>
                  <div className="mt-0.5 flex items-center gap-1.5">
                    <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${healthStyles[row.risk].dot}`} />
                    <span className="truncate text-xs text-gray-500">{lastMessage ? lastMessage.text : 'No messages yet'}</span>
                  </div>
                </div>
              </button>
            )
          })}
          {visibleConversations.length === 0 && <div className="px-4 py-10 text-center text-sm text-gray-400">No conversations match.</div>}
        </div>
      </div>
    </div>
  )
}
