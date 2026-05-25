import React from 'react';
import { ShieldCheck, Award, Target, Users, BookOpen } from 'lucide-react';
import { motion } from 'framer-motion';

export const About = () => {
  return (
    <div className="space-y-16 py-8">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto space-y-4">
        <span className="px-3 py-1 rounded bg-brand-cyan/15 border border-brand-cyan/35 text-xs text-brand-cyan font-mono font-bold tracking-wider uppercase">
          ⚔️ Our Cyber Mission
        </span>
        <h1 className="text-3xl sm:text-5xl font-black font-orbitron text-white leading-tight">
          ABOUT <span className="bg-gradient-to-r from-brand-cyan via-brand-purple to-brand-pink bg-clip-text text-transparent neon-text-cyan">TECHWORSH</span>
        </h1>
        <p className="text-sm text-gray-400 font-medium leading-relaxed">
          Bridging academic gaps for diploma, intermediate, and college engineering students before their classes even commence.
        </p>
      </div>

      {/* Core Values Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="p-6 rounded-2xl glassmorphism border border-white/5 space-y-4 text-center">
          <div className="w-12 h-12 rounded-full bg-brand-cyan/15 border border-brand-cyan/35 flex items-center justify-center text-brand-cyan mx-auto">
            <Target size={24} />
          </div>
          <h3 className="text-lg font-bold font-orbitron text-white">Skill Acceleration</h3>
          <p className="text-xs text-gray-400 leading-relaxed">
            Holidays are valuable periods of transition. We accelerate student pathways in fullstack web architecture, React, and programming syntax.
          </p>
        </div>

        <div className="p-6 rounded-2xl glassmorphism border border-white/5 space-y-4 text-center">
          <div className="w-12 h-12 rounded-full bg-brand-purple/15 border border-brand-purple/35 flex items-center justify-center text-brand-purple mx-auto">
            <Award size={24} />
          </div>
          <h3 className="text-lg font-bold font-orbitron text-white">Verified Portfolios</h3>
          <p className="text-xs text-gray-400 leading-relaxed">
            Students practice deliverables by climbing virtual tiers, receiving review feedback, and claiming cryptographic verification QR credentials.
          </p>
        </div>

        <div className="p-6 rounded-2xl glassmorphism border border-white/5 space-y-4 text-center">
          <div className="w-12 h-12 rounded-full bg-brand-pink/15 border border-brand-pink/35 flex items-center justify-center text-brand-pink mx-auto">
            <Users size={24} />
          </div>
          <h3 className="text-lg font-bold font-orbitron text-white">Raffle giveaways</h3>
          <p className="text-xs text-gray-400 leading-relaxed">
            Providing fully free premium bootcamps access to diploma students via animated live giveaways and course seat exchange networks.
          </p>
        </div>
      </div>

      {/* Mentorship Core Section */}
      <div className="p-8 rounded-2xl glassmorphism border border-brand-cyan/20 relative overflow-hidden flex flex-col md:flex-row items-center gap-8 max-w-4xl mx-auto">
        <div className="space-y-4 max-w-lg">
          <h2 className="text-xl sm:text-2xl font-bold font-orbitron text-white uppercase">MEET THE LEADERS</h2>
          <p className="text-xs text-gray-300 leading-relaxed">
            "We founded TechWorsh because we observed that thousands of ECET and diploma students enter engineering classrooms without strong modern web portfolios. By teaching them to build clean, glassmorphic interfaces and PostgreSQL backends during their vacations, we give them an incredible career boost."
          </p>
          <div className="flex flex-col sm:flex-row gap-6 pt-2">
            <div>
              <h4 className="font-bold text-xs text-brand-cyan font-orbitron">Rukesh Babu Gantla</h4>
              <p className="text-[10px] text-gray-500 font-medium">Founder, TechWorsh</p>
            </div>
            <div>
              <h4 className="font-bold text-xs text-brand-purple font-orbitron">Siva Naik M</h4>
              <p className="text-[10px] text-gray-500 font-medium">Core Program Mentor</p>
            </div>
          </div>
        </div>
        <div className="w-36 h-36 rounded-2xl bg-gradient-to-tr from-brand-cyan via-brand-purple to-brand-pink p-1 flex-shrink-0">
          <div className="w-full h-full rounded-2xl bg-black flex items-center justify-center font-orbitron text-5xl font-black text-white">
            TW
          </div>
        </div>
      </div>
    </div>
  );
};
