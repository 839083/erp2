import { useEffect, useMemo, useState } from 'react'
import { DashboardShell } from '@/components/dashboard/DashboardShell'
import { api } from '@/lib/axios'
import { toast } from 'sonner'

type SimpleClass = {
  id: string
  name: string
  grade: string
  section?: string
}

type SimpleStudent = {
  id: string
  name: string
  rollNumber: string
  classId?: string | null
}

type LeaveRequest = {
  id: string
  teacherName: string
  teacherId: string
  className: string
  date: string
  lectureSlot: 'FIRST'
  reason: string
}

type SubstituteTeacher = {
  id: string
  name: string
  subject?: string
}

export default function AdminDashboard() {
  const [classes, setClasses] = useState<SimpleClass[]>([])
  const [students, setStudents] = useState<SimpleStudent[]>([])
  const [loadingAssignments, setLoadingAssignments] = useState(false)
  const [savingAssignments, setSavingAssignments] = useState(false)

  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([])
  const [availableTeachers, setAvailableTeachers] = useState<SubstituteTeacher[]>([])
  const [assigningSubstitute, setAssigningSubstitute] = useState<Record<string, boolean>>({})
  const [selectedSubstitute, setSelectedSubstitute] = useState<Record<string, string>>({})

  const today = useMemo(() => new Date().toISOString().slice(0, 10), [])

  useEffect(() => {
    const fetchData = async () => {
      setLoadingAssignments(true)
      try {
        const [classesRes, studentsRes] = await Promise.all([
          api.get<SimpleClass[]>('/admin/classes'),
          api.get<SimpleStudent[]>('/admin/students'),
        ])
        setClasses(classesRes.data)
        setStudents(studentsRes.data)
      } catch (err) {
        console.error(err)
        toast.error('Unable to load classes and students.')
      } finally {
        setLoadingAssignments(false)
      }
    }

    const fetchLeaveAndTeachers = async () => {
      try {
        const [leaveRes, teachersRes] = await Promise.all([
          api.get<LeaveRequest[]>('/admin/leave-requests?status=PENDING&lectureSlot=FIRST'),
          api.get<SubstituteTeacher[]>(
            `/admin/available-teachers?date=${today}&lectureSlot=FIRST`,
          ),
        ])
        setLeaveRequests(leaveRes.data)
        setAvailableTeachers(teachersRes.data)
      } catch (err) {
        console.error(err)
        toast.error('Unable to load teacher leave requests.')
      }
    }

    fetchData()
    fetchLeaveAndTeachers()
  }, [today])

  const handleChangeStudentClass = (studentId: string, classId: string) => {
    setStudents((prev) =>
      prev.map((s) =>
        s.id === studentId
          ? {
              ...s,
              classId,
            }
          : s,
      ),
    )
  }

  const handleSaveAssignments = async () => {
    setSavingAssignments(true)
    try {
      const payload = students.map((s) => ({
        studentId: s.id,
        classId: s.classId,
      }))
      await api.post('/admin/student-class-assignments', payload)
      toast.success('Student–class assignments saved. Each student now has a single class.')
    } catch (err) {
      console.error(err)
      toast.error('Unable to save class assignments. Please try again.')
    } finally {
      setSavingAssignments(false)
    }
  }

  const handleAssignSubstitute = async (leaveRequestId: string) => {
    const teacherId = selectedSubstitute[leaveRequestId]
    if (!teacherId) {
      toast.error('Please choose a substitute teacher for this request.')
      return
    }
    setAssigningSubstitute((prev) => ({ ...prev, [leaveRequestId]: true }))
    try {
      await api.post('/admin/assign-substitute-for-attendance', {
        leaveRequestId,
        substituteTeacherId: teacherId,
      })
      toast.success('Substitute teacher assigned for first-lecture attendance.')
      setLeaveRequests((prev) => prev.filter((r) => r.id !== leaveRequestId))
    } catch (err) {
      console.error(err)
      toast.error('Unable to assign substitute teacher. Please try again.')
    } finally {
      setAssigningSubstitute((prev) => ({ ...prev, [leaveRequestId]: false }))
    }
  }

  return (
    <DashboardShell
      title="School Administration Hub"
      subtitle="Assign students to classes once, handle teacher leave requests, and keep attendance accurate for every first lecture."
      accent="yellow"
    >
      <section className="grid gap-4 lg:grid-cols-[minmax(0,2.1fr)_minmax(0,1.4fr)] lg:items-start">
        <div className="space-y-4">
          <div className="flex flex-col gap-3 rounded-2xl bg-white/95 p-4 shadow-sm ring-1 ring-amber-100">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
              <div>
                <h2 className="text-base font-semibold text-slate-900 md:text-lg">
                  Student class assignment (one time)
                </h2>
                <p className="text-sm text-slate-600">
                  Each student must be assigned to exactly one class. Once saved, this mapping is
                  used across attendance and reporting.
                </p>
              </div>
              <div className="rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800 ring-1 ring-amber-100">
                Core configuration
              </div>
            </div>

            {loadingAssignments ? (
              <p className="text-sm text-slate-600">Loading students and classes…</p>
            ) : (
              <>
                <div className="mt-1 max-h-80 overflow-auto rounded-xl border border-slate-100 bg-slate-50/60">
                  <table className="min-w-full text-left text-xs text-slate-700 md:text-sm">
                    <thead className="sticky top-0 bg-slate-100/90 text-[11px] uppercase tracking-wide text-slate-500">
                      <tr>
                        <th className="px-3 py-2">Roll</th>
                        <th className="px-3 py-2">Student</th>
                        <th className="px-3 py-2">Class</th>
                      </tr>
                    </thead>
                    <tbody>
                      {students.map((student) => (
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
                            <select
                              className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-800 shadow-sm md:text-sm"
                              value={student.classId ?? ''}
                              onChange={(e) =>
                                handleChangeStudentClass(student.id, e.target.value || '')
                              }
                            >
                              <option value="">Choose class</option>
                              {classes.map((cls) => (
                                <option key={cls.id} value={cls.id}>
                                  {cls.name} ({cls.grade}
                                  {cls.section ? ` - ${cls.section}` : ''}
                                  )
                                </option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex flex-col gap-2 pt-2 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs text-slate-500">
                    Once you save, each student will be linked to exactly one class. This supports
                    accurate attendance and promotion records.
                  </p>
                  <button
                    type="button"
                    disabled={savingAssignments}
                    onClick={handleSaveAssignments}
                    className="inline-flex items-center justify-center rounded-full bg-[#450693] px-4 py-2 text-xs font-semibold text-white shadow-sm ring-1 ring-[#8C00FF]/40 transition hover:bg-[#3a057c] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {savingAssignments ? 'Saving assignments…' : 'Save assignments'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        <aside className="space-y-4">
          <div className="rounded-2xl bg-white/95 p-4 shadow-sm ring-1 ring-amber-100">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="text-sm font-semibold text-slate-900 md:text-base">
                First-lecture leave & substitute teachers
              </h3>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 ring-1 ring-emerald-100">
                Today: {today}
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-600">
              When a class teacher is absent for the first lecture, assign another free teacher to
              take attendance for that class.
            </p>

            {leaveRequests.length === 0 ? (
              <p className="mt-3 rounded-xl bg-slate-50 p-3 text-sm text-slate-700 ring-1 ring-slate-100">
                There are no pending first-lecture leave requests for today.
              </p>
            ) : (
              <ul className="mt-3 space-y-3 text-sm">
                {leaveRequests.map((req) => (
                  <li
                    key={req.id}
                    className="rounded-xl bg-slate-50 p-3 ring-1 ring-slate-100 md:p-3.5"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">
                          {req.teacherName}{' '}
                          <span className="text-xs font-normal text-slate-500">
                            • Class {req.className}
                          </span>
                        </p>
                        <p className="text-xs text-slate-600">
                          Reason: <span className="font-medium">{req.reason}</span>
                        </p>
                      </div>
                    </div>
                    <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
                      <select
                        className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-800 shadow-sm md:text-sm"
                        value={selectedSubstitute[req.id] ?? ''}
                        onChange={(e) =>
                          setSelectedSubstitute((prev) => ({
                            ...prev,
                            [req.id]: e.target.value,
                          }))
                        }
                      >
                        <option value="">Choose free teacher for attendance</option>
                        {availableTeachers.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.name}
                            {t.subject ? ` (${t.subject})` : ''}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        disabled={assigningSubstitute[req.id]}
                        onClick={() => handleAssignSubstitute(req.id)}
                        className="inline-flex w-full items-center justify-center rounded-full bg-[#FF3F7F] px-3 py-2 text-xs font-semibold text-white shadow-sm ring-1 ring-[#FF3F7F]/40 transition hover:bg-[#e83772] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                      >
                        {assigningSubstitute[req.id]
                          ? 'Assigning…'
                          : 'Assign substitute for attendance'}
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-2xl bg-[#450693]/95 p-4 text-slate-50 shadow-sm">
            <h3 className="text-sm font-semibold md:text-base">For administrators</h3>
            <p className="mt-2 text-sm text-slate-100">
              This view is designed for clarity: you can quickly assign each student to a single
              class and keep attendance running smoothly when teachers are absent, without
              overwhelming screens.
            </p>
          </div>
        </aside>
      </section>
    </DashboardShell>
  )
}

