import { useState } from 'react'

const steps = [
  {
    id: 'detect',
    label: 'Detect',
    heading: 'Detect',
    description: 'Churn-risk signal is picked up from support, order, and marketing activity.',
  },
  {
    id: 'signal',
    label: 'Signal',
    heading: 'Signal',
    description: 'Flagged conversations surface in the inbox with a clear explanation of why.',
  },
  {
    id: 'keep',
    label: 'Keep',
    heading: 'Keep',
    description: 'One click launches an AI-drafted win-back message.',
  },
] as const

type StepId = (typeof steps)[number]['id']

function App() {
  const [activeStep, setActiveStep] = useState<StepId>('detect')
  const active = steps.find((step) => step.id === activeStep)!

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <header className="flex items-center gap-2 border-b border-gray-200 px-6 py-4">
        <img src="/armin-logo-blue.svg" alt="Chatarmin" className="h-5 w-auto" />
        <span className="text-sm font-medium text-gray-400">Signal</span>

        <div className="flex flex-1 justify-center">
          <div className="inline-flex gap-1 rounded-lg bg-gray-100 p-1">
            {steps.map((step) => (
              <button
                key={step.id}
                type="button"
                onClick={() => setActiveStep(step.id)}
                className={`rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${
                  step.id === activeStep
                    ? 'bg-white text-brand shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {step.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-6">
        <div className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-6 text-left shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900">{active.heading}</h2>
          <p className="mt-1 text-sm text-gray-500">{active.description}</p>
        </div>
      </main>
    </div>
  )
}

export default App
