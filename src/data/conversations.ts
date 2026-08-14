export type RiskLevel = 'high' | 'watch' | 'stable'
export type ContactMethod = 'chat' | 'email'
export type TrendDirection = 'down' | 'up' | 'flat'
export type EngagementStatus = 'not_contacted' | 'contacted' | 'communicated' | 'finalized'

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
  engagementStatus: EngagementStatus
  lastActivityDate: string
}

export const conversations: Conversation[] = [
  {
    id: 'tobias-reiter',
    name: 'Tobias Reiter',
    initials: 'TR',
    avatarColor: 'bg-amber-400',
    segment: 'VIP',
    company: 'Waterdrop',
    risk: 'high',
    healthScore: 91,
    ltv: '€2,050',
    trend: '-80%',
    trendDirection: 'down',
    contactMethod: 'chat',
    engagementStatus: 'not_contacted',
    lastActivityDate: '2026-08-14',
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
    engagementStatus: 'contacted',
    lastActivityDate: '2026-08-13',
  },
  {
    id: 'jonas-vogel',
    name: 'Jonas Vogel',
    initials: 'JV',
    avatarColor: 'bg-slate-400',
    segment: 'Repeat buyer',
    company: 'New Balance',
    risk: 'high',
    healthScore: 88,
    ltv: '€1,780',
    trend: '-72%',
    trendDirection: 'down',
    contactMethod: 'email',
    engagementStatus: 'not_contacted',
    lastActivityDate: '2026-08-12',
  },
  {
    id: 'nina-fischer',
    name: 'Nina Fischer',
    initials: 'NF',
    avatarColor: 'bg-blue-400',
    segment: 'First-time buyer',
    company: 'Waterdrop',
    risk: 'high',
    healthScore: 79,
    ltv: '€540',
    trend: '-58%',
    trendDirection: 'down',
    contactMethod: 'chat',
    engagementStatus: 'contacted',
    lastActivityDate: '2026-08-11',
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
    engagementStatus: 'contacted',
    lastActivityDate: '2026-08-08',
  },
  {
    id: 'marco-brunner',
    name: 'Marco Brunner',
    initials: 'MB',
    avatarColor: 'bg-blue-400',
    segment: 'Repeat buyer',
    company: 'Waterdrop',
    risk: 'watch',
    healthScore: 46,
    ltv: '€310',
    trend: '-20%',
    trendDirection: 'down',
    contactMethod: 'email',
    engagementStatus: 'not_contacted',
    lastActivityDate: '2026-08-07',
  },
  {
    id: 'julia-steiner',
    name: 'Julia Steiner',
    initials: 'JS',
    avatarColor: 'bg-indigo-400',
    segment: 'VIP',
    company: "Marc O'Polo",
    risk: 'watch',
    healthScore: 62,
    ltv: '€1,340',
    trend: '-28%',
    trendDirection: 'down',
    contactMethod: 'chat',
    engagementStatus: 'communicated',
    lastActivityDate: '2026-08-06',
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
    engagementStatus: 'finalized',
    lastActivityDate: '2026-07-30',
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
    engagementStatus: 'communicated',
    lastActivityDate: '2026-07-28',
  },
]
