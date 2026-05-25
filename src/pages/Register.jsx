import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { signUpUser } from '../services/authService';
import { Cpu, User, Mail, ArrowRight, ShieldAlert, Sparkles, GraduationCap, Phone, Lock } from 'lucide-react';
import { motion } from 'framer-motion';

export const Register = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [college, setCollege] = useState('');
  const [branch, setBranch] = useState('');
  const [year, setYear] = useState('3rd Year');
  const [errorMsg, setErrorMsg] = useState('');

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !password.trim()) {
      setErrorMsg('Name, Email and Password are required to register.');
      return;
    }

    try {
      setErrorMsg('');
      
      // Create account in Supabase Auth (which automatically copies to public.profiles via DB trigger!)
      await signUpUser(name, email, password, college, branch, year, phone);
      
      // Auto login to establish active session in global AuthContext
      await login(email, password);
      
      navigate('/dashboard');
    } catch (err) {
      setErrorMsg(err.message || 'An error occurred during registration. Please try again.');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Decorative Cyber Blur Orbs */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-brand-cyan/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-brand-pink/10 rounded-full blur-3xl pointer-events-none"></div>

      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full p-8 rounded-2xl glassmorphism border border-white/10 space-y-6 shadow-2xl relative"
      >
        {/* Core Tech Icon */}
        <div className="absolute -top-12 left-1/2 -translate-x-1/2 p-4 rounded-2xl bg-black border border-brand-cyan/30 shadow-[0_0_20px_rgba(0,242,254,0.2)]">
          <Cpu size={32} className="text-brand-cyan animate-pulse" />
        </div>

        <div className="text-center pt-4 space-y-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-brand-cyan/15 border border-brand-cyan/35 text-[9px] text-brand-cyan font-mono font-bold uppercase tracking-wider">
            <Sparkles size={10} /> Boot Up Student Profile
          </span>
          <h2 className="text-2xl font-black font-orbitron text-white uppercase tracking-wide">
            Create Profile
          </h2>
          <p className="text-xs text-gray-400">
            Join TechWorsh, earn XP, and unlock certificates
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-semibold flex items-center gap-2">
            <ShieldAlert size={16} />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleRegisterSubmit} className="space-y-4">
          
          {/* Full Name */}
          <div className="space-y-1.5 text-left">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
              Full Name:
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                <User size={14} />
              </span>
              <input 
                type="text" required placeholder="Sai Kumar"
                value={name} onChange={(e) => setName(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-lg bg-black/40 border border-white/10 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-brand-cyan/50 focus:bg-black/60 transition-all"
              />
            </div>
          </div>

          {/* Email */}
          <div className="space-y-1.5 text-left">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
              Email Address:
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                <Mail size={14} />
              </span>
              <input 
                type="email" required placeholder="student@techworsh.com"
                value={email} onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-lg bg-black/40 border border-white/10 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-brand-cyan/50 focus:bg-black/60 transition-all font-mono"
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-1.5 text-left">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
              Password:
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                <Lock size={14} />
              </span>
              <input 
                type="password" required placeholder="••••••••"
                value={password} onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 rounded-lg bg-black/40 border border-white/10 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-brand-cyan/50 focus:bg-black/60 transition-all"
              />
            </div>
          </div>

          {/* Phone Number */}
          <div className="space-y-1.5 text-left">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
              Phone Number:
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                <Phone size={14} />
              </span>
              <input 
                type="tel" required placeholder="9876543210"
                value={phone} onChange={(e) => setPhone(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-lg bg-black/40 border border-white/10 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-brand-cyan/50 focus:bg-black/60 transition-all font-mono"
              />
            </div>
          </div>

          {/* College Name */}
          <div className="space-y-1.5 text-left">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
              College / Institution:
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                <GraduationCap size={14} />
              </span>
              <input 
                type="text" required placeholder="JNTU Hyderabad"
                value={college} onChange={(e) => setCollege(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-lg bg-black/40 border border-white/10 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-brand-cyan/50 focus:bg-black/60 transition-all"
              />
            </div>
          </div>

          {/* Grid for Branch and Year */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5 text-left">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                Branch:
              </label>
              <input 
                type="text" required placeholder="ECE / CSE"
                value={branch} onChange={(e) => setBranch(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-brand-cyan/50 focus:bg-black/60 transition-all"
              />
            </div>

            <div className="space-y-1.5 text-left">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                Year of Study:
              </label>
              <select
                value={year} onChange={(e) => setYear(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-xs text-gray-300 focus:outline-none focus:border-brand-cyan/50 focus:bg-black/60 transition-all"
              >
                <option>1st Year</option>
                <option>2nd Year</option>
                <option>3rd Year</option>
                <option>4th Year</option>
                <option>Diploma Graduate</option>
              </select>
            </div>
          </div>

          <button 
            type="submit"
            className="w-full py-3 rounded-lg text-xs font-bold font-orbitron uppercase tracking-wider glow-btn-cyan text-black flex items-center justify-center gap-1.5 cursor-pointer"
          >
            Create Profile & Log In <ArrowRight size={14} />
          </button>
        </form>

        <div className="pt-4 border-t border-white/5 text-center text-xs text-gray-400">
          <p>
            Already registered?{' '}
            <Link to="/login" className="text-brand-cyan font-bold hover:underline">
              Access Deck here
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
};
