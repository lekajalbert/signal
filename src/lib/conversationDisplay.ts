import type { RiskLevel, EngagementStatus } from '../data/conversations'
import { WaterdropLogo, MarcOPoloLogo, NewBalanceLogo } from '../icons'

export const healthStyles: Record<RiskLevel, { badge: string; dot: string }> = {
  high: { badge: 'bg-red-50 text-red-600', dot: 'bg-red-500' },
  watch: { badge: 'bg-amber-50 text-amber-600', dot: 'bg-amber-500' },
  stable: { badge: 'bg-green-50 text-green-600', dot: 'bg-green-500' },
}

export const healthLabel: Record<RiskLevel, string> = {
  high: 'High risk',
  watch: 'Watch',
  stable: 'Stable',
}

export const engagementStyles: Record<EngagementStatus, { label: string; className: string }> = {
  not_contacted: { label: 'Not contacted', className: 'bg-gray-100 text-gray-500' },
  contacted: { label: 'Contacted', className: 'bg-blue-50 text-blue-600' },
  communicated: { label: 'Communicated', className: 'bg-violet-50 text-violet-600' },
  finalized: { label: 'Finalized', className: 'bg-green-50 text-green-600' },
}

export const companyLogos: Record<string, typeof WaterdropLogo> = {
  Waterdrop: WaterdropLogo,
  "Marc O'Polo": MarcOPoloLogo,
  'New Balance': NewBalanceLogo,
}

export const portraitIds: Record<string, number> = {
  'tobias-reiter': 220453,
  'lena-vogt': 774909,
  'david-kern': 1043471,
  'marco-brunner': 2379004,
  'anna-weiss': 733872,
  'sophie-dubois': 1239291,
}

export function portraitUrl(id: number): string {
  return `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=100&h=100&dpr=2`
}
