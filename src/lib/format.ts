export function parseLtv(ltv: string): number {
  return Number(ltv.replace(/[^0-9.-]/g, '')) || 0
}

export function parseTrend(trend: string): number {
  if (trend === 'n/a') return 0
  return Number(trend.replace('%', '')) || 0
}

export function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
}

export function daysBetween(fromIso: string, toIso: string): number {
  const from = new Date(`${fromIso}T00:00:00Z`).getTime()
  const to = new Date(`${toIso}T00:00:00Z`).getTime()
  return Math.round((to - from) / 86400000)
}
