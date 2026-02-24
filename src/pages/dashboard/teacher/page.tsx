import { useEffect, useMemo, useState } from 'react'
import { DashboardShell } from '@/components/dashboard/DashboardShell'
import { api } from '@/lib/axios'
import { toast } from 'sonner'

type TeacherClassStudent = {
  id: string
  name: string
  rollNumber: string
}

type TeacherAssignedClass = {
  id: string
  name: string
  grade: string
  section?: string
  students: TeacherClassStudent[]
  todayFirstLectureAttendanceTaken: boolean
}

type AttendanceState = Record<string, 'PRESENT' | 'ABSENT'>

type LeaveRequestPayload = {
  date: string
  reason: string
  lectureSlot: 'FIRST'
}

export default function TeacherDashboard() {
  const [assignedClass, setAssignedClass] = useState<TeacherAssignedClass | null>(null)
  const [loadingClass, setLoadingClass] = useState(false)
  const [attendance, setAttendance] = useState<AttendanceState>({})
  const [submittingAttendance, setSubmittingAttendance] = useState(false)
  const [leaveReason, setLeaveReason] = useState('')
  const [submittingLeave, setSubmittingLeave] = useState(false)

  const today = useMemo(() => new Date().toISOString().slice(0, 10), [])

  useEffect(() => {
    const fetchAssignedClass = async () => {
      setLoadingClass(true)
      try {
        const res = await api.get<TeacherAssignedClass>('/teacher/assigned-class/first-lecture')
        setAssignedClass(res.data)
        if (res.data?.students) {
          const initial: AttendanceState = {}
          res.data.students.forEach((s) => {
            initial[s.id] = 'PRESENT'
          })
          setAttendance(initial)
        }
      } catch (err) {
        console.error(err)
        toast.error('Could not load your assigned class for the first lecture.')
      } finally {
        setLoadingClass(false)
      }
    }

    fetchAssignedClass()
  }, [])

  const handleToggleStudent = (id: string) => {
    setAttendance((prev) => ({
      ...prev,
      [id]: prev[id] === 'PRESENT' ? 'ABSENT' : 'PRESENT',
    }))
  }

  const handleMarkAll = (value: 'PRESENT' | 'ABSENT') => {
    if (!assignedClass) return
    const next: AttendanceState = {}
    assignedClass.students.forEach((s) => {
      next[s.id] = value
    })
    setAttendance(next)
  }

  const handleSubmitAttendance = async () => {
    if (!assignedClass) return
    setSubmittingAttendance(true)
    try {
      const payload = {
        classId: assignedClass.id,
        date: today,
        lectureSlot: 'FIRST' as const,
        entries: Object.entries(attendance).map(([studentId, status]) => ({
          studentId,
          status,
        })),
      }
      await api.post('/teacher/attendance/first-lecture', payload)
      toast.success('Attendance for the first lecture has been recorded.')
      setAssignedClass({
        ...assignedClass,
        todayFirstLectureAttendanceTaken: true,
      })
    } catch (err) {
      console.error(err)
      toast.error('Unable to submit attendance. Please try again.')
    } finally {
      setSubmittingAttendance(false)
    }
  }

  const handleSubmitLeave = async () => {
    if (!leaveReason.trim()) {
      toast.error('Please add a short reason for the leave.')
      return
    }
    setSubmittingLeave(true)
    const payload: LeaveRequestPayload = {
      date: today,
      lectureSlot: 'FIRST',
      reason: leaveReason.trim(),
    }
    try {
      await api.post('/teacher/leave-requests', payload)
      toast.success('Leave request for the first lecture has been sent to the admin.')
      setLeaveReason('')
    } catch (err) {
      console.error(err)
      toast.error('Unable to submit leave request. Please try again.')
    } finally {
      setSubmittingLeave(false)
    }
  }

  const presentCount = useMemo(
    () => Object.values(attendance).filter((v) => v === 'PRESENT').length,
    [attendance],
  )
  const totalStudents = assignedClass?.students.length ?? 0

  return (
    <DashboardShell
      title="Teacher Classroom Hub"
      subtitle="Take attendance for your first lecture, see your class at a glance, and keep parents informed with clear records."
      accent="pink"
    >
      <section className="grid gap-4 lg:grid-cols-[minmax(0,2.1fr)_minmax(0,1.4fr)] lg:items-start">
        <div className="space-y-4">
          <div className="flex flex-col gap-3 rounded-2xl bg-white/95 p-4 shadow-sm ring-1 ring-pink-100">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
              <div>
                <h2 className="text-base font-semibold text-slate-900 md:text-lg">
                  First lecture attendance
                </h2>
                <p className="text-sm text-slate-600">
                  Attendance must be taken for the very first class of the day for your assigned
                  grade.
                </p>
              </div>
              <div className="rounded-full bg-pink-50 px-3 py-1 text-xs font-medium text-pink-700 ring-1 ring-pink-100">
                Today: {today}
              </div>
            </div>

            {loadingClass && (
              <p className="text-sm text-slate-600">Loading your assigned class…</p>
            )}

            {!loadingClass && !assignedClass && (
              <div className="rounded-xl bg-slate-50 p-3 text-sm text-slate-700 ring-1 ring-slate-100">
                You do not have a class assigned for the first lecture yet. The admin will assign a
                grade to you. Once that is done, your attendance list will appear here.
              </div>
            )}

            {!loadingClass && assignedClass && (
              <>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                  <span className="rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-800">
                    Class: {assignedClass.name}
                  </span>
                  <span className="rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-800">
                    Grade: {assignedClass.grade}
                    {assignedClass.section ? ` • ${assignedClass.section}` : ''}
                  </span>
                  <span className="rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-800">
                    Students: {assignedClass.students.length}
                  </span>
                </div>

                {assignedClass.todayFirstLectureAttendanceTaken ? (
                  <div className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800 ring-1 ring-emerald-100">
                    Attendance for today&apos;s first lecture has already been recorded. Thank you
                    for keeping records up to date.
                  </div>
                ) : (
                  <>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                      <button
                        type="button"
                        onClick={() => handleMarkAll('PRESENT')}
                        className="inline-flex items-center justify-center rounded-full bg-emerald-50 px-3 py-1 font-medium text-emerald-700 ring-1 ring-emerald-100 hover:bg-emerald-100"
                      >
                        Mark all present
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMarkAll('ABSENT')}
                        className="inline-flex items-center justify-center rounded-full bg-rose-50 px-3 py-1 font-medium text-rose-700 ring-1 ring-rose-100 hover:bg-rose-100"
                      >
                        Mark all absent
                      </button>
                      <span className="ml-auto text-xs text-slate-500">
                        Present: {presentCount} / {totalStudents}
                      </span>
                    </div>

                    <div className="mt-2 max-h-72 overflow-auto rounded-xl border border-slate-100 bg-slate-50/60">
                      <table className="min-w-full text-left text-xs text-slate-700 md:text-sm">
                        <thead className="sticky top-0 bg-slate-100/90 text-[11px] uppercase tracking-wide text-slate-500">
                          <tr>
                            <th className="px-3 py-2">Roll</th>
                            <th className="px-3 py-2">Student</th>
                            <th className="px-3 py-2 text-center">Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {assignedClass.students.map((student) => {
                            const status = attendance[student.id] ?? 'PRESENT'
                            const isPresent = status === 'PRESENT'
                            return (
                              <tr
                                key={student.id}
                                className="border-t border-slate-100 bg-white/80 last:border-b"
                              >
                                <td className="px-3 py-2 align-middle text-slate-600">
                                  {student.rollNumber}
                                </td>
                                <td className="px-3 py-2 align-middle font-medium text-slate-900">
                                  {student.name}
                                </td>
                                <td className="px-3 py-2 align-middle">
                                  <button
                                    type="button"
                                    onClick={() => handleToggleStudent(student.id)}
                                    className={`flex w-full items-center justify-center rounded-full px-3 py-1 text-xs font-semibold transition ${
                                      isPresent
                                        ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100'
                                        : 'bg-rose-50 text-rose-700 ring-1 ring-rose-100'
                                    }`}
                                  >
                                    {isPresent ? 'Present' : 'Absent'}
                                  </button>
                                </td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>

                    <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:items-center sm:justify-between">
                      <p className="text-xs text-slate-500">
                        Once you submit, the record becomes part of the student&apos;s official
                        day-wise attendance.
                      </p>
                      <button
                        type="button"
                        disabled={submittingAttendance || !totalStudents}
                        onClick={handleSubmitAttendance}
                        className="inline-flex items-center justify-center rounded-full bg-[#450693] px-4 py-2 text-xs font-semibold text-white shadow-sm ring-1 ring-[#8C00FF]/40 transition hover:bg-[#3a057c] disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {submittingAttendance ? 'Saving attendance…' : 'Submit attendance'}
                      </button>
                    </div>
                  </>
                )}
              </>
            )}
          </div>
        </div>

        <aside className="space-y-4">
          <div className="rounded-2xl bg-white/95 p-4 shadow-sm ring-1 ring-pink-100">
            <h3 className="text-sm font-semibold text-slate-900 md:text-base">
              First lecture leave request
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              If you will miss the first lecture, send a simple leave request. The admin will assign
              another free teacher to take attendance for your class.
            </p>
            <div className="mt-3 space-y-2 text-sm">
              <label className="flex flex-col gap-1 text-xs font-medium text-slate-700 md:text-sm">
                Date
                <input
                  type="date"
                  value={today}
                  readOnly
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-sm text-slate-800 shadow-sm"
                />
                <span className="text-[11px] font-normal text-slate-500">
                  Leave is requested for today&apos;s first lecture.
                </span>
              </label>
              <label className="flex flex-col gap-1 text-xs font-medium text-slate-700 md:text-sm">
                Short reason
                <textarea
                  value={leaveReason}
                  onChange={(e) => setLeaveReason(e.target.value)}
                  rows={3}
                  className="w-full resize-none rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm text-slate-800 shadow-sm"
                  placeholder="Example: Medical appointment, school duty, or urgent personal work."
                />
              </label>
              <button
                type="button"
                disabled={submittingLeave}
                onClick={handleSubmitLeave}
                className="mt-1 inline-flex w-full items-center justify-center rounded-full bg-[#FF3F7F] px-4 py-2 text-xs font-semibold text-white shadow-sm ring-1 ring-[#FF3F7F]/40 transition hover:bg-[#e83772] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submittingLeave ? 'Sending leave request…' : 'Send leave request to admin'}
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-[#450693]/95 p-4 text-slate-50 shadow-sm">
            <h3 className="text-sm font-semibold md:text-base">Helpful tips</h3>
            <ul className="mt-2 space-y-1.5 text-sm text-slate-100">
              <li>• Take attendance within the first few minutes of class.</li>
              <li>• Double-check present/absent status before submitting.</li>
              <li>• Use the leave request only when you truly cannot attend.</li>
            </ul>
          </div>
        </aside>
      </section>
    </DashboardShell>
  )
}

