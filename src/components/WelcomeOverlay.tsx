import { useEffect, useState } from 'react'
import { DetectIcon, SignalIcon, KeepIcon } from '../icons'

const steps = [
  {
    Icon: DetectIcon,
    label: 'Detect',
    description: 'Churn-risk signal is picked up from support, order, and marketing activity.',
  },
  {
    Icon: SignalIcon,
    label: 'Signal',
    description: 'Flagged conversations surface in the inbox with a clear explanation of why.',
  },
  {
    Icon: KeepIcon,
    label: 'Keep',
    description: 'One click launches an AI-drafted win-back message.',
  },
]

export default function WelcomeOverlay({ onDismiss }: { onDismiss: () => void }) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const raf = requestAnimationFrame(() => setVisible(true))
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-gray-900/40 px-4 transition-opacity duration-300 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div
        className={`max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl transition-all duration-300 ease-out sm:p-8 ${
          visible ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'
        }`}
      >
        <img src="/armin-logo-blue.svg" alt="Chatarmin" className="h-5 w-auto" />

        <h1 className="mt-6 text-2xl font-bold text-gray-900">Spot churn early. Win customers back fast.</h1>
        <p className="mt-2 text-sm text-gray-500">
          Signal watches every conversation for signs a customer is slipping away — then helps your team bring them back before it's too late.
        </p>

        <div className="mt-6 space-y-4">
          {steps.map((step) => (
            <div key={step.label} className="flex gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand/10 text-brand">
                <step.Icon />
              </span>
              <div>
                <div className="text-sm font-semibold text-gray-900">{step.label}</div>
                <p className="text-sm text-gray-500">{step.description}</p>
              </div>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={onDismiss}
          className="mt-8 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-brand px-4 py-3 text-sm font-semibold text-white hover:bg-brand/90"
        >
          Get started
        </button>
      </div>
    </div>
  )
}
