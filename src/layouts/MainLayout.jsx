import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  Zap, Flame, Award, ShieldAlert, LogOut, Menu, X, 
  BookOpen, Gift, GraduationCap, Cpu, Home, Mail, FileText, User
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const MainLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navLinks = [
    { path: '/', label: 'Home', icon: Home },
    { path: '/courses', label: 'Courses', icon: BookOpen },
    { path: '/giveaway', label: 'Giveaway', icon: Gift },
    { path: '/internship', label: 'Internship', icon: GraduationCap },
    { path: '/about', label: 'About', icon: User },
    { path: '/contact', label: 'Contact', icon: Mail },
  ];

  const activeClass = (path) => 
    location.pathname === path 
      ? "text-brand-cyan font-semibold border-b-2 border-brand-cyan pb-1" 
      : "text-gray-300 hover:text-brand-cyan transition-colors";

  return (
    <div className="flex flex-col min-h-screen">
      {/* Sticky Premium Glassmorphic Header */}
      <header className="sticky top-0 z-50 w-full glassmorphism border-b border-white/[0.05] backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            
            {/* Logo */}
            <div className="flex-shrink-0 flex items-center">
              <Link to="/" className="flex items-center space-x-2">
                <span className="text-2xl font-black font-orbitron bg-gradient-to-r from-brand-cyan via-brand-purple to-brand-pink bg-clip-text text-transparent tracking-widest uppercase">
                  TECHWORSH
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-brand-cyan/15 text-brand-cyan border border-brand-cyan/35 font-mono uppercase font-bold tracking-widest hidden sm:inline-block">
                  Bootcamp
                </span>
              </Link>
            </div>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex space-x-6 text-sm font-medium">
              {navLinks.map((link) => (
                <Link key={link.path} to={link.path} className={activeClass(link.path)}>
                  {link.label}
                </Link>
              ))}
              
              {user && user.role === 'admin' && (
                <Link to="/admin" className="text-brand-pink hover:text-brand-pink/80 transition-colors flex items-center gap-1 font-orbitron font-bold">
                  <ShieldAlert size={14} className="animate-pulse" />
                  Admin
                </Link>
              )}
            </nav>

            {/* User Session Nodes / Quick Authentication CTA */}
            <div className="hidden md:flex items-center space-x-4">
              {user ? (
                <div className="flex items-center space-x-4">
                  {/* XP Indicator */}
                  <div 
                    onClick={() => navigate('/dashboard')}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.08] hover:border-brand-purple/40 transition-colors cursor-pointer"
                    title="Your Earned XP Points"
                  >
                    <Zap size={15} className="text-yellow-400 fill-yellow-400 animate-pulse" />
                    <span className="text-xs font-mono font-bold text-gray-200">
                      {user.xp || 0} <span className="text-yellow-400">XP</span>
                    </span>
                  </div>

                  {/* Streak Indicator */}
                  <div 
                    onClick={() => navigate('/dashboard')}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.08] hover:border-brand-pink/40 transition-colors cursor-pointer"
                    title="Daily Login Streak"
                  >
                    <Flame size={15} className="text-orange-500 fill-orange-500 animate-bounce" />
                    <span className="text-xs font-mono font-bold text-gray-200">
                      {user.streak || 0} <span className="text-orange-500">Days</span>
                    </span>
                  </div>

                  {/* Profile Pill */}
                  <div 
                    onClick={() => navigate('/dashboard')}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-brand-purple/10 border border-brand-purple/30 hover:bg-brand-purple/15 transition-all cursor-pointer"
                  >
                    <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-brand-cyan to-brand-purple flex items-center justify-content text-[10px] font-bold text-white uppercase text-center justify-center font-orbitron">
                      {user.name ? user.name[0] : 'S'}
                    </div>
                    <span className="text-xs font-medium text-gray-200 max-w-[100px] truncate">
                      {user.name}
                    </span>
                  </div>

                  {/* Logout */}
                  <button 
                    onClick={handleLogout}
                    className="p-2 rounded-lg bg-white/[0.02] border border-white/[0.08] hover:bg-red-500/10 hover:border-red-500/30 text-gray-400 hover:text-red-400 transition-all cursor-pointer"
                    title="Sign Out"
                  >
                    <LogOut size={16} />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Link 
                    to="/login" 
                    className="px-4 py-2 text-xs font-orbitron font-bold uppercase rounded-lg border border-brand-cyan/40 text-brand-cyan hover:bg-brand-cyan/10 transition-all tracking-wider"
                  >
                    Login
                  </Link>
                  <Link 
                    to="/register" 
                    className="px-4 py-2 text-xs font-orbitron font-bold uppercase rounded-lg glow-btn-cyan text-black tracking-wider"
                  >
                    Get Started
                  </Link>
                </div>
              )}
            </div>

            {/* Mobile Menu Trigger */}
            <div className="md:hidden flex items-center space-x-2">
              {user && (
                <div className="flex items-center gap-2 mr-2">
                  <span className="flex items-center text-xs font-bold text-yellow-400"><Zap size={12} /> {user.xp}</span>
                  <span className="flex items-center text-xs font-bold text-orange-500"><Flame size={12} /> {user.streak}</span>
                </div>
              )}
              <button 
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-lg bg-white/5 text-gray-300 hover:text-white"
              >
                {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>

          </div>
        </div>

        {/* Mobile Nav Links Overlay */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-white/[0.05] bg-dark-bg/95 backdrop-blur-lg"
            >
              <div className="px-2 pt-2 pb-4 space-y-1 sm:px-3">
                {navLinks.map((link) => {
                  const Icon = link.icon;
                  return (
                    <Link 
                      key={link.path} 
                      to={link.path} 
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-base font-medium text-gray-300 hover:bg-white/5 hover:text-brand-cyan transition-all"
                    >
                      <Icon size={18} />
                      {link.label}
                    </Link>
                  );
                })}
                {user && user.role === 'admin' && (
                  <Link 
                    to="/admin" 
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-base font-bold text-brand-pink hover:bg-white/5 transition-all"
                  >
                    <ShieldAlert size={18} />
                    Admin Panel
                  </Link>
                )}
                {user ? (
                  <div className="pt-4 border-t border-white/5 flex flex-col gap-2 px-3">
                    <div className="flex items-center gap-3 py-2 text-sm text-gray-300">
                      <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-brand-cyan to-brand-purple flex items-center justify-center font-bold text-xs">
                        {user.name ? user.name[0] : 'S'}
                      </div>
                      <div>
                        <div className="font-bold">{user.name}</div>
                        <div className="text-xs text-gray-500">{user.email}</div>
                      </div>
                    </div>
                    <button 
                      onClick={() => { setMobileMenuOpen(false); handleLogout(); }}
                      className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg border border-red-500/30 bg-red-500/10 text-red-400 text-sm font-bold cursor-pointer"
                    >
                      <LogOut size={16} />
                      Logout
                    </button>
                  </div>
                ) : (
                  <div className="pt-4 border-t border-white/5 flex gap-2 px-3">
                    <Link 
                      to="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex-1 py-2 text-center text-sm font-bold uppercase rounded-lg border border-brand-cyan/40 text-brand-cyan"
                    >
                      Login
                    </Link>
                    <Link 
                      to="/register"
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex-1 py-2 text-center text-sm font-bold uppercase rounded-lg glow-btn-cyan text-black"
                    >
                      Sign Up
                    </Link>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Main Page Slot */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>

      {/* Futuristic footer */}
      <footer className="mt-auto border-t border-white/[0.05] bg-dark-surface/60 backdrop-blur-md py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <span className="text-xl font-black font-orbitron bg-gradient-to-r from-brand-cyan to-brand-purple bg-clip-text text-transparent uppercase tracking-wider">
                TECHWORSH
              </span>
              <p className="mt-4 text-sm text-gray-400 max-w-sm">
                Empowering ECET and Engineering students with high-demand skill bootcamps, automated credentials, internship portals, and gamified study loops.
              </p>
            </div>
            <div>
              <h3 className="font-orbitron font-bold text-sm tracking-wider text-white uppercase">Community</h3>
              <ul className="mt-4 space-y-2 text-sm text-gray-400">
                <li><a href="https://discord.gg/techworsh" target="_blank" className="hover:text-brand-cyan transition-colors">Discord Guild</a></li>
                <li><a href="https://t.me/techworsh" target="_blank" className="hover:text-brand-cyan transition-colors">Telegram Alert Channel</a></li>
                <li><a href="https://youtube.com/c/techworsh" target="_blank" className="hover:text-brand-cyan transition-colors">YouTube Tutorials</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-orbitron font-bold text-sm tracking-wider text-white uppercase">Resources</h3>
              <ul className="mt-4 space-y-2 text-sm text-gray-400">
                <li><Link to="/courses" className="hover:text-brand-cyan transition-colors">Courses</Link></li>
                <li><Link to="/internship" className="hover:text-brand-cyan transition-colors">Internships</Link></li>
                <li><Link to="/giveaway" className="hover:text-brand-cyan transition-colors">Gleam Giveaway</Link></li>
              </ul>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-500">
            <p>&copy; {new Date().getFullYear()} TechWorsh. All rights reserved. Made for future innovators.</p>
            <div className="flex space-x-4 mt-4 sm:mt-0">
              <Link to="/about" className="hover:text-brand-cyan transition-colors">About Us</Link>
              <Link to="/contact" className="hover:text-brand-cyan transition-colors">Contact Support</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
