import { useState } from 'react'
import { conversations, type Conversation } from '../data/conversations'
import { healthStyles, healthLabel, companyLogos, portraitIds, portraitUrl } from '../lib/conversationDisplay'
import { parseLtv, parseTrend, daysBetween, formatDate } from '../lib/format'
import {
  SparkleIcon,
  SendIcon,
  CloseIcon,
  AlertTriangleIcon,
  ChecklistIcon,
  WalletIcon,
  ArrowUpIcon,
  StableDot,
  TagIcon,
  BuildingIcon,
  ContactIcon,
} from '../icons'
import FlowSteps from './FlowSteps'

const TODAY = '2026-08-14'

const queue = [...conversations].filter((row) => row.risk !== 'stable').sort((a, b) => b.healthScore - a.healthScore)
const recovered = conversations.filter((row) => row.risk === 'stable')

type PipelineStatus = 'queued' | 'sent' | 'responded'
type MessageSender = 'agent' | 'client'
interface MessageEntry {
  sender: MessageSender
  text: string
}

const offerVariants = [
  (row: Conversation) => `15% off their next order at ${row.company}`,
  (row: Conversation) => `early access to the next ${row.company} drop, plus free shipping`,
  (row: Conversation) => `a personal thank-you credit toward your next ${row.company} order and priority support`,
]

function generateDraft(row: Conversation, variant: number): string {
  const firstName = row.name.split(' ')[0]
  const offer = offerVariants[variant % offerVariants.length](row)
  return `Hi ${firstName}, we've noticed things have been a bit quiet since your last order with ${row.company}. We'd love to make it right — here's ${offer}, on us. Just reply and we'll take care of the rest.`
}

function generateReply(row: Conversation): string {
  return `Thanks for reaching out — wasn't expecting that from ${row.company}. I'll take you up on it and probably place another order soon.`
}

function seedThread(row: Conversation): MessageEntry[] {
  if (row.engagementStatus === 'not_contacted') return []
  const thread: MessageEntry[] = [{ sender: 'agent', text: generateDraft(row, 0) }]
  if (row.engagementStatus === 'communicated' || row.engagementStatus === 'finalized') {
    thread.push({ sender: 'client', text: generateReply(row) })
  }
  return thread
}

function getRiskReasons(row: Conversation): string[] {
  const reasons: string[] = []
  const trendValue = parseTrend(row.trend)
  const daysSinceActivity = daysBetween(row.lastActivityDate, TODAY)

  if (row.risk === 'high') reasons.push(`Health score critical at ${row.healthScore}/100`)
  else reasons.push(`Health score slipping, now ${row.healthScore}/100`)

  if (row.trendDirection === 'down') reasons.push(`Order value down ${Math.abs(trendValue)}% over the last 30 days`)
  if (daysSinceActivity >= 5) reasons.push(`No response in ${daysSinceActivity} days`)
  if (row.engagementStatus === 'not_contacted') reasons.push('No outreach attempted yet')

  return reasons
}

function formatCurrency(value: number): string {
  return `€${value.toLocaleString('en-US')}`
}

interface StatCardProps {
  label: string
  value: string
  comparison: string
  changeValue: string
  Icon: typeof WalletIcon
}

function StatCard({ label, value, comparison, changeValue, Icon }: StatCardProps) {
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
        <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-0.5 text-xs font-medium text-green-600">
          <ArrowUpIcon />
          {changeValue}
        </span>
      </div>
      <div className="mt-2 text-sm text-gray-400">vs. {comparison} last period</div>
    </div>
  )
}

function ClientIdentity({ row, size = 10 }: { row: Conversation; size?: 8 | 9 | 10 }) {
  const portraitId = portraitIds[row.id]
  const CompanyLogo = companyLogos[row.company]
  const sizeClass = { 8: 'h-8 w-8', 9: 'h-9 w-9', 10: 'h-10 w-10' }[size]
  return (
    <div className="flex min-w-0 items-center gap-3">
      {portraitId ? (
        <img src={portraitUrl(portraitId)} alt={row.name} className={`${sizeClass} shrink-0 rounded-full bg-gray-100 object-cover`} />
      ) : (
        <span className={`flex ${sizeClass} shrink-0 items-center justify-center rounded-full text-xs font-medium text-white ${row.avatarColor}`}>
          {row.initials}
        </span>
      )}
      <div className="min-w-0">
        <div className="truncate text-sm font-semibold text-gray-900">{row.name}</div>
        <div className="mt-0.5 flex items-center gap-1 text-xs text-gray-500">
          {CompanyLogo && <CompanyLogo />}
          <span className="truncate">{row.company}</span>
        </div>
      </div>
    </div>
  )
}

function DetailRow({ label, value, Icon }: { label: string; value: string; Icon: typeof TagIcon }) {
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

function MessageBubble({ message }: { message: MessageEntry }) {
  return (
    <div className={`flex ${message.sender === 'agent' ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
          message.sender === 'agent' ? 'bg-brand text-white' : 'border border-gray-200 bg-white text-gray-700'
        }`}
      >
        {message.text}
      </div>
    </div>
  )
}

export default function KeepPage({ initialSelectedId }: { initialSelectedId?: string }) {
  const initialRow = initialSelectedId ? conversations.find((row) => row.id === initialSelectedId) : undefined

  const [extraMessages, setExtraMessages] = useState<Record<string, MessageEntry[]>>({})
  const [selectedId, setSelectedId] = useState<string | null>(initialRow ? initialRow.id : null)
  const [isPanelOpen, setIsPanelOpen] = useState(Boolean(initialRow))

  const [draftVariant, setDraftVariant] = useState(0)
  const [draft, setDraft] = useState(initialRow ? generateDraft(initialRow, 0) : '')

  const [isComposingFollowUp, setIsComposingFollowUp] = useState(false)
  const [followUpVariant, setFollowUpVariant] = useState(0)
  const [followUpDraft, setFollowUpDraft] = useState('')

  const [replyDraft, setReplyDraft] = useState('')

  function getThread(row: Conversation): MessageEntry[] {
    return [...seedThread(row), ...(extraMessages[row.id] ?? [])]
  }

  function pipelineStatus(row: Conversation): PipelineStatus {
    const thread = getThread(row)
    if (thread.length === 0) return 'queued'
    return thread.some((message) => message.sender === 'client') ? 'responded' : 'sent'
  }

  const selected = conversations.find((row) => row.id === selectedId) ?? null
  const thread = selected ? getThread(selected) : []
  const status = selected ? (selected.risk === 'stable' ? 'recovered' : pipelineStatus(selected)) : 'queued'

  function appendMessage(clientId: string, sender: MessageSender, text: string) {
    setExtraMessages((prev) => ({ ...prev, [clientId]: [...(prev[clientId] ?? []), { sender, text }] }))
  }

  function openCompose(row: Conversation) {
    setSelectedId(row.id)
    setDraftVariant(0)
    setDraft(generateDraft(row, 0))
    setIsComposingFollowUp(false)
    setFollowUpDraft('')
    setReplyDraft('')
    setIsPanelOpen(true)
  }

  function closeCompose() {
    setIsPanelOpen(false)
  }

  function regenerateDraft() {
    if (!selected) return
    const next = draftVariant + 1
    setDraftVariant(next)
    setDraft(generateDraft(selected, next))
  }

  function sendDraft() {
    if (!selected || !draft.trim()) return
    appendMessage(selected.id, 'agent', draft.trim())
  }

  function startFollowUp() {
    if (!selected) return
    setFollowUpVariant(1)
    setFollowUpDraft(generateDraft(selected, 1))
    setIsComposingFollowUp(true)
  }

  function regenerateFollowUp() {
    if (!selected) return
    const next = followUpVariant + 1
    setFollowUpVariant(next)
    setFollowUpDraft(generateDraft(selected, next))
  }

  function sendFollowUp() {
    if (!selected || !followUpDraft.trim()) return
    appendMessage(selected.id, 'agent', followUpDraft.trim())
    setIsComposingFollowUp(false)
    setFollowUpDraft('')
  }

  function cancelFollowUp() {
    setIsComposingFollowUp(false)
    setFollowUpDraft('')
  }

  function sendReply() {
    if (!selected || !replyDraft.trim()) return
    appendMessage(selected.id, 'agent', replyDraft.trim())
    setReplyDraft('')
  }

  const needsOutreach = queue.filter((row) => pipelineStatus(row) === 'queued')
  const awaitingResponse = queue.filter((row) => pipelineStatus(row) === 'sent')
  const responded = queue.filter((row) => pipelineStatus(row) === 'responded')

  const responseRate =
    awaitingResponse.length + responded.length > 0
      ? Math.round((responded.length / (awaitingResponse.length + responded.length)) * 100)
      : 0
  const ltvRecovered = recovered.reduce((sum, row) => sum + parseLtv(row.ltv), 0)

  return (
    <div className="flex-1 px-4 py-6 sm:px-8 sm:py-8">
      <div>
        <FlowSteps current="keep" />
        <h1 className="mt-2 text-3xl font-bold text-gray-900">Keep</h1>
        <p className="mt-1 text-gray-500">One click launches an AI-drafted win-back message for every flagged client.</p>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Needs outreach" value={String(needsOutreach.length)} comparison="6" changeValue="-50%" Icon={AlertTriangleIcon} />
        <StatCard label="Awaiting response" value={String(awaitingResponse.length)} comparison="1" changeValue="+300%" Icon={SendIcon} />
        <StatCard label="Response rate" value={`${responseRate}%`} comparison="18%" changeValue="+7%" Icon={ChecklistIcon} />
        <StatCard label="LTV recovered" value={formatCurrency(ltvRecovered)} comparison="€780" changeValue="+33%" Icon={WalletIcon} />
      </div>

      <div className="mt-10">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-400">Needs outreach ({needsOutreach.length})</h2>
        <div className="mt-3 space-y-3">
          {needsOutreach.map((row) => (
            <div key={row.id} className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:gap-4">
              <div className="flex items-center gap-3 lg:w-48 lg:shrink-0">
                <ClientIdentity row={row} />
                <span className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium lg:hidden ${healthStyles[row.risk].badge}`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${healthStyles[row.risk].dot}`} />
                  {healthLabel[row.risk]}
                </span>
              </div>
              <span className={`hidden shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium lg:inline-flex ${healthStyles[row.risk].badge}`}>
                <span className={`h-1.5 w-1.5 rounded-full ${healthStyles[row.risk].dot}`} />
                {healthLabel[row.risk]}
              </span>
              <span className="shrink-0 text-sm font-medium text-gray-900">{row.ltv}</span>
              <div className="min-w-0 flex-1 rounded-lg border border-dashed border-gray-200 bg-gray-50/60 px-3 py-2">
                <div className="flex items-center gap-1 text-[11px] font-medium text-brand">
                  <SparkleIcon />
                  AI draft
                </div>
                <div className="mt-1 line-clamp-1 text-xs text-gray-600">{generateDraft(row, 0)}</div>
              </div>
              <button
                type="button"
                onClick={() => openCompose(row)}
                className="flex w-full shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg bg-brand px-3.5 py-2 text-xs font-semibold text-white hover:bg-brand/90 lg:w-auto"
              >
                <SparkleIcon />
                Send win-back message
              </button>
            </div>
          ))}
          {needsOutreach.length === 0 && (
            <div className="rounded-xl border border-dashed border-gray-200 px-4 py-8 text-center text-sm text-gray-400">
              Nobody left to reach out to. Nice work.
            </div>
          )}
        </div>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-400">Awaiting response ({awaitingResponse.length})</h2>
          <div className="mt-3 space-y-2">
            {awaitingResponse.map((row) => {
              const rowThread = getThread(row)
              const lastMessage = rowThread[rowThread.length - 1]
              return (
                <button
                  key={row.id}
                  type="button"
                  onClick={() => openCompose(row)}
                  className="flex w-full cursor-pointer flex-col gap-1.5 rounded-xl border border-gray-200 bg-white p-3 text-left shadow-sm hover:bg-gray-50"
                >
                  <div className="flex items-center justify-between gap-3">
                    <ClientIdentity row={row} size={9} />
                    <span className="inline-flex shrink-0 items-center rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-600">
                      Sent · awaiting reply
                    </span>
                  </div>
                  {lastMessage && (
                    <p className="truncate pl-12 text-xs text-gray-500">
                      <span className="font-medium text-gray-600">You:</span> {lastMessage.text}
                    </p>
                  )}
                </button>
              )
            })}
            {awaitingResponse.length === 0 && (
              <div className="rounded-xl border border-dashed border-gray-200 px-4 py-6 text-center text-sm text-gray-400">No messages in flight.</div>
            )}
          </div>
        </div>

        <div>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-400">Responded ({responded.length})</h2>
          <div className="mt-3 space-y-2">
            {responded.map((row) => {
              const rowThread = getThread(row)
              const lastMessage = rowThread[rowThread.length - 1]
              return (
                <button
                  key={row.id}
                  type="button"
                  onClick={() => openCompose(row)}
                  className="flex w-full cursor-pointer flex-col gap-1.5 rounded-xl border border-gray-200 bg-white p-3 text-left shadow-sm hover:bg-gray-50"
                >
                  <div className="flex items-center justify-between gap-3">
                    <ClientIdentity row={row} size={9} />
                    <span className="inline-flex shrink-0 items-center rounded-full bg-violet-50 px-2.5 py-1 text-xs font-medium text-violet-600">
                      Responded
                    </span>
                  </div>
                  {lastMessage && (
                    <p className="truncate pl-12 text-xs text-gray-500">
                      <span className="font-medium text-gray-600">{lastMessage.sender === 'agent' ? 'You' : row.name.split(' ')[0]}:</span>{' '}
                      {lastMessage.text}
                    </p>
                  )}
                </button>
              )
            })}
            {responded.length === 0 && (
              <div className="rounded-xl border border-dashed border-gray-200 px-4 py-6 text-center text-sm text-gray-400">No replies yet.</div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-10">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-400">Recovered ({recovered.length})</h2>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {recovered.map((row) => (
            <button
              key={row.id}
              type="button"
              onClick={() => openCompose(row)}
              className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-green-100 bg-green-50/40 p-4 text-left hover:bg-green-50"
            >
              <ClientIdentity row={row} size={9} />
              <div className="shrink-0 text-right">
                <div className="flex items-center justify-end gap-1.5 text-xs font-medium text-green-600">
                  <StableDot />
                  Recovered
                </div>
                <div className="mt-1 text-sm font-semibold text-gray-900">{row.ltv} LTV saved</div>
              </div>
            </button>
          ))}
          {recovered.length === 0 && (
            <div className="col-span-2 rounded-xl border border-dashed border-gray-200 px-4 py-8 text-center text-sm text-gray-400">
              No clients recovered yet.
            </div>
          )}
        </div>
      </div>

      <div className={`fixed inset-0 z-40 transition-opacity duration-300 ${isPanelOpen ? 'opacity-100' : 'pointer-events-none opacity-0'}`}>
        <div className="absolute inset-0 bg-gray-900/30" onClick={closeCompose} />

        <div
          className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-white shadow-2xl transition-transform duration-300 ease-out ${
            isPanelOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          {selected && (
            <>
              <div className="flex items-center justify-between border-b border-gray-100 px-6 py-5">
                <span className="text-sm font-medium text-gray-400">Win-back message</span>
                <button
                  type="button"
                  onClick={closeCompose}
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-gray-400 hover:bg-brand/10 hover:text-gray-700"
                >
                  <CloseIcon />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-6">
                <ClientIdentity row={selected} />

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${healthStyles[selected.risk].badge}`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${healthStyles[selected.risk].dot}`} />
                    {healthLabel[selected.risk]} · {selected.healthScore}
                  </span>
                  <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600">
                    {selected.ltv} LTV
                  </span>
                  <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600">
                    {selected.risk === 'stable' ? 'Recovered' : 'Last active'} {formatDate(selected.lastActivityDate)}
                  </span>
                </div>

                <div className="my-5 h-px bg-gray-100" />

                {status === 'queued' && (
                  <>
                    <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
                      <span className="text-brand">
                        <AlertTriangleIcon />
                      </span>
                      Why they're at risk
                    </div>
                    <ul className="mt-3 space-y-2">
                      {getRiskReasons(selected).map((reason) => (
                        <li key={reason} className="flex items-start gap-2 rounded-lg border border-red-100 bg-red-50/60 px-3 py-2 text-sm text-red-700">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-red-500" />
                          {reason}
                        </li>
                      ))}
                    </ul>

                    <div className="my-5 h-px bg-gray-100" />

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-sm font-semibold text-gray-900">
                        <span className="text-brand">
                          <SparkleIcon />
                        </span>
                        AI-drafted message
                      </div>
                      <button
                        type="button"
                        onClick={regenerateDraft}
                        className="-my-2 cursor-pointer px-1 py-2 text-xs font-medium text-brand hover:underline"
                      >
                        Regenerate
                      </button>
                    </div>
                    <textarea
                      value={draft}
                      onChange={(event) => setDraft(event.target.value)}
                      rows={6}
                      className="mt-2 w-full resize-none rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-brand/20"
                    />
                  </>
                )}

                {(status === 'sent' || status === 'responded' || status === 'recovered') && (
                  <>
                    <div className="flex items-center gap-2 text-sm font-semibold text-gray-900">
                      <span className="text-brand">
                        <SparkleIcon />
                      </span>
                      Message history
                    </div>
                    <div className="mt-3 space-y-3">
                      {thread.map((message, index) => (
                        <MessageBubble key={index} message={message} />
                      ))}
                    </div>

                    {status === 'sent' &&
                      (!isComposingFollowUp ? (
                        <button
                          type="button"
                          onClick={startFollowUp}
                          className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-brand/10"
                        >
                          <SparkleIcon />
                          Write another message
                        </button>
                      ) : (
                        <div className="mt-4 rounded-lg border border-gray-200 bg-gray-50/60 p-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5 text-xs font-semibold text-brand">
                              <SparkleIcon />
                              New AI draft
                            </div>
                            <button
                              type="button"
                              onClick={regenerateFollowUp}
                              className="-my-2 cursor-pointer px-1 py-2 text-xs font-medium text-brand hover:underline"
                            >
                              Regenerate
                            </button>
                          </div>
                          <textarea
                            value={followUpDraft}
                            onChange={(event) => setFollowUpDraft(event.target.value)}
                            rows={4}
                            className="mt-2 w-full resize-none rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-brand/20"
                          />
                          <div className="mt-2 flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={cancelFollowUp}
                              className="cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium text-gray-500 hover:bg-gray-100"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={sendFollowUp}
                              disabled={!followUpDraft.trim()}
                              className="flex cursor-pointer items-center gap-1.5 rounded-lg bg-brand px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-brand/90 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <SparkleIcon />
                              Send
                            </button>
                          </div>
                        </div>
                      ))}

                    {status === 'recovered' && (
                      <>
                        <div className="my-5 h-px bg-gray-100" />
                        <div className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-400">Recovery details</div>
                        <div className="divide-y divide-gray-100 overflow-hidden rounded-xl border border-gray-200">
                          <DetailRow Icon={TagIcon} label="Segment" value={selected.segment} />
                          <DetailRow Icon={BuildingIcon} label="Company" value={selected.company} />
                          <DetailRow
                            Icon={ContactIcon}
                            label="Preferred contact"
                            value={selected.contactMethod === 'chat' ? 'Chat (WhatsApp)' : 'Email'}
                          />
                          <DetailRow Icon={ChecklistIcon} label="Engagement status" value="Recovered" />
                        </div>
                      </>
                    )}
                  </>
                )}
              </div>

              {status === 'queued' && (
                <div className="border-t border-gray-100 px-6 py-5">
                  <button
                    type="button"
                    onClick={sendDraft}
                    disabled={!draft.trim()}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand px-4 py-3 text-sm font-semibold text-white hover:bg-brand/90 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <SparkleIcon />
                    Send win-back message
                  </button>
                </div>
              )}

              {status === 'responded' && (
                <div className="border-t border-gray-100 px-6 py-5">
                  <div className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-1">
                    <input
                      type="text"
                      placeholder={`Reply to ${selected.name.split(' ')[0]}...`}
                      value={replyDraft}
                      onChange={(event) => setReplyDraft(event.target.value)}
                      className="flex-1 bg-transparent py-2 text-sm text-gray-700 placeholder:text-gray-400 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={sendReply}
                      disabled={!replyDraft.trim()}
                      className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-brand text-white hover:bg-brand/90 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <SendIcon />
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
