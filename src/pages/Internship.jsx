import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getUserInternship } from '../services/internshipService';
import { 
  GraduationCap, Send, CheckCircle2, AlertCircle, 
  Globe, MessageSquare, Users, Cpu, ArrowUpRight, Award, Trophy 
} from 'lucide-react';
import { FaGithub } from 'react-icons/fa6';
import { motion, AnimatePresence } from 'framer-motion';

export const Internship = () => {
  const navigate = useNavigate();
  const { user, submitInternship, startNewInternship, promoteInternship, refreshUser } = useAuth();
  
  const [internship, setInternship] = useState(null);
  const [githubUrl, setGithubUrl] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  
  // Submission Feedbacks
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState(false);

  // Group Collaborative Chat Board
  const [chatInput, setChatInput] = useState('');
  const [groupMessages, setGroupMessages] = useState([
    { name: "Kiran Dev", text: "Hey team! I completed the responsive grids for the sidebar. Uploading the pull request today.", time: "10:15 AM" },
    { name: "Divya ECE", text: "Nice work Kiran! I am wrapping up the local state context hooks so we can bind the dashboard views.", time: "11:20 AM" },
    { name: "Siva Naik M (Mentor)", text: "Fantastic speed folks. Ensure the tailwind classes follow clean margin practices.", time: "12:00 PM" }
  ]);

  useEffect(() => {
    const loadInternship = async () => {
      if (user) {
        const intern = await getUserInternship(user.id);
        setInternship(intern);
      }
    };
    loadInternship();
  }, [user]);

  const handleStartInternship = async (level) => {
    if (!user) {
      navigate('/dashboard');
      return;
    }
    const res = await startNewInternship(level);
    setInternship(res);
  };

  const handleSubmitProject = async (e) => {
    e.preventDefault();
    if (!githubUrl || !liveUrl) {
      setSubmitError('Both Github and Live links are required.');
      return;
    }
    setSubmitError('');
    
    await submitInternship(githubUrl, liveUrl);
    setSubmitSuccess(true);
    setGithubUrl('');
    setLiveUrl('');
    
    // Refresh local state
    const intern = await db.getUserInternship(user.id);
    setInternship(intern);
    setTimeout(() => setSubmitSuccess(false), 5000);
  };

  const handlePromote = async () => {
    await promoteInternship();
    const intern = await db.getUserInternship(user.id);
    setInternship(intern);
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const newMsg = {
      name: user.name || "Student",
      text: chatInput,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setGroupMessages(prev => [...prev, newMsg]);
    setChatInput('');
    await db.rewardUserXP(user.id, 5, "Shared in team chat");
    await refreshUser();

    // Mock mentor quick response
    setTimeout(() => {
      setGroupMessages(prev => [
        ...prev,
        { name: "Siva Naik M (Mentor)", text: "Excellent point! Keep iterating on these responsive layouts.", time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
      ]);
    }, 1500);
  };

  return (
    <div className="space-y-12">
      {/* Header */}
      <div className="space-y-4">
        <h1 className="text-3xl sm:text-5xl font-black font-orbitron text-white tracking-wide">
          VIRTUAL INTERNSHIP OFFICE
        </h1>
        <p className="text-sm text-gray-400 font-medium max-w-2xl">
          Advance through Beginner, Intermediate, and Advanced virtual job tiers. Complete real-world coding deliverables, collaborate with your student squad, and unlock verified Completion Letters.
        </p>
      </div>

      <AnimatePresence mode="wait">
        
        {/* ========================================================
            SCENARIO 1: STUDENT IS NOT REGISTERED IN INTERNSHIP YET
            ======================================================== */}
        {!internship ? (
          <motion.div 
            key="unregistered"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
          >
            {[
              { 
                level: 'beginner', 
                title: 'Beginner Tier: UI/UX Engineer', 
                badge: 'Bronze Intern',
                req: 'Open to All Enrolled Students',
                desc: 'Build pixel-perfect, interactive responsive layouts using Tailwind, Framer Motion, and CSS grids.',
                color: 'border-brand-cyan/20 text-brand-cyan'
              },
              { 
                level: 'intermediate', 
                title: 'Intermediate Tier: Frontend Dev', 
                badge: 'Silver Intern',
                req: 'Requires Beginner Certification',
                desc: 'Construct interactive dashboards handling complex local state, filters, and dynamic progress bars.',
                color: 'border-brand-purple/20 text-brand-purple'
              },
              { 
                level: 'advanced', 
                title: 'Advanced Tier: Fullstack Ninja', 
                badge: 'Fullstack Ninja',
                req: 'Requires Intermediate Certification',
                desc: 'Architect a complete relational database client with full Supabase Auth, PostgreSQL security grids.',
                color: 'border-brand-pink/20 text-brand-pink'
              }
            ].map((tier) => (
              <div 
                key={tier.level}
                className="p-6 rounded-2xl glassmorphism border border-white/5 flex flex-col justify-between space-y-6"
              >
                <div className="space-y-3">
                  <span className={`inline-block px-2.5 py-0.5 rounded bg-white/5 border text-[9px] font-bold uppercase tracking-widest font-mono ${tier.color}`}>
                    {tier.badge}
                  </span>
                  <h3 className="text-base font-bold font-orbitron text-white leading-tight">{tier.title}</h3>
                  <p className="text-xs text-gray-500">{tier.req}</p>
                  <p className="text-xs text-gray-400 leading-relaxed">{tier.desc}</p>
                </div>
                
                <button
                  onClick={() => handleStartInternship(tier.level)}
                  className={`w-full py-2.5 rounded-lg text-xs font-bold font-orbitron uppercase tracking-wider cursor-pointer ${
                    tier.level === 'beginner' 
                      ? 'glow-btn-cyan text-black' 
                      : 'bg-white/5 border border-white/10 text-gray-500 cursor-not-allowed'
                  }`}
                  disabled={tier.level !== 'beginner'}
                >
                  {tier.level === 'beginner' ? 'Start Internship' : 'LOCKED'}
                </button>
              </div>
            ))}
          </motion.div>
        ) : (
          
          // ========================================================
          // SCENARIO 2: ACTIVE INTERNSHIP PANEL
          // ========================================================
          <motion.div 
            key="active-office"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-8"
          >
            {/* Left Col: active Task, Submissions and feedback */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* active Task Card */}
              <div className="p-6 rounded-2xl glassmorphism border border-brand-cyan/20 relative overflow-hidden space-y-4">
                <div className="absolute top-0 right-0 p-4 opacity-5">
                  <Cpu size={150} className="text-brand-cyan" />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded bg-brand-cyan/15 border border-brand-cyan/35 text-[9px] text-brand-cyan font-mono font-bold uppercase tracking-widest animate-pulse">
                    ⚡ CURRENT TARGET: LEVEL {internship.level.toUpperCase()}
                  </span>
                  <span className="text-xs font-mono font-bold text-gray-400">
                    Status: <span className="text-yellow-400">{internship.status.replace('_', ' ').toUpperCase()}</span>
                  </span>
                </div>

                <h2 className="text-lg sm:text-xl font-bold font-orbitron text-white leading-tight">
                  {internship.taskTitle}
                </h2>
                
                <p className="text-xs text-gray-400 leading-relaxed">
                  {internship.taskDescription}
                </p>

                {/* Promotion trigger if completed */}
                {internship.status === 'completed' && internship.level !== 'advanced' && (
                  <div className="p-4 rounded-xl bg-green-500/10 border border-green-500/30 space-y-3">
                    <p className="text-xs text-green-400 font-bold">✓ Project Approved! You have unlocked promotion to the next tier.</p>
                    <button 
                      onClick={handlePromote}
                      className="px-4 py-2 rounded text-xs font-bold font-orbitron uppercase tracking-wider glow-btn-cyan text-black"
                    >
                      Promote Level
                    </button>
                  </div>
                )}

                {internship.status === 'completed' && internship.level === 'advanced' && (
                  <div className="p-4 rounded-xl bg-yellow-500/10 border border-yellow-500/30 text-yellow-400 text-xs font-bold flex items-center gap-2">
                    <Trophy size={18} />
                    <span>CONGRATULATIONS! You completed all advanced virtual levels and secured your verified completion letter. Check the Admin panel or download below!</span>
                  </div>
                )}
              </div>

              {/* Submission forms */}
              {['active', 'needs_work'].includes(internship.status) && (
                <div className="p-6 rounded-2xl glassmorphism border border-white/5 space-y-6">
                  <h3 className="text-xs font-bold font-orbitron text-white uppercase tracking-wider">
                    SUBMIT DELIVERABLES
                  </h3>

                  <form onSubmit={handleSubmitProject} className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-gray-400 uppercase flex items-center gap-1"><FaGithub size={12} /> GitHub Repository URL:</label>
                      <input 
                        type="url"
                        placeholder="https://github.com/saikumar-tech/responsive-landing"
                        required
                        value={githubUrl}
                        onChange={(e) => setGithubUrl(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-brand-cyan/50"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] font-bold text-gray-400 uppercase flex items-center gap-1"><Globe size={12} /> Live Preview URL:</label>
                      <input 
                        type="url"
                        placeholder="https://responsive-landing-demo.vercel.app"
                        required
                        value={liveUrl}
                        onChange={(e) => setLiveUrl(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-black/40 border border-white/10 text-xs text-white placeholder-gray-600 focus:outline-none focus:border-brand-cyan/50"
                      />
                    </div>

                    {submitError && <p className="text-[10px] font-bold text-red-400">{submitError}</p>}
                    {submitSuccess && <p className="text-[10px] font-bold text-green-400">✓ Deliverables submitted! Status is updated to Pending Approval.</p>}

                    <button 
                      type="submit"
                      className="px-6 py-2.5 rounded-lg text-xs font-bold font-orbitron uppercase tracking-wider glow-btn-cyan text-black flex items-center gap-1 cursor-pointer"
                    >
                      <Send size={12} /> Submit Project
                    </button>
                  </form>
                </div>
              )}

              {/* Submissions Log & Feedback Box */}
              {internship.submissions?.length > 0 && (
                <div className="p-6 rounded-2xl glassmorphism border border-white/5 space-y-4">
                  <h3 className="text-xs font-bold font-orbitron text-white uppercase tracking-wider">SUBMISSIONS LEDGER</h3>
                  
                  <div className="space-y-3">
                    {internship.submissions.map((sub, idx) => (
                      <div key={idx} className="p-4 rounded-xl bg-black/40 border border-white/5 space-y-3 text-left">
                        <div className="flex justify-between text-[10px] font-bold uppercase">
                          <span className="text-gray-500 font-mono">{new Date(sub.submitted_at).toLocaleDateString()}</span>
                          <span className={
                            sub.status === 'approved' 
                              ? 'text-green-400' 
                              : sub.status === 'pending' 
                              ? 'text-yellow-400 animate-pulse' 
                              : 'text-red-400'
                          }>
                            {sub.status.toUpperCase()}
                          </span>
                        </div>

                        <div className="flex gap-4 text-xs font-medium text-brand-cyan">
                          <a href={sub.github_url} target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:underline"><FaGithub size={12} /> Github Repository</a>
                          <a href={sub.live_url} target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:underline"><Globe size={12} /> Live Preview</a>
                        </div>

                        {sub.feedback && (
                          <div className="p-3 rounded bg-white/5 border border-white/5 text-[10px] leading-relaxed text-gray-300 whitespace-pre-line">
                            <strong className="text-brand-purple">Mentor Feedback:</strong> <br />
                            {sub.feedback}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>

            {/* Right Col: Team squad Chat Room */}
            <div className="lg:col-span-1 space-y-6">
              
              {/* Squad card */}
              <div className="p-6 rounded-2xl glassmorphism border border-white/5 space-y-4">
                <h3 className="text-sm font-bold font-orbitron text-white uppercase flex items-center gap-2">
                  <Users size={16} className="text-brand-purple" />
                  My Sprint Squad
                </h3>
                <p className="text-[10px] text-gray-400 leading-relaxed">
                  You are grouped in Squad Delta-9 with diploma students from JNTU, IIT Madras and ECE mentors.
                </p>

                <div className="space-y-3 pt-2">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                    <span className="text-gray-300 font-semibold">Kiran Dev</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                    <span className="text-gray-300 font-semibold">Divya ECE</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="w-2 h-2 rounded-full bg-gray-600"></span>
                    <span className="text-gray-500 font-semibold">Sandeep Reddy</span>
                  </div>
                </div>
              </div>

              {/* Chat room */}
              <div className="p-6 rounded-2xl glassmorphism border border-white/5 space-y-4">
                <h3 className="text-sm font-bold font-orbitron text-white uppercase flex items-center gap-2">
                  <MessageSquare size={16} className="text-brand-cyan" />
                  Collaboration
                </h3>

                {/* Chats container */}
                <div className="h-60 overflow-y-auto space-y-3 pr-1 text-[10px]">
                  {groupMessages.map((msg, idx) => {
                    const isMentor = msg.name.toLowerCase().includes('mentor');
                    return (
                      <div key={idx} className="space-y-0.5">
                        <div className="flex justify-between text-[8px] font-bold text-gray-500">
                          <span className={isMentor ? 'text-brand-pink font-bold' : ''}>{msg.name}</span>
                          <span>{msg.time}</span>
                        </div>
                        <div className={`p-2 rounded-lg leading-relaxed ${
                          isMentor 
                            ? 'bg-brand-pink/10 border border-brand-pink/20 text-gray-300' 
                            : 'bg-white/5 border border-white/5 text-gray-200'
                        }`}>
                          {msg.text}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Input form */}
                <form onSubmit={handleSendMessage} className="flex gap-1.5 pt-2">
                  <input 
                    type="text"
                    placeholder="Ask squad..."
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    className="flex-grow px-2 py-1.5 rounded bg-black/40 border border-white/10 text-xs text-white placeholder-gray-600 focus:outline-none"
                  />
                  <button 
                    type="submit"
                    className="p-1.5 rounded glow-btn-cyan text-black cursor-pointer"
                  >
                    <Send size={12} />
                  </button>
                </form>

              </div>
            </div>

          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
};
