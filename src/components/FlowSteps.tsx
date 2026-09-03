import { Link } from 'react-router-dom'

const flowSteps = [
  { id: 'detect', label: 'Detect' },
  { id: 'signal', label: 'Signal' },
  { id: 'keep', label: 'Keep' },
] as const

export default function FlowSteps({ current }: { current: (typeof flowSteps)[number]['id'] }) {
  return (
    <div className="flex items-center gap-1.5 text-xs font-medium">
      {flowSteps.map((step, index) => (
        <span key={step.id} className="flex items-center gap-1.5">
          {index > 0 && <span className="text-gray-300">→</span>}
          {step.id === current ? (
            <span className="text-brand">{step.label}</span>
          ) : (
            <Link to={`/${step.id}`} className="-mx-1 -my-2 inline-block px-1 py-2 text-gray-400 hover:text-gray-600">
              {step.label}
            </Link>
          )}
        </span>
      ))}
    </div>
  )
}
