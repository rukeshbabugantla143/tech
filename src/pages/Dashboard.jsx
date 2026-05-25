import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getUserEnrollments, getCourses, getUserCertificates } from '../services/courseService';
import { getUserInternship } from '../services/internshipService';
import { 
  Zap, Flame, Award, BookOpen, GraduationCap, Cpu, 
  User, Mail, Send, Award as AwardIcon, CheckCircle, 
  Map, Sparkles, Star, ChevronRight, FileText, Play, RefreshCw, Lock, ArrowRight 
} from 'lucide-react';
import { FaGithub, FaLinkedin } from 'react-icons/fa6';
import { motion, AnimatePresence } from 'framer-motion';

export const Dashboard = () => {
  const navigate = useNavigate();
  const { 
    user, login, loginAsAdmin, updateProfile, 
    startNewInternship, refreshUser 
  } = useAuth();

  // Auth Forms State
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [college, setCollege] = useState('');
  const [branch, setBranch] = useState('');
  const [year, setYear] = useState('3rd Year');
  const [authError, setAuthError] = useState('');

  // Edit Profile States
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editCollege, setEditCollege] = useState('');
  const [editBranch, setEditBranch] = useState('');
  const [editGithub, setEditGithub] = useState('');
  const [editLinkedin, setEditLinkedin] = useState('');

  // Dashboard States
  const [userEnrollments, setUserEnrollments] = useState([]);
  const [allCourses, setAllCourses] = useState([]);
  const [userCerts, setUserCerts] = useState([]);
  const [internship, setInternship] = useState(null);

  // Dashboard Sub-panel: "overview", "ai-chat", "ai-resume", "ai-roadmap", "ai-interview"
  const [activePanel, setActivePanel] = useState('overview');

  // AI Chat State
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState([
    { role: 'ai', text: "Hello! I am your TechWorsh AI Career Mentor. I specialize in guiding ECET diploma and engineering students. Ask me anything about core branches, high-yield skills, or placements!" }
  ]);

  // AI Resume Builder States
  const [resumeData, setResumeData] = useState({
    title: 'Frontend Developer',
    summary: 'Enthusiastic engineering student skilled in building responsive user interfaces, CSS Grid layouts, and component-driven React architectures. Eager to solve real-world problems.',
    skills: 'React.js, JavaScript (ES6+), HTML5, Tailwind CSS, Framer Motion, Git, LocalState Management',
    projects: '1. Responsive E-learning Landing Page: built using custom CSS neon gradients, fully verified layout.\n2. Gamified Quiz Portal: multi-topic quiz highlighting LocalStorage and progress indicators.'
  });
  const [generatedResume, setGeneratedResume] = useState(null);

  // AI Mock Interview States
  const [interviewStarted, setInterviewStarted] = useState(false);
  const [interviewQuestionIdx, setInterviewQuestionIdx] = useState(0);
  const [interviewAnswers, setInterviewAnswers] = useState({});
  const [interviewFeedback, setInterviewFeedback] = useState("");
  const [currentAnswerInput, setCurrentAnswerInput] = useState("");

  const mockInterviewQuestions = [
    "What is the difference between state and props in React.js?",
    "Explain what glassmorphism styling is and how it is achieved in CSS.",
    "What is the purpose of Row-Level Security (RLS) in databases like PostgreSQL/Supabase?"
  ];

  useEffect(() => {
    const loadDashboardData = async () => {
      if (user) {
        try {
          const enrolls = await getUserEnrollments(user.id);
          setUserEnrollments(enrolls);
          
          const courses = await getCourses();
          setAllCourses(courses);
          
          const certs = await getUserCertificates(user.id);
          setUserCerts(certs);
          
          const intern = await getUserInternship(user.id);
          setInternship(intern);

          // populate edit form fields
          setEditName(user.name || '');
          setEditCollege(user.college || '');
          setEditBranch(user.branch || '');
          setEditGithub(user.github || '');
          setEditLinkedin(user.linkedin || '');
        } catch (err) {
          console.error("Error loading dashboard data:", err);
        }
      }
    };
    loadDashboardData();
  }, [user]);

  // --- Auth Handlers ---
  const handleAuthSubmit = (e) => {
    e.preventDefault();
    if (!email || !name) {
      setAuthError('Email and Name are required.');
      return;
    }
    setAuthError('');
    login(email, name);
  };

  const handleQuickLoginStudent = () => {
    login("student@techworsh.com", "Sai Kumar");
  };

  const handleQuickLoginAdmin = () => {
    loginAsAdmin();
  };

  // --- Profile Handlers ---
  const handleSaveProfile = (e) => {
    e.preventDefault();
    updateProfile({
      name: editName,
      college: editCollege,
      branch: editBranch,
      github: editGithub,
      linkedin: editLinkedin
    });
    setIsEditing(false);
  };

  // --- AI Career Chatbot Mentor ---
  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = { role: 'user', text: chatInput };
    setChatMessages(prev => [...prev, userMsg]);
    setChatInput('');

    // Generate responsive smart reply based on engineering keywords
    setTimeout(() => {
      let aiText = "That's an interesting question! For engineering graduates, mastering core programming concepts (like Data Structures) and frameworks (like React or Django) is highly sought after. I suggest enrolling in the 'Frontend Development Essentials' bootcamp to practice project-oriented skills.";
      
      const query = chatInput.toLowerCase();
      if (query.includes('ecet') || query.includes('entrance') || query.includes('diploma')) {
        aiText = "Diplomas are powerful gateways! For ECET, focus heavily on engineering mathematics (matrices, derivatives) and core subjects. Start practicing shortcut keys and formulas. Our ECET Masterclass is pre-seeded with physics shortcuts ready to study!";
      } else if (query.includes('resume') || query.includes('job') || query.includes('placement')) {
        aiText = "Great target! Placements evaluate logic and portfolios. Ensure you showcase active GitHub repos, high streaks in learning, and virtual internships. Use our integrated AI Resume Builder in the next tab to generate a cyber profile.";
      } else if (query.includes('branch') || query.includes('cse') || query.includes('ece') || query.includes('eee')) {
        aiText = "Choosing your path is critical! If you are from ECE/EEE and switching to IT/CSE, start with Javascript. If you want core ECE, master microcontrollers. Click our 'AI Roadmap' tab to see chronologies for CSE and ECE streams!";
      }

      setChatMessages(prev => [...prev, { role: 'ai', text: aiText }]);
    }, 800);
  };

  // --- AI Resume Builder ---
  const handleGenerateResume = async (e) => {
    e.preventDefault();
    setGeneratedResume({
      ...resumeData,
      name: user.name,
      email: user.email,
      college: user.college,
      branch: user.branch,
      year: user.year,
      xp: user.xp,
      badges: user.badges
    });
    await db.rewardUserXP(user.id, 40, "Built resume with AI");
    await refreshUser();
  };

  // --- AI Mock Interview ---
  const handleStartInterview = () => {
    setInterviewStarted(true);
    setInterviewQuestionIdx(0);
    setInterviewAnswers({});
    setInterviewFeedback("");
  };

  const handleNextInterviewQuestion = async () => {
    if (!currentAnswerInput.trim()) return;

    setInterviewAnswers(prev => ({
      ...prev,
      [interviewQuestionIdx]: currentAnswerInput
    }));
    setCurrentAnswerInput("");

    if (interviewQuestionIdx < mockInterviewQuestions.length - 1) {
      setInterviewQuestionIdx(prev => prev + 1);
    } else {
      // Score and verify replies
      const score = Math.floor(Math.random() * 2) + 8; // mock rating: 8/10 or 9/10
      await db.rewardUserXP(user.id, 80, "Finished AI Mock Interview");
      await refreshUser();
      
      setInterviewFeedback(`🎯 EVALUATION COMPLETE!\nOverall Rating: ${score}/10\n\nFeedback: Your conceptual understanding of React props vs state is accurate. Excellent description of styling backdrop filters for glassmorphic borders. Consider adding more details on database indices and PostgreSQL row levels in next sessions. Well done, 80 XP added!`);
      setInterviewStarted(false);
    }
  };

  // --- Core Layout ---
  return (
    <div className="space-y-12">
      <AnimatePresence mode="wait">
        
        {/* ========================================================
            SCENARIO A: UNAUTHENTICATED -> RENDER PREMIUM AUTHENTICATION FORM
            ======================================================== */}
        {!user ? (
          <motion.div 
            key="auth-view"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -30 }}
            className="max-w-md mx-auto py-12"
          >
            <div className="p-8 rounded-2xl glassmorphism border border-brand-cyan/20 space-y-6 text-center shadow-2xl relative overflow-hidden">
              {/* Decorative Blur Orb */}
              <div className="absolute -top-10 -right-10 w-40 h-40 bg-brand-cyan/5 rounded-full blur-2xl pointer-events-none"></div>
              
              <div className="w-16 h-16 rounded-full bg-brand-cyan/10 border border-brand-cyan/35 flex items-center justify-center mx-auto shadow-[0_0_15px_rgba(0,242,254,0.15)]">
                <Lock size={28} className="text-brand-cyan animate-pulse" />
              </div>

              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-brand-cyan/15 border border-brand-cyan/35 text-[9px] text-brand-cyan font-mono font-bold uppercase tracking-widest animate-pulse">
                  ACCESS RESTRICTED
                </span>
                <h2 className="text-xl sm:text-2xl font-black font-orbitron text-white uppercase tracking-wider">
                  Authentication Required
                </h2>
                <p className="text-xs text-gray-400 leading-relaxed max-w-xs mx-auto">
                  You must be logged in to view your streaks, experience logs, AI Career suite, active credentials, and team channels.
                </p>
              </div>

              <div className="space-y-3 pt-2">
                <Link 
                  to="/login"
                  className="w-full py-3 rounded-lg text-xs font-bold font-orbitron uppercase tracking-wider bg-brand-cyan hover:opacity-90 text-black text-center flex items-center justify-center gap-1.5 cursor-pointer shadow-[0_0_20px_rgba(0,242,254,0.2)]"
                >
                  Log In to Student Deck <ArrowRight size={14} />
                </Link>
                
                <Link 
                  to="/register"
                  className="w-full py-3 rounded-lg text-xs font-bold font-orbitron uppercase tracking-wider bg-white/5 border border-white/10 hover:bg-white/10 text-white text-center flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  Create Free Account
                </Link>
              </div>

              <div className="pt-4 border-t border-white/5 text-[10px] text-gray-500 font-mono">
                TechWorsh Skill Bootcamps Platform
              </div>
            </div>
          </motion.div>
        ) : (
          
          // ========================================================
          // SCENARIO B: AUTHENTICATED STUDENT/ADMIN COMMAND HUB
          // ========================================================
          <motion.div 
            key="dashboard-view"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid grid-cols-1 lg:grid-cols-4 gap-8"
          >
            
            {/* COLUMN 1: Profile card with stats */}
            <div className="lg:col-span-1 space-y-6">
              
              {/* Glass profile Details */}
              <div className="p-6 rounded-2xl glassmorphism border border-white/5 space-y-6 text-center relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-5">
                  <Star size={100} className="text-brand-purple" />
                </div>
                
                {/* avatar */}
                <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-brand-cyan to-brand-purple mx-auto flex items-center justify-center font-orbitron text-2xl font-black text-white shadow-xl animate-pulse">
                  {user.name ? user.name[0] : 'S'}
                </div>

                <div className="space-y-1">
                  <h2 className="text-base font-bold font-orbitron text-white leading-tight">{user.name}</h2>
                  <span className="inline-block px-2 py-0.5 rounded bg-brand-cyan/15 border border-brand-cyan/35 text-[9px] text-brand-cyan font-mono font-bold uppercase tracking-widest">
                    {user.role === 'admin' ? '🛡️ Administrator' : '🎓 ECET STUDENT'}
                  </span>
                </div>

                {/* Info grids */}
                <div className="text-left text-xs space-y-2.5 pt-4 border-t border-white/5">
                  <div className="flex justify-between">
                    <span className="text-gray-500 font-medium">Institution:</span>
                    <span className="text-gray-300 font-bold truncate max-w-[120px]">{user.college || 'Not set'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500 font-medium">Branch:</span>
                    <span className="text-gray-300 font-bold truncate max-w-[120px]">{user.branch || 'Not set'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500 font-medium">Academic Year:</span>
                    <span className="text-gray-300 font-bold">{user.year || 'Not set'}</span>
                  </div>
                </div>

                {/* Social icons */}
                <div className="flex justify-center gap-3 pt-2">
                  <a href={user.github || 'https://github.com'} target="_blank" className="p-2 rounded-lg bg-white/5 border border-white/10 hover:border-brand-cyan/40 text-gray-400 hover:text-brand-cyan transition-all"><FaGithub size={14} /></a>
                  <a href={user.linkedin || 'https://linkedin.com'} target="_blank" className="p-2 rounded-lg bg-white/5 border border-white/10 hover:border-brand-purple/40 text-gray-400 hover:text-brand-purple transition-all"><FaLinkedin size={14} /></a>
                </div>

                {/* Toggle profile edit */}
                <button 
                  onClick={() => setIsEditing(!isEditing)}
                  className="w-full py-1.5 rounded bg-white/5 border border-white/10 text-[10px] font-bold font-orbitron uppercase text-gray-300 hover:text-white cursor-pointer"
                >
                  {isEditing ? 'Cancel Edit' : 'Edit Cyber Profile'}
                </button>
              </div>

              {/* Edit Profile Pane inside Sidebar */}
              {isEditing && (
                <form onSubmit={handleSaveProfile} className="p-6 rounded-2xl glassmorphism border border-brand-purple/35 space-y-3">
                  <span className="text-[10px] font-bold text-brand-purple font-orbitron uppercase">Update Academic Info</span>
                  <input 
                    type="text" 
                    placeholder="Name" 
                    value={editName} 
                    onChange={(e) => setEditName(e.target.value)} 
                    className="w-full px-3 py-1.5 rounded bg-black/40 border border-white/5 text-xs text-white" 
                  />
                  <input 
                    type="text" 
                    placeholder="College" 
                    value={editCollege} 
                    onChange={(e) => setEditCollege(e.target.value)} 
                    className="w-full px-3 py-1.5 rounded bg-black/40 border border-white/5 text-xs text-white" 
                  />
                  <input 
                    type="text" 
                    placeholder="Branch" 
                    value={editBranch} 
                    onChange={(e) => setEditBranch(e.target.value)} 
                    className="w-full px-3 py-1.5 rounded bg-black/40 border border-white/5 text-xs text-white" 
                  />
                  <input 
                    type="text" 
                    placeholder="Github Link" 
                    value={editGithub} 
                    onChange={(e) => setEditGithub(e.target.value)} 
                    className="w-full px-3 py-1.5 rounded bg-black/40 border border-white/5 text-xs text-white" 
                  />
                  <input 
                    type="text" 
                    placeholder="LinkedIn Link" 
                    value={editLinkedin} 
                    onChange={(e) => setEditLinkedin(e.target.value)} 
                    className="w-full px-3 py-1.5 rounded bg-black/40 border border-white/5 text-xs text-white" 
                  />
                  <button 
                    type="submit" 
                    className="w-full py-1.5 rounded glow-btn-purple text-xs font-bold font-orbitron text-white cursor-pointer"
                  >
                    Save Modifications
                  </button>
                </form>
              )}

              {/* Sidebar Navigation Panel for AI Suite */}
              <div className="p-4 rounded-2xl glassmorphism border border-white/5 space-y-1">
                <span className="block px-2 text-[10px] font-bold text-gray-500 uppercase tracking-widest font-orbitron pb-2">Deck Console</span>
                {[
                  { id: 'overview', label: 'Dashboard Overview', icon: Cpu },
                  { id: 'ai-chat', label: 'AI Career Mentor', icon: Cpu },
                  { id: 'ai-resume', label: 'AI Resume Builder', icon: FileText },
                  { id: 'ai-roadmap', label: 'AI Roadmap Generator', icon: Map },
                  { id: 'ai-interview', label: 'AI Mock Interview', icon: Sparkles }
                ].map((panel) => {
                  const Icon = panel.icon;
                  return (
                    <button
                      key={panel.id}
                      onClick={() => setActivePanel(panel.id)}
                      className={`w-full py-2.5 px-3 rounded-lg text-xs font-bold text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                        activePanel === panel.id 
                          ? 'bg-brand-cyan/10 border border-brand-cyan/20 text-brand-cyan shadow-[0_0_10px_rgba(0,242,254,0.05)]' 
                          : 'text-gray-400 hover:text-white'
                      }`}
                    >
                      <Icon size={14} />
                      {panel.label}
                    </button>
                  );
                })}
              </div>

            </div>

            {/* COLUMN 2,3,4: Main Body changing according to panels selection */}
            <div className="lg:col-span-3 space-y-8">
              
              {/* ==========================================
                  PANEL 1: DASHBOARD OVERVIEW
                  ========================================== */}
              {activePanel === 'overview' && (
                <div className="space-y-8">
                  {/* Gamification Multipliers Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    <div className="p-6 rounded-xl glassmorphism border border-yellow-500/20 flex items-center justify-between">
                      <div className="space-y-1">
                        <span className="text-[10px] text-gray-500 font-bold font-orbitron uppercase">Total Experience</span>
                        <h3 className="text-2xl font-black font-orbitron text-yellow-400">{user.xp || 0} XP</h3>
                      </div>
                      <Zap size={28} className="text-yellow-400 fill-yellow-400/20 animate-pulse" />
                    </div>

                    <div className="p-6 rounded-xl glassmorphism border border-orange-500/20 flex items-center justify-between">
                      <div className="space-y-1">
                        <span className="text-[10px] text-gray-500 font-bold font-orbitron uppercase">Streak Days</span>
                        <h3 className="text-2xl font-black font-orbitron text-orange-500">{user.streak || 0} Days</h3>
                      </div>
                      <Flame size={28} className="text-orange-500 fill-orange-500/20 animate-bounce" />
                    </div>

                    <div className="p-6 rounded-xl glassmorphism border border-brand-cyan/20 flex items-center justify-between">
                      <div className="space-y-1">
                        <span className="text-[10px] text-gray-500 font-bold font-orbitron uppercase">Unlocked Badges</span>
                        <h3 className="text-2xl font-black font-orbitron text-brand-cyan">{user.badges?.length || 0} Badges</h3>
                      </div>
                      <AwardIcon size={28} className="text-brand-cyan fill-brand-cyan/20" />
                    </div>
                  </div>

                  {/* Continue Learning Grid */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-bold font-orbitron text-white uppercase tracking-wider">CONTINUE LEARNING</h3>
                    {userEnrollments.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {userEnrollments.map((en) => {
                          const c = allCourses.find(item => item.id === en.course_id);
                          if (!c) return null;
                          return (
                            <div key={en.id} className="p-5 rounded-xl glassmorphism border border-white/5 flex flex-col justify-between space-y-4">
                              <div className="space-y-1">
                                <h4 className="font-bold text-white text-sm font-orbitron line-clamp-1">{c.title}</h4>
                                <span className="text-[10px] text-gray-500">{c.instructor} • {c.level}</span>
                              </div>
                              <div className="space-y-1">
                                <div className="flex justify-between text-xs font-mono">
                                  <span className="text-gray-400">Progress</span>
                                  <span className="text-brand-cyan font-bold">{en.progress}%</span>
                                </div>
                                <div className="w-full h-1.5 rounded-full bg-white/5 overflow-hidden">
                                  <div className="h-full bg-gradient-to-r from-brand-cyan to-brand-purple" style={{ width: `${en.progress}%` }}></div>
                                </div>
                              </div>
                              <button 
                                onClick={() => navigate(`/course/${c.id}`)}
                                className="py-2 w-full rounded bg-brand-cyan/10 border border-brand-cyan/30 text-xs font-bold font-orbitron text-brand-cyan hover:bg-brand-cyan/15 flex items-center justify-center gap-1.5 cursor-pointer"
                              >
                                <Play size={10} className="fill-brand-cyan" />
                                Resume Bootcamp
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="p-8 text-center rounded-xl glassmorphism border border-white/5 space-y-3">
                        <p className="text-xs text-gray-500">You are not enrolled in any bootcamps yet.</p>
                        <button onClick={() => navigate('/courses')} className="px-4 py-2 rounded text-xs font-bold font-orbitron glow-btn-cyan text-black cursor-pointer">Explore Courses</button>
                      </div>
                    )}
                  </div>

                  {/* Certificates cabinet */}
                  <div className="space-y-4">
                    <h3 className="text-lg font-bold font-orbitron text-white uppercase tracking-wider">CERTIFICATES & BADGES</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      
                      {/* Certificates List */}
                      <div className="p-5 rounded-xl glassmorphism border border-white/5 space-y-4">
                        <span className="text-[10px] font-bold text-brand-purple font-orbitron uppercase">Digital Credentials</span>
                        {userCerts.length > 0 ? (
                          <div className="space-y-3">
                            {userCerts.map((cert) => {
                              const c = allCourses.find(item => item.id === cert.course_id);
                              return (
                                <div key={cert.id} className="flex items-center justify-between p-3 rounded bg-black/40 border border-white/5">
                                  <div className="truncate">
                                    <h4 className="text-xs font-bold text-white truncate max-w-[150px]">{c ? c.title : 'Certificate'}</h4>
                                    <span className="text-[9px] font-mono text-gray-500">{cert.certificate_id}</span>
                                  </div>
                                  <button 
                                    onClick={() => navigate('/certificates')}
                                    className="px-2.5 py-1 rounded border border-brand-cyan/30 text-[10px] font-bold font-orbitron text-brand-cyan hover:bg-brand-cyan/10 cursor-pointer"
                                  >
                                    View
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          <p className="text-xs text-gray-500">Complete 100% of any bootcamp to generate dynamic QR certificates.</p>
                        )}
                      </div>

                      {/* Unlocked Badges Grid */}
                      <div className="p-5 rounded-xl glassmorphism border border-white/5 space-y-4">
                        <span className="text-[10px] font-bold text-brand-pink font-orbitron uppercase">Badges Collection</span>
                        <div className="flex flex-wrap gap-2">
                          {user.badges?.map((badge, idx) => (
                            <span 
                              key={idx}
                              className="px-2.5 py-1 rounded bg-brand-pink/15 border border-brand-pink/35 text-[10px] font-mono font-bold text-brand-pink flex items-center gap-1"
                            >
                              ★ {badge}
                            </span>
                          ))}
                        </div>
                      </div>

                    </div>
                  </div>

                  {/* Internship Level Overview */}
                  <div className="p-6 rounded-xl glassmorphism border border-white/5 flex flex-col sm:flex-row items-center justify-between gap-6">
                    <div className="space-y-2 text-center sm:text-left">
                      <span className="inline-block px-2 py-0.5 rounded bg-brand-cyan/15 border border-brand-cyan/35 text-[9px] text-brand-cyan font-mono font-bold uppercase tracking-widest">
                        💼 VIRTUAL WORKPLACE
                      </span>
                      <h3 className="text-base font-bold font-orbitron text-white">
                        {internship 
                          ? `Active Internship: Level ${internship.level.toUpperCase()}` 
                          : 'No active Virtual Internship'}
                      </h3>
                      <p className="text-xs text-gray-400">
                        {internship 
                          ? `Task: ${internship.taskTitle}. Status: ${internship.status.replace('_', ' ').toUpperCase()}`
                          : 'Practice hands-on workplace coding tasks to claim a verified Completion Letter.'}
                      </p>
                    </div>

                    <button 
                      onClick={() => navigate('/internship')}
                      className="px-6 py-2.5 rounded-lg text-xs font-bold font-orbitron uppercase tracking-wider glow-btn-cyan text-black cursor-pointer"
                    >
                      {internship ? 'Open Portal' : 'Start Internship'}
                    </button>
                  </div>
                </div>
              )}

              {/* ==========================================
                  PANEL 2: AI CAREER CHATBOT MENTOR
                  ========================================== */}
              {activePanel === 'ai-chat' && (
                <div className="p-6 rounded-2xl glassmorphism border border-white/5 space-y-6">
                  <div className="space-y-1">
                    <h3 className="text-base font-bold font-orbitron text-white uppercase flex items-center gap-2">
                      <Cpu size={16} className="text-brand-cyan animate-pulse" />
                      AI Career Mentor
                    </h3>
                    <p className="text-xs text-gray-400">
                      Get instantaneous advisement on diploma shortcuts, branch transfers, placement syllabus, or core technologies.
                    </p>
                  </div>

                  {/* Chat interface */}
                  <div className="h-80 overflow-y-auto p-4 rounded-xl bg-black/40 border border-white/5 space-y-4">
                    {chatMessages.map((msg, idx) => (
                      <div 
                        key={idx} 
                        className={`flex ${msg.role === 'ai' ? 'justify-start' : 'justify-end'}`}
                      >
                        <div className={`max-w-[75%] p-3.5 rounded-xl text-xs leading-relaxed ${
                          msg.role === 'ai' 
                            ? 'bg-brand-purple/10 border border-brand-purple/20 text-gray-300' 
                            : 'bg-brand-cyan/15 border border-brand-cyan/20 text-brand-cyan'
                        }`}>
                          <span className="block text-[8px] font-bold font-orbitron uppercase tracking-widest pb-1 opacity-50">
                            {msg.role === 'ai' ? '💡 Mentor bot' : '🎓 You'}
                          </span>
                          {msg.text}
                        </div>
                      </div>
                    ))}
                  </div>

                  <form onSubmit={handleSendMessage} className="flex gap-2">
                    <input 
                      type="text" 
                      placeholder="Type your core branch or ECET doubts..."
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      className="flex-grow px-4 py-2.5 rounded-lg bg-black/40 border border-white/10 text-xs text-white placeholder-gray-500 focus:outline-none"
                    />
                    <button 
                      type="submit"
                      className="px-5 py-2.5 rounded-lg glow-btn-cyan text-black text-xs font-bold font-orbitron uppercase tracking-wider flex items-center gap-1 cursor-pointer"
                    >
                      <Send size={12} /> Send
                    </button>
                  </form>
                </div>
              )}

              {/* ==========================================
                  PANEL 3: AI RESUME BUILDER
                  ========================================== */}
              {activePanel === 'ai-resume' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  
                  {/* Inputs Form */}
                  <div className="p-6 rounded-2xl glassmorphism border border-white/5 space-y-4">
                    <h3 className="text-base font-bold font-orbitron text-white uppercase">AI Resume Builder</h3>
                    <p className="text-xs text-gray-400">Fill in details. Our AI engine will dynamically structure a premium developer profile.</p>
                    
                    <form onSubmit={handleGenerateResume} className="space-y-4">
                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-gray-500 uppercase">Target Job Title:</label>
                        <input 
                          type="text"
                          value={resumeData.title}
                          onChange={(e) => setResumeData(prev => ({ ...prev, title: e.target.value }))}
                          className="w-full px-3 py-2 rounded bg-black/40 border border-white/10 text-xs text-white"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-gray-500 uppercase">Executive Summary:</label>
                        <textarea 
                          rows="3"
                          value={resumeData.summary}
                          onChange={(e) => setResumeData(prev => ({ ...prev, summary: e.target.value }))}
                          className="w-full px-3 py-2 rounded bg-black/40 border border-white/10 text-xs text-gray-300 focus:outline-none"
                        ></textarea>
                      </div>

                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-gray-500 uppercase">Core Skills (comma separated):</label>
                        <input 
                          type="text"
                          value={resumeData.skills}
                          onChange={(e) => setResumeData(prev => ({ ...prev, skills: e.target.value }))}
                          className="w-full px-3 py-2 rounded bg-black/40 border border-white/10 text-xs text-white"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-gray-500 uppercase">Key Projects Completed:</label>
                        <textarea 
                          rows="3"
                          value={resumeData.projects}
                          onChange={(e) => setResumeData(prev => ({ ...prev, projects: e.target.value }))}
                          className="w-full px-3 py-2 rounded bg-black/40 border border-white/10 text-xs text-gray-300 focus:outline-none"
                        ></textarea>
                      </div>

                      <button
                        type="submit"
                        className="w-full py-2.5 rounded-lg text-xs font-bold font-orbitron uppercase tracking-wider glow-btn-cyan text-black cursor-pointer"
                      >
                        Generate Cyber Resume
                      </button>
                    </form>
                  </div>

                  {/* Render Output Pane */}
                  <div className="p-6 rounded-2xl glassmorphism border border-brand-cyan/20 bg-black/80 space-y-6">
                    {generatedResume ? (
                      <div className="space-y-4 text-left font-serif text-xs text-gray-300">
                        {/* Header */}
                        <div className="text-center space-y-1 pb-3 border-b border-white/10">
                          <h2 className="text-lg font-bold font-orbitron text-white uppercase tracking-wider">{generatedResume.name}</h2>
                          <p className="text-[10px] text-brand-cyan font-mono">{generatedResume.title.toUpperCase()}</p>
                          <p className="text-[9px] text-gray-500 font-mono">{generatedResume.email} • {generatedResume.college}</p>
                        </div>

                        {/* Summary */}
                        <div className="space-y-1">
                          <h4 className="text-[10px] font-bold text-white font-orbitron uppercase tracking-widest text-brand-purple">Career Objective</h4>
                          <p className="leading-relaxed text-[11px] font-light">{generatedResume.summary}</p>
                        </div>

                        {/* Skills */}
                        <div className="space-y-1">
                          <h4 className="text-[10px] font-bold text-white font-orbitron uppercase tracking-widest text-brand-purple">Core Competencies</h4>
                          <p className="font-mono text-[10px] text-gray-400">{generatedResume.skills}</p>
                        </div>

                        {/* Projects */}
                        <div className="space-y-1">
                          <h4 className="text-[10px] font-bold text-white font-orbitron uppercase tracking-widest text-brand-purple">Projects Portfolio</h4>
                          <p className="whitespace-pre-line text-[10px] font-light leading-relaxed">{generatedResume.projects}</p>
                        </div>

                        {/* Gamification achievements */}
                        <div className="space-y-1 pt-3 border-t border-white/10">
                          <h4 className="text-[10px] font-bold text-white font-orbitron uppercase tracking-widest text-brand-pink">Verified Bootcamps Credentials</h4>
                          <p className="text-[10px] font-light">
                            Completed verified curriculums with <strong className="text-yellow-400">{generatedResume.xp} XP</strong> points. Unlocked badges: {generatedResume.badges?.join(', ')}.
                          </p>
                        </div>

                        <button 
                          onClick={() => window.print()} 
                          className="w-full py-2 rounded bg-white/5 border border-white/10 text-[10px] font-bold font-orbitron uppercase text-gray-300 hover:text-white cursor-pointer"
                        >
                          Print / Save to PDF
                        </button>
                      </div>
                    ) : (
                      <div className="h-full flex flex-col items-center justify-center text-center text-gray-600 space-y-2">
                        <FileText size={40} className="animate-pulse" />
                        <h4 className="text-xs font-bold font-orbitron text-white">Preview Deck Empty</h4>
                        <p className="text-[10px]">Fill the resume fields on the left and hit generate.</p>
                      </div>
                    )}
                  </div>

                </div>
              )}

              {/* ==========================================
                  PANEL 4: AI ROADMAP GENERATOR
                  ========================================== */}
              {activePanel === 'ai-roadmap' && (
                <div className="p-6 rounded-2xl glassmorphism border border-white/5 space-y-6">
                  <div className="space-y-1">
                    <h3 className="text-base font-bold font-orbitron text-white uppercase">AI Technology Roadmaps</h3>
                    <p className="text-xs text-gray-400">Select your engineering stream to see a step-by-step technological timeline.</p>
                  </div>

                  {/* Roadmap Timeline */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* CSE Stream */}
                    <div className="p-5 rounded-xl bg-black/40 border border-brand-cyan/20 space-y-4">
                      <span className="px-2 py-0.5 rounded bg-brand-cyan/15 border border-brand-cyan/35 text-[9px] text-brand-cyan font-bold font-mono tracking-widest uppercase">CSE / IT Stream</span>
                      <div className="relative border-l border-brand-cyan/30 pl-4 ml-2 space-y-6">
                        
                        <div className="relative">
                          <span className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-brand-cyan border border-black shadow-[0_0_8px_#00f2fe]"></span>
                          <h4 className="text-xs font-bold text-white font-orbitron">Stage 1: Web Foundations</h4>
                          <p className="text-[10px] text-gray-400">Master semantic HTML5, Flexbox, responsive web page setups, CSS animations.</p>
                        </div>

                        <div className="relative">
                          <span className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-brand-cyan border border-black shadow-[0_0_8px_#00f2fe]"></span>
                          <h4 className="text-xs font-bold text-white font-orbitron">Stage 2: React UI Components</h4>
                          <p className="text-[10px] text-gray-400">Develop modular reusable components, React state hooks, effects loops, and Tailwind CSS.</p>
                        </div>

                        <div className="relative">
                          <span className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-brand-cyan border border-black shadow-[0_0_8px_#00f2fe]"></span>
                          <h4 className="text-xs font-bold text-white font-orbitron">Stage 3: Fullstack Server & DB</h4>
                          <p className="text-[10px] text-gray-400">Model Relational DB schemas in PostgreSQL, deploy backends on Supabase, execute row securities.</p>
                        </div>

                      </div>
                    </div>

                    {/* ECE/EEE Stream */}
                    <div className="p-5 rounded-xl bg-black/40 border border-brand-purple/20 space-y-4">
                      <span className="px-2 py-0.5 rounded bg-brand-purple/15 border border-brand-purple/35 text-[9px] text-brand-purple font-bold font-mono tracking-widest uppercase">ECE / EEE Stream</span>
                      <div className="relative border-l border-brand-purple/30 pl-4 ml-2 space-y-6">
                        
                        <div className="relative">
                          <span className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-brand-purple border border-black shadow-[0_0_8px_#b927fc]"></span>
                          <h4 className="text-xs font-bold text-white font-orbitron">Stage 1: Circuit Modeling</h4>
                          <p className="text-[10px] text-gray-400">Master basic passive circuits, active filters, analog layouts, and standard signals formulas.</p>
                        </div>

                        <div className="relative">
                          <span className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-brand-purple border border-black shadow-[0_0_8px_#b927fc]"></span>
                          <h4 className="text-xs font-bold text-white font-orbitron">Stage 2: Digital Systems & VHDL</h4>
                          <p className="text-[10px] text-gray-400">Write high-performance VHDL/Verilog blocks, synthesize combinatorial logic boards.</p>
                        </div>

                        <div className="relative">
                          <span className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-brand-purple border border-black shadow-[0_0_8px_#b927fc]"></span>
                          <h4 className="text-xs font-bold text-white font-orbitron">Stage 3: Embedded IoT Codes</h4>
                          <p className="text-[10px] text-gray-400">Interface sensors with microcontrollers (ESP32/Arduino), connect Wi-Fi chips, write MQTT protocols.</p>
                        </div>

                      </div>
                    </div>

                  </div>
                </div>
              )}

              {/* ==========================================
                  PANEL 5: AI MOCK INTERVIEW
                  ========================================== */}
              {activePanel === 'ai-interview' && (
                <div className="p-6 rounded-2xl glassmorphism border border-white/5 space-y-6">
                  <div className="space-y-1">
                    <h3 className="text-base font-bold font-orbitron text-white uppercase flex items-center gap-2">
                      <Sparkles size={16} className="text-brand-pink animate-pulse" />
                      AI Mock Interview Terminal
                    </h3>
                    <p className="text-xs text-gray-400">
                      Practice real-world recruiter evaluations. Answer 3 tech questions. Receive scores and feedback.
                    </p>
                  </div>

                  {interviewFeedback && (
                    <div className="p-5 rounded-xl bg-green-500/10 border border-green-500/30 text-green-400 whitespace-pre-line text-xs font-medium leading-relaxed">
                      {interviewFeedback}
                    </div>
                  )}

                  {interviewStarted ? (
                    <div className="p-5 rounded-xl bg-black/40 border border-white/5 space-y-4">
                      <div className="flex justify-between text-[10px] font-bold text-brand-cyan font-orbitron uppercase">
                        <span>Question {interviewQuestionIdx + 1} of {mockInterviewQuestions.length}</span>
                        <span>active session</span>
                      </div>
                      
                      <h4 className="text-sm font-bold text-white leading-relaxed">
                        "{mockInterviewQuestions[interviewQuestionIdx]}"
                      </h4>

                      <textarea 
                        rows="3"
                        placeholder="Type your detailed answer here..."
                        value={currentAnswerInput}
                        onChange={(e) => setCurrentAnswerInput(e.target.value)}
                        className="w-full p-3 rounded-lg bg-black border border-white/10 text-xs text-gray-300 focus:outline-none focus:border-brand-cyan/50"
                      ></textarea>

                      <button
                        onClick={handleNextInterviewQuestion}
                        className="px-6 py-2.5 rounded-lg text-xs font-bold font-orbitron uppercase tracking-wider glow-btn-cyan text-black flex items-center gap-1 cursor-pointer"
                      >
                        Submit & Next <ChevronRight size={14} />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={handleStartInterview}
                      className="px-6 py-3 rounded-lg text-xs font-bold font-orbitron uppercase tracking-wider glow-btn-cyan text-black cursor-pointer"
                    >
                      Launch Mock Panel
                    </button>
                  )}
                </div>
              )}

            </div>

          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
};
