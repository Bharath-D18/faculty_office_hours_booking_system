import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ChevronLeft, ChevronRight, Clock, Building, User, CalendarCheck, X } from 'lucide-react';
import DashboardLayout from '../../components/shared/DashboardLayout';
import { slotsAPI, appointmentsAPI } from '../../services/api';
import { format, addDays, subDays, startOfDay, isSameDay, parseISO } from 'date-fns';
import toast from 'react-hot-toast';

export default function BookAppointment() {
  const [selectedFaculty, setSelectedFaculty] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [search, setSearch] = useState('');
  const [purpose, setPurpose] = useState('');
  const [notes, setNotes] = useState('');
  const [showModal, setShowModal] = useState(false);
  const queryClient = useQueryClient();

  const { data: facultyData, isLoading: facultyLoading } = useQuery({
    queryKey: ['faculty-list'],
    queryFn: () => slotsAPI.getFacultyList(),
  });

  const { data: slotsData, isLoading: slotsLoading } = useQuery({
    queryKey: ['available-slots', selectedFaculty?.faculty_id, format(selectedDate, 'yyyy-MM-dd')],
    queryFn: () => slotsAPI.getAvailable({
      facultyId: selectedFaculty?.faculty_id,
      date: format(selectedDate, 'yyyy-MM-dd'),
    }),
    enabled: !!selectedFaculty,
  });

  const bookMutation = useMutation({
    mutationFn: (data) => appointmentsAPI.book(data),
    onSuccess: (res) => {
      toast.success('Appointment booked successfully! 🎉');
      queryClient.invalidateQueries(['available-slots']);
      queryClient.invalidateQueries(['student-appointments']);
      setShowModal(false);
      setSelectedSlot(null);
      setPurpose('');
      setNotes('');
    },
    onError: (err) => {
      toast.error(err.response?.data?.message || 'Booking failed');
    },
  });

  const faculty = facultyData?.data?.data || [];
  const slots = slotsData?.data?.data || [];

  const filteredFaculty = faculty.filter(f =>
    f.name.toLowerCase().includes(search.toLowerCase()) ||
    f.department?.toLowerCase().includes(search.toLowerCase())
  );

  const handleSlotClick = (slot) => {
    setSelectedSlot(slot);
    setShowModal(true);
  };

  const handleBook = () => {
    if (!purpose.trim()) { toast.error('Please enter the purpose of appointment'); return; }
    bookMutation.mutate({ slotId: selectedSlot.slot_id, purpose, notes });
  };

  // Generate 7-day date row
  const dateRange = Array.from({ length: 7 }, (_, i) => addDays(new Date(), i));

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="page-title">Book Appointment</h1>
          <p className="text-slate-400 mt-1">Select a faculty member and choose an available time slot</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left: Faculty selector */}
          <div className="lg:col-span-1 space-y-4">
            <div className="glass-card p-5">
              <h2 className="section-title mb-4">Step 1: Select Faculty</h2>
              <div className="relative mb-4">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  placeholder="Search faculty..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="input-field pl-10 text-sm py-2.5"
                />
              </div>

              {facultyLoading ? (
                <div className="space-y-2">
                  {[1,2,3].map(i => <div key={i} className="h-16 rounded-xl shimmer" />)}
                </div>
              ) : (
                <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                  {filteredFaculty.map((f) => (
                    <motion.button
                      key={f.faculty_id}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => { setSelectedFaculty(f); setSelectedSlot(null); }}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all text-left ${
                        selectedFaculty?.faculty_id === f.faculty_id
                          ? 'border-crimson-500/50 bg-crimson-500/10'
                          : 'border-white/5 bg-white/3 hover:border-white/15'
                      }`}
                    >
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-slate-600 to-slate-700 flex items-center justify-center text-white text-sm font-semibold flex-shrink-0">
                        {f.name.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className={`text-sm font-medium truncate ${selectedFaculty?.faculty_id === f.faculty_id ? 'text-crimson-300' : 'text-white'}`}>
                          {f.name}
                        </div>
                        <div className="text-slate-500 text-xs truncate">{f.department}</div>
                        <div className={`text-xs mt-0.5 ${parseInt(f.available_slots) > 0 ? 'text-emerald-400' : 'text-slate-600'}`}>
                          {f.available_slots} slots available
                        </div>
                      </div>
                    </motion.button>
                  ))}
                  {filteredFaculty.length === 0 && (
                    <p className="text-slate-500 text-sm text-center py-4">No faculty found</p>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right: Date & slots */}
          <div className="lg:col-span-2 space-y-4">
            {selectedFaculty ? (
              <>
                {/* Faculty info card */}
                <div className="glass-card p-4 flex items-center gap-4 border-crimson-500/10">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-crimson-500 to-crimson-600 flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
                    {selectedFaculty.name.charAt(0)}
                  </div>
                  <div>
                    <div className="text-white font-semibold">{selectedFaculty.name}</div>
                    <div className="text-slate-400 text-sm">{selectedFaculty.designation} · {selectedFaculty.department}</div>
                    {selectedFaculty.cabin_number && (
                      <div className="text-slate-500 text-xs flex items-center gap-1 mt-0.5">
                        <Building className="w-3 h-3" /> Cabin {selectedFaculty.cabin_number}
                      </div>
                    )}
                  </div>
                </div>

                {/* Step 2: Date selector */}
                <div className="glass-card p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="section-title">Step 2: Select Date</h2>
                    <div className="text-slate-400 text-sm font-medium">{format(selectedDate, 'MMMM yyyy')}</div>
                  </div>

                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {dateRange.map((date) => {
                      const isSelected = isSameDay(date, selectedDate);
                      const isToday = isSameDay(date, new Date());
                      return (
                        <motion.button
                          key={date.toISOString()}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => { setSelectedDate(date); setSelectedSlot(null); }}
                          className={`flex-shrink-0 flex flex-col items-center px-4 py-3 rounded-xl border transition-all min-w-[64px] ${
                            isSelected
                              ? 'border-crimson-500/50 bg-crimson-500/10 text-crimson-400'
                              : 'border-white/5 bg-white/3 text-slate-400 hover:border-white/15'
                          }`}
                        >
                          <span className="text-xs font-medium">{format(date, 'EEE')}</span>
                          <span className={`text-lg font-bold mt-0.5 ${isSelected ? 'text-crimson-400' : 'text-white'}`}>
                            {format(date, 'd')}
                          </span>
                          {isToday && <span className="text-xs text-slate-500 mt-0.5">Today</span>}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                {/* Step 3: Available slots */}
                <div className="glass-card p-5">
                  <h2 className="section-title mb-4">
                    Step 3: Choose a Time Slot
                    <span className="text-slate-500 text-sm font-normal ml-2">
                      {format(selectedDate, 'EEEE, MMM dd')}
                    </span>
                  </h2>

                  {slotsLoading ? (
                    <div className="slot-grid">
                      {[1,2,3,4,5,6].map(i => <div key={i} className="h-14 rounded-xl shimmer" />)}
                    </div>
                  ) : slots.length === 0 ? (
                    <div className="text-center py-10">
                      <Clock className="w-10 h-10 text-slate-600 mx-auto mb-3" />
                      <p className="text-slate-400 font-medium">No slots available</p>
                      <p className="text-slate-600 text-sm mt-1">Try selecting a different date</p>
                    </div>
                  ) : (
                    <div className="slot-grid">
                      <AnimatePresence>
                        {slots.map((slot, i) => (
                          <motion.button
                            key={slot.slot_id}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: i * 0.05 }}
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => handleSlotClick(slot)}
                            className={`flex flex-col items-center justify-center px-3 py-3 rounded-xl border transition-all ${
                              selectedSlot?.slot_id === slot.slot_id
                                ? 'border-crimson-500/60 bg-crimson-500/15 text-crimson-400 shadow-glow'
                                : 'border-white/10 bg-white/3 text-white hover:border-emerald-500/40 hover:bg-emerald-500/5'
                            }`}
                          >
                            <Clock className="w-3.5 h-3.5 mb-1 opacity-70" />
                            <span className="text-sm font-semibold">{slot.start_time?.slice(0,5)}</span>
                            <span className="text-xs opacity-60">{slot.end_time?.slice(0,5)}</span>
                          </motion.button>
                        ))}
                      </AnimatePresence>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="glass-card p-12 text-center flex flex-col items-center justify-center min-h-64">
                <User className="w-12 h-12 text-slate-600 mb-4" />
                <p className="text-slate-400 font-medium">Select a faculty member</p>
                <p className="text-slate-600 text-sm mt-1">Choose from the list on the left to view available slots</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      <AnimatePresence>
        {showModal && selectedSlot && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50"
              onClick={() => setShowModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4"
            >
              <div className="glass-card w-full max-w-md p-6 border-white/10">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-white font-semibold text-lg">Confirm Booking</h3>
                  <button onClick={() => setShowModal(false)} className="text-slate-500 hover:text-white">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="p-4 rounded-xl bg-white/3 border border-white/5 mb-5">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-slate-400">Faculty</span>
                    <span className="text-white font-medium">{selectedFaculty?.name}</span>
                  </div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-slate-400">Date</span>
                    <span className="text-white font-medium">{format(selectedDate, 'EEEE, MMM dd, yyyy')}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-400">Time</span>
                    <span className="text-white font-medium">{selectedSlot.start_time?.slice(0,5)} – {selectedSlot.end_time?.slice(0,5)}</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="label">Purpose of Visit <span className="text-crimson-400">*</span></label>
                    <input
                      type="text"
                      value={purpose}
                      onChange={(e) => setPurpose(e.target.value)}
                      placeholder="e.g., Doubt clarification on Unit 3"
                      className="input-field"
                      maxLength={255}
                    />
                  </div>
                  <div>
                    <label className="label">Additional Notes <span className="text-slate-600">(optional)</span></label>
                    <textarea
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Any specific topics or questions..."
                      className="input-field resize-none h-20"
                      maxLength={500}
                    />
                  </div>
                </div>

                <div className="flex gap-3 mt-5">
                  <button onClick={() => setShowModal(false)} className="btn-secondary flex-1">Cancel</button>
                  <button
                    onClick={handleBook}
                    disabled={bookMutation.isPending}
                    className="btn-primary flex-1 flex items-center justify-center gap-2"
                  >
                    {bookMutation.isPending ? (
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <><CalendarCheck className="w-4 h-4" />Confirm</>
                    )}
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
