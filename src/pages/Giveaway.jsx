import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { 
  getCourses, 
  getUserEnrollments, 
  enrollInCourse 
} from '../services/courseService';
import { 
  getGiveaways, 
  joinGiveaway 
} from '../services/giveawayService';
import { 
  getUserByEmail, 
  createSilentProfile, 
  rewardUserXP 
} from '../services/authService';
import { 
  Gift, CheckCircle, Clock, Send, Award, 
  ArrowRight, Users, Trash, UserPlus, Sparkles 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const Giveaway = () => {
  const { user, refreshUser } = useAuth();
  
  const [giveaway, setGiveaway] = useState(null);
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });
  const [emailInput, setEmailInput] = useState('');
  const [joined, setJoined] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Gleam tasks completed state
  const [tasks, setTasks] = useState({
    discord: false,
    twitter: false,
    youtube: false,
    refer: false
  });

  // Course Exchange / Gifting states
  const [userEnrollments, setUserEnrollments] = useState([]);
  const [allCourses, setAllCourses] = useState([]);
  const [selectedExchangeCourse, setSelectedExchangeCourse] = useState('');
  const [selectedTargetCourse, setSelectedTargetCourse] = useState('');
  const [transferFriendEmail, setTransferFriendEmail] = useState('');
  const [transferCourseId, setTransferCourseId] = useState('');
  
  const [feedbackMsg, setFeedbackMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    const loadGiveawayData = async () => {
      try {
        const giveaways = await getGiveaways();
        const activeG = giveaways[0];
        setGiveaway(activeG);
        
        const courses = await getCourses();
        setAllCourses(courses);

        if (user) {
          const enrollments = await getUserEnrollments(user.id);
          setUserEnrollments(enrollments);
          setEmailInput(user.email);
          // Check if user already in participants
          if (activeG?.participants?.includes(user.email)) {
            setJoined(true);
          }
        }

        if (activeG) {
          const interval = setInterval(() => {
            const diff = new Date(activeG.countdown) - new Date();
            if (diff <= 0) {
              clearInterval(interval);
              setTimeLeft({ hours: 0, minutes: 0, seconds: 0 });
            } else {
              const h = Math.floor(diff / (1000 * 60 * 60));
              const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
              const s = Math.floor((diff % (1000 * 60)) / 1000);
              setTimeLeft({ hours: h, minutes: m, seconds: s });
            }
          }, 1000);
          return () => clearInterval(interval);
        }
      } catch (err) {
        console.error("Error loading giveaway details:", err);
      }
    };
    loadGiveawayData();
  }, [user]);

  const handleTaskClick = (taskName) => {
    // Simulate clicking and opening a tab
    setTasks(prev => ({
      ...prev,
      [taskName]: true
    }));
  };

  const handleJoinGiveaway = async (e) => {
    e.preventDefault();
    if (!emailInput) {
      setErrorMsg('Please input a valid email.');
      return;
    }
    
    // Check if tasks are completed
    const allDone = tasks.discord && tasks.twitter && tasks.youtube;
    if (!allDone) {
      setErrorMsg('Please complete all social verification actions first.');
      return;
    }

    try {
      await joinGiveaway(giveaway.id, emailInput);
      setJoined(true);
      setErrorMsg('');
      if (user) await refreshUser(); // refresh XP
    } catch (err) {
      console.error("Error joining giveaway:", err);
      setErrorMsg('An error occurred. Please try again.');
    }
  };

  const executeCourseExchange = async (e) => {
    e.preventDefault();
    if (!user) return;
    if (!selectedExchangeCourse || !selectedTargetCourse) {
      showFeedback('error', 'Select both origin and target courses.');
      return;
    }
    if (selectedExchangeCourse === selectedTargetCourse) {
      showFeedback('error', 'Origin and target courses must be different.');
      return;
    }

    try {
      // Delete old enrollment from Supabase
      const { error: deleteErr } = await supabase.from('enrollments')
        .delete()
        .eq('user_id', user.id)
        .eq('course_id', selectedExchangeCourse);

      if (deleteErr) throw deleteErr;

      // Add new enrollment to Supabase
      await enrollInCourse(user.id, selectedTargetCourse);

      // Refresh state
      const enrolls = await getUserEnrollments(user.id);
      setUserEnrollments(enrolls);

      await rewardUserXP(user.id, 20, "Swapped course slots");
      await refreshUser();
      
      showFeedback('success', `Exchanged successfully! You are now enrolled in the new bootcamp.`);
    } catch (err) {
      console.error("Course exchange failed:", err);
      showFeedback('error', 'Course exchange failed. Please try again.');
    }
  };

  const executeCourseTransfer = async (e) => {
    e.preventDefault();
    if (!user) return;
    if (!transferFriendEmail || !transferCourseId) {
      showFeedback('error', 'Fill in friend\'s email and choose a course.');
      return;
    }

    try {
      // Check if friend email exists, if not auto create
      let friendUser = await getUserByEmail(transferFriendEmail);
      if (!friendUser) {
        friendUser = await createSilentProfile(transferFriendEmail);
      }

      // Check if user is enrolled in this course
      const enrollments = await getUserEnrollments(user.id);
      const existingEnroll = enrollments.find(en => en.course_id === transferCourseId);
      
      if (!existingEnroll) {
        showFeedback('error', 'You are not enrolled in this course.');
        return;
      }

      // Delete user enrollment from Supabase
      const { error: deleteErr } = await supabase.from('enrollments')
        .delete()
        .eq('user_id', user.id)
        .eq('course_id', transferCourseId);

      if (deleteErr) throw deleteErr;

      // Enroll friend in Supabase
      await enrollInCourse(friendUser.id, transferCourseId);

      // Refresh state
      const refreshedEnrolls = await getUserEnrollments(user.id);
      setUserEnrollments(refreshedEnrolls);

      await rewardUserXP(user.id, 50, "Gifted course to a friend!");
      await refreshUser();

      showFeedback('success', `Successfully transferred the slot! An enrollment has been gifted to ${transferFriendEmail}.`);
      setTransferFriendEmail('');
    } catch (err) {
      console.error("Course transfer failed:", err);
      showFeedback('error', 'Course transfer failed. Please try again.');
    }
  };

  const showFeedback = (type, text) => {
    setFeedbackMsg({ type, text });
    setTimeout(() => setFeedbackMsg({ type: '', text: '' }), 5000);
  };

  return (
    <div className="space-y-16">
      
      {/* 1. Page Header */}
      <div className="space-y-4">
        <h1 className="text-3xl sm:text-5xl font-black font-orbitron text-white tracking-wide">
          LUCKY CYBER GIVEAWAYS
        </h1>
        <p className="text-sm text-gray-400 font-medium max-w-2xl">
          Participate in free premium bootcamps giveaways. Complete tasks below to lock your entry, or manage your active student seats using course swapping & gifting tags.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT COLUMN: active Gleam Giveaway Card */}
        <div className="lg:col-span-2 space-y-8">
          {giveaway ? (
            <div className="relative p-6 sm:p-10 rounded-2xl glassmorphism border border-brand-cyan/20 overflow-hidden space-y-8 flex flex-col justify-between min-h-[450px]">
              
              {/* Decorative elements */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-brand-cyan/5 rounded-full blur-3xl pointer-events-none"></div>
              <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-brand-purple/5 rounded-full blur-3xl pointer-events-none"></div>

              {/* Top Meta info */}
              <div className="space-y-4 relative z-10">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-brand-cyan/15 border border-brand-cyan/35 text-[10px] text-brand-cyan font-mono font-bold uppercase tracking-widest animate-pulse">
                  <Sparkles size={12} /> OFFICIAL GLEAM CAMPAIGN
                </span>
                <h2 className="text-2xl sm:text-4xl font-black font-orbitron text-white leading-tight">
                  TECHWORSH SKILL BOOTCAMP GIVEAWAY
                </h2>
                <p className="text-xs text-gray-400 leading-relaxed max-w-xl">
                  We are hosting our official course seat giveaway exclusively on Gleam! Click the gateway button below to open the campaign portal, complete official actions (Discord, Twitter/X, and YouTube), and lock your premium entry.
                </p>
              </div>

              {/* Countdown Closes */}
              <div className="p-5 rounded-xl bg-black/50 border border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 relative z-10">
                <div className="flex items-center gap-3 text-xs text-gray-300">
                  <Clock size={20} className="text-brand-pink animate-pulse" />
                  <div>
                    <div className="font-bold font-orbitron">Gleam Campaign Ending Soon</div>
                    <div className="text-[10px] text-gray-500">Ensure all social tasks are verified to win.</div>
                  </div>
                </div>
                <div className="flex gap-3 font-mono text-base font-bold bg-white/[0.03] border border-white/5 py-2 px-4 rounded-lg">
                  <span className="text-brand-cyan">{timeLeft.hours} Hours</span>
                  <span className="text-brand-purple">{timeLeft.minutes} Mins</span>
                  <span className="text-brand-pink">{timeLeft.seconds} Secs</span>
                </div>
              </div>

              {/* Massive Neon Cyber Launch Button */}
              <div className="space-y-4 relative z-10 pt-4">
                <a 
                  href="https://gleam.io/08DS5/techworsh-skill-bootcamp" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="w-full py-4 rounded-xl font-black font-orbitron text-sm uppercase tracking-wider text-black text-center flex items-center justify-center gap-3 cursor-pointer bg-gradient-to-r from-brand-cyan via-brand-purple to-brand-pink hover:opacity-90 hover:scale-[1.01] transition-all shadow-[0_0_30px_rgba(0,242,254,0.3)] animate-pulse"
                >
                  🚀 ENTER OFFICIAL GLEAM.IO CAMPAIGN <ArrowRight size={18} />
                </a>
                
                <div className="flex items-center justify-center gap-6 text-[10px] text-gray-500 font-mono">
                  <span>🔒 SECURE VERIFICATION</span>
                  <span>•</span>
                  <span>⚡ INSTANT ENTRIES</span>
                  <span>•</span>
                  <span>🎁 5 LUCKY WINNERS</span>
                </div>
              </div>

              {/* Mini Embed Info footer */}
              <div className="pt-6 border-t border-white/5 text-[10px] text-gray-500 leading-relaxed relative z-10">
                <strong>Raffle Terms & Rules:</strong> Successful entry requires complete verification of actions. Winner drawing is conducted by the TechWorsh Admin board via live raffle spinner. Winners receive premium course seat activation keys immediately.
              </div>

            </div>
          ) : (
            <div className="p-12 text-center rounded-2xl glassmorphism border border-white/5 space-y-2">
              <Gift size={40} className="text-gray-600 mx-auto animate-pulse" />
              <h3 className="font-bold text-white text-base font-orbitron">No Active Giveaways</h3>
              <p className="text-xs text-gray-500">Subscribe to our newsletter to receive notification on new raffle entries.</p>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Gifting and Exchange Controls */}
        <div className="lg:col-span-1 space-y-8">
          
          {/* Feedbacks message */}
          {feedbackMsg.text && (
            <div className={`p-4 rounded-xl text-xs font-bold border ${
              feedbackMsg.type === 'success' 
                ? 'bg-green-500/10 border-green-500/30 text-green-400' 
                : 'bg-red-500/10 border-red-500/30 text-red-400'
            }`}>
              {feedbackMsg.text}
            </div>
          )}

          {/* 1. Course Swap / Exchange options */}
          <div className="p-6 rounded-2xl glassmorphism border border-white/5 space-y-4">
            <h3 className="text-sm font-bold font-orbitron text-white uppercase flex items-center gap-2">
              <Award size={16} className="text-brand-purple" />
              Course Exchange
            </h3>
            <p className="text-[10px] text-gray-400 leading-relaxed">
              Enrolled in a bootcamp by mistake? Swap it instantly for any other course in the TechWorsh directory.
            </p>

            {user ? (
              userEnrollments.length > 0 ? (
                <form onSubmit={executeCourseExchange} className="space-y-3">
                  {/* Origin */}
                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-500 font-bold uppercase">Exchange My Course:</label>
                    <select
                      value={selectedExchangeCourse}
                      onChange={(e) => setSelectedExchangeCourse(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-xs text-gray-300 focus:outline-none"
                    >
                      <option value="">-- Choose Course --</option>
                      {userEnrollments.map((en) => {
                        const c = allCourses.find(item => item.id === en.course_id);
                        return c ? <option key={c.id} value={c.id}>{c.title}</option> : null;
                      })}
                    </select>
                  </div>

                  {/* Target */}
                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-500 font-bold uppercase">Target Course:</label>
                    <select
                      value={selectedTargetCourse}
                      onChange={(e) => setSelectedTargetCourse(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-xs text-gray-300 focus:outline-none"
                    >
                      <option value="">-- Choose Course --</option>
                      {allCourses.map((c) => {
                        // Skip courses user already enrolled in
                        const isEnrolled = userEnrollments.some(en => en.course_id === c.id);
                        return !isEnrolled ? <option key={c.id} value={c.id}>{c.title}</option> : null;
                      })}
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2 rounded-lg text-xs font-bold font-orbitron uppercase tracking-wider glow-btn-purple text-white flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    Swap Seat
                  </button>
                </form>
              ) : (
                <p className="text-[10px] text-gray-500">You must be enrolled in at least one course to perform exchanges.</p>
              )
            ) : (
              <p className="text-[10px] text-gray-500">Sign in to unlock interactive course swaps.</p>
            )}
          </div>

          {/* 2. Transfer / Gift Course to Friend */}
          <div className="p-6 rounded-2xl glassmorphism border border-white/5 space-y-4">
            <h3 className="text-sm font-bold font-orbitron text-white uppercase flex items-center gap-2">
              <UserPlus size={16} className="text-brand-cyan" />
              Gift to Friend
            </h3>
            <p className="text-[10px] text-gray-400 leading-relaxed">
              Won a bootcamp slot in a giveaway or want to share? Gift your course enrollment to a fellow diploma student.
            </p>

            {user ? (
              userEnrollments.length > 0 ? (
                <form onSubmit={executeCourseTransfer} className="space-y-3">
                  
                  {/* Select Course */}
                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-500 font-bold uppercase">Gift Course:</label>
                    <select
                      value={transferCourseId}
                      onChange={(e) => setTransferCourseId(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-xs text-gray-300 focus:outline-none"
                    >
                      <option value="">-- Choose Course --</option>
                      {userEnrollments.map((en) => {
                        const c = allCourses.find(item => item.id === en.course_id);
                        return c ? <option key={c.id} value={c.id}>{c.title}</option> : null;
                      })}
                    </select>
                  </div>

                  {/* Friend Email */}
                  <div className="space-y-1">
                    <label className="text-[10px] text-gray-500 font-bold uppercase">Friend's Email Address:</label>
                    <input
                      type="email"
                      placeholder="friend@gmail.com"
                      value={transferFriendEmail}
                      onChange={(e) => setTransferFriendEmail(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-brand-cyan/50"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2 rounded-lg text-xs font-bold font-orbitron uppercase tracking-wider glow-btn-cyan text-black flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    Transfer Slot
                  </button>
                </form>
              ) : (
                <p className="text-[10px] text-gray-500">You must be enrolled in at least one course to transfer slots.</p>
              )
            ) : (
              <p className="text-[10px] text-gray-500">Sign in to unlock interactive gifting.</p>
            )}
          </div>

        </div>

      </div>
    </div>
  );
};
