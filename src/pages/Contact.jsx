import React, { useState } from 'react';
import { Mail, MessageSquare, Globe, Send, CheckCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export const Contact = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !email || !message) return;
    
    // Simulate sending message
    setSubmitted(true);
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
    setTimeout(() => setSubmitted(false), 5000);
  };

  return (
    <div className="space-y-12 max-w-4xl mx-auto py-8">
      {/* Header */}
      <div className="text-center space-y-2">
        <span className="px-3 py-1 rounded bg-brand-cyan/15 border border-brand-cyan/35 text-xs text-brand-cyan font-mono font-bold tracking-wider uppercase">
          ✉️ Get In Touch
        </span>
        <h1 className="text-3xl sm:text-5xl font-black font-orbitron text-white">
          CONTACT <span className="bg-gradient-to-r from-brand-cyan via-brand-purple to-brand-pink bg-clip-text text-transparent neon-text-cyan">MENTORS</span>
        </h1>
        <p className="text-sm text-gray-400 font-medium max-w-md mx-auto">
          Need support with coursework, virtual internships evaluations, or giveaway drawings? Shoot our mentors a direct message.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Contact Info cards */}
        <div className="md:col-span-1 space-y-6">
          <div className="p-5 rounded-xl glassmorphism border border-white/5 space-y-2">
            <h4 className="font-bold text-white text-xs font-orbitron flex items-center gap-1.5"><Mail size={14} className="text-brand-cyan" /> Email Support</h4>
            <p className="text-[10px] text-gray-400">help@techworsh.com</p>
            <p className="text-[9px] text-gray-500 font-mono">Response within 24 Hours</p>
          </div>

          <div className="p-5 rounded-xl glassmorphism border border-white/5 space-y-2">
            <h4 className="font-bold text-white text-xs font-orbitron flex items-center gap-1.5"><MessageSquare size={14} className="text-brand-purple" /> Discord Guild</h4>
            <p className="text-[10px] text-gray-400">discord.gg/techworsh</p>
            <p className="text-[9px] text-gray-500 font-mono">Live Peer-to-Peer Chats</p>
          </div>

          <div className="p-5 rounded-xl glassmorphism border border-white/5 space-y-2">
            <h4 className="font-bold text-white text-xs font-orbitron flex items-center gap-1.5"><Globe size={14} className="text-brand-pink" /> Telegram Channel</h4>
            <p className="text-[10px] text-gray-400">t.me/techworsh</p>
            <p className="text-[9px] text-gray-500 font-mono">Bootcamp Ticker Signals</p>
          </div>
        </div>

        {/* Contact Form */}
        <div className="md:col-span-2 p-6 rounded-2xl glassmorphism border border-white/10 space-y-6">
          <h3 className="text-sm font-bold font-orbitron text-white uppercase">Dispatch a Cyber Query</h3>

          {submitted ? (
            <div className="p-6 rounded-xl bg-green-500/10 border border-green-500/30 text-green-400 flex items-center gap-2 text-xs font-bold animate-pulse">
              <CheckCircle size={20} />
              <span>MESSAGE SENT SUCCESSFULLY! Our administrative mentors have queued your ticket in the ledger. Keep checking your inbox.</span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-gray-400 uppercase">Your Name:</label>
                  <input 
                    type="text" required placeholder="Sai Kumar"
                    value={name} onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2.5 rounded bg-black/40 border border-white/10 text-xs text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-gray-400 uppercase">Email Address:</label>
                  <input 
                    type="email" required placeholder="sai@gmail.com"
                    value={email} onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2.5 rounded bg-black/40 border border-white/10 text-xs text-white"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-gray-400 uppercase">Subject Details:</label>
                <input 
                  type="text" placeholder="Virtual internship deliverable question"
                  value={subject} onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3 py-2.5 rounded bg-black/40 border border-white/10 text-xs text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[9px] font-bold text-gray-400 uppercase">Your Message:</label>
                <textarea 
                  rows="4" required placeholder="Describe your query..."
                  value={message} onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3 py-2.5 rounded bg-black/40 border border-white/10 text-xs text-gray-300"
                ></textarea>
              </div>

              <button 
                type="submit"
                className="px-6 py-3 rounded-lg glow-btn-cyan text-black text-xs font-bold font-orbitron uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
              >
                <Send size={12} /> Dispatch Signal
              </button>
            </form>
          )}
        </div>

      </div>
    </div>
  );
};
