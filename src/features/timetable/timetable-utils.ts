import type { TimetableSlot } from './types'

export function generateTimeSlots(slots: TimetableSlot[]): string[] {
  if (slots.length === 0) {
    const times: string[] = []
    for (let hour = 7; hour <= 17; hour++) {
      times.push(`${hour.toString().padStart(2, '0')}:00`)
      times.push(`${hour.toString().padStart(2, '0')}:30`)
    }
    return times
  }

  const startTimes = new Set<string>()
  for (const slot of slots) {
    startTimes.add(slot.start_time)
  }

  return Array.from(startTimes).sort()
}
