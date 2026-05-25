import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  getCourseById, 
  getModulesByCourse, 
  getLessonsByCourse, 
  getUserEnrollments, 
  enrollInCourse 
} from '../services/courseService';
import { rewardUserXP } from '../services/authService';
import ReactPlayer from 'react-player';
import { 
  Play, CheckCircle, Circle, BookOpen, Download, FileText, 
  HelpCircle, ArrowLeft, ArrowRight, Zap, RefreshCw, Volume2 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const LessonPlayer = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { user, completeLesson } = useAuth();

  const [course, setCourse] = useState(null);
  const [modules, setModules] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [activeLesson, setActiveLesson] = useState(null);
  const [activeTab, setActiveTab] = useState('notes'); // notes, assignment, quiz
  const [expandedModules, setExpandedModules] = useState({});
  const [enrollment, setEnrollment] = useState(null);

  // Playback speeds
  const [playbackRate, setPlaybackRate] = useState(1);
  const playerRef = useRef(null);

  // Quiz State
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [quizFeedback, setQuizFeedback] = useState("");

  const mockQuizQuestions = [
    {
      id: "q1",
      question: "Which CSS layout method is best suited for 2-dimensional grid layouts?",
      options: ["Flexbox", "CSS Grid", "Floats", "Block Display"],
      answer: 1 // CSS Grid
    },
    {
      id: "q2",
      question: "What hook is used to perform side effects in React functional components?",
      options: ["useState", "useContext", "useEffect", "useMemo"],
      answer: 2 // useEffect
    }
  ];

  useEffect(() => {
    const loadLessonData = async () => {
      if (!user) {
        navigate('/dashboard');
        return;
      }
      try {
        const c = await getCourseById(courseId);
        if (!c) {
          navigate('/courses');
          return;
        }
        setCourse(c);

        const mods = await getModulesByCourse(courseId);
        setModules(mods);

        const lesss = await getLessonsByCourse(courseId);
        setLessons(lesss);

        if (lesss.length > 0) {
          setActiveLesson(lesss[0]);
        }

        // Auto expand all modules
        const expanded = {};
        mods.forEach(m => { expanded[m.id] = true; });
        setExpandedModules(expanded);

        const enrolls = await getUserEnrollments(user.id);
        const enroll = enrolls.find(e => e.course_id === courseId);
        if (enroll) {
          setEnrollment(enroll);
        } else {
          // Auto enroll on opening lesson player for seamless MVP testing
          const newEnroll = await enrollInCourse(user.id, courseId);
          setEnrollment(newEnroll);
        }
      } catch (err) {
        console.error("Error loading lesson details:", err);
      }
    };
    loadLessonData();
  }, [courseId, user]);

  // Sync progress
  useEffect(() => {
    const syncProgress = async () => {
      if (user && courseId) {
        try {
          const enrolls = await getUserEnrollments(user.id);
          const enroll = enrolls.find(e => e.course_id === courseId);
          setEnrollment(enroll);
        } catch (err) {
          console.error("Error syncing progress in LessonPlayer:", err);
        }
      }
    };
    syncProgress();
  }, [user, activeLesson]);

  if (!course || !activeLesson) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <RefreshCw className="animate-spin text-brand-cyan" size={40} />
      </div>
    );
  }

  const handleLessonSelect = (les) => {
    setActiveLesson(les);
    // Reset playback rate
    setPlaybackRate(1);
    // Reset quiz
    setQuizSubmitted(false);
    setSelectedAnswers({});
    setQuizFeedback("");
  };

  const toggleLessonCompletion = (lesId, e) => {
    e.stopPropagation();
    const isCompleted = enrollment?.completed_lessons?.includes(lesId);
    completeLesson(courseId, lesId, !isCompleted);
  };

  const handleVideoEnded = () => {
    // 1. Mark current lesson completed
    if (!enrollment?.completed_lessons?.includes(activeLesson.id)) {
      completeLesson(courseId, activeLesson.id, true);
    }

    // 2. Advance to next lesson
    const currentIdx = lessons.findIndex(l => l.id === activeLesson.id);
    if (currentIdx !== -1 && currentIdx < lessons.length - 1) {
      setActiveLesson(lessons[currentIdx + 1]);
    }
  };

  const handleQuizAnswer = (qIdx, optIdx) => {
    setSelectedAnswers(prev => ({
      ...prev,
      [qIdx]: optIdx
    }));
  };

  const submitQuiz = async () => {
    let score = 0;
    let answeredAll = true;

    mockQuizQuestions.forEach((q, idx) => {
      if (selectedAnswers[idx] === undefined) {
        answeredAll = false;
      } else if (selectedAnswers[idx] === q.answer) {
        score++;
      }
    });

    if (!answeredAll) {
      setQuizFeedback("Please answer all questions before submitting.");
      return;
    }

    setQuizScore(score);
    setQuizSubmitted(true);

    if (score === mockQuizQuestions.length) {
      await rewardUserXP(user.id, 100, "Aced Module Quiz!");
      setQuizFeedback("🚀 PERFECT SCORE! You aced the quiz and earned 100 XP! Keep crushing it.");
    } else {
      setQuizFeedback(`Nice try! You scored ${score}/${mockQuizQuestions.length}. Review the lessons and try again to unlock XP!`);
    }
  };

  const resetQuiz = () => {
    setSelectedAnswers({});
    setQuizSubmitted(false);
    setQuizScore(0);
    setQuizFeedback("");
  };

  return (
    <div className="space-y-6">
      {/* Back to courses */}
      <div className="flex items-center justify-between">
        <Link to="/courses" className="text-gray-400 hover:text-brand-cyan transition-colors flex items-center gap-1 text-sm font-medium">
          <ArrowLeft size={16} /> Back to Courses
        </Link>
        <span className="text-xs px-3 py-1 rounded bg-brand-purple/10 border border-brand-purple/30 text-brand-purple font-mono font-bold">
          {course.level}
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT COLUMN: Player & Bottom Panel tabs */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Futuristic Video Frame */}
          <div className="relative aspect-video rounded-2xl overflow-hidden bg-black border border-white/[0.06] shadow-2xl">
            <ReactPlayer
              ref={playerRef}
              url={activeLesson.video_url}
              controls={true}
              width="100%"
              height="100%"
              playbackRate={playbackRate}
              onEnded={handleVideoEnded}
              className="absolute top-0 left-0"
              config={{
                youtube: {
                  playerVars: { showinfo: 0, rel: 0, autoplay: 0 }
                }
              }}
            />
          </div>

          {/* Video Control Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl glassmorphism border border-white/5">
            <div className="space-y-1">
              <h2 className="text-base sm:text-lg font-bold font-orbitron text-white">
                {activeLesson.title}
              </h2>
              <p className="text-xs text-gray-400">
                Playing at normal resolution • Duration: {activeLesson.duration}
              </p>
            </div>
            
            {/* Playback speed selector */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500 font-mono">Speed:</span>
              {[1, 1.25, 1.5, 2].map((rate) => (
                <button
                  key={rate}
                  onClick={() => setPlaybackRate(rate)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
                    playbackRate === rate
                      ? 'bg-brand-cyan/20 border border-brand-cyan/50 text-brand-cyan'
                      : 'bg-white/5 border border-white/5 text-gray-400 hover:text-white'
                  }`}
                >
                  {rate}x
                </button>
              ))}
            </div>
          </div>

          {/* Tabs Navigation */}
          <div className="border-b border-white/5 flex gap-4">
            {[
              { id: 'notes', label: 'Notes & Docs', icon: BookOpen },
              { id: 'assignment', label: 'Task Assignment', icon: FileText },
              { id: 'quiz', label: 'Module Quiz', icon: HelpCircle }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`pb-3 px-1 text-sm font-bold font-orbitron flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
                    activeTab === tab.id
                      ? 'border-brand-cyan text-brand-cyan'
                      : 'border-transparent text-gray-400 hover:text-white'
                  }`}
                >
                  <Icon size={16} />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Tabs Contents */}
          <div className="p-6 rounded-xl glassmorphism border border-white/5 min-h-[160px]">
            <AnimatePresence mode="wait">
              
              {/* TAB 1: NOTES */}
              {activeTab === 'notes' && (
                <motion.div 
                  initial={{ opacity: 0 }} 
                  animate={{ opacity: 1 }} 
                  exit={{ opacity: 0 }}
                  className="space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-white text-base font-orbitron">Syllabus PDF & Documentation</h3>
                    <a 
                      href={activeLesson.notes_url} 
                      target="_blank" 
                      rel="noreferrer"
                      className="px-4 py-2 rounded-lg text-xs font-bold font-orbitron glow-btn-cyan text-black flex items-center gap-1.5"
                    >
                      <Download size={14} /> Download PDF
                    </a>
                  </div>
                  <p className="text-xs text-gray-400 leading-relaxed">
                    Refer to the external documentation to solve practical coding queries. This includes complete CSS grids examples, JSX templates, properties references, and full repository templates. Keep this tab open while programming.
                  </p>
                </motion.div>
              )}

              {/* TAB 2: ASSIGNMENT */}
              {activeTab === 'assignment' && (
                <motion.div 
                  initial={{ opacity: 0 }} 
                  animate={{ opacity: 1 }} 
                  exit={{ opacity: 0 }}
                  className="space-y-4"
                >
                  <h3 className="font-bold text-white text-base font-orbitron">Weekly Task Assignment</h3>
                  <div className="p-4 rounded-lg bg-black/40 border border-white/5 space-y-2">
                    <h4 className="text-xs font-bold text-brand-cyan">Homework Challenge: Build Responsive Cards</h4>
                    <p className="text-xs text-gray-300 leading-relaxed">
                      1. Build a 3-column card list using Tailwind Grid. <br />
                      2. Make sure cards collapse to a single column on mobile viewports. <br />
                      3. Implement interactive hover states that scale the cards up. <br />
                      4. Host the code on GitHub and post live link in the Internship portal.
                    </p>
                  </div>
                  <div className="text-xs text-gray-500 flex items-center gap-1">
                    <Zap size={12} className="text-yellow-400" />
                    Completing this task directly feeds into your virtual internship portal level.
                  </div>
                </motion.div>
              )}

              {/* TAB 3: QUIZ */}
              {activeTab === 'quiz' && (
                <motion.div 
                  initial={{ opacity: 0 }} 
                  animate={{ opacity: 1 }} 
                  exit={{ opacity: 0 }}
                  className="space-y-6"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-white text-base font-orbitron">Module Verification Quiz</h3>
                    {quizSubmitted && (
                      <button 
                        onClick={resetQuiz}
                        className="text-brand-cyan text-xs font-bold hover:underline flex items-center gap-1"
                      >
                        <RefreshCw size={12} /> Retry Quiz
                      </button>
                    )}
                  </div>

                  <div className="space-y-6">
                    {mockQuizQuestions.map((q, idx) => (
                      <div key={q.id} className="space-y-3">
                        <h4 className="text-xs font-bold text-gray-200">
                          {idx + 1}. {q.question}
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {q.options.map((opt, oIdx) => {
                            const isSelected = selectedAnswers[idx] === oIdx;
                            const isCorrect = q.answer === oIdx;
                            let btnStyle = "bg-white/[0.02] border-white/10 text-gray-400 hover:text-white";
                            
                            if (quizSubmitted) {
                              if (isCorrect) {
                                btnStyle = "bg-green-500/10 border-green-500 text-green-400";
                              } else if (isSelected) {
                                btnStyle = "bg-red-500/10 border-red-500 text-red-400";
                              }
                            } else if (isSelected) {
                              btnStyle = "bg-brand-cyan/15 border-brand-cyan text-brand-cyan";
                            }

                            return (
                              <button
                                key={oIdx}
                                disabled={quizSubmitted}
                                onClick={() => handleQuizAnswer(idx, oIdx)}
                                className={`p-3 rounded-lg text-left text-xs font-medium border transition-all cursor-pointer ${btnStyle}`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>

                  {quizFeedback && (
                    <div className={`p-4 rounded-lg text-xs font-bold ${
                      quizSubmitted && quizScore === mockQuizQuestions.length 
                        ? 'bg-green-500/10 border border-green-500/30 text-green-400' 
                        : 'bg-white/5 border border-white/5 text-brand-cyan'
                    }`}>
                      {quizFeedback}
                    </div>
                  )}

                  {!quizSubmitted && (
                    <button
                      onClick={submitQuiz}
                      className="px-6 py-2.5 rounded-lg text-xs font-bold font-orbitron uppercase tracking-wider glow-btn-cyan text-black"
                    >
                      Submit Verification
                    </button>
                  )}
                </motion.div>
              )}

            </AnimatePresence>
          </div>

        </div>

        {/* RIGHT COLUMN: Interactive Sidebar Course Curriculum */}
        <div className="lg:col-span-1 space-y-6">
          <div className="p-6 rounded-2xl glassmorphism border border-white/5 space-y-6">
            
            {/* Header info */}
            <div className="space-y-2">
              <h3 className="text-base font-bold font-orbitron text-white uppercase">
                COURSE CURRICULUM
              </h3>
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-gray-400">
                  <span>Enrolled Progress</span>
                  <span className="text-brand-cyan font-bold">{enrollment?.progress || 0}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-white/5 overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-brand-cyan to-brand-purple" 
                    style={{ width: `${enrollment?.progress || 0}%` }}
                  ></div>
                </div>
              </div>
            </div>

            {/* Modules Loop */}
            <div className="space-y-4 max-h-[480px] overflow-y-auto pr-1">
              {modules.map((mod) => {
                const modLessons = lessons.filter(l => l.module_id === mod.id);
                const isExpanded = expandedModules[mod.id];
                
                return (
                  <div key={mod.id} className="space-y-2">
                    {/* Module Title */}
                    <button 
                      onClick={() => setExpandedModules(prev => ({ ...prev, [mod.id]: !prev[mod.id] }))}
                      className="w-full text-left p-3 rounded-lg bg-white/[0.02] border border-white/5 flex items-center justify-between text-xs font-bold font-orbitron text-gray-200 hover:bg-white/5 cursor-pointer"
                    >
                      <span>{mod.title}</span>
                      <span className="text-brand-cyan text-[10px]">{isExpanded ? '▼' : '►'}</span>
                    </button>

                    {/* Lessons list */}
                    {isExpanded && (
                      <div className="space-y-1.5 pl-2">
                        {modLessons.map((les) => {
                          const isActive = activeLesson.id === les.id;
                          const isCompleted = enrollment?.completed_lessons?.includes(les.id);
                          
                          return (
                            <div
                              key={les.id}
                              onClick={() => handleLessonSelect(les)}
                              className={`p-3 rounded-lg flex items-center justify-between gap-2 text-xs transition-all cursor-pointer border ${
                                isActive 
                                  ? 'bg-brand-cyan/10 border-brand-cyan text-brand-cyan' 
                                  : 'bg-transparent border-transparent text-gray-400 hover:bg-white/5'
                              }`}
                            >
                              <div className="flex items-center gap-2 truncate">
                                <button 
                                  onClick={(e) => toggleLessonCompletion(les.id, e)}
                                  className="text-gray-500 hover:text-brand-cyan transition-colors"
                                >
                                  {isCompleted ? (
                                    <CheckCircle size={15} className="text-brand-cyan fill-brand-cyan/20 animate-pulse" />
                                  ) : (
                                    <Circle size={15} />
                                  )}
                                </button>
                                <span className="truncate font-medium">{les.title}</span>
                              </div>
                              <span className="text-[10px] font-mono text-gray-600 flex-shrink-0">
                                {les.duration}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};
