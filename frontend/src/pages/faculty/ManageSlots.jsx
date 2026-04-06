import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Clock, CalendarDays, X, ChevronDown } from 'lucide-react';
import DashboardLayout from '../../components/shared/DashboardLayout';
import { slotsAPI } from '../../services/api';
import { format, addDays } from 'date-fns';
import toast from 'react-hot-toast';

const PRESET_SLOTS = [
  { start: '09:00', end: '09:30' }, { start: '09:30', end: '10:00' },
  { start: '10:00', end: '10:30' }, { start: '10:30', end: '11:00' },
  { start: '11:00', end: '11:30' }, { start: '14:00', end: '14:30' },
  { start: '14:30', end: '15:00' }, { start: '15:00', end: '15:30' },
  { start: '15:30', end: '16:00' }, { start: '16:00', end: '16:30' },
];

const STATUS_COLOR = {
  AVAILABLE: 'badge-available',
  BOOKED: 'badge-booked',
  CANCELLED: 'badge bg-slate-700/50 text-slate-400',
  COMPLETED: 'badge-completed',
};

export default function FacultySlots() {
  const [showForm, setShowForm] = useState(false);
  const [selectedDate, setSelectedDate] = useState(format(addDays(new Date(), 1), 'yyyy-MM-dd'));
  const [selectedTimes, setSelectedTimes] = useState([]);
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [notes, setNotes] = useState('');
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['my-slots-manage'],
    queryFn: () => slotsAPI.getMySlots({}),
  });

  const createMutation = useMutation({
    mutationFn: (data) => slotsAPI.create(data),
    onSuccess: (res) => {
      toast.success(res.data.message);
      queryClient.invalidateQueries(['my-slots-manage']);
      setShowForm(false);
      setSelectedTimes([]);
      setNotes('');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to create slots'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => slotsAPI.delete(id),
    onSuccess: () => {
      toast.success('Slot deleted');
      queryClient.invalidateQueries(['my-slots-manage']);
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Cannot delete slot'),
  });

  const slots = data?.data?.data || [];

  const toggleTime = (slot) => {
    const key = `${slot.start}-${slot.end}`;
    setSelectedTimes(prev =>
      prev.some(s => `${s.start}-${s.end}` === key)
        ? prev.filter(s => `${s.start}-${s.end}` !== key)
        : [...prev, slot]
    );
  };

  const handleCreate = () => {
    const slotsToCreate = [...selectedTimes];
    if (customStart && customEnd) {
      slotsToCreate.push({ start: customStart, end: customEnd });
    }
    if (slotsToCreate.length === 0) { toast.error('Select at least one time slot'); return; }

    const payload = slotsToCreate.map(s => ({ slotDate: selectedDate, startTime: s.start, endTime: s.end, notes }));
    createMutation.mutate({ slots: payload });
  };

  // Group by date
  const grouped = slots.reduce((acc, slot) => {
    const d = slot.slot_date?.split('T')[0] || slot.slot_date;
    if (!acc[d]) acc[d] = [];
    acc[d].push(slot);
    return acc;
  }, {});

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="page-title">Manage Slots</h1>
            <p className="text-slate-400 mt-1">Define your office hour availability</p>
          </div>
          <button onClick={() => setShowForm(true)} className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" />Add Slots
          </button>
        </div>

        {isLoading ? (
          <div className="space-y-3">{[1,2,3].map(i => <div key={i} className="h-20 rounded-xl shimmer" />)}</div>
        ) : Object.keys(grouped).length === 0 ? (
          <div className="glass-card p-12 text-center">
            <Clock className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <p className="text-slate-400 font-medium">No slots created yet</p>
            <p className="text-slate-600 text-sm mt-1">Add your office hour slots so students can book appointments</p>
            <button onClick={() => setShowForm(true)} className="btn-primary mt-4 inline-flex items-center gap-2">
              <Plus className="w-4 h-4" /> Create First Slot
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {Object.entries(grouped).sort(([a], [b]) => a.localeCompare(b)).map(([date, daySlots]) => (
              <div key={date} className="glass-card p-5">
                <div className="flex items-center gap-3 mb-4">
                  <CalendarDays className="w-4 h-4 text-crimson-400" />
                  <h3 className="text-white font-semibold">{format(new Date(date + 'T00:00:00'), 'EEEE, MMMM dd, yyyy')}</h3>
                  <span className="text-slate-500 text-sm">({daySlots.length} slots)</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {daySlots.map((slot) => (
                    <motion.div
                      key={slot.slot_id}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl border border-white/10 bg-white/3"
                    >
                      <Clock className="w-3 h-3 text-slate-500" />
                      <span className="text-white text-sm font-medium">{slot.start_time?.slice(0,5)} – {slot.end_time?.slice(0,5)}</span>
                      <span className={STATUS_COLOR[slot.status]}>{slot.status}</span>
                      {slot.status === 'AVAILABLE' && (
                        <button
                          onClick={() => deleteMutation.mutate(slot.slot_id)}
                          className="ml-1 text-slate-600 hover:text-red-400 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </motion.div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Slots Modal */}
      <AnimatePresence>
        {showForm && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50" onClick={() => setShowForm(false)} />
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <div className="glass-card w-full max-w-lg p-6 border-white/10 max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-white font-semibold text-lg">Add Office Hour Slots</h3>
                  <button onClick={() => setShowForm(false)}><X className="w-5 h-5 text-slate-500" /></button>
                </div>

                <div className="space-y-5">
                  <div>
                    <label className="label">Date</label>
                    <input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} className="input-field" min={format(new Date(), 'yyyy-MM-dd')} />
                  </div>

                  <div>
                    <label className="label mb-3">Select Time Slots</label>
                    <div className="grid grid-cols-3 gap-2">
                      {PRESET_SLOTS.map((slot) => {
                        const key = `${slot.start}-${slot.end}`;
                        const selected = selectedTimes.some(s => `${s.start}-${s.end}` === key);
                        return (
                          <button
                            key={key}
                            onClick={() => toggleTime(slot)}
                            className={`py-2 px-3 rounded-xl border text-xs font-medium transition-all ${
                              selected ? 'border-crimson-500/50 bg-crimson-500/10 text-crimson-400' : 'border-white/10 bg-white/3 text-slate-400 hover:border-white/20'
                            }`}
                          >
                            {slot.start} – {slot.end}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="label">Custom Time Range</label>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <span className="text-xs text-slate-500 mb-1 block">Start Time</span>
                        <input type="time" value={customStart} onChange={(e) => setCustomStart(e.target.value)} className="input-field" />
                      </div>
                      <div>
                        <span className="text-xs text-slate-500 mb-1 block">End Time</span>
                        <input type="time" value={customEnd} onChange={(e) => setCustomEnd(e.target.value)} className="input-field" />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="label">Notes (optional)</label>
                    <input type="text" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="e.g., Online via Teams" className="input-field" />
                  </div>

                  {selectedTimes.length > 0 && (
                    <div className="p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/15 text-sm text-emerald-400">
                      {selectedTimes.length} slot{selectedTimes.length > 1 ? 's' : ''} selected
                    </div>
                  )}
                </div>

                <div className="flex gap-3 mt-6">
                  <button onClick={() => setShowForm(false)} className="btn-secondary flex-1">Cancel</button>
                  <button onClick={handleCreate} disabled={createMutation.isPending} className="btn-primary flex-1 flex items-center justify-center gap-2">
                    {createMutation.isPending ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Plus className="w-4 h-4" />Create Slots</>}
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
