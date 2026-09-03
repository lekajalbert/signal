import { useEffect, useState } from 'react'
import { conversations, type Conversation, type RiskLevel } from '../data/conversations'
import { messagesByConversation } from '../data/messages'
import { healthStyles, healthLabel, companyLogos, portraitIds, portraitUrl } from '../lib/conversationDisplay'
import { parseTrend, daysBetween } from '../lib/format'
import { SearchIcon, SendIcon, SignalIcon, SparkleIcon, HighRiskIcon, WatchIcon, BackIcon } from '../icons'
import FlowSteps from './FlowSteps'

const TODAY = '2026-08-14'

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

function getSignalReasons(row: Conversation): string[] {
  const reasons: string[] = []
  const trendValue = parseTrend(row.trend)
  const daysSinceActivity = daysBetween(row.lastActivityDate, TODAY)

  if (row.risk === 'high') {
    reasons.push(`Health score critical at ${row.healthScore}/100`)
  } else if (row.risk === 'watch') {
    reasons.push(`Health score slipping, now ${row.healthScore}/100`)
  }

  if (row.trendDirection === 'down') {
    reasons.push(`Order value down ${Math.abs(trendValue)}% over the last 30 days`)
  } else if (row.trendDirection === 'up') {
    reasons.push(`Order value recovering, up ${trendValue}% since last flag`)
  }

  if (daysSinceActivity >= 5) {
    reasons.push(`No response in ${daysSinceActivity} days`)
  }

  if (row.engagementStatus === 'not_contacted') {
    reasons.push('No outreach attempted yet')
  }

  return reasons
}

export default function SignalPage({
  initialSelectedId,
  onDraftWinBack,
}: {
  initialSelectedId?: string
  onDraftWinBack: (clientId: string) => void
}) {
  const [activeFilter, setActiveFilter] = useState<FilterOption>('All')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedId, setSelectedId] = useState(initialSelectedId ?? signalConversations[0].id)
  const [draft, setDraft] = useState('')
  const [mobileView, setMobileView] = useState<'list' | 'thread'>(initialSelectedId ? 'thread' : 'list')

  function openConversation(clientId: string) {
    setSelectedId(clientId)
    setMobileView('thread')
  }

  useEffect(() => {
    setDraft('')
  }, [selectedId])

  const visibleConversations = signalConversations.filter((row) => {
    if (activeFilter !== 'All' && row.risk !== filterToRisk[activeFilter]) return false
    if (searchTerm.trim()) {
      const term = searchTerm.trim().toLowerCase()
      if (!row.name.toLowerCase().includes(term) && !row.company.toLowerCase().includes(term)) return false
    }
    return true
  })

  const selected = signalConversations.find((row) => row.id === selectedId) ?? visibleConversations[0] ?? signalConversations[0]
  const thread = messagesByConversation[selected.id] ?? []
  const CompanyLogo = companyLogos[selected.company]
  const selectedPortraitId = portraitIds[selected.id]
  const reasons = getSignalReasons(selected)

  return (
    <div className="flex flex-col bg-white lg:h-[calc(100vh-4rem)] lg:flex-row">
      <div
        className={`w-full shrink-0 flex-col border-b border-gray-100 lg:flex lg:w-80 lg:border-b-0 lg:border-r ${
          mobileView === 'thread' ? 'hidden' : 'flex'
        }`}
      >
        <div className="sticky top-0 z-10 bg-white">
          <div className="border-b border-gray-100 px-5 py-4">
            <FlowSteps current="signal" />
            <h1 className="mt-1.5 text-lg font-bold text-gray-900">Signal</h1>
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
                className={`flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-2 text-xs font-medium transition-colors ${
                  isActive ? 'bg-brand text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {Icon && <Icon />}
                {option}
              </button>
              )
            })}
          </div>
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
                onClick={() => openConversation(row.id)}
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

      <div className={`w-full flex-1 flex-col lg:flex ${mobileView === 'list' ? 'hidden' : 'flex'}`}>
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-100 bg-white px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileView('list')}
              className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-gray-400 hover:bg-brand/10 hover:text-gray-700 lg:hidden"
            >
              <BackIcon />
            </button>
            {selectedPortraitId ? (
              <img
                src={portraitUrl(selectedPortraitId)}
                alt={selected.name}
                className="h-9 w-9 shrink-0 rounded-full bg-gray-100 object-cover"
              />
            ) : (
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-medium text-white ${selected.avatarColor}`}
              >
                {selected.initials}
              </span>
            )}
            <div>
              <div className="text-sm font-semibold text-gray-900">{selected.name}</div>
              <div className="flex items-center gap-1 text-xs text-gray-500 mt-1">
                {CompanyLogo && <CompanyLogo />}
                {selected.company}
              </div>
            </div>
          </div>
          <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${healthStyles[selected.risk].badge}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${healthStyles[selected.risk].dot}`} />
            {healthLabel[selected.risk]} · {selected.healthScore}
          </span>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto bg-gray-50/40 px-6 py-6">
          {thread.length === 0 && <div className="text-sm text-gray-400">No messages yet.</div>}
          {thread.map((message, index) => (
            <div key={index} className={`flex ${message.sender === 'agent' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm sm:max-w-md ${
                  message.sender === 'agent' ? 'bg-brand text-white' : 'border border-gray-200 bg-white text-gray-700'
                }`}
              >
                <div>{message.text}</div>
                <div className={`mt-1 text-[11px] ${message.sender === 'agent' ? 'text-white/70' : 'text-gray-400'}`}>{message.timestamp}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="border-t border-gray-100 px-6 py-4">
          <div className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-1">
            <input
              type="text"
              placeholder="Type a message..."
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              className="flex-1 bg-transparent py-2 text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none"
            />
            <button
              type="button"
              disabled={!draft.trim()}
              className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-brand text-white hover:bg-brand/90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <SendIcon />
            </button>
          </div>
        </div>
      </div>

      <div
        className={`w-full shrink-0 overflow-y-auto border-t border-gray-100 px-5 py-5 lg:block lg:w-80 lg:border-l lg:border-t-0 ${
          mobileView === 'list' ? 'hidden' : 'block'
        }`}
      >
        <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
          <span className="text-brand">
            <SignalIcon />
          </span>
          Why this was flagged
        </div>
        <ul className="mt-3 space-y-2">
          {reasons.map((reason) => (
            <li key={reason} className="flex items-start gap-2 rounded-lg border border-red-100 bg-red-50/60 px-3 py-2 text-sm text-red-700">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-red-500" />
              {reason}
            </li>
          ))}
        </ul>

        <div className="my-5 h-px bg-gray-100" />

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-gray-200 bg-gray-50/60 p-3">
            <div className="text-xs text-gray-400">Lifetime value</div>
            <div className="mt-1 text-base font-semibold text-gray-900">{selected.ltv}</div>
          </div>
          <div className="rounded-xl border border-gray-200 bg-gray-50/60 p-3">
            <div className="text-xs text-gray-400">Trend</div>
            <div
              className={`mt-1 text-base font-semibold ${
                selected.trendDirection === 'down' ? 'text-red-600' : selected.trendDirection === 'up' ? 'text-green-600' : 'text-gray-900'
              }`}
            >
              {selected.trend}
            </div>
          </div>
          <div className="rounded-xl border border-gray-200 bg-gray-50/60 p-3">
            <div className="text-xs text-gray-400">Segment</div>
            <div className="mt-1 text-base font-semibold text-gray-900">{selected.segment}</div>
          </div>
          <div className="rounded-xl border border-gray-200 bg-gray-50/60 p-3">
            <div className="text-xs text-gray-400">Health score</div>
            <div className="mt-1 text-base font-semibold text-gray-900">{selected.healthScore}</div>
          </div>
        </div>

        <div className="my-5 h-px bg-gray-100" />

        <button
          type="button"
          onClick={() => onDraftWinBack(selected.id)}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand px-4 py-3 text-sm font-semibold text-white hover:bg-brand/90"
        >
          <SparkleIcon />
          Draft win-back message
        </button>
      </div>
    </div>
  )
}
