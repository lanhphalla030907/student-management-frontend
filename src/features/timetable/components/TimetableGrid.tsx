import type { TimetableSlot } from '../types'
import { generateTimeSlots } from '../timetable-utils'

interface TimetableGridProps {
  slots: TimetableSlot[]
  onEditSlot?: (slot: TimetableSlot) => void
  onDeleteSlot?: (slot: TimetableSlot) => void
  onAddSlot?: () => void
  emptyMessage?: string
}

const DAY_HEADERS = [
  { value: 1, label: 'Mon' },
  { value: 2, label: 'Tue' },
  { value: 3, label: 'Wed' },
  { value: 4, label: 'Thu' },
  { value: 5, label: 'Fri' },
  { value: 6, label: 'Sat' },
  { value: 7, label: 'Sun' },
]

export function TimetableGrid({
  slots,
  onEditSlot,
  onDeleteSlot,
  onAddSlot,
  emptyMessage = 'No timetable slots scheduled.',
}: TimetableGridProps) {
  const timeSlots = generateTimeSlots(slots)

  // Group slots by cell (Day | Time)
  const slotsByCell = new Map<string, TimetableSlot[]>()
  for (const slot of slots) {
    const key = `${slot.day_of_week}|${slot.start_time}`
    const existing = slotsByCell.get(key) ?? []
    existing.push(slot)
    slotsByCell.set(key, existing)
  }

  // Split times into Morning and Afternoon
  const morningSlots = timeSlots.filter((t) => parseInt(t.split(':')[0], 10) < 12)
  const afternoonSlots = timeSlots.filter((t) => parseInt(t.split(':')[0], 10) >= 12)

  if (slots.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-canvas/30 py-16 px-4 text-center">
        <h3 className="text-base font-bold text-ink">{emptyMessage}</h3>
        {onAddSlot && (
          <button
            type="button"
            onClick={onAddSlot}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-white shadow-sm hover:bg-primary-hover"
          >
            + Add First Slot
          </button>
        )}
      </div>
    )
  }

  // Renders a set of <tr> rows for a given session
  const renderTableRows = (times: string[], isAfternoon: boolean) => {
    return times.map((time) => (
      <tr key={time} className="group transition-colors hover:bg-canvas/30">
        {/* Time Column */}
        <th
          scope="row"
          className={`sticky left-0 z-10 w-20 border-b border-r border-line px-2 py-3 text-left text-xs font-bold ${
            isAfternoon ? 'bg-blue-50/50 text-blue-900' : 'bg-yellow-50/50 text-yellow-900'
          }`}
        >
          {time}
        </th>

        {/* Day Columns */}
        {DAY_HEADERS.map((day) => {
          const cellSlots = slotsByCell.get(`${day.value}|${time}`) ?? []

          return (
            <td
              key={day.value}
              className="relative border-b border-r border-line p-1 align-top last:border-r-0 min-w-[140px]"
            >
              {cellSlots.length > 0 ? (
                <div className="flex h-full flex-col gap-1">
                  {cellSlots.map((slot) => (
                    <div
                      key={slot.id}
                      className="group/card relative flex flex-col rounded-md border border-line bg-surface p-2 shadow-sm transition-all hover:border-primary/50 hover:shadow"
                    >
                      {/* Course Title */}
                      <span className="text-xs font-bold text-ink leading-tight line-clamp-2">
                        {slot.course_offering.course.title ?? slot.course_offering.course.code ?? 'Course'}
                      </span>
                      
                      {/* Class Group */}
                      <span className="mt-0.5 text-[10px] font-semibold text-muted">
                        {slot.course_offering.class_group.name ?? 'Class'}
                      </span>

                      {/* Teacher */}
                      <span className="text-[10px] text-muted">
                        {slot.teacher.first_name} {slot.teacher.last_name}
                      </span>

                      {/* Time */}
                      <span className="mt-1 text-[10px] font-medium text-primary">
                        {slot.start_time} – {slot.end_time}
                      </span>

                      {/* Action Buttons */}
                      <div className="absolute right-1 top-1 flex gap-0.5 opacity-0 transition-opacity group-hover/card:opacity-100">
                        {onEditSlot && (
                          <button
                            type="button"
                            onClick={() => onEditSlot(slot)}
                            className="rounded bg-white/90 p-1 text-muted shadow-sm hover:text-primary"
                          >
                            <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.636a9 9 0 011.414-1.414z" />
                            </svg>
                          </button>
                        )}
                        {onDeleteSlot && (
                          <button
                            type="button"
                            onClick={() => onDeleteSlot(slot)}
                            className="rounded bg-white/90 p-1 text-danger-600 shadow-sm hover:bg-danger-50"
                          >
                            <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={onAddSlot}
                  disabled={!onAddSlot}
                  className="flex h-full w-full items-center justify-center rounded opacity-0 transition-opacity hover:bg-canvas group-hover:opacity-100"
                >
                  <span className="text-lg text-muted/50">+</span>
                </button>
              )}
            </td>
          )
        })}
      </tr>
    ))
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[1000px] border-collapse text-left">
          
          {/* --- HEADER --- */}
          <thead>
            <tr>
              <th className="sticky left-0 top-0 z-20 w-20 border-b border-r border-line bg-canvas px-2 py-4 text-xs font-bold uppercase tracking-wider text-muted">
                Time
              </th>
              {DAY_HEADERS.map((day) => (
                <th
                  key={day.value}
                  className="sticky top-0 z-10 border-b border-r border-line bg-canvas px-3 py-4 text-center text-xs font-bold uppercase tracking-wider text-ink last:border-r-0"
                >
                  {day.label}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {/* --- MORNING SESSION HEADER --- */}
            <tr className="bg-yellow-50/60">
              <td colSpan={8} className="border-b border-line px-4 py-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-5 w-5 items-center justify-center rounded-full bg-yellow-100 text-yellow-600">
                    <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                  </div>
                  <span className="text-xs font-bold uppercase tracking-widest text-yellow-800">Morning Session (07:00 - 11:30)</span>
                </div>
              </td>
            </tr>
            {renderTableRows(morningSlots, false)}

            {/* --- AFTERNOON SESSION HEADER --- */}
            <tr className="bg-blue-50/60">
              <td colSpan={8} className="border-b border-line px-4 py-2 border-t-4 border-t-line/30">
                <div className="flex items-center gap-2">
                  <div className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-100 text-blue-600">
                    <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
                    </svg>
                  </div>
                  <span className="text-xs font-bold uppercase tracking-widest text-blue-800">Afternoon Session (12:00 - 17:00)</span>
                </div>
              </td>
            </tr>
            {renderTableRows(afternoonSlots, true)}
          </tbody>
        </table>
      </div>
    </div>
  )
}