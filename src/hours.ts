import { useEffect, useState } from 'react'
import { SITE, fmt } from './site'

export type OpenStatus = { open: boolean; closesAt?: string; opensAt?: string; opensTomorrow?: boolean; day: number }

// Current weekday + minutes in the business's own time zone.
function nowInZone(): { day: number; min: number } {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: SITE.timeZone, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date())
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ''
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'))
  return { day, min: Number(get('hour')) * 60 + Number(get('minute')) }
}

export function getStatus(): OpenStatus {
  const { day, min } = nowInZone()
  const [o, c] = SITE.hours[day]
  if (min >= o && min < c) return { open: true, closesAt: fmt(c), day }
  if (min < o) return { open: false, opensAt: fmt(o), opensTomorrow: false, day }
  return { open: false, opensAt: fmt(SITE.hours[(day + 1) % 7][0]), opensTomorrow: true, day }
}

export function useOpenStatus() {
  const [s, setS] = useState(getStatus)
  useEffect(() => {
    const id = setInterval(() => setS(getStatus()), 60_000)
    return () => clearInterval(id)
  }, [])
  return s
}
