import { useEffect, useState } from 'react'
import { DashboardShell } from '@/components/dashboard/DashboardShell'
import { api } from '@/lib/axios'
import { toast } from 'sonner'

type AdminUser = {
  id: string
  name: string
  email: string
  permissions: {
    canManageStudents: boolean
    canManageTeachers: boolean
    canAssignClasses: boolean
    canApproveLeaves: boolean
    canViewReports: boolean
  }
}

export default function SuperAdminDashboard() {
  const [admins, setAdmins] = useState<AdminUser[]>([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const fetchAdmins = async () => {
      setLoading(true)
      try {
        const res = await api.get<AdminUser[]>('/super-admin/admin-permissions')
        setAdmins(res.data)
      } catch (err) {
        console.error(err)
        toast.error('Unable to load admin permissions.')
      } finally {
        setLoading(false)
      }
    }
    fetchAdmins()
  }, [])

  const togglePermission = (adminId: string, key: keyof AdminUser['permissions']) => {
    setAdmins((prev) =>
      prev.map((admin) =>
        admin.id === adminId
          ? {
              ...admin,
              permissions: {
                ...admin.permissions,
                [key]: !admin.permissions[key],
              },
            }
          : admin,
      ),
    )
  }

  const handleSavePermissions = async () => {
    setSaving(true)
    try {
      await api.post('/super-admin/admin-permissions', admins)
      toast.success('Admin permissions updated successfully.')
    } catch (err) {
      console.error(err)
      toast.error('Unable to save admin permissions. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <DashboardShell
      title="Super Admin Control Center"
      subtitle="Control what each admin can do — from managing students and teachers to approving leave and viewing reports."
      accent="purple"
    >
      <section className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900 md:text-lg">
              Admin permissions matrix
            </h2>
            <p className="text-sm text-slate-600">
              Turn individual capabilities on or off per admin. Changes apply immediately after you
              save.
            </p>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={handleSavePermissions}
            className="inline-flex items-center justify-center rounded-full bg-[#450693] px-4 py-2 text-xs font-semibold text-white shadow-sm ring-1 ring-[#8C00FF]/40 transition hover:bg-[#3a057c] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? 'Saving…' : 'Save permission changes'}
          </button>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-100 bg-white/95">
          {loading ? (
            <p className="p-4 text-sm text-slate-600">Loading admin users…</p>
          ) : admins.length === 0 ? (
            <p className="p-4 text-sm text-slate-600">
              No admin users found. Once admins are created, you can manage their permissions here.
            </p>
          ) : (
            <table className="min-w-full text-left text-xs text-slate-700 md:text-sm">
              <thead className="bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-3 py-2">Admin</th>
                  <th className="px-3 py-2">Email</th>
                  <th className="px-3 py-2 text-center">Manage students</th>
                  <th className="px-3 py-2 text-center">Manage teachers</th>
                  <th className="px-3 py-2 text-center">Assign classes</th>
                  <th className="px-3 py-2 text-center">Approve leaves</th>
                  <th className="px-3 py-2 text-center">View reports</th>
                </tr>
              </thead>
              <tbody>
                {admins.map((admin) => (
                  <tr key={admin.id} className="border-t border-slate-100 bg-white last:border-b">
                    <td className="px-3 py-2 align-middle font-medium text-slate-900">
                      {admin.name}
                    </td>
                    <td className="px-3 py-2 align-middle text-slate-700">{admin.email}</td>
                    {(
                      [
                        'canManageStudents',
                        'canManageTeachers',
                        'canAssignClasses',
                        'canApproveLeaves',
                        'canViewReports',
                      ] as const
                    ).map((key) => (
                      <td key={key} className="px-3 py-2 text-center align-middle">
                        <button
                          type="button"
                          onClick={() => togglePermission(admin.id, key)}
                          className={`inline-flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-semibold ring-1 transition ${
                            admin.permissions[key]
                              ? 'bg-emerald-50 text-emerald-700 ring-emerald-200'
                              : 'bg-slate-50 text-slate-500 ring-slate-200'
                          }`}
                          aria-pressed={admin.permissions[key]}
                        >
                          {admin.permissions[key] ? 'On' : 'Off'}
                        </button>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="rounded-2xl bg-[#450693]/95 p-4 text-slate-50 shadow-sm">
          <h3 className="text-sm font-semibold md:text-base">Safety and clarity</h3>
          <p className="mt-2 text-sm text-slate-100">
            Permissions are grouped by plain-language tasks so that it is easy to explain which
            admin can do what, even to non-technical school leaders and parents on the governing
            body.
          </p>
        </div>
      </section>
    </DashboardShell>
  )
}

