import { useLayoutEffect, useRef, useState } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { DetectIcon, SignalIcon, KeepIcon } from './icons'
import DetectPage from './components/DetectPage'
import SignalPage from './components/SignalPage'
import KeepPage from './components/KeepPage'
import WelcomeOverlay from './components/WelcomeOverlay'

const WELCOME_DISMISSED_KEY = 'signal-welcome-dismissed'

const steps = [
  {
    id: 'detect',
    label: 'Detect',
    Icon: DetectIcon,
  },
  {
    id: 'signal',
    label: 'Signal',
    Icon: SignalIcon,
  },
  {
    id: 'keep',
    label: 'Keep',
    Icon: KeepIcon,
  },
] as const

type StepId = (typeof steps)[number]['id']

function App() {
  const location = useLocation()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const clientParam = searchParams.get('client') ?? undefined

  const activeStep = steps.find((step) => location.pathname.startsWith(`/${step.id}`))?.id ?? 'detect'

  const [showWelcome, setShowWelcome] = useState(() => localStorage.getItem(WELCOME_DISMISSED_KEY) !== 'true')

  function dismissWelcome() {
    localStorage.setItem(WELCOME_DISMISSED_KEY, 'true')
    setShowWelcome(false)
  }

  function handleContact(clientId: string) {
    navigate(`/signal?client=${clientId}`)
  }

  function handleDraftWinBack(clientId: string) {
    navigate(`/keep?client=${clientId}`)
  }

  const tabRefs = useRef<Partial<Record<StepId, HTMLButtonElement>>>({})
  const [indicator, setIndicator] = useState({ left: 0, width: 0 })
  const [indicatorAnimated, setIndicatorAnimated] = useState(false)

  useLayoutEffect(() => {
    const node = tabRefs.current[activeStep]
    if (node) {
      setIndicator({ left: node.offsetLeft, width: node.offsetWidth })
    }
  }, [activeStep])

  function handleStepClick(stepId: StepId) {
    setIndicatorAnimated(true)
    navigate(`/${stepId}`)
  }

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <header className="flex h-16 items-center gap-2 border-b border-gray-200 px-4 sm:px-6">
        <div className="flex flex-1 items-center">
          <img src="/armin-logo-blue.svg" alt="Chatarmin" className="h-4 w-auto" />
        </div>

        <div className="relative inline-flex gap-1 sm:gap-2">
          <span
            className={`pointer-events-none absolute inset-y-0 rounded-lg border border-[#EBE6E7] bg-white shadow-[0_2px_4px_0_rgba(0,0,0,0.15)] ${
              indicatorAnimated ? 'transition-all duration-300 ease-out' : ''
            }`}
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
                onClick={() => handleStepClick(step.id)}
                className={`group relative z-10 flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors sm:px-3.5 ${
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
                <span className="hidden sm:inline">{step.label}</span>
              </button>
            )
          })}
        </div>

        <div className="flex-1" />
      </header>

      <Routes>
        <Route path="/" element={<Navigate to="/detect" replace />} />
        <Route path="/detect" element={<DetectPage onContact={handleContact} />} />
        <Route
          path="/signal"
          element={<SignalPage initialSelectedId={clientParam} onDraftWinBack={handleDraftWinBack} />}
        />
        <Route path="/keep" element={<KeepPage initialSelectedId={clientParam} />} />
        <Route path="*" element={<Navigate to="/detect" replace />} />
      </Routes>

      {showWelcome && <WelcomeOverlay onDismiss={dismissWelcome} />}
    </div>
  )
}

export default App
