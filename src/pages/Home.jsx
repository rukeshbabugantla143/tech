import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getCourses } from '../services/courseService';
import { getGiveaways } from '../services/giveawayService';
import { 
  Zap, Gift, GraduationCap, Flame, ArrowRight, 
  Cpu, Award, Users, Play, Clock, Sparkles 
} from 'lucide-react';
import { motion } from 'framer-motion';

export const Home = () => {
  const navigate = useNavigate();
  const { user, enrollInCourse } = useAuth();
  const [courses, setCourses] = useState([]);
  const [giveaway, setGiveaway] = useState(null);
  
  // Giveaway Ticking State
  const [timeLeft, setTimeLeft] = useState({ hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const data = await getCourses();
        setCourses(data.slice(0, 3));
        
        const giveaways = await getGiveaways();
        const activeG = giveaways[0];
        setGiveaway(activeG);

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
        console.error("Error loading home page details:", err);
      }
    };
    loadHomeData();
  }, []);

  const handleEnroll = (courseId) => {
    if (!user) {
      navigate('/dashboard');
    } else {
      enrollInCourse(courseId);
      navigate(`/course/${courseId}`);
    }
  };

  // Animation Constants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.15 } }
  };

  const itemVariants = {
    hidden: { y: 25, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 100 } }
  };

  return (
    <div className="space-y-24">
      {/* 1. Hero Section */}
      <section className="relative min-h-[70vh] flex items-center justify-center text-center">
        {/* Glow Spheres in background */}
        <div className="absolute top-1/4 left-1/4 w-72 h-72 rounded-full bg-brand-purple/10 blur-3xl pulse-glow-purple"></div>
        <div className="absolute bottom-1/4 right-1/4 w-72 h-72 rounded-full bg-brand-cyan/10 blur-3xl pulse-glow-cyan"></div>
        
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="max-w-4xl px-4 z-10 space-y-6"
        >
          <motion.div variants={itemVariants} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.03] border border-white/[0.08] text-brand-cyan text-xs font-mono font-bold tracking-wider uppercase">
            <Sparkles size={14} className="animate-spin" />
            Empowering ECET & College Students
          </motion.div>
          
          <motion.h1 
            variants={itemVariants}
            className="text-4xl sm:text-6xl font-black font-orbitron tracking-tight leading-[1.1] bg-gradient-to-r from-white via-gray-200 to-gray-400 bg-clip-text text-transparent"
          >
            Learn Industry Skills <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-brand-cyan via-brand-purple to-brand-pink bg-clip-text text-transparent neon-text-cyan">
              Before College Starts
            </span>
          </motion.h1>

          <motion.p 
            variants={itemVariants}
            className="text-base sm:text-lg text-gray-400 font-medium max-w-2xl mx-auto"
          >
            Don't waste your holidays! Master Fullstack Web Development, React, and Diploma Entrance shortcuts. Earn digital certificates, secure virtual internships, and join free premium giveaways.
          </motion.p>

          <motion.div 
            variants={itemVariants}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4"
          >
            <Link 
              to="/courses" 
              className="w-full sm:w-auto px-8 py-3 rounded-lg text-sm font-bold uppercase font-orbitron tracking-wider glow-btn-purple text-white flex items-center justify-center gap-2"
            >
              Explore Bootcamps
              <ArrowRight size={16} />
            </Link>
            <Link 
              to="/giveaway" 
              className="w-full sm:w-auto px-8 py-3 rounded-lg text-sm font-bold uppercase font-orbitron tracking-wider border border-brand-cyan/40 hover:bg-brand-cyan/10 transition-all text-brand-cyan flex items-center justify-center gap-2"
            >
              <Gift size={16} className="animate-bounce" />
              Join Giveaway
            </Link>
          </motion.div>
        </motion.div>
      </section>

      {/* 2. active Giveaway Ticker Banner */}
      {giveaway && (
        <section className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-brand-purple/10 via-brand-cyan/10 to-brand-pink/10 rounded-2xl blur-xl"></div>
          <div className="relative glassmorphism border border-brand-cyan/20 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Gift size={180} className="text-brand-cyan" />
            </div>
            
            <div className="space-y-3 z-10">
              <span className="inline-block px-3 py-1 rounded bg-brand-cyan/15 border border-brand-cyan/35 text-xs text-brand-cyan font-bold font-mono tracking-wider uppercase animate-pulse">
                🔥 LIVE GIVEAWAY
              </span>
              <h2 className="text-xl sm:text-2xl font-bold font-orbitron text-white">
                {giveaway.title}
              </h2>
              <p className="text-sm text-gray-400 max-w-lg">
                Complete actions, win access to all courses, or exchange/gift them to friends!
              </p>
            </div>

            {/* Timer Loop */}
            <div className="flex items-center gap-4 z-10">
              <div className="flex gap-2 font-mono">
                <div className="text-center px-3 py-2 rounded-lg bg-black/40 border border-white/5">
                  <span className="block text-2xl sm:text-3xl font-extrabold text-brand-cyan">{timeLeft.hours}</span>
                  <span className="text-[10px] text-gray-500 uppercase tracking-widest font-orbitron">Hrs</span>
                </div>
                <div className="text-center px-3 py-2 rounded-lg bg-black/40 border border-white/5">
                  <span className="block text-2xl sm:text-3xl font-extrabold text-brand-purple">{timeLeft.minutes}</span>
                  <span className="text-[10px] text-gray-500 uppercase tracking-widest font-orbitron">Min</span>
                </div>
                <div className="text-center px-3 py-2 rounded-lg bg-black/40 border border-white/5">
                  <span className="block text-2xl sm:text-3xl font-extrabold text-brand-pink">{timeLeft.seconds}</span>
                  <span className="text-[10px] text-gray-500 uppercase tracking-widest font-orbitron">Sec</span>
                </div>
              </div>
              
              <Link 
                to="/giveaway" 
                className="px-6 py-3 rounded-lg text-xs font-bold font-orbitron uppercase tracking-wider glow-btn-cyan text-black"
              >
                Join Now
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* 3. Popular Courses Preview */}
      <section className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl font-black font-orbitron tracking-wide text-white">
              POPULAR BOOTCAMPS
            </h2>
            <p className="text-sm text-gray-400 font-medium">
              Start with free modules or purchase key skills with global certifications.
            </p>
          </div>
          <Link to="/courses" className="text-brand-cyan text-sm font-bold flex items-center gap-1 hover:underline">
            View All Courses
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {courses.map((course) => (
            <motion.div 
              key={course.id}
              whileHover={{ y: -8 }}
              className="glassmorphism glassmorphism-hover rounded-xl overflow-hidden flex flex-col h-full border border-white/[0.05]"
            >
              {/* Thumbnail */}
              <div className="relative h-48 bg-gray-900 overflow-hidden">
                <img 
                  src={course.thumbnail} 
                  alt={course.title} 
                  className="w-full h-full object-cover opacity-80 hover:opacity-100 transition-opacity duration-300"
                />
                <span className="absolute top-3 right-3 px-2 py-1 rounded bg-black/70 border border-white/10 text-[10px] font-bold text-brand-cyan tracking-wider font-mono">
                  {course.level}
                </span>
              </div>
              
              {/* Info */}
              <div className="p-6 flex-grow flex flex-col space-y-4">
                <h3 className="text-lg font-bold font-orbitron leading-snug text-white line-clamp-1">
                  {course.title}
                </h3>
                <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed">
                  {course.description}
                </p>

                {/* Course Metadata */}
                <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t border-white/5">
                  <span className="flex items-center gap-1"><Clock size={12} /> {course.duration}</span>
                  <span className="text-brand-cyan font-bold">{course.instructor}</span>
                </div>

                {/* Action button */}
                <div className="pt-2">
                  <button 
                    onClick={() => handleEnroll(course.id)}
                    className="w-full py-2.5 rounded-lg text-xs font-bold font-orbitron tracking-wider uppercase transition-all glow-btn-cyan text-black flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Play size={10} className="fill-black" />
                    Start Learning
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* 4. Pillars of TechWorsh LMS */}
      <section className="space-y-12 bg-white/[0.01] border-y border-white/[0.03] py-16 -mx-4 sm:-mx-8 px-4 sm:px-8">
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <h2 className="text-2xl sm:text-3xl font-black font-orbitron text-white uppercase">
            WHY STUDENTS LOVES US
          </h2>
          <p className="text-sm text-gray-400 font-medium">
            Everything you need to jumpstart your career before other students even begin.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="glassmorphism p-6 rounded-xl border border-white/[0.04] space-y-4">
            <div className="w-10 h-10 rounded-lg bg-brand-cyan/15 border border-brand-cyan/35 flex items-center justify-center text-brand-cyan">
              <Cpu size={20} className="animate-pulse" />
            </div>
            <h3 className="font-bold text-white text-base font-orbitron">AI Core Mentorship</h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Interact with custom AI advisors to construct a personalized syllabus roadmap, practice mock interviews, and build technical resumes.
            </p>
          </div>

          <div className="glassmorphism p-6 rounded-xl border border-white/[0.04] space-y-4">
            <div className="w-10 h-10 rounded-lg bg-brand-purple/15 border border-brand-purple/35 flex items-center justify-center text-brand-purple">
              <GraduationCap size={20} />
            </div>
            <h3 className="font-bold text-white text-base font-orbitron">Virtual Internships</h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Climb Beginner, Intermediate, and Advanced virtual internship levels. Submit coding repos and secure completion letters.
            </p>
          </div>

          <div className="glassmorphism p-6 rounded-xl border border-white/[0.04] space-y-4">
            <div className="w-10 h-10 rounded-lg bg-brand-pink/15 border border-brand-pink/35 flex items-center justify-center text-brand-pink">
              <Award size={20} />
            </div>
            <h3 className="font-bold text-white text-base font-orbitron">QR Verification</h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Earn cryptographic digital certificates dynamically injected with your name, timestamp, and verification QR code.
            </p>
          </div>

          <div className="glassmorphism p-6 rounded-xl border border-white/[0.04] space-y-4">
            <div className="w-10 h-10 rounded-lg bg-yellow-500/15 border border-yellow-500/35 flex items-center justify-center text-yellow-400">
              <Flame size={20} className="animate-bounce" />
            </div>
            <h3 className="font-bold text-white text-base font-orbitron">Streak Gamification</h3>
            <p className="text-xs text-gray-400 leading-relaxed">
              Stay hooked to learning with daily streak logs, reward milestones, XP multipliers, and unlocking futuristic tech badges.
            </p>
          </div>
        </div>
      </section>

      {/* 5. Student Testimonials */}
      <section className="space-y-8 max-w-5xl mx-auto">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-black font-orbitron tracking-wide text-white uppercase">
            STUDENT CORNER SUCCESS
          </h2>
          <p className="text-sm text-gray-400 font-medium">
            Hear from our elite alumni who cracked entrance examinations and secured tech internships.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
          <div className="glassmorphism p-6 rounded-xl border border-brand-cyan/15 relative">
            <div className="absolute top-4 right-4 text-3xl font-serif text-brand-cyan opacity-20">“</div>
            <p className="text-xs text-gray-300 leading-relaxed">
              I completed the HTML, CSS, and React module during my transition holidays. It helped me tremendously. My JNTU seniors were shocked to see that I had a fully hosted portfolio and an approved internship badge even before my college branch began!
            </p>
            <div className="mt-4 flex items-center gap-3 pt-3 border-t border-white/5">
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-brand-cyan to-brand-purple flex items-center justify-center font-bold text-sm uppercase">K</div>
              <div>
                <h4 className="font-bold text-xs text-white">Kalyan Teja</h4>
                <p className="text-[10px] text-gray-500">ECET Rank 18 & CSE Student</p>
              </div>
            </div>
          </div>

          <div className="glassmorphism p-6 rounded-xl border border-brand-purple/15 relative">
            <div className="absolute top-4 right-4 text-3xl font-serif text-brand-purple opacity-20">“</div>
            <p className="text-xs text-gray-300 leading-relaxed">
              The live giveaway system and Gleam countdown is very exciting! I actually won a premium bootcamp bundle, exchanged it for the advanced Supabase backend course, and worked my way up to the intermediate internship level. The QR certificate is already verified on my LinkedIn.
            </p>
            <div className="mt-4 flex items-center gap-3 pt-3 border-t border-white/5">
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-brand-purple to-brand-pink flex items-center justify-center font-bold text-sm uppercase">P</div>
              <div>
                <h4 className="font-bold text-xs text-white">Pranitha Reddy</h4>
                <p className="text-[10px] text-gray-500">Diploma Graduate, EEE Stream</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
