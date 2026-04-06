import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CalendarDays, Clock, Users, ArrowRight, CheckCircle } from 'lucide-react';
import DashboardLayout from '../../components/shared/DashboardLayout';
import { appointmentsAPI, slotsAPI } from '../../services/api';
import useAuthStore from '../../store/authStore';
import { format, parseISO, isToday, parseJSON } from 'date-fns';

export default function FacultyDashboard() {
  const { user } = useAuthStore();

  const { data: appointmentsData } = useQuery({
    queryKey: ['faculty-appointments-dashboard'],
    queryFn: () => appointmentsAPI.getMy({ upcoming: 'true' }),
  });

  const { data: slotsData } = useQuery({
    queryKey: ['faculty-my-slots'],
    queryFn: () => slotsAPI.getMySlots({}),
  });

  const appointments = appointmentsData?.data?.data || [];
  const slots = slotsData?.data?.data || [];

  const todayAppts = appointments.filter(a => a.slot_date && isToday(parseISO(a.slot_date)) && a.status === 'CONFIRMED');
  const upcomingAppts = appointments.filter(a => a.status === 'CONFIRMED');
  const availableSlots = slots.filter(s => s.status === 'AVAILABLE');

  const stats = [
    { label: "Today's Appointments", value: todayAppts.length, icon: CheckCircle, color: 'bg-emerald-500/10 text-emerald-400', border: 'border-emerald-500/20' },
    { label: 'Upcoming Confirmed', value: upcomingAppts.length, icon: CalendarDays, color: 'bg-blue-500/10 text-blue-400', border: 'border-blue-500/20' },
    { label: 'Available Slots', value: availableSlots.length, icon: Clock, color: 'bg-crimson-500/10 text-crimson-400', border: 'border-crimson-500/20' },
    { label: 'Total Slots', value: slots.length, icon: Users, color: 'bg-purple-500/10 text-purple-400', border: 'border-purple-500/20' },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="page-title">Faculty Dashboard</h1>
            <p className="text-slate-400 mt-1">Manage your office hours and appointments</p>
          </div>
          <Link to="/faculty/slots" className="btn-primary flex items-center gap-2">
            <Clock className="w-4 h-4" />
            Add Slots
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className={`stat-card border ${s.border}`}>
              <div className={`stat-icon ${s.color} border ${s.border}`}><s.icon className="w-5 h-5" /></div>
              <div><div className="text-2xl font-bold text-white">{s.value}</div><div className="text-slate-400 text-xs">{s.label}</div></div>
            </motion.div>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Today's appointments */}
          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="section-title">Today's Schedule</h2>
              <Link to="/faculty/appointments" className="text-crimson-400 text-sm hover:text-crimson-300 flex items-center gap-1">All <ArrowRight className="w-3 h-3" /></Link>
            </div>
            {todayAppts.length === 0 ? (
              <div className="text-center py-8">
                <CalendarDays className="w-10 h-10 text-slate-600 mx-auto mb-2" />
                <p className="text-slate-500 text-sm">No appointments today</p>
              </div>
            ) : (
              <div className="space-y-3">
                {todayAppts.map(appt => (
                  <div key={appt.appointment_id} className="flex items-center gap-3 p-3 rounded-xl bg-white/3 border border-white/5">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 font-semibold text-sm flex-shrink-0">
                      {appt.student_name?.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-white text-sm font-medium">{appt.student_name}</div>
                      <div className="text-slate-500 text-xs">{appt.start_time?.slice(0,5)} – {appt.end_time?.slice(0,5)}</div>
                      <div className="text-slate-400 text-xs truncate">{appt.purpose}</div>
                    </div>
                    <span className="badge-confirmed">Today</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Upcoming */}
          <div className="glass-card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="section-title">Upcoming Appointments</h2>
              <Link to="/faculty/appointments" className="text-crimson-400 text-sm hover:text-crimson-300 flex items-center gap-1">All <ArrowRight className="w-3 h-3" /></Link>
            </div>
            {upcomingAppts.length === 0 ? (
              <div className="text-center py-8">
                <Users className="w-10 h-10 text-slate-600 mx-auto mb-2" />
                <p className="text-slate-500 text-sm">No upcoming appointments</p>
              </div>
            ) : (
              <div className="space-y-3">
                {upcomingAppts.slice(0, 4).map(appt => (
                  <div key={appt.appointment_id} className="flex items-center gap-3 p-3 rounded-xl bg-white/3 border border-white/5">
                    <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400 text-sm font-semibold flex-shrink-0">
                      {appt.student_name?.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-white text-sm font-medium">{appt.student_name}</div>
                      <div className="text-slate-500 text-xs">{format(parseISO(appt.slot_date), 'MMM dd')} · {appt.start_time?.slice(0,5)}</div>
                    </div>
                    <span className="text-slate-500 text-xs">{appt.student_reg_no}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
