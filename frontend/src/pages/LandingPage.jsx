import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { GraduationCap, Clock, CalendarCheck, Shield, ArrowRight, Star, Users, BookOpen, Zap } from 'lucide-react';

const fadeUp = { hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0 } };

const features = [
  { icon: CalendarCheck, title: 'Smart Booking', desc: 'Book faculty office hours with real-time availability. No more waiting outside cabins.' },
  { icon: Clock, title: 'Instant Confirmation', desc: 'Get immediate confirmation with email notifications the moment your booking is processed.' },
  { icon: Shield, title: 'Conflict-Free', desc: 'Intelligent double-booking prevention ensures every slot is exclusively yours.' },
  { icon: Users, title: 'Role-Based Access', desc: 'Separate dashboards for students, faculty, and administrators with tailored workflows.' },
];

const stats = [
  { value: '300+', label: 'Students Served' },
  { value: '50+', label: 'Faculty Members' },
  { value: '1000+', label: 'Appointments Booked' },
  { value: '99%', label: 'Uptime' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-navy-950 overflow-x-hidden">
      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 px-6 py-4 flex items-center justify-between bg-navy-950/80 backdrop-blur-md border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-crimson-500/20 border border-crimson-500/30 flex items-center justify-center">
            <GraduationCap className="w-5 h-5 text-crimson-400" />
          </div>
          <span className="text-white font-semibold text-sm">Faculty<span className="text-crimson-400">Hours</span></span>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/login" className="btn-ghost text-sm">Sign In</Link>
          <Link to="/register" className="btn-primary text-sm py-2 px-4">Get Started</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden">
        {/* Background effects */}
        <div className="absolute inset-0 bg-mesh opacity-60" />
        <div className="absolute top-20 left-1/4 w-96 h-96 bg-crimson-500/10 rounded-full blur-3xl" />
        <div className="absolute top-40 right-1/4 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl" />
        <div className="absolute inset-0 bg-dots opacity-40" />

        <div className="relative max-w-5xl mx-auto text-center">
          <motion.div
            initial="hidden" animate="visible"
            variants={{ visible: { transition: { staggerChildren: 0.15 } } }}
          >
            <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-crimson-500/10 border border-crimson-500/20 text-crimson-400 text-sm font-medium mb-8">
              <Zap className="w-3.5 h-3.5" />
              <span>Now Available for All Departments</span>
            </motion.div>

            <motion.h1 variants={fadeUp} className="font-display text-5xl md:text-7xl font-bold text-white leading-none mb-6">
              Book Faculty
              <br />
              <span className="text-crimson-400 relative">
                Office Hours
                <svg className="absolute -bottom-2 left-0 w-full" height="6" viewBox="0 0 400 6" fill="none">
                  <path d="M0 3 Q100 0 200 3 Q300 6 400 3" stroke="#e94560" strokeWidth="2" fill="none" strokeLinecap="round" />
                </svg>
              </span>
              <br />
              <span className="text-slate-400 text-4xl md:text-5xl font-normal">Effortlessly.</span>
            </motion.h1>

            <motion.p variants={fadeUp} className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
              Stop waiting outside cabins. Schedule consultations with your faculty in seconds — with real-time availability, instant confirmation, and email reminders.
            </motion.p>

            <motion.div variants={fadeUp} className="flex items-center justify-center gap-4 flex-wrap">
              <Link to="/register" className="btn-primary flex items-center gap-2 text-base px-8 py-3.5">
                Start Booking <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/login" className="btn-secondary flex items-center gap-2 text-base px-8 py-3.5">
                Sign In
              </Link>
            </motion.div>
          </motion.div>

          {/* Hero card preview */}
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            className="mt-20 relative"
          >
            <div className="glass-card p-6 max-w-lg mx-auto border-white/10 shadow-card">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <div className="text-white font-semibold">Book Appointment</div>
                  <div className="text-slate-500 text-sm">Select an available slot</div>
                </div>
                <div className="badge-confirmed">Live</div>
              </div>
              <div className="slot-grid mb-4">
                {['09:00', '09:30', '10:00', '14:00', '14:30', '15:00'].map((time, i) => (
                  <div
                    key={time}
                    className={`px-3 py-2.5 rounded-xl border text-sm font-medium text-center cursor-pointer transition-all ${
                      i === 2
                        ? 'border-crimson-500/50 bg-crimson-500/10 text-crimson-400'
                        : 'border-white/10 bg-white/3 text-slate-400 hover:border-white/20'
                    }`}
                  >
                    {time}
                  </div>
                ))}
              </div>
              <button className="btn-primary w-full flex items-center justify-center gap-2">
                <CalendarCheck className="w-4 h-4" />
                Confirm Booking
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 px-6 border-y border-white/5 bg-navy-900/30">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
              className="text-center"
            >
              <div className="font-display text-3xl font-bold text-crimson-400">{stat.value}</div>
              <div className="text-slate-500 text-sm mt-1">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-6">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <div className="text-crimson-400 text-sm font-medium uppercase tracking-widest mb-4">Features</div>
            <h2 className="font-display text-4xl font-bold text-white">Everything you need</h2>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6">
            {features.map((feat, i) => (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                className="glass-card-hover p-6"
              >
                <div className="w-11 h-11 rounded-xl bg-crimson-500/10 border border-crimson-500/20 flex items-center justify-center mb-4">
                  <feat.icon className="w-5 h-5 text-crimson-400" />
                </div>
                <h3 className="text-white font-semibold text-lg mb-2">{feat.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{feat.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6">
        <div className="max-w-2xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass-card p-12 border-crimson-500/10"
          >
            <div className="w-14 h-14 rounded-2xl bg-crimson-500/10 border border-crimson-500/20 flex items-center justify-center mx-auto mb-6">
              <BookOpen className="w-7 h-7 text-crimson-400" />
            </div>
            <h2 className="font-display text-3xl font-bold text-white mb-4">Ready to get started?</h2>
            <p className="text-slate-400 mb-8">Join hundreds of students already using FacultyHours to streamline their academic consultations.</p>
            <Link to="/register" className="btn-primary inline-flex items-center gap-2 text-base px-8 py-3.5">
              Create Free Account <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-6 border-t border-white/5 text-center">
        <p className="text-slate-600 text-sm">
          © 2024 Faculty Office Hours Booking System · Built by Team 01
        </p>
      </footer>
    </div>
  );
}
