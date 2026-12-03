import React, { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AlertTriangle,
  CheckCircle2,
  FolderGit2,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { api, getErrorMessage } from '../../lib/api';
import { AdminStats, ReportItem, User } from '../../types';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';

export const AdminDashboardPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [tab, setTab] = useState<'users' | 'reports'>('users');
  const [roleFilter, setRoleFilter] = useState('');
  const [search, setSearch] = useState('');
  const [feedback, setFeedback] = useState('');

  const { data: stats } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: async () => {
      const { data } = await api.get('/admin/stats');
      return data.data.stats as AdminStats;
    },
  });

  const { data: users } = useQuery({
    queryKey: ['admin-users', roleFilter, search],
    queryFn: async () => {
      const { data } = await api.get('/admin/users', {
        params: { role: roleFilter, search },
      });
      return data.data.users as User[];
    },
  });

  const { data: reports } = useQuery({
    queryKey: ['admin-reports'],
    queryFn: async () => {
      const { data } = await api.get('/admin/reports', { params: { status: '' } });
      return data.data.reports as ReportItem[];
    },
  });

  const verifyMutation = useMutation({
    mutationFn: async (userId: string) => {
      await api.patch(`/admin/users/${userId}/verify`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
    },
    onError: (err) => setFeedback(getErrorMessage(err)),
  });

  const toggleActiveMutation = useMutation({
    mutationFn: async (userId: string) => {
      await api.patch(`/admin/users/${userId}/status`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
    },
    onError: (err) => setFeedback(getErrorMessage(err)),
  });

  const resolveReportMutation = useMutation({
    mutationFn: async ({
      id,
      action,
    }: {
      id: string;
      action: 'dismiss' | 'remove_content' | 'deactivate_user';
    }) => {
      await api.patch(`/admin/reports/${id}/resolve`, { action });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-reports'] });
      queryClient.invalidateQueries({ queryKey: ['admin-stats'] });
    },
    onError: (err) => setFeedback(getErrorMessage(err)),
  });

  const statCards = [
    { label: 'Total Users', value: stats?.totalUsers ?? 0, icon: Users },
    { label: 'Pending Verifications', value: stats?.pendingVerifications ?? 0, icon: UserCheck },
    { label: 'Active Projects', value: stats?.totalProjects ?? 0, icon: FolderGit2 },
    { label: 'Pending Reports', value: stats?.pendingReports ?? 0, icon: AlertTriangle },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#172B45] flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-[#1B56A5]" />
            Admin Dashboard
          </h1>
          <p className="text-sm text-[#42526E]">
            Account verification, user management, content moderation, and platform analytics.
          </p>
        </div>

        <div className="flex bg-[#D8F0FA] p-1 rounded-lg">
          <button
            onClick={() => setTab('users')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold ${
              tab === 'users' ? 'bg-[#1B56A5] text-white' : 'text-[#172B45]'
            }`}
          >
            Users & Verification
          </button>
          <button
            onClick={() => setTab('reports')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold ${
              tab === 'reports' ? 'bg-[#1B56A5] text-white' : 'text-[#172B45]'
            }`}
          >
            Reported Content ({stats?.pendingReports ?? 0})
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((s) => {
          const Icon = s.icon;
          return (
            <Card key={s.label} className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-[#42526E]">{s.label}</p>
                <p className="text-2xl font-bold text-[#172B45] mt-1">{s.value}</p>
              </div>
              <div className="h-10 w-10 rounded-lg bg-[#D8F0FA] text-[#1B56A5] flex items-center justify-center">
                <Icon className="h-5 w-5" />
              </div>
            </Card>
          );
        })}
      </div>

      {feedback && (
        <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-2 text-sm text-red-700">
          {feedback}
        </div>
      )}

      {tab === 'users' ? (
        <Card className="p-5 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search users by name, email, or department..."
              className="flex-1 px-3 py-2 text-sm"
            />
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-3 py-2 text-sm sm:w-44"
            >
              <option value="">All Roles</option>
              <option value="student">Students</option>
              <option value="faculty">Faculty</option>
              <option value="admin">Admins</option>
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#D8F0FA] text-xs text-[#42526E] uppercase">
                  <th className="py-2.5 pr-4">User</th>
                  <th className="py-2.5 pr-4">Role</th>
                  <th className="py-2.5 pr-4">Department</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D8F0FA]">
                {users?.map((u) => (
                  <tr key={u._id}>
                    <td className="py-3 pr-4">
                      <p className="font-semibold text-[#172B45]">{u.name}</p>
                      <p className="text-xs text-[#42526E]">{u.email}</p>
                    </td>
                    <td className="py-3 pr-4">
                      <Badge variant="yellow" className="capitalize">
                        {u.role}
                      </Badge>
                    </td>
                    <td className="py-3 pr-4 text-xs text-[#42526E]">{u.department}</td>
                    <td className="py-3 pr-4">
                      <div className="flex gap-1.5">
                        <Badge variant={u.isVerified ? 'success' : 'neutral'}>
                          {u.isVerified ? 'Verified' : 'Unverified'}
                        </Badge>
                        {!u.isActive && <Badge variant="danger">Suspended</Badge>}
                      </div>
                    </td>
                    <td className="py-3 text-right space-x-2">
                      <Button
                        size="sm"
                        variant={u.isVerified ? 'outline' : 'primary'}
                        onClick={() => verifyMutation.mutate(u._id)}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {u.isVerified ? 'Unverify' : 'Verify'}
                      </Button>
                      <Button
                        size="sm"
                        variant={u.isActive ? 'danger' : 'secondary'}
                        onClick={() => toggleActiveMutation.mutate(u._id)}
                      >
                        {u.isActive ? 'Suspend' : 'Activate'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <Card className="p-5 space-y-3">
          {!reports?.length ? (
            <p className="text-sm text-[#42526E]">No reports submitted yet.</p>
          ) : (
            reports.map((r) => (
              <div
                key={r._id}
                className="p-4 rounded-lg border border-[#D8F0FA] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge variant="lightblue" className="uppercase">
                      {r.targetType}
                    </Badge>
                    <Badge
                      variant={
                        r.status === 'pending'
                          ? 'yellow'
                          : r.status === 'resolved'
                          ? 'success'
                          : 'neutral'
                      }
                      className="capitalize"
                    >
                      {r.status}
                    </Badge>
                  </div>
                  <p className="text-sm font-semibold text-[#172B45]">{r.reason}</p>
                  <p className="text-xs text-[#42526E]">
                    Reported by {r.reporter?.name} • {new Date(r.createdAt).toLocaleString()}
                  </p>
                </div>

                {r.status === 'pending' && (
                  <div className="flex gap-2 shrink-0">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => resolveReportMutation.mutate({ id: r._id, action: 'dismiss' })}
                    >
                      Dismiss
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() =>
                        resolveReportMutation.mutate({ id: r._id, action: 'remove_content' })
                      }
                    >
                      Remove Content
                    </Button>
                  </div>
                )}
              </div>
            ))
          )}
        </Card>
      )}
    </div>
  );
};
