import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getCourses, getUserEnrollments } from '../services/courseService';
import { Search, Clock, Award, Play, Filter, CheckCircle, HelpCircle } from 'lucide-react';
import { motion } from 'framer-motion';

export const Courses = () => {
  const navigate = useNavigate();
  const { user, enrollInCourse } = useAuth();
  
  const [courses, setCourses] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');
  const [userEnrollments, setUserEnrollments] = useState([]);

  useEffect(() => {
    const loadCoursesData = async () => {
      try {
        const data = await getCourses();
        setCourses(data);
        if (user) {
          const enrolls = await getUserEnrollments(user.id);
          setUserEnrollments(enrolls);
        }
      } catch (err) {
        console.error("Error fetching courses:", err);
      }
    };
    loadCoursesData();
  }, [user]);

  const handleEnroll = (courseId) => {
    if (!user) {
      navigate('/dashboard');
      return;
    }
    enrollInCourse(courseId);
    navigate(`/course/${courseId}`);
  };

  const getEnrollment = (courseId) => {
    return userEnrollments.find(e => e.course_id === courseId);
  };

  // Filter & Search Logic
  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          course.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (activeFilter === 'All') return matchesSearch;
    if (activeFilter === 'Free') return matchesSearch && course.price === 0;
    if (activeFilter === 'Paid') return matchesSearch && course.price > 0;
    return matchesSearch && course.level.toLowerCase().includes(activeFilter.toLowerCase());
  });

  const filterTabs = ['All', 'Beginner', 'Advanced', 'Free', 'Paid'];

  return (
    <div className="space-y-12">
      {/* Page Header */}
      <div className="space-y-4">
        <h1 className="text-3xl sm:text-5xl font-black font-orbitron text-white tracking-wide">
          CYBER BOOTCAMP COURSES
        </h1>
        <p className="text-sm text-gray-400 font-medium max-w-2xl">
          Upgrade your technical skillset with hand-curated engineering syllabi. Earn verifiable course credentials and build virtual portfolios.
        </p>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-6 p-4 rounded-xl glassmorphism border border-white/[0.05]">
        
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search size={18} className="absolute left-3 top-3 text-gray-500" />
          <input 
            type="text"
            placeholder="Search bootcamps..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-black/40 border border-white/10 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-brand-cyan/50 transition-colors"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <span className="text-xs text-gray-500 flex items-center gap-1 mr-2"><Filter size={14} /> Filter:</span>
          {filterTabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveFilter(tab)}
              className={`px-4 py-2 rounded-lg text-xs font-bold font-orbitron transition-all border cursor-pointer ${
                activeFilter === tab 
                  ? 'bg-brand-cyan/15 border-brand-cyan text-brand-cyan shadow-[0_0_10px_rgba(0,242,254,0.2)]'
                  : 'bg-white/[0.02] border-white/5 text-gray-400 hover:text-white'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Courses Grid */}
      {filteredCourses.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {filteredCourses.map((course) => {
            const enrollment = getEnrollment(course.id);
            return (
              <motion.div 
                key={course.id}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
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
                  <span className="absolute top-3 right-3 px-2.5 py-1 rounded bg-black/80 border border-white/10 text-[10px] font-bold text-brand-cyan tracking-wider font-mono">
                    {course.level}
                  </span>
                  
                  {enrollment && enrollment.progress === 100 && (
                    <div className="absolute top-3 left-3 bg-green-500 text-black px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 shadow-lg">
                      <CheckCircle size={10} /> Completed
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="p-6 flex-grow flex flex-col space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-lg font-bold font-orbitron leading-snug text-white">
                      {course.title}
                    </h3>
                  </div>

                  <p className="text-xs text-gray-400 leading-relaxed line-clamp-3">
                    {course.description}
                  </p>

                  {/* Enrollment Progress Indicator */}
                  {enrollment && (
                    <div className="space-y-1.5 pt-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-400 font-medium">Bootcamp Progress</span>
                        <span className="text-brand-cyan font-bold font-mono">{enrollment.progress}%</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-white/5 overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-brand-cyan to-brand-purple" 
                          style={{ width: `${enrollment.progress}%` }}
                        ></div>
                      </div>
                    </div>
                  )}

                  {/* Metadata */}
                  <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t border-white/5">
                    <span className="flex items-center gap-1"><Clock size={12} /> {course.duration}</span>
                    <span className="font-bold text-brand-purple uppercase">{course.price === 0 ? "FREE" : `₹${course.price}`}</span>
                  </div>

                  {/* Action Button */}
                  <div className="pt-2">
                    {enrollment ? (
                      <button 
                        onClick={() => navigate(`/course/${course.id}`)}
                        className={`w-full py-2.5 rounded-lg text-xs font-bold font-orbitron uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer ${
                          enrollment.progress === 100 
                            ? 'glow-btn-purple text-white' 
                            : 'glow-btn-cyan text-black'
                        }`}
                      >
                        {enrollment.progress === 100 ? (
                          <>
                            <Award size={14} />
                            Open Credentials
                          </>
                        ) : (
                          <>
                            <Play size={10} className="fill-black" />
                            Continue Learning
                          </>
                        )}
                      </button>
                    ) : (
                      <button 
                        onClick={() => handleEnroll(course.id)}
                        className="w-full py-2.5 rounded-lg text-xs font-bold font-orbitron uppercase tracking-wider glow-btn-cyan text-black flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Play size={10} className="fill-black" />
                        {course.price === 0 ? "Enroll For Free" : `Enroll (₹${course.price})`}
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-20 rounded-2xl glassmorphism border border-white/5 max-w-xl mx-auto space-y-4">
          <HelpCircle size={48} className="text-brand-purple mx-auto animate-pulse" />
          <h3 className="text-lg font-bold font-orbitron text-white">No courses matched your filters</h3>
          <p className="text-xs text-gray-500">Try tweaking your search term or select another filtering tab.</p>
        </div>
      )}
    </div>
  );
};
