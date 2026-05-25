import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  getCourses, 
  addCourse, 
  getModulesByCourse, 
  addModule, 
  getLessonsByCourse, 
  addLesson, 
  deleteCourse, 
  enrollInCourse 
} from '../services/courseService';
import { getGiveaways, selectGiveawayWinner } from '../services/giveawayService';
import { getInternships, approveInternshipSubmission } from '../services/internshipService';
import { getUsers, getUserProfile, updateUserProfile, rewardUserXP } from '../services/authService';
import { 
  ShieldCheck, Users, BookOpen, Gift, GraduationCap, 
  Plus, Check, Trash2, Send, Zap, Award, Edit, RefreshCw 
} from 'lucide-react';
import { motion } from 'framer-motion';

export const Admin = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  
  // Guard Admin access
  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/dashboard');
    }
  }, [user]);

  // Admin Tab: 'courses', 'giveaway', 'internship', 'students'
  const [activeTab, setActiveTab] = useState('courses');

  // Shared Data States
  const [courses, setCourses] = useState([]);
  const [giveaways, setGiveaways] = useState([]);
  const [internships, setInternships] = useState([]);
  const [students, setStudents] = useState([]);

  // Form States - Add Course
  const [newCourseTitle, setNewCourseTitle] = useState('');
  const [newCourseDesc, setNewCourseDesc] = useState('');
  const [newCourseInstr, setNewCourseInstr] = useState('');
  const [newCourseLevel, setNewCourseLevel] = useState('Beginner');
  const [newCourseDuration, setNewCourseDuration] = useState('10 Hours');
  const [newCoursePrice, setNewCoursePrice] = useState(0);
  const [newCourseThumb, setNewCourseThumb] = useState('https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=600&q=80');

  // Form States - Add Lesson
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [lessonTitle, setLessonTitle] = useState('');
  const [lessonDuration, setLessonDuration] = useState('15:00');
  const [lessonVideo, setLessonVideo] = useState('https://www.youtube.com/watch?v=kUMe1FH4WHY');
  const [lessonNotes, setLessonNotes] = useState('https://react.dev');

  // Raffle spinner states
  const [isSpinning, setIsSpinning] = useState(false);
  const [raffleWinner, setRaffleWinner] = useState('');

  // Internship Approval Feedback states
  const [internFeedback, setInternFeedback] = useState({});

  // Student course assign states
  const [assignStudentId, setAssignStudentId] = useState('');
  const [assignCourseId, setAssignCourseId] = useState('');

  const [adminFeedback, setAdminFeedback] = useState('');

  // Re-fetch databases
  const reloadData = async () => {
    try {
      const courses = await getCourses();
      setCourses(courses);
      
      const giveaways = await getGiveaways();
      setGiveaways(giveaways);
      
      const internships = await getInternships();
      setInternships(internships);
      
      const users = await getUsers();
      setStudents(users);
    } catch (err) {
      console.error("Error reloading admin databases:", err);
    }
  };

  useEffect(() => {
    reloadData();
  }, []);

  if (!user || user.role !== 'admin') {
    return null;
  }

  // --- COURSE MANAGEMENT HANDLERS ---
  const handleCreateCourse = async (e) => {
    e.preventDefault();
    if (!newCourseTitle || !newCourseDesc) return;

    await addCourse({
      title: newCourseTitle,
      description: newCourseDesc,
      thumbnail: newCourseThumb,
      price: Number(newCoursePrice),
      level: newCourseLevel,
      instructor: newCourseInstr,
      duration: newCourseDuration
    });

    setNewCourseTitle('');
    setNewCourseDesc('');
    setNewCourseInstr('');
    showToast('Course bootcamp created successfully!');
    await reloadData();
  };

  const handleAddLesson = async (e) => {
    e.preventDefault();
    if (!selectedCourseId || !lessonTitle) return;

    try {
      // Find modules
      const modules = await getModulesByCourse(selectedCourseId);
      let targetModId;
      if (modules.length > 0) {
        targetModId = modules[0].id;
      } else {
        // Create a default module if none exists
        const newMod = await addModule({
          course_id: selectedCourseId,
          title: "Module 1: Bootcamp Essentials",
          order_index: 1
        });
        targetModId = newMod.id;
      }

      // Get order index
      const lessonsList = await getLessonsByCourse(selectedCourseId);
      const lessonsCount = lessonsList.length;

      await addLesson({
        module_id: targetModId,
        course_id: selectedCourseId,
        title: lessonTitle,
        video_url: lessonVideo,
        duration: lessonDuration,
        notes_url: lessonNotes,
        order_index: lessonsCount + 1
      });

      setLessonTitle('');
      showToast('Lesson attachment uploaded successfully!');
      await reloadData();
    } catch (err) {
      console.error("Error adding lesson:", err);
    }
  };

  const handleDeleteCourse = async (courseId) => {
    await deleteCourse(courseId);
    showToast('Course slot deleted!');
    await reloadData();
  };

  // --- GIVEAWAY SPINNER RAFFLE HANDLERS ---
  const triggerGiveawayRaffle = (giveawayId) => {
    const g = giveaways.find(item => item.id === giveawayId);
    if (!g || !g.participants || g.participants.length === 0) {
      showToast('No entrants in this giveaway.');
      return;
    }

    setIsSpinning(true);
    setRaffleWinner('');

    // Spinner interval simulation
    let count = 0;
    const interval = setInterval(async () => {
      const idx = Math.floor(Math.random() * g.participants.length);
      setRaffleWinner(g.participants[idx]);
      count++;
      if (count > 15) {
        clearInterval(interval);
        // Final draw
        try {
          const finalWinner = await selectGiveawayWinner(giveawayId);
          setRaffleWinner(finalWinner);
          setIsSpinning(false);
          showToast(`🎉 WINNER SELECTED: ${finalWinner}! Simulating auto-mail notification.`);
          await reloadData();
        } catch (err) {
          console.error("Raffle draw failed:", err);
          setIsSpinning(false);
        }
      }
    }, 120);
  };

  // --- INTERNSHIP PROJECT EVALUATIONS ---
  const handleEvaluateProject = async (userId, status) => {
    const feedback = internFeedback[userId] || "Excellent deliverables completed! Approved and badges issued.";
    await approveInternshipSubmission(userId, status, feedback);
    
    // Clear feedback text
    setInternFeedback(prev => ({ ...prev, [userId]: '' }));
    showToast(`Internship project marked as: ${status.toUpperCase()}!`);
    await reloadData();
  };

  // --- STUDENT MANAGER ACTIONS ---
  const handleAssignCourse = async (e) => {
    e.preventDefault();
    if (!assignStudentId || !assignCourseId) return;

    await enrollInCourse(assignStudentId, assignCourseId);
    setAssignStudentId('');
    setAssignCourseId('');
    showToast('Seat assigned successfully!');
    await reloadData();
  };

  const handleToggleBlockStudent = async (studentId) => {
    try {
      const student = await getUserProfile(studentId);
      if (!student) return;

      const currentStatus = student.is_blocked || student.isBlocked || false;
      await updateUserProfile(studentId, { 
        is_blocked: !currentStatus, 
        isBlocked: !currentStatus 
      });
      showToast(`User status toggled! Blocked: ${!currentStatus}`);
      await reloadData();
    } catch (err) {
      console.error("Block action failed:", err);
    }
  };

  const handleRewardManualXP = async (studentId, amount) => {
    await rewardUserXP(studentId, amount, "Manual Admin Reward");
    showToast(`Rewarded ${amount} XP to student ledger!`);
    await reloadData();
  };

  const showToast = (msg) => {
    setAdminFeedback(msg);
    setTimeout(() => setAdminFeedback(''), 5000);
  };

  return (
    <div className="space-y-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-3xl sm:text-5xl font-black font-orbitron text-white tracking-wide flex items-center gap-2">
            <ShieldCheck className="text-brand-pink" size={36} />
            ADMIN PANEL CONTROL
          </h1>
          <p className="text-sm text-gray-400 font-medium max-w-xl">
            Centralized hub to assign course seats, evaluate internship git repositories, draw giveaway countdowns, and upload new bootcamps.
          </p>
        </div>

        {/* Global Toast */}
        {adminFeedback && (
          <div className="px-4 py-2 rounded bg-brand-pink/15 border border-brand-pink/35 text-xs text-brand-pink font-bold font-orbitron uppercase animate-pulse">
            {adminFeedback}
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap border-b border-white/5 gap-4">
        {[
          { id: 'courses', label: 'Bootcamp Creator', icon: BookOpen },
          { id: 'giveaway', label: 'Raffle Giveaway', icon: Gift },
          { id: 'internship', label: 'Task Approvals', icon: GraduationCap },
          { id: 'students', label: 'Student Ledger', icon: Users }
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-3 px-1 text-sm font-bold font-orbitron flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
                activeTab === tab.id
                  ? 'border-brand-pink text-brand-pink'
                  : 'border-transparent text-gray-400 hover:text-white'
              }`}
            >
              <Icon size={16} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div className="space-y-8">
        
        {/* ========================================================
            TAB 1: BOOTCAMP CREATOR / COURSE BUILDER
            ======================================================== */}
        {activeTab === 'courses' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Create Course Form */}
            <div className="p-6 rounded-2xl glassmorphism border border-white/5 space-y-4">
              <h3 className="text-sm font-bold font-orbitron text-white uppercase flex items-center gap-2">
                <Plus size={16} className="text-brand-pink" />
                Upload New Course
              </h3>
              
              <form onSubmit={handleCreateCourse} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-gray-400 uppercase">Course Title:</label>
                  <input 
                    type="text" required placeholder="HTML & CSS Basics"
                    value={newCourseTitle} onChange={(e) => setNewCourseTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-black/40 border border-white/10 text-xs text-white placeholder-gray-600"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-gray-400 uppercase">Instructor:</label>
                  <input 
                    type="text" required placeholder="Siva Naik M"
                    value={newCourseInstr} onChange={(e) => setNewCourseInstr(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-black/40 border border-white/10 text-xs text-white"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="text-[9px] font-bold text-gray-400 uppercase">Duration:</label>
                    <input 
                      type="text" required placeholder="12 Hours"
                      value={newCourseDuration} onChange={(e) => setNewCourseDuration(e.target.value)}
                      className="w-full px-3 py-2 rounded bg-black/40 border border-white/10 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] font-bold text-gray-400 uppercase">Level:</label>
                    <select
                      value={newCourseLevel} onChange={(e) => setNewCourseLevel(e.target.value)}
                      className="w-full px-3 py-2 rounded bg-black/40 border border-white/10 text-xs text-gray-300"
                    >
                      <option>Beginner</option>
                      <option>Intermediate</option>
                      <option>Advanced</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-[9px] font-bold text-gray-400 uppercase">Price (INR):</label>
                    <input 
                      type="number" required placeholder="0"
                      value={newCoursePrice} onChange={(e) => setNewCoursePrice(e.target.value)}
                      className="w-full px-3 py-2 rounded bg-black/40 border border-white/10 text-xs text-white"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-gray-400 uppercase">Description:</label>
                  <textarea 
                    rows="3" required placeholder="Enter bootcamp target outlines..."
                    value={newCourseDesc} onChange={(e) => setNewCourseDesc(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-black/40 border border-white/10 text-xs text-gray-300"
                  ></textarea>
                </div>

                <button 
                  type="submit"
                  className="w-full py-2 rounded glow-btn-purple text-xs font-bold font-orbitron uppercase tracking-wider text-white cursor-pointer"
                >
                  Create course seat
                </button>
              </form>
            </div>

            {/* Add Lesson to Course Form */}
            <div className="p-6 rounded-2xl glassmorphism border border-white/5 space-y-4">
              <h3 className="text-sm font-bold font-orbitron text-white uppercase flex items-center gap-2">
                <Plus size={16} className="text-brand-cyan" />
                Add Lesson & PDFNotes
              </h3>

              <form onSubmit={handleAddLesson} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-gray-400 uppercase">Target Course:</label>
                  <select
                    value={selectedCourseId} onChange={(e) => setSelectedCourseId(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-black/40 border border-white/10 text-xs text-gray-300 focus:outline-none"
                    required
                  >
                    <option value="">-- Select Course --</option>
                    {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-gray-400 uppercase">Lesson Title:</label>
                  <input 
                    type="text" required placeholder="1.1 Intro to HTML Grid structures"
                    value={lessonTitle} onChange={(e) => setLessonTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-black/40 border border-white/10 text-xs text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[9px] font-bold text-gray-400 uppercase">Duration (MM:SS):</label>
                    <input 
                      type="text" required placeholder="15:30"
                      value={lessonDuration} onChange={(e) => setLessonDuration(e.target.value)}
                      className="w-full px-3 py-2 rounded bg-black/40 border border-white/10 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] font-bold text-gray-400 uppercase">Video URL:</label>
                    <input 
                      type="url" required placeholder="https://youtube.com/watch?v..."
                      value={lessonVideo} onChange={(e) => setLessonVideo(e.target.value)}
                      className="w-full px-3 py-2 rounded bg-black/40 border border-white/10 text-xs text-white font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-gray-400 uppercase">Downloadable Notes URL:</label>
                  <input 
                    type="url" required placeholder="https://w3schools.org/html"
                    value={lessonNotes} onChange={(e) => setLessonNotes(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-black/40 border border-white/10 text-xs text-white font-mono"
                  />
                </div>

                <button 
                  type="submit"
                  className="w-full py-2 rounded glow-btn-cyan text-xs font-bold font-orbitron uppercase tracking-wider text-black cursor-pointer"
                >
                  Upload Lesson Attachments
                </button>
              </form>
            </div>

            {/* Courses delete lists */}
            <div className="md:col-span-2 p-6 rounded-2xl glassmorphism border border-white/5 space-y-4">
              <h3 className="text-sm font-bold font-orbitron text-white uppercase">Active Courses Catalog</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {courses.map(c => (
                  <div key={c.id} className="p-4 rounded-xl bg-black/40 border border-white/5 flex items-center justify-between gap-4">
                    <div>
                      <h4 className="text-xs font-bold text-white font-orbitron">{c.title}</h4>
                      <span className="text-[9px] text-gray-500">{c.instructor} • {c.level}</span>
                    </div>
                    <button 
                      onClick={() => handleDeleteCourse(c.id)}
                      className="p-2 rounded bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

        {/* ========================================================
            TAB 2: RAFFLE GIVEAWAY CONTROLS
            ======================================================== */}
        {activeTab === 'giveaway' && (
          <div className="max-w-4xl mx-auto space-y-8">
            {giveaways.map((g) => (
              <div key={g.id} className="p-6 rounded-2xl glassmorphism border border-white/5 space-y-6">
                
                <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/5">
                  <div className="space-y-1">
                    <span className="inline-block px-2.5 py-0.5 rounded bg-brand-pink/15 border border-brand-pink/35 text-[9px] text-brand-pink font-mono font-bold uppercase tracking-widest animate-pulse">
                      Giveaway Module active
                    </span>
                    <h3 className="text-base font-bold font-orbitron text-white">{g.title}</h3>
                  </div>

                  <button 
                    onClick={() => triggerGiveawayRaffle(g.id)}
                    disabled={isSpinning || g.status === 'ended'}
                    className={`px-6 py-2.5 rounded-lg text-xs font-bold font-orbitron uppercase tracking-wider cursor-pointer ${
                      g.status === 'ended' 
                        ? 'bg-white/5 text-gray-500 border border-white/5 cursor-not-allowed'
                        : 'glow-btn-cyan text-black'
                    }`}
                  >
                    {isSpinning ? 'SPINNING LEDGER...' : g.status === 'ended' ? 'WINNER DRAWN' : 'DRAW WINNER RAFFLE'}
                  </button>
                </div>

                {/* Live Raffle Display */}
                <AnimatePresence>
                  {(isSpinning || raffleWinner) && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="p-6 rounded-xl bg-brand-cyan/5 border border-brand-cyan/20 text-center space-y-4"
                    >
                      <h4 className="text-xs font-bold font-orbitron text-gray-400 uppercase tracking-widest">
                        {isSpinning ? '⚡ QUERYING RAFFLE ENTRIES...' : '🎉 RAFFLE DRAW COMPLETED!'}
                      </h4>

                      <div className={`text-xl sm:text-2xl font-black font-orbitron py-3 px-6 rounded-lg inline-block border ${
                        isSpinning 
                          ? 'bg-black/80 border-brand-purple/40 text-brand-purple animate-pulse' 
                          : 'bg-gradient-to-r from-brand-cyan to-brand-purple text-white border-brand-cyan/50 shadow-[0_0_20px_rgba(0,242,254,0.3)]'
                      }`}>
                        {raffleWinner}
                      </div>

                      {!isSpinning && (
                        <p className="text-[10px] text-gray-500">
                          Winner has been cataloged in LocalStorage. auto-mail simulation and lucky credentials tags dispatched!
                        </p>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Participants ledger */}
                <div className="space-y-2">
                  <span className="text-[10px] text-gray-500 font-bold font-orbitron uppercase">Gleam Enrolled Entrants ({g.participants?.length || 0}):</span>
                  <div className="p-4 rounded-xl bg-black/40 border border-white/5 max-h-48 overflow-y-auto flex flex-wrap gap-2">
                    {g.participants?.map((email, idx) => (
                      <span key={idx} className="px-2.5 py-1 rounded bg-white/5 border border-white/10 text-xs font-mono text-gray-300">
                        {email}
                      </span>
                    ))}
                  </div>
                </div>

              </div>
            ))}
          </div>
        )}

        {/* ========================================================
            TAB 3: INTERNSHIP PROJECTS MANAGER
            ======================================================== */}
        {activeTab === 'internship' && (
          <div className="max-w-4xl mx-auto space-y-6">
            <h3 className="text-base font-bold font-orbitron text-white uppercase">Pending Project Evaluations</h3>
            
            {/* Find students with pending submissions */}
            {internships.filter(item => item.status === 'pending_approval' || item.submissions?.some(s => s.status === 'pending')).length > 0 ? (
              <div className="space-y-6">
                {internships.map((intern) => {
                  const student = students.find(u => u.id === intern.user_id);
                  const pendingSubIdx = intern.submissions?.findIndex(s => s.status === 'pending');
                  if (pendingSubIdx === -1 || pendingSubIdx === undefined) return null;
                  const submission = intern.submissions[pendingSubIdx];

                  return (
                    <div key={intern.id} className="p-6 rounded-2xl glassmorphism border border-brand-purple/20 space-y-4">
                      
                      {/* Header */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/5">
                        <div>
                          <h4 className="text-sm font-bold font-orbitron text-white">{student ? student.name : 'Student'}</h4>
                          <span className="text-[10px] text-gray-500">{student?.college} • Level {intern.level.toUpperCase()}</span>
                        </div>
                        <span className="text-[10px] font-mono text-yellow-400 bg-yellow-500/10 border border-yellow-500/30 px-2 py-0.5 rounded uppercase">
                          Pending Approval
                        </span>
                      </div>

                      {/* Links */}
                      <div className="space-y-1">
                        <span className="text-[9px] text-gray-500 font-bold uppercase font-orbitron">Submitted Links:</span>
                        <div className="flex gap-4 text-xs font-bold text-brand-cyan">
                          <a href={submission.github_url} target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:underline"><Github size={12} /> GitHub Repository</a>
                          <a href={submission.live_url} target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:underline"><Globe size={12} /> Live Preview Demo</a>
                        </div>
                      </div>

                      {/* Feedbacks Box */}
                      <div className="space-y-2 pt-2">
                        <label className="text-[9px] font-bold text-gray-500 uppercase">Write Evaluative Feedback:</label>
                        <textarea
                          rows="2"
                          placeholder="Outstanding work student! Grids are highly responsive. Approved!"
                          value={internFeedback[intern.user_id] || ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            setInternFeedback(prev => ({ ...prev, [intern.user_id]: val }));
                          }}
                          className="w-full p-2.5 rounded bg-black/40 border border-white/10 text-xs text-gray-300"
                        ></textarea>
                      </div>

                      {/* Action buttons */}
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEvaluateProject(intern.user_id, 'approved')}
                          className="px-4 py-2 rounded text-xs font-bold font-orbitron uppercase bg-green-500/10 border border-green-500/30 text-green-400 hover:bg-green-500/20 cursor-pointer flex items-center gap-1"
                        >
                          <Check size={12} /> Approve Project
                        </button>
                        <button
                          onClick={() => handleEvaluateProject(intern.user_id, 'needs_work')}
                          className="px-4 py-2 rounded text-xs font-bold font-orbitron uppercase bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 cursor-pointer flex items-center gap-1"
                        >
                          ✗ Request Revisions
                        </button>
                      </div>

                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="p-8 text-center rounded-xl glassmorphism border border-white/5 text-xs text-gray-500">
                No pending project submissions at the moment. Excellent!
              </div>
            )}
          </div>
        )}

        {/* ========================================================
            TAB 4: STUDENT LEDGER / USER MANAGER
            ======================================================== */}
        {activeTab === 'students' && (
          <div className="space-y-8">
            
            {/* Assign Course Form */}
            <div className="p-6 rounded-2xl glassmorphism border border-white/5 space-y-4">
              <h3 className="text-sm font-bold font-orbitron text-white uppercase flex items-center gap-2">
                <Plus size={16} className="text-brand-pink" />
                Force Assign Course Slot
              </h3>

              <form onSubmit={handleAssignCourse} className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                <div>
                  <label className="text-[9px] font-bold text-gray-400 uppercase">Student Name:</label>
                  <select
                    value={assignStudentId} onChange={(e) => setAssignStudentId(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-black/40 border border-white/10 text-xs text-gray-300"
                    required
                  >
                    <option value="">-- Select Student --</option>
                    {students.map(s => <option key={s.id} value={s.id}>{s.name} ({s.email})</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-[9px] font-bold text-gray-400 uppercase">Bootcamp Course:</label>
                  <select
                    value={assignCourseId} onChange={(e) => setAssignCourseId(e.target.value)}
                    className="w-full px-3 py-2 rounded bg-black/40 border border-white/10 text-xs text-gray-300"
                    required
                  >
                    <option value="">-- Select Bootcamp --</option>
                    {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                  </select>
                </div>
                <button
                  type="submit"
                  className="py-2.5 rounded glow-btn-cyan text-xs font-bold font-orbitron text-black uppercase tracking-wider cursor-pointer"
                >
                  Enroll Seat
                </button>
              </form>
            </div>

            {/* Students Grid */}
            <div className="p-6 rounded-2xl glassmorphism border border-white/5 space-y-4">
              <h3 className="text-sm font-bold font-orbitron text-white uppercase">Student Enrollment Grid</h3>
              
              <div className="overflow-x-auto rounded-xl border border-white/5 bg-black/40">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-[9px] font-bold text-gray-500 uppercase tracking-widest">
                      <th className="p-4">Student</th>
                      <th className="p-4">Stream Info</th>
                      <th className="p-4">Gamification</th>
                      <th className="p-4 text-center">Security Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {students.map((student) => (
                      <tr key={student.id} className="hover:bg-white/[0.02]">
                        <td className="p-4">
                          <div className="font-bold text-white">{student.name}</div>
                          <div className="text-[10px] text-gray-500 font-mono">{student.email}</div>
                        </td>
                        <td className="p-4 leading-relaxed">
                          <div>{student.college}</div>
                          <div className="text-[10px] text-gray-500">{student.branch} • {student.year}</div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <span className="text-yellow-400 font-bold"><Zap size={11} className="inline mr-0.5" />{student.xp} XP</span>
                            <span className="text-orange-500 font-bold"><Flame size={11} className="inline mr-0.5" />{student.streak} days</span>
                          </div>
                          <div className="text-[9px] text-brand-pink font-mono truncate max-w-[150px]">{student.badges?.join(', ')}</div>
                        </td>
                        <td className="p-4">
                          <div className="flex justify-center gap-2">
                            <button
                              onClick={() => handleRewardManualXP(student.id, 100)}
                              className="px-2 py-1 rounded bg-yellow-500/10 border border-yellow-500/30 text-[10px] font-bold font-orbitron text-yellow-400 hover:bg-yellow-500/20 cursor-pointer"
                            >
                              +100 XP
                            </button>
                            <button
                              onClick={() => handleToggleBlockStudent(student.id)}
                              className={`px-2 py-1 rounded text-[10px] font-bold font-orbitron uppercase cursor-pointer ${
                                student.isBlocked 
                                  ? 'bg-green-500/10 border border-green-500/30 text-green-400 hover:bg-green-500/20' 
                                  : 'bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20'
                              }`}
                            >
                              {student.isBlocked ? 'Unblock' : 'Block User'}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};
