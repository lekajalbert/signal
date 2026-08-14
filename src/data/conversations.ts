export type RiskLevel = 'high' | 'watch' | 'stable'
export type ContactMethod = 'chat' | 'email'
export type TrendDirection = 'down' | 'up' | 'flat'

export interface Conversation {
  id: string
  name: string
  initials: string
  avatarColor: string
  segment: string
  company: string
  risk: RiskLevel
  healthScore: number
  ltv: string
  trend: string
  trendDirection: TrendDirection
  contactMethod: ContactMethod
}

export const conversations: Conversation[] = [
  {
    id: 'tobias-reiter',
    name: 'Tobias Reiter',
    initials: 'TR',
    avatarColor: 'bg-amber-400',
    segment: 'VIP',
    company: 'waterdrop',
    risk: 'high',
    healthScore: 91,
    ltv: '€2,050',
    trend: '-80%',
    trendDirection: 'down',
    contactMethod: 'chat',
  },
  {
    id: 'lena-vogt',
    name: 'Lena Vogt',
    initials: 'LV',
    avatarColor: 'bg-violet-400',
    segment: 'VIP',
    company: "Marc O'Polo",
    risk: 'high',
    healthScore: 84,
    ltv: '€1,240',
    trend: '-65%',
    trendDirection: 'down',
    contactMethod: 'chat',
  },
  {
    id: 'david-kern',
    name: 'David Kern',
    initials: 'DK',
    avatarColor: 'bg-slate-400',
    segment: 'Repeat buyer',
    company: 'New Balance',
    risk: 'watch',
    healthScore: 58,
    ltv: '€670',
    trend: '-30%',
    trendDirection: 'down',
    contactMethod: 'email',
  },
  {
    id: 'marco-brunner',
    name: 'Marco Brunner',
    initials: 'MB',
    avatarColor: 'bg-blue-400',
    segment: 'Repeat buyer',
    company: 'waterdrop',
    risk: 'watch',
    healthScore: 46,
    ltv: '€310',
    trend: '-20%',
    trendDirection: 'down',
    contactMethod: 'email',
  },
  {
    id: 'anna-weiss',
    name: 'Anna Weiss',
    initials: 'AW',
    avatarColor: 'bg-gray-400',
    segment: 'First-time buyer',
    company: 'New Balance',
    risk: 'stable',
    healthScore: 14,
    ltv: '€150',
    trend: 'n/a',
    trendDirection: 'flat',
    contactMethod: 'chat',
  },
  {
    id: 'sophie-dubois',
    name: 'Sophie Dubois',
    initials: 'SD',
    avatarColor: 'bg-rose-400',
    segment: 'VIP',
    company: "Marc O'Polo",
    risk: 'stable',
    healthScore: 6,
    ltv: '€890',
    trend: '+8%',
    trendDirection: 'up',
    contactMethod: 'chat',
  },
]
