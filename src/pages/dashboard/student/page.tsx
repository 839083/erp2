import { useAppSelector } from '@/store/hooks'
import { DashboardShell } from '@/components/dashboard/DashboardShell'

function InfoPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-xl bg-white/70 px-3 py-2 text-xs text-slate-700 shadow-sm ring-1 ring-slate-100 md:text-sm">
      <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </span>
      <span className="truncate font-medium text-slate-800">{value}</span>
    </div>
  )
}

export default function StudentDashboard() {
  const user = useAppSelector((s) => s.auth.user)

  return (
    <DashboardShell
      title="Student Learning Hub"
      subtitle="Check your classes, keep up with homework, and see how you are progressing — in one friendly place."
      accent="purple"
    >
      <section className="grid gap-4 md:grid-cols-[minmax(0,2fr)_minmax(0,1.4fr)] md:items-start">
        <div className="space-y-4">
          <div className="rounded-2xl bg-gradient-to-r from-[#8C00FF]/10 via-[#FF3F7F]/10 to-[#FFC400]/10 p-4 ring-1 ring-[#8C00FF]/10 md:p-5">
            <h2 className="text-base font-semibold text-slate-900 md:text-lg">
              Today at a glance
            </h2>
            <p className="mt-1 text-sm text-slate-700">
              A quick summary to help you and your parents see what matters today.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <InfoPill label="Today’s classes" value="3" />
              <InfoPill label="Assignments due" value="1" />
              <InfoPill label="Attendance this month" value="96%" />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex flex-col gap-3 rounded-2xl bg-white/90 p-4 shadow-sm ring-1 ring-slate-100">
              <h3 className="text-sm font-semibold text-slate-900 md:text-base">
                Learning resources
              </h3>
              <ul className="space-y-2 text-sm text-slate-700">
                <li className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#8C00FF]" />
                  My subjects and topics
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#FF3F7F]" />
                  Homework and projects
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#FFC400]" />
                  Test results and grades
                </li>
                <li className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-[#450693]" />
                  Extra practice material
                </li>
              </ul>
              <p className="mt-1 text-xs text-slate-500">
                Information is grouped in simple cards, so younger students and parents can quickly
                find what they need.
              </p>
            </div>

            <div className="flex flex-col gap-3 rounded-2xl bg-white/90 p-4 shadow-sm ring-1 ring-slate-100">
              <h3 className="text-sm font-semibold text-slate-900 md:text-base">
                Your profile snapshot
              </h3>
              <dl className="grid grid-cols-1 gap-2 text-sm text-slate-700">
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Name
                  </dt>
                  <dd className="truncate">{user?.username}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Email
                  </dt>
                  <dd className="truncate">{user?.email}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Student ID
                  </dt>
                  <dd className="truncate">{user?.userId}</dd>
                </div>
                <div>
                  <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                    Roles
                  </dt>
                  <dd className="truncate">
                    {Array.isArray(user?.roles) && user?.roles.length
                      ? user?.roles.join(', ')
                      : 'Student'}
                  </dd>
                </div>
              </dl>
              <p className="mt-1 text-xs text-slate-500">
                This section is intentionally simple so that families can read and understand it
                together.
              </p>
            </div>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="rounded-2xl bg-white/90 p-4 shadow-sm ring-1 ring-slate-100">
            <h3 className="text-sm font-semibold text-slate-900 md:text-base">
              Friendly reminders
            </h3>
            <ul className="mt-2 space-y-2 text-sm text-slate-700">
              <li>• Check in every day to see your classes.</li>
              <li>• Finish homework early to avoid last-minute stress.</li>
              <li>• Ask your teacher through the platform if you are stuck.</li>
            </ul>
          </div>

          <div className="rounded-2xl bg-[#450693]/95 p-4 text-slate-50 shadow-sm">
            <h3 className="text-sm font-semibold md:text-base">For parents</h3>
            <p className="mt-2 text-sm text-slate-100">
              This dashboard is designed so you can quickly understand your child&apos;s day:
              attendance, homework, and progress are all in one place.
            </p>
          </div>
        </aside>
      </section>
    </DashboardShell>
  )
}

