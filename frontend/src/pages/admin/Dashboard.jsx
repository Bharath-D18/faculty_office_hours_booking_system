import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Users, CalendarDays, Clock, TrendingUp, ArrowRight, UserCheck, Activity } from 'lucide-react';
import DashboardLayout from '../../components/shared/DashboardLayout';
import { adminAPI } from '../../services/api';
import { format, parseISO } from 'date-fns';

export default function AdminDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: () => adminAPI.getStats(),
  });

  const stats = data?.data?.data;

  const cards = stats ? [
    { label: 'Total Students', value: stats.users.students, icon: Users, color: 'bg-blue-500/10 text-blue-400', border: 'border-blue-500/20' },
    { label: 'Total Faculty', value: stats.users.faculty, icon: UserCheck, color: 'bg-emerald-500/10 text-emerald-400', border: 'border-emerald-500/20' },
    { label: "Today's Appointments", value: stats.todayAppointments, icon: CalendarDays, color: 'bg-crimson-500/10 text-crimson-400', border: 'border-crimson-500/20' },
    { label: 'Available Slots', value: stats.activeSlots, icon: Clock, color: 'bg-purple-500/10 text-purple-400', border: 'border-purple-500/20' },
    { label: 'Total Bookings', value: stats.appointments.total, icon: Activity, color: 'bg-amber-500/10 text-amber-400', border: 'border-amber-500/20' },
    { label: 'Confirmed', value: stats.appointments.confirmed, icon: TrendingUp, color: 'bg-teal-500/10 text-teal-400', border: 'border-teal-500/20' },
  ] : [];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="page-title">System Dashboard</h1>
          <p className="text-slate-400 mt-1">Overview of the Faculty Office Hours Booking System</p>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
            {[1,2,3,4,5,6].map(i => <div key={i} className="h-24 rounded-xl shimmer" />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
            {cards.map((c, i) => (
              <motion.div key={c.label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                className={`stat-card border ${c.border}`}>
                <div className={`stat-icon ${c.color} border ${c.border}`}><c.icon className="w-5 h-5" /></div>
                <div><div className="text-2xl font-bold text-white">{c.value}</div><div className="text-slate-400 text-xs">{c.label}</div></div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Quick links */}
        <div className="grid md:grid-cols-2 gap-4">
          <Link to="/admin/users" className="glass-card-hover p-5 flex items-center gap-4 group">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
              <Users className="w-6 h-6 text-blue-400" />
            </div>
            <div className="flex-1">
              <div className="text-white font-semibold">Manage Users</div>
              <div className="text-slate-400 text-sm">Activate, deactivate accounts</div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-white transition-colors" />
          </Link>

          <Link to="/admin/appointments" className="glass-card-hover p-5 flex items-center gap-4 group">
            <div className="w-12 h-12 rounded-xl bg-crimson-500/10 border border-crimson-500/20 flex items-center justify-center">
              <CalendarDays className="w-6 h-6 text-crimson-400" />
            </div>
            <div className="flex-1">
              <div className="text-white font-semibold">All Appointments</div>
              <div className="text-slate-400 text-sm">Monitor all bookings</div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-white transition-colors" />
          </Link>
        </div>

        {/* Recent activity */}
        {stats?.recentActivity?.length > 0 && (
          <div className="glass-card p-6">
            <h2 className="section-title mb-4">Recent Activity</h2>
            <div className="space-y-3">
              {stats.recentActivity.slice(0, 6).map((item) => (
                <div key={item.appointment_id} className="flex items-center gap-3 py-2 border-b border-white/5 last:border-0">
                  <div className="w-2 h-2 rounded-full bg-crimson-400 flex-shrink-0" />
                  <div className="flex-1 text-sm">
                    <span className="text-white">{item.student_name}</span>
                    <span className="text-slate-500"> booked with </span>
                    <span className="text-slate-300">{item.faculty_name}</span>
                    <span className="text-slate-500"> on {item.slot_date ? format(parseISO(item.slot_date), 'MMM dd') : ''} at {item.start_time?.slice(0,5)}</span>
                  </div>
                  <span className={`text-xs ${item.status === 'CONFIRMED' ? 'text-emerald-400' : item.status === 'CANCELLED' ? 'text-red-400' : 'text-slate-500'}`}>
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
