import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import * as authService from '../services/authService';
import * as courseService from '../services/courseService';
import * as internshipService from '../services/internshipService';

const AuthContext = createContext(null);

const DEFAULT_USER = {
  id: '00000000-0000-0000-0000-000000000000',
  email: 'student@techworsh.com',
  name: 'Sai Kumar',
  role: 'admin', // Master Admin role to unlock the Admin panel too!
  college: 'JNTU Kakinada',
  branch: 'Computer Science',
  year: '4th Year',
  phone: '9876543210',
  github: 'https://github.com/saikumar',
  linkedin: 'https://linkedin.com/in/saikumar',
  xp: 450,
  streak: 5,
  last_login: new Date().toISOString()
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(DEFAULT_USER);
  const [loading, setLoading] = useState(true);

  // Monitor auth state changes in real time
  useEffect(() => {
    const fetchSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          await loadUserProfile(session.user.id);
        } else {
          // If no active session, auto log in as DEFAULT_USER
          await loadUserProfile(DEFAULT_USER.id);
        }
      } catch (err) {
        console.error("Session rehydration bypassed, loading default student:", err);
        setUser(DEFAULT_USER);
        setLoading(false);
      }
    };

    fetchSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        await loadUserProfile(session.user.id);
      } else {
        await loadUserProfile(DEFAULT_USER.id);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const loadUserProfile = async (userId) => {
    try {
      let profile = await authService.getUserProfile(userId);
      if (!profile) {
        // Automatically insert into public.profiles to prevent foreign key errors during testing!
        profile = await authService.createProfileRow(
          userId,
          userId === DEFAULT_USER.id ? DEFAULT_USER.email : 'student@techworsh.com',
          userId === DEFAULT_USER.id ? DEFAULT_USER.name : 'Sai Kumar',
          'admin',
          userId === DEFAULT_USER.id ? DEFAULT_USER.college : 'JNTU Kakinada',
          userId === DEFAULT_USER.id ? DEFAULT_USER.branch : 'Computer Science',
          userId === DEFAULT_USER.id ? DEFAULT_USER.year : '4th Year',
          userId === DEFAULT_USER.id ? DEFAULT_USER.phone : '9876543210'
        );
      }
      if (profile) {
        setUser(profile);
        await checkStreak(profile);
      } else {
        setUser(DEFAULT_USER);
      }
    } catch (err) {
      console.error("Error loading user profile, falling back to default student:", err);
      setUser(DEFAULT_USER);
    } finally {
      setLoading(false);
    }
  };

  const checkStreak = async (activeUser) => {
    if (!activeUser.last_login) return;
    const lastLogin = new Date(activeUser.last_login);
    const today = new Date();
    const diffTime = Math.abs(today - lastLogin);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) {
      // Logged in consecutive day
      const updated = await authService.incrementStreak(activeUser.id);
      if (updated) setUser(updated);
    } else if (diffDays > 1) {
      // Streak broken, reset to 1
      const updated = await authService.updateUserProfile(activeUser.id, { 
        streak: 1, 
        last_login: new Date().toISOString() 
      });
      if (updated) setUser(updated);
    }
  };

  const login = async (email, password) => {
    setLoading(true);
    try {
      const authedUser = await authService.signInUser(email, password);
      if (authedUser) {
        await loadUserProfile(authedUser.id);
        return authedUser;
      }
    } catch (err) {
      console.error("Login failed:", err);
      throw err;
    } finally {
      setLoading(false);
    }
    return null;
  };

  const loginAsAdmin = async () => {
    setLoading(true);
    try {
      const adminUser = await authService.signInUser("admin@techworsh.com", "admin123");
      if (adminUser) {
        await loadUserProfile(adminUser.id);
        return adminUser;
      }
    } catch (err) {
      console.error("Admin sign in failed:", err);
      throw err;
    } finally {
      setLoading(false);
    }
    return null;
  };

  const logout = async () => {
    try {
      await authService.signOutUser();
    } catch (err) {}
    setUser(DEFAULT_USER);
  };

  const updateProfile = async (fields) => {
    if (!user) return;
    const updated = await authService.updateUserProfile(user.id, fields);
    if (updated) {
      setUser(updated);
    }
  };

  const enrollInCourse = async (courseId) => {
    if (!user) return;
    await courseService.enrollInCourse(user.id, courseId);
    await refreshUser();
  };

  const completeLesson = async (courseId, lessonId, isCompleted) => {
    if (!user) return;
    await courseService.updateLessonProgress(user.id, courseId, lessonId, isCompleted);
    await refreshUser();
  };

  const submitInternship = async (githubUrl, liveUrl) => {
    if (!user) return null;
    const res = await internshipService.submitInternshipProject(user.id, githubUrl, liveUrl);
    await refreshUser();
    return res;
  };

  const promoteInternship = async () => {
    if (!user) return null;
    const res = await internshipService.promoteInternshipLevel(user.id);
    await refreshUser();
    return res;
  };

  const startNewInternship = async (level) => {
    if (!user) return null;
    const res = await internshipService.startInternship(user.id, level);
    await refreshUser();
    return res;
  };

  const refreshUser = async () => {
    if (user) {
      const refreshed = await authService.getUserProfile(user.id);
      setUser(refreshed);
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      login,
      loginAsAdmin,
      logout,
      updateProfile,
      enrollInCourse,
      completeLesson,
      submitInternship,
      promoteInternship,
      startNewInternship,
      refreshUser
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
