import { useLayoutEffect, useRef, useState } from 'react'
import { DetectIcon, SignalIcon, KeepIcon } from './icons'
import DetectPage from './components/DetectPage'
import SignalPage from './components/SignalPage'

const steps = [
  {
    id: 'detect',
    label: 'Detect',
    heading: 'Detect',
    description: 'Churn-risk signal is picked up from support, order, and marketing activity.',
    Icon: DetectIcon,
  },
  {
    id: 'signal',
    label: 'Signal',
    heading: 'Signal',
    description: 'Flagged conversations surface in the inbox with a clear explanation of why.',
    Icon: SignalIcon,
  },
  {
    id: 'keep',
    label: 'Keep',
    heading: 'Keep',
    description: 'One click launches an AI-drafted win-back message.',
    Icon: KeepIcon,
  },
] as const

type StepId = (typeof steps)[number]['id']

const teamAvatars = [
  { initials: 'JM', color: 'bg-amber-400' },
  { initials: 'AS', color: 'bg-violet-400' },
]

function App() {
  const [activeStep, setActiveStep] = useState<StepId>('detect')
  const active = steps.find((step) => step.id === activeStep)!
  const [signalTargetId, setSignalTargetId] = useState<string | undefined>(undefined)

  function handleContact(clientId: string) {
    setSignalTargetId(clientId)
    setActiveStep('signal')
  }

  const tabRefs = useRef<Partial<Record<StepId, HTMLButtonElement>>>({})
  const [indicator, setIndicator] = useState({ left: 0, width: 0 })

  useLayoutEffect(() => {
    const node = tabRefs.current[activeStep]
    if (node) {
      setIndicator({ left: node.offsetLeft, width: node.offsetWidth })
    }
  }, [activeStep])

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <header className="flex h-16 items-center gap-2 border-b border-gray-200 px-6">
        <div className="flex flex-1 items-center">
          <img src="/armin-logo-blue.svg" alt="Chatarmin" className="h-4 w-auto" />
        </div>

        <div className="relative inline-flex gap-2">
          <span
            className="pointer-events-none absolute inset-y-0 rounded-lg border border-[#EBE6E7] bg-white shadow-[0_2px_4px_0_rgba(0,0,0,0.15)] transition-all duration-300 ease-out"
            style={{ left: indicator.left, width: indicator.width }}
          />
          {steps.map((step) => {
            const isActive = step.id === activeStep
            return (
              <button
                key={step.id}
                ref={(node) => {
                  tabRefs.current[step.id] = node ?? undefined
                }}
                type="button"
                onClick={() => setActiveStep(step.id)}
                className={`group relative z-10 flex cursor-pointer items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                  isActive ? 'text-gray-900' : 'text-[#999999] hover:text-black'
                }`}
              >
                <span
                  className={`transition-colors ${
                    isActive ? 'text-brand' : 'text-[#999999] group-hover:text-black'
                  }`}
                >
                  <step.Icon />
                </span>
                {step.label}
              </button>
            )
          })}
        </div>

        <div className="flex flex-1 items-center justify-end">
          <div className="flex items-center -space-x-2">
            {teamAvatars.map((avatar) => (
              <span
                key={avatar.initials}
                className={`flex h-7 w-7 items-center justify-center rounded-full border-2 border-white text-xs font-medium text-white ${avatar.color}`}
              >
                {avatar.initials}
              </span>
            ))}
            <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-gray-200 text-xs font-medium text-gray-600">
              +1
            </span>
          </div>
        </div>
      </header>

      {activeStep === 'detect' ? (
        <DetectPage onContact={handleContact} />
      ) : activeStep === 'signal' ? (
        <SignalPage initialSelectedId={signalTargetId} />
      ) : (
        <main className="flex flex-1 flex-col items-center justify-center px-6">
          <div className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-6 text-left shadow-sm">
            <h2 className="text-lg font-semibold text-gray-900">{active.heading}</h2>
            <p className="mt-1 text-sm text-gray-500">{active.description}</p>
          </div>
        </main>
      )}
    </div>
  )
}

export default App
