import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CalendarDays, BookMarked, Clock, ArrowRight, CheckCircle, XCircle, TrendingUp } from 'lucide-react';
import DashboardLayout from '../../components/shared/DashboardLayout';
import { appointmentsAPI, slotsAPI } from '../../services/api';
import useAuthStore from '../../store/authStore';
import { format, parseISO } from 'date-fns';

const StatusBadge = ({ status }) => {
  const map = {
    CONFIRMED: 'badge-confirmed',
    CANCELLED: 'badge-cancelled',
    COMPLETED: 'badge-completed',
    PENDING: 'badge bg-amber-500/20 text-amber-400 border border-amber-500/20',
  };
  return <span className={map[status] || 'badge'}>{status}</span>;
};

export default function StudentDashboard() {
  const { user } = useAuthStore();

  const { data: appointmentsData, isLoading: apptLoading } = useQuery({
    queryKey: ['student-appointments'],
    queryFn: () => appointmentsAPI.getMy({ upcoming: 'true' }),
  });

  const { data: facultyData } = useQuery({
    queryKey: ['faculty-list'],
    queryFn: () => slotsAPI.getFacultyList(),
  });

  const appointments = appointmentsData?.data?.data || [];
  const faculty = facultyData?.data?.data || [];

  const confirmed = appointments.filter(a => a.status === 'CONFIRMED');
  const upcoming = confirmed.slice(0, 3);

  const cards = [
    { label: 'Upcoming Appointments', value: confirmed.length, icon: CalendarDays, color: 'bg-blue-500/10 text-blue-400', border: 'border-blue-500/20' },
    { label: 'Total Booked', value: appointments.length, icon: BookMarked, color: 'bg-emerald-500/10 text-emerald-400', border: 'border-emerald-500/20' },
    { label: 'Faculty Available', value: faculty.filter(f => parseInt(f.available_slots) > 0).length, icon: Clock, color: 'bg-crimson-500/10 text-crimson-400', border: 'border-crimson-500/20' },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="page-title">Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening'}, {user?.name?.split(' ')[0]} 👋</h1>
            <p className="text-slate-400 mt-1">Here's your appointment overview</p>
          </div>
          <Link to="/student/book" className="btn-primary flex items-center gap-2">
            <CalendarDays className="w-4 h-4" />
            Book Slot
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {cards.map((card, i) => (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className={`stat-card border ${card.border}`}
            >
              <div className={`stat-icon ${card.color} border ${card.border}`}>
                <card.icon className="w-5 h-5" />
              </div>
              <div>
                <div className="text-2xl font-bold text-white">{card.value}</div>
                <div className="text-slate-400 text-sm">{card.label}</div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Upcoming appointments */}
          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="section-title">Upcoming Appointments</h2>
              <Link to="/student/appointments" className="text-crimson-400 text-sm hover:text-crimson-300 flex items-center gap-1">
                View all <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            {apptLoading ? (
              <div className="space-y-3">
                {[1,2,3].map(i => <div key={i} className="h-16 rounded-xl shimmer" />)}
              </div>
            ) : upcoming.length === 0 ? (
              <div className="text-center py-8">
                <CalendarDays className="w-10 h-10 text-slate-600 mx-auto mb-3" />
                <p className="text-slate-500 text-sm">No upcoming appointments</p>
                <Link to="/student/book" className="text-crimson-400 text-sm mt-2 inline-block">Book one now →</Link>
              </div>
            ) : (
              <div className="space-y-3">
                {upcoming.map((appt) => (
                  <motion.div
                    key={appt.appointment_id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="flex items-center gap-4 p-3.5 rounded-xl bg-white/3 border border-white/5 hover:border-white/10 transition-all"
                  >
                    <div className="w-10 h-10 rounded-xl bg-crimson-500/10 flex items-center justify-center flex-shrink-0">
                      <CalendarDays className="w-5 h-5 text-crimson-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-white text-sm font-medium truncate">{appt.faculty_name}</div>
                      <div className="text-slate-500 text-xs mt-0.5">
                        {format(parseISO(appt.slot_date), 'MMM dd, yyyy')} · {appt.start_time?.slice(0,5)} – {appt.end_time?.slice(0,5)}
                      </div>
                    </div>
                    <StatusBadge status={appt.status} />
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          {/* Faculty availability */}
          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="section-title">Faculty Availability</h2>
              <Link to="/student/book" className="text-crimson-400 text-sm hover:text-crimson-300 flex items-center gap-1">
                Book <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="space-y-3">
              {faculty.slice(0, 5).map((f) => (
                <div key={f.faculty_id} className="flex items-center gap-3 p-3 rounded-xl bg-white/3 border border-white/5">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-slate-600 to-slate-700 flex items-center justify-center text-white text-xs font-semibold flex-shrink-0">
                    {f.name.split(' ').slice(-1)[0].charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-white text-sm font-medium truncate">{f.name}</div>
                    <div className="text-slate-500 text-xs">{f.department}</div>
                  </div>
                  <div className={`text-xs font-medium px-2 py-1 rounded-lg ${parseInt(f.available_slots) > 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-700/50 text-slate-500'}`}>
                    {f.available_slots} slots
                  </div>
                </div>
              ))}
              {faculty.length === 0 && (
                <p className="text-slate-500 text-sm text-center py-4">No faculty found</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
