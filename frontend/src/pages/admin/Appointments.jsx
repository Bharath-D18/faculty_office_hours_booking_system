import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { CalendarDays, Search } from 'lucide-react';
import DashboardLayout from '../../components/shared/DashboardLayout';
import { adminAPI } from '../../services/api';
import { format, parseISO } from 'date-fns';

export default function AdminAppointments() {
  const [statusFilter, setStatusFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['admin-appointments', statusFilter, dateFilter],
    queryFn: () => adminAPI.getAppointments({ status: statusFilter || undefined, date: dateFilter || undefined }),
  });

  const appointments = data?.data?.data || [];

  const StatusBadge = ({ status }) => {
    const map = { CONFIRMED: 'badge-confirmed', CANCELLED: 'badge-cancelled', COMPLETED: 'badge-completed' };
    return <span className={map[status] || 'badge bg-slate-700 text-slate-400'}>{status}</span>;
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="page-title">All Appointments</h1>
          <p className="text-slate-400 mt-1">Monitor all bookings across the system</p>
        </div>

        <div className="flex gap-3 flex-wrap">
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field w-auto py-2.5 px-4">
            <option value="">All Status</option>
            <option value="CONFIRMED">Confirmed</option>
            <option value="CANCELLED">Cancelled</option>
            <option value="COMPLETED">Completed</option>
          </select>
          <input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} className="input-field w-auto py-2.5" />
          {(statusFilter || dateFilter) && (
            <button onClick={() => { setStatusFilter(''); setDateFilter(''); }} className="btn-ghost text-sm">Clear filters</button>
          )}
        </div>

        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-white/5">
                <tr>
                  <th className="table-header">Student</th>
                  <th className="table-header">Faculty</th>
                  <th className="table-header">Date & Time</th>
                  <th className="table-header">Purpose</th>
                  <th className="table-header">Status</th>
                  <th className="table-header">Booked On</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/3">
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i}><td colSpan={6} className="px-4 py-3"><div className="h-8 rounded-lg shimmer" /></td></tr>
                  ))
                ) : appointments.map((appt, i) => (
                  <motion.tr key={appt.appointment_id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}
                    className="hover:bg-white/2 transition-colors">
                    <td className="table-cell">
                      <div className="text-white text-sm font-medium">{appt.student_name}</div>
                      <div className="text-slate-500 text-xs">{appt.student_email}</div>
                    </td>
                    <td className="table-cell">
                      <div className="text-slate-300 text-sm">{appt.faculty_name}</div>
                      <div className="text-slate-500 text-xs">{appt.department}</div>
                    </td>
                    <td className="table-cell">
                      <div className="text-slate-300 text-sm">{format(parseISO(appt.slot_date), 'MMM dd, yyyy')}</div>
                      <div className="text-slate-500 text-xs">{appt.start_time?.slice(0,5)} – {appt.end_time?.slice(0,5)}</div>
                    </td>
                    <td className="table-cell">
                      <span className="text-slate-400 text-sm truncate max-w-xs block">{appt.purpose}</span>
                    </td>
                    <td className="table-cell"><StatusBadge status={appt.status} /></td>
                    <td className="table-cell text-slate-500 text-xs">{format(parseISO(appt.created_at), 'MMM dd HH:mm')}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
            {!isLoading && appointments.length === 0 && (
              <div className="text-center py-12 text-slate-500">
                <CalendarDays className="w-10 h-10 mx-auto mb-2 text-slate-600" />
                No appointments found
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
