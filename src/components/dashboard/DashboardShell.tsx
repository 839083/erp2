import type { ReactNode } from 'react'
import { LogOut } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { logout } from '@/store/slices/authSlice'
import { api } from '@/lib/axios'
import { toast } from 'sonner'

type DashboardShellProps = {
  title: string
  subtitle: string
  accent: 'purple' | 'pink' | 'yellow'
  children: ReactNode
  showUserCard?: boolean
  extraHeaderContent?: ReactNode
}

const accentConfig: Record<
  DashboardShellProps['accent'],
  {
    gradient: string
    title: string
    text: string
    cardBg: string
    border: string
    infoBg: string
    infoBorder: string
  }
> = {
  purple: {
    gradient: 'from-[#450693] via-[#8C00FF] to-[#FF3F7F]',
    title: 'text-white',
    text: 'text-slate-100',
    cardBg: 'bg-white/90',
    border: 'border-[#8C00FF]/20',
    infoBg: 'bg-[#450693]/10',
    infoBorder: 'border-[#8C00FF]',
  },
  pink: {
    gradient: 'from-[#FF3F7F] via-[#8C00FF] to-[#FFC400]',
    title: 'text-white',
    text: 'text-slate-100',
    cardBg: 'bg-white/90',
    border: 'border-[#FF3F7F]/20',
    infoBg: 'bg-[#FF3F7F]/10',
    infoBorder: 'border-[#FF3F7F]',
  },
  yellow: {
    gradient: 'from-[#FFC400] via-[#FF3F7F] to-[#8C00FF]',
    title: 'text-slate-900',
    text: 'text-slate-800',
    cardBg: 'bg-white/95',
    border: 'border-[#FFC400]/30',
    infoBg: 'bg-[#FFC400]/10',
    infoBorder: 'border-[#FFC400]',
  },
}

export function DashboardShell({
  title,
  subtitle,
  accent,
  children,
  showUserCard = true,
  extraHeaderContent,
}: DashboardShellProps) {
  const user = useAppSelector((s) => s.auth.user)
  const refreshToken = useAppSelector((s) => s.auth.refreshToken)
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  const theme = accentConfig[accent]

  const handleLogout = async () => {
    try {
      if (refreshToken) {
        await api.post('/auth/logout', { refreshToken })
      }
    } catch (err) {
      console.error('Logout API error:', err)
    } finally {
      dispatch(logout())
      navigate('/login', { replace: true })
      toast.success('Logged out successfully')
    }
  }

  return (
    <div className={`min-h-screen bg-gradient-to-br ${theme.gradient} px-4 py-6 md:px-6 md:py-8`}>
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 md:gap-6">
        <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className={`text-balance text-3xl font-bold tracking-tight md:text-4xl ${theme.title}`}>
              {title}
            </h1>
            <p className={`mt-1 max-w-2xl text-sm md:text-base ${theme.text}`}>{subtitle}</p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            {extraHeaderContent}
            <button
              onClick={handleLogout}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-medium text-white ring-1 ring-white/30 backdrop-blur transition hover:bg-white/20"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </button>
          </div>
        </header>

        {showUserCard && (
          <section
            className={`flex flex-col gap-4 rounded-2xl border ${theme.border} ${theme.cardBg} p-4 text-sm md:flex-row md:items-center md:justify-between md:p-5`}
          >
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Logged in as
              </p>
              <p className="mt-1 text-base font-semibold text-slate-900">
                {user?.username || 'Unknown user'}
              </p>
              <p className="text-xs text-slate-600">{user?.email}</p>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs text-slate-600 md:text-sm">
              <div>
                <p className="font-medium text-slate-700">User ID</p>
                <p className="truncate text-slate-600">{user?.userId}</p>
              </div>
              <div>
                <p className="font-medium text-slate-700">Roles</p>
                <p className="truncate text-slate-600">
                  {Array.isArray(user?.roles) && user?.roles.length
                    ? user?.roles.join(', ')
                    : 'No roles'}
                </p>
              </div>
            </div>
          </section>
        )}

        <main
          className={`flex flex-1 flex-col gap-5 rounded-2xl border ${theme.border} ${theme.cardBg} p-4 md:p-6`}
        >
          {children}
        </main>

        <footer
          className={`mt-2 rounded-2xl border ${theme.infoBorder} ${theme.infoBg} px-4 py-3 text-xs text-slate-800 md:text-sm`}
        >
          <p className="font-medium">
            Designed for students, parents, teachers, and administrators.
          </p>
          <p className="mt-1 text-slate-700">
            Large, simple controls and clear language help every age group use the dashboard with
            confidence.
          </p>
        </footer>
      </div>
    </div>
  )
}

