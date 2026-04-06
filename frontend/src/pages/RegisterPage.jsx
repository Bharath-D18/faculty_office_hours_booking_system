import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { GraduationCap, Mail, Lock, User, ArrowRight, Building, Hash } from 'lucide-react';
import { authAPI } from '../services/api';
import useAuthStore from '../store/authStore';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const [loading, setLoading] = useState(false);
  const [role, setRole] = useState('student');
  const [form, setForm] = useState({ name: '', email: '', password: '', studentRegNo: '', department: '', yearOfStudy: '', employeeId: '', designation: '', cabinNumber: '' });
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  const handleChange = (e) => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 8) { toast.error('Password must be at least 8 characters'); return; }
    setLoading(true);
    try {
      const res = await authAPI.register({ ...form, role });
      const { user, token } = res.data.data;
      setAuth(user, token);
      toast.success('Account created successfully!');
      const routes = { student: '/student/dashboard', faculty: '/faculty/dashboard' };
      navigate(routes[user.role] || '/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const Input = ({ name, label, type = 'text', placeholder, icon: Icon }) => (
    <div>
      <label className="label">{label}</label>
      <div className="relative">
        {Icon && <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />}
        <input type={type} name={name} value={form[name]} onChange={handleChange}
          placeholder={placeholder} className={`input-field ${Icon ? 'pl-10' : ''}`} />
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-navy-950 bg-dots flex items-center justify-center px-4 py-12">
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-crimson-500/5 rounded-full blur-3xl" />
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md relative">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex flex-col items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-crimson-500/20 border border-crimson-500/30 flex items-center justify-center">
              <GraduationCap className="w-7 h-7 text-crimson-400" />
            </div>
            <div className="font-display text-2xl font-bold text-white">Create Account</div>
          </Link>
        </div>

        <div className="glass-card p-8 border-white/8">
          {/* Role selector */}
          <div className="mb-6">
            <label className="label">I am a</label>
            <div className="grid grid-cols-2 gap-3">
              {['student', 'faculty'].map((r) => (
                <button key={r} type="button" onClick={() => setRole(r)}
                  className={`py-3 px-4 rounded-xl border text-sm font-medium capitalize transition-all ${
                    role === r
                      ? 'border-crimson-500/50 bg-crimson-500/10 text-crimson-400'
                      : 'border-white/10 bg-white/3 text-slate-400 hover:border-white/20'
                  }`}>
                  {r === 'student' ? '👨‍🎓 Student' : '👨‍🏫 Faculty'}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input name="name" label="Full Name" placeholder="Your full name" icon={User} required />
            <Input name="email" label="Email Address" type="email" placeholder="you@college.edu" icon={Mail} required />
            <Input name="password" label="Password" type="password" placeholder="Min. 8 characters" icon={Lock} required />

            {role === 'student' && (
              <>
                <Input name="studentRegNo" label="Registration Number" placeholder="e.g., 99240040200" icon={Hash} />
                <Input name="department" label="Department" placeholder="e.g., Computer Science" icon={Building} />
                <div>
                  <label className="label">Year of Study</label>
                  <select name="yearOfStudy" value={form.yearOfStudy} onChange={handleChange} className="input-field">
                    <option value="">Select year</option>
                    {[1,2,3,4].map(y => <option key={y} value={y}>Year {y}</option>)}
                  </select>
                </div>
              </>
            )}

            {role === 'faculty' && (
              <>
                <Input name="employeeId" label="Employee ID" placeholder="e.g., EMP001" icon={Hash} />
                <Input name="department" label="Department" placeholder="e.g., Computer Science" icon={Building} />
                <Input name="designation" label="Designation" placeholder="e.g., Assistant Professor" icon={User} />
                <Input name="cabinNumber" label="Cabin Number" placeholder="e.g., CS-201" icon={Building} />
              </>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 py-3 mt-2">
              {loading ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><ArrowRight className="w-4 h-4" />Create Account</>}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-slate-500">
            Already have an account?{' '}
            <Link to="/login" className="text-crimson-400 hover:text-crimson-300 font-medium">Sign in</Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
