import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { CalendarDays, Clock, Building, X, Search, Filter } from 'lucide-react';
import DashboardLayout from '../../components/shared/DashboardLayout';
import { appointmentsAPI } from '../../services/api';
import { format, parseISO } from 'date-fns';
import toast from 'react-hot-toast';

const STATUS_TABS = ['ALL', 'CONFIRMED', 'CANCELLED', 'COMPLETED'];

const StatusBadge = ({ status }) => {
  const map = {
    CONFIRMED: 'badge-confirmed',
    CANCELLED: 'badge-cancelled',
    COMPLETED: 'badge-completed',
  };
  return <span className={map[status] || 'badge bg-slate-700 text-slate-400'}>{status}</span>;
};

export default function StudentAppointments() {
  const [activeTab, setActiveTab] = useState('ALL');
  const [cancelModal, setCancelModal] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['student-all-appointments'],
    queryFn: () => appointmentsAPI.getMy({}),
  });

  const cancelMutation = useMutation({
    mutationFn: ({ id, reason }) => appointmentsAPI.cancel(id, { reason }),
    onSuccess: () => {
      toast.success('Appointment cancelled');
      queryClient.invalidateQueries(['student-all-appointments']);
      queryClient.invalidateQueries(['student-appointments']);
      setCancelModal(null);
      setCancelReason('');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Cancellation failed'),
  });

  const appointments = data?.data?.data || [];
  const filtered = activeTab === 'ALL' ? appointments : appointments.filter(a => a.status === activeTab);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="page-title">My Appointments</h1>
          <p className="text-slate-400 mt-1">Track all your scheduled consultations</p>
        </div>

        {/* Status tabs */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-xl border text-sm font-medium whitespace-nowrap transition-all ${
                activeTab === tab
                  ? 'border-crimson-500/50 bg-crimson-500/10 text-crimson-400'
                  : 'border-white/10 bg-white/3 text-slate-400 hover:text-white'
              }`}
            >
              {tab} {tab === 'ALL' ? `(${appointments.length})` : `(${appointments.filter(a => a.status === tab).length})`}
            </button>
          ))}
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1,2,3,4].map(i => <div key={i} className="h-24 rounded-xl shimmer" />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="glass-card p-12 text-center">
            <CalendarDays className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <p className="text-slate-400 font-medium">No appointments found</p>
          </div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence>
              {filtered.map((appt, i) => (
                <motion.div
                  key={appt.appointment_id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="glass-card-hover p-5"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="w-11 h-11 rounded-xl bg-crimson-500/10 border border-crimson-500/20 flex items-center justify-center flex-shrink-0">
                        <CalendarDays className="w-5 h-5 text-crimson-400" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-white font-semibold">{appt.faculty_name}</span>
                          <StatusBadge status={appt.status} />
                        </div>
                        <div className="text-slate-400 text-sm">{appt.department} · {appt.designation}</div>
                        <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
                          <span className="flex items-center gap-1">
                            <CalendarDays className="w-3 h-3" />
                            {format(parseISO(appt.slot_date), 'EEE, MMM dd yyyy')}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {appt.start_time?.slice(0,5)} – {appt.end_time?.slice(0,5)}
                          </span>
                          {appt.cabin_number && (
                            <span className="flex items-center gap-1">
                              <Building className="w-3 h-3" />
                              Cabin {appt.cabin_number}
                            </span>
                          )}
                        </div>
                        <div className="mt-2 text-sm text-slate-300">
                          <span className="text-slate-500">Purpose: </span>{appt.purpose}
                        </div>
                      </div>
                    </div>

                    {appt.status === 'CONFIRMED' && (
                      <button
                        onClick={() => setCancelModal(appt)}
                        className="flex-shrink-0 px-3 py-1.5 rounded-lg border border-red-500/20 text-red-400 text-xs hover:bg-red-500/10 transition-all"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Cancel Modal */}
      <AnimatePresence>
        {cancelModal && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50" onClick={() => setCancelModal(null)} />
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div className="glass-card w-full max-w-md p-6 border-red-500/10">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-white font-semibold">Cancel Appointment</h3>
                  <button onClick={() => setCancelModal(null)}><X className="w-5 h-5 text-slate-500" /></button>
                </div>
                <p className="text-slate-400 text-sm mb-4">
                  Are you sure you want to cancel your appointment with <strong className="text-white">{cancelModal.faculty_name}</strong> on {format(parseISO(cancelModal.slot_date), 'MMM dd')} at {cancelModal.start_time?.slice(0,5)}?
                </p>
                <div className="mb-5">
                  <label className="label">Reason (optional)</label>
                  <textarea value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} placeholder="Reason for cancellation..." className="input-field resize-none h-20" />
                </div>
                <div className="flex gap-3">
                  <button onClick={() => setCancelModal(null)} className="btn-secondary flex-1">Keep It</button>
                  <button
                    onClick={() => cancelMutation.mutate({ id: cancelModal.appointment_id, reason: cancelReason })}
                    disabled={cancelMutation.isPending}
                    className="flex-1 bg-red-500/80 hover:bg-red-500 text-white font-medium px-4 py-2.5 rounded-xl transition-all flex items-center justify-center gap-2"
                  >
                    {cancelMutation.isPending ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Cancel Appointment'}
                  </button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </DashboardLayout>
  );
}
