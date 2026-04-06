import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Search, UserCheck, UserX, Filter } from 'lucide-react';
import DashboardLayout from '../../components/shared/DashboardLayout';
import { adminAPI } from '../../services/api';
import { format, parseISO } from 'date-fns';
import toast from 'react-hot-toast';

export default function AdminUsers() {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', roleFilter],
    queryFn: () => adminAPI.getUsers({ role: roleFilter || undefined }),
  });

  const toggleMutation = useMutation({
    mutationFn: (userId) => adminAPI.toggleUser(userId),
    onSuccess: (res) => {
      toast.success(res.data.message);
      queryClient.invalidateQueries(['admin-users']);
    },
    onError: () => toast.error('Failed to update user'),
  });

  const users = data?.data?.data || [];
  const filtered = users.filter(u =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  );

  const ROLE_BADGE = {
    student: 'badge bg-blue-500/20 text-blue-400 border border-blue-500/20',
    faculty: 'badge bg-emerald-500/20 text-emerald-400 border border-emerald-500/20',
    admin: 'badge bg-gold-400/20 text-gold-400 border border-gold-400/20',
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="page-title">Manage Users</h1>
          <p className="text-slate-400 mt-1">Activate or deactivate user accounts</p>
        </div>

        <div className="flex gap-3 flex-wrap">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input type="text" placeholder="Search users..." value={search} onChange={(e) => setSearch(e.target.value)} className="input-field pl-10 py-2.5" />
          </div>
          <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="input-field w-auto py-2.5 px-4">
            <option value="">All Roles</option>
            <option value="student">Students</option>
            <option value="faculty">Faculty</option>
            <option value="admin">Admins</option>
          </select>
        </div>

        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-white/5">
                <tr>
                  <th className="table-header">User</th>
                  <th className="table-header">Role</th>
                  <th className="table-header">ID / Reg No</th>
                  <th className="table-header">Department</th>
                  <th className="table-header">Joined</th>
                  <th className="table-header">Status</th>
                  <th className="table-header">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/3">
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i}><td colSpan={7} className="px-4 py-3"><div className="h-8 rounded-lg shimmer" /></td></tr>
                  ))
                ) : filtered.map((user, i) => (
                  <motion.tr key={user.user_id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                    className="hover:bg-white/2 transition-colors">
                    <td className="table-cell">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-slate-600 to-slate-700 flex items-center justify-center text-white text-xs font-semibold flex-shrink-0">
                          {user.name.charAt(0)}
                        </div>
                        <div>
                          <div className="text-white text-sm font-medium">{user.name}</div>
                          <div className="text-slate-500 text-xs">{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="table-cell"><span className={ROLE_BADGE[user.role]}>{user.role}</span></td>
                    <td className="table-cell text-slate-400 font-mono text-xs">{user.identifier || '—'}</td>
                    <td className="table-cell text-slate-400 text-xs">{user.department || '—'}</td>
                    <td className="table-cell text-slate-500 text-xs">{format(parseISO(user.created_at), 'MMM dd, yyyy')}</td>
                    <td className="table-cell">
                      <span className={user.is_active ? 'badge-confirmed' : 'badge bg-slate-700/50 text-slate-500'}>
                        {user.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="table-cell">
                      <button
                        onClick={() => toggleMutation.mutate(user.user_id)}
                        disabled={toggleMutation.isPending}
                        className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                          user.is_active
                            ? 'bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20'
                            : 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/20'
                        }`}
                      >
                        {user.is_active ? <><UserX className="w-3 h-3" />Deactivate</> : <><UserCheck className="w-3 h-3" />Activate</>}
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
            {!isLoading && filtered.length === 0 && (
              <div className="text-center py-10 text-slate-500">No users found</div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
