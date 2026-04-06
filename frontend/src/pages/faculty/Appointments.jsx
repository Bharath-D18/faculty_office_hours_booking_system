import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { CalendarDays, Clock, User, GraduationCap, Hash } from 'lucide-react';
import DashboardLayout from '../../components/shared/DashboardLayout';
import { appointmentsAPI } from '../../services/api';
import { format, parseISO } from 'date-fns';

const STATUS_TABS = ['ALL', 'CONFIRMED', 'CANCELLED', 'COMPLETED'];

export default function FacultyAppointments() {
  const [activeTab, setActiveTab] = useState('ALL');

  const { data, isLoading } = useQuery({
    queryKey: ['faculty-all-appointments'],
    queryFn: () => appointmentsAPI.getMy({}),
  });

  const appointments = data?.data?.data || [];
  const filtered = activeTab === 'ALL' ? appointments : appointments.filter(a => a.status === activeTab);

  const StatusBadge = ({ status }) => {
    const map = { CONFIRMED: 'badge-confirmed', CANCELLED: 'badge-cancelled', COMPLETED: 'badge-completed' };
    return <span className={map[status] || 'badge bg-slate-700 text-slate-400'}>{status}</span>;
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="page-title">Student Appointments</h1>
          <p className="text-slate-400 mt-1">View all appointment requests from students</p>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {STATUS_TABS.map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-xl border text-sm font-medium whitespace-nowrap transition-all ${
                activeTab === tab ? 'border-crimson-500/50 bg-crimson-500/10 text-crimson-400' : 'border-white/10 bg-white/3 text-slate-400 hover:text-white'
              }`}>
              {tab} ({tab === 'ALL' ? appointments.length : appointments.filter(a => a.status === tab).length})
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-28 rounded-xl shimmer" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="glass-card p-12 text-center">
            <CalendarDays className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <p className="text-slate-400">No appointments found</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((appt, i) => (
              <motion.div key={appt.appointment_id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}
                className="glass-card-hover p-5">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-slate-600 to-slate-700 flex items-center justify-center text-white text-lg font-bold flex-shrink-0">
                    {appt.student_name?.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <span className="text-white font-semibold text-lg">{appt.student_name}</span>
                      <StatusBadge status={appt.status} />
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-400 mb-2">
                      <span className="flex items-center gap-1"><Hash className="w-3 h-3" />{appt.student_reg_no}</span>
                      <span className="flex items-center gap-1"><GraduationCap className="w-3 h-3" />{appt.student_department} · Year {appt.year_of_study}</span>
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span className="flex items-center gap-1"><CalendarDays className="w-3 h-3" />{format(parseISO(appt.slot_date), 'EEE, MMM dd yyyy')}</span>
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{appt.start_time?.slice(0,5)} – {appt.end_time?.slice(0,5)}</span>
                    </div>
                    <div className="mt-2 text-sm">
                      <span className="text-slate-500">Purpose: </span>
                      <span className="text-slate-300">{appt.purpose}</span>
                    </div>
                    {appt.notes && (
                      <div className="mt-1 text-sm">
                        <span className="text-slate-500">Notes: </span>
                        <span className="text-slate-400">{appt.notes}</span>
                      </div>
                    )}
                  </div>
                  <span className="text-xs text-slate-600 flex-shrink-0">
                    {format(parseISO(appt.created_at), 'MMM dd HH:mm')}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
