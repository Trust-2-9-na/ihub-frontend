import React, { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import ProtectedRoute from '../../../../../guards/ProtectedRoute';
import PrivilegeGuard from '../../../../../components/guards/PrivilegeGuard';
import DashboardLayout from '../../../../../layouts/DashboardLayout';
import { User } from '../../../../../types/user';
import { getUserProfileById } from '../../../../../lib/api/users';
import { Buttons } from '../../../../../components/buttons';
import { ArrowLeft } from 'lucide-react';

function Badge({ text, className = '' }: { text: string; className?: string }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${className}`}>
      {text}
    </span>
  );
}

export default function AdminUserDetailPage() {
  const router = useRouter();
  const { id } = router.query as { id?: string };

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    const run = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await getUserProfileById(id);
        setUser(data as any);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to load user';
        setError(msg);
      } finally {
        setLoading(false);
      }
    };
    run();
  }, [id]);

  const roleLower = (user?.role || '').toString().toLowerCase();
  const status = user?.is_active ? 'active' : 'disabled';

  const roleBadge = useMemo(() => {
    switch (roleLower) {
      case 'student':
        return 'bg-blue-100 text-blue-800';
      case 'mentor':
        return 'bg-orange-100 text-orange-800';
      case 'supervisor':
        return 'bg-purple-100 text-purple-800';
      case 'admin':
      case 'systemadmin':
      case 'opsadmin':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }, [roleLower]);

  const statusBadge = useMemo(() => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'disabled':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }, [status]);

  const fullName = `${user?.profile?.first_name || user?.firstName || ''} ${user?.profile?.last_name || user?.lastName || ''}`.trim();
  const initials = `${(user?.profile?.first_name || user?.firstName || 'U').charAt(0)}${(user?.profile?.last_name || user?.lastName || 'N').charAt(0)}`;

  const completion = useMemo(() => {
    if (!user) return 0;
    const fields: Array<unknown> = [
      user.profile?.first_name,
      user.profile?.last_name,
      user.phone,
      user.profile?.address,
      user.profile?.bio,
    ];
    if (roleLower === 'student') {
      fields.push(user.student_profile?.school, user.student_profile?.program, user.student_profile?.year_of_study);
    }
    if (roleLower === 'mentor') {
      fields.push(user.mentor_profile?.department, user.mentor_profile?.organization, user.mentor_profile?.expertise, user.mentor_profile?.years_exp);
    }
    if (roleLower === 'supervisor') {
      fields.push(user.supervisor_profile?.department, user.supervisor_profile?.organization, user.supervisor_profile?.expertise, user.supervisor_profile?.years_exp);
    }
    const total = fields.length;
    const filled = fields.filter((v) => v !== undefined && v !== null && String(v).trim() !== '').length;
    if (total === 0) return 0;
    return Math.round((filled / total) * 100);
  }, [user, roleLower]);

  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <PrivilegeGuard privilegeId="user_read" requireSystemAdmin={true} fallback={<div className="p-6">Access denied</div>}>
        <DashboardLayout>
          <div className="space-y-6 p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Buttons onClick={() => router.back()} variant="outlined" color="default" size="small">
                  <ArrowLeft size={16} className="mr-2" />
                  Back
                </Buttons>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">User Details</h1>
                  {user && <p className="text-sm text-gray-500">{user.email}</p>}
                </div>
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-md p-4 text-red-700 text-sm">{error}</div>
            )}
            {loading && (
              <div className="text-sm text-gray-600">Loading user...</div>
            )}

            {!loading && user && (
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="h-14 w-14 rounded-full bg-blue-100 flex items-center justify-center">
                    <span className="text-lg font-semibold text-blue-700">{initials}</span>
                  </div>
                  <div>
                    <div className="text-lg font-semibold text-gray-900">{fullName || user.username}</div>
                    <div className="text-sm text-gray-600">{user.username}</div>
                    <div className="mt-2 flex items-center gap-2">
                      <Badge text={roleLower} className={roleBadge} />
                      <Badge text={status} className={statusBadge} />
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-700">Profile completion</span>
                    <span className="text-sm text-gray-500">{completion}%</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div className="bg-blue-600 h-2 rounded-full" style={{ width: `${completion}%` }} />
                  </div>
                </div>

                <div className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-base font-semibold text-gray-900 mb-4">Profile</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <div className="text-xs text-gray-500">First Name</div>
                      <div className="text-sm text-gray-900">{user.profile?.first_name || user.firstName || '-'}</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500">Last Name</div>
                      <div className="text-sm text-gray-900">{user.profile?.last_name || user.lastName || '-'}</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500">Phone</div>
                      <div className="text-sm text-gray-900">{user.phone || '-'}</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500">Address</div>
                      <div className="text-sm text-gray-900">{user.profile?.address || '-'}</div>
                    </div>
                    <div className="md:col-span-2">
                      <div className="text-xs text-gray-500">Bio</div>
                      <div className="text-sm text-gray-900">{user.profile?.bio || '-'}</div>
                    </div>
                  </div>
                </div>

                {roleLower === 'student' && (
                  <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-base font-semibold text-gray-900 mb-4">Student Details</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <div className="text-xs text-gray-500">School</div>
                        <div className="text-sm text-gray-900">{user.student_profile?.school || user.school || '-'}</div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500">Program</div>
                        <div className="text-sm text-gray-900">{user.student_profile?.program || user.program || '-'}</div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500">Year of Study</div>
                        <div className="text-sm text-gray-900">{user.student_profile?.year_of_study || user.yearOfStudy || '-'}</div>
                      </div>
                    </div>
                  </div>
                )}

                {roleLower === 'mentor' && (
                  <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-base font-semibold text-gray-900 mb-4">Mentor Details</h3>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div>
                        <div className="text-xs text-gray-500">Department</div>
                        <div className="text-sm text-gray-900">{user.mentor_profile?.department || user.department || '-'}</div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500">Organization</div>
                        <div className="text-sm text-gray-900">{user.mentor_profile?.organization || user.organization || '-'}</div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500">Expertise</div>
                        <div className="text-sm text-gray-900">{user.mentor_profile?.expertise || user.expertise || '-'}</div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500">Years Experience</div>
                        <div className="text-sm text-gray-900">{user.mentor_profile?.years_exp ?? user.yearsExp ?? '-'}</div>
                      </div>
                    </div>
                  </div>
                )}

                {roleLower === 'supervisor' && (
                  <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-base font-semibold text-gray-900 mb-4">Supervisor Details</h3>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div>
                        <div className="text-xs text-gray-500">Department</div>
                        <div className="text-sm text-gray-900">{user.supervisor_profile?.department || user.department || '-'}</div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500">Organization</div>
                        <div className="text-sm text-gray-900">{user.supervisor_profile?.organization || user.organization || '-'}</div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500">Expertise</div>
                        <div className="text-sm text-gray-900">{user.supervisor_profile?.expertise || user.expertise || '-'}</div>
                      </div>
                      <div>
                        <div className="text-xs text-gray-500">Years Experience</div>
                        <div className="text-sm text-gray-900">{user.supervisor_profile?.years_exp ?? user.yearsExp ?? '-'}</div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="bg-white rounded-lg shadow p-6">
                  <h3 className="text-base font-semibold text-gray-900 mb-4">Meta</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <div className="text-xs text-gray-500">User ID</div>
                      <div className="text-sm text-gray-900">{user.user_id}</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500">UUID</div>
                      <div className="text-sm text-gray-900 break-all">{user.user_uuid}</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500">Last Login</div>
                      <div className="text-sm text-gray-900">{user.lastLogin ? new Date(user.lastLogin).toLocaleString() : 'Never'}</div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </DashboardLayout>
      </PrivilegeGuard>
    </ProtectedRoute>
  );
}


