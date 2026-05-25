import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Cpu, Mail, ArrowRight, ShieldAlert, Sparkles, Lock } from 'lucide-react';
import { motion } from 'framer-motion';

export const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setErrorMsg('Please enter both your registered email and password.');
      return;
    }

    try {
      setErrorMsg('');
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setErrorMsg(err.message || 'An error occurred during login. Please try again.');
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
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
            <Sparkles size={10} /> Secure Cyber Access
          </span>
          <h2 className="text-2xl font-black font-orbitron text-white uppercase tracking-wide">
            Student Login
          </h2>
          <p className="text-xs text-gray-400">
            Enter your registered email to boot up your dashboard
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-semibold flex items-center gap-2">
            <ShieldAlert size={16} />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleLoginSubmit} className="space-y-4">
          <div className="space-y-1.5 text-left">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
              Email Address:
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                <Mail size={14} />
              </span>
              <input 
                type="email"
                required
                placeholder="student@techworsh.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 rounded-lg bg-black/40 border border-white/10 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-brand-cyan/50 focus:bg-black/60 transition-all font-mono"
              />
            </div>
          </div>

          <div className="space-y-1.5 text-left">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
              Password:
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500">
                <Lock size={14} />
              </span>
              <input 
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 rounded-lg bg-black/40 border border-white/10 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-brand-cyan/50 focus:bg-black/60 transition-all"
              />
            </div>
          </div>

          <button 
            type="submit"
            className="w-full py-3 rounded-lg text-xs font-bold font-orbitron uppercase tracking-wider glow-btn-cyan text-black flex items-center justify-center gap-1.5 cursor-pointer"
          >
            Access Deck <ArrowRight size={14} />
          </button>
        </form>

        <div className="pt-4 border-t border-white/5 text-center text-xs text-gray-400 space-y-1">
          <p>
            New to the platform?{' '}
            <Link to="/register" className="text-brand-cyan font-bold hover:underline">
              Create an Account
            </Link>
          </p>
          <p className="text-[9px] text-gray-600 font-mono">
            Admin access is granted automatically on login with admin credentials.
          </p>
        </div>
      </motion.div>
    </div>
  );
};
