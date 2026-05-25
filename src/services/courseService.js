import { supabase } from '../lib/supabase';
import { rewardUserXP, getUserProfile, updateUserProfile } from './authService';

export const getCourses = async () => {
  const { data, error } = await supabase.from('courses').select('*');
  if (error) throw error;
  return data || [];
};

export const getCourseById = async (courseId) => {
  const { data, error } = await supabase.from('courses').select('*').eq('id', courseId).maybeSingle();
  if (error) throw error;
  return data;
};

export const getModulesByCourse = async (courseId) => {
  const { data, error } = await supabase.from('modules').select('*').eq('course_id', courseId).order('order_index');
  if (error) throw error;
  return data || [];
};

export const getLessonsByCourse = async (courseId) => {
  const { data, error } = await supabase.from('lessons').select('*').eq('course_id', courseId).order('order_index');
  if (error) throw error;
  return data || [];
};

export const getUserEnrollment = async (userId, courseId) => {
  const { data, error } = await supabase
    .from('enrollments')
    .select('*')
    .eq('user_id', userId)
    .eq('course_id', courseId)
    .maybeSingle();
  if (error) throw error;
  return data;
};

export const getUserEnrollments = async (userId) => {
  const { data, error } = await supabase.from('enrollments').select('*').eq('user_id', userId);
  if (error) throw error;
  return data || [];
};

export const enrollInCourse = async (userId, courseId) => {
  const existing = await getUserEnrollment(userId, courseId);
  if (existing) return existing;

  const newEnroll = {
    id: `enroll-${Date.now()}`,
    user_id: userId,
    course_id: courseId,
    progress: 0,
    completed_lessons: []
  };
  const { data, error } = await supabase.from('enrollments').insert(newEnroll).select().maybeSingle();
  if (error) throw error;

  await rewardUserXP(userId, 50, "Course Enrollment");
  return data;
};

export const updateLessonProgress = async (userId, courseId, lessonId, isCompleted) => {
  const enroll = await getUserEnrollment(userId, courseId);
  if (!enroll) return null;

  let completed = enroll.completed_lessons || [];
  if (isCompleted) {
    if (!completed.includes(lessonId)) completed.push(lessonId);
  } else {
    completed = completed.filter(id => id !== lessonId);
  }

  const lessons = await getLessonsByCourse(courseId);
  const totalLessons = lessons.length;
  const progress = totalLessons > 0 ? Math.round((completed.length / totalLessons) * 100) : 0;

  const { data, error } = await supabase
    .from('enrollments')
    .update({ 
      completed_lessons: completed, 
      progress, 
      updated_at: new Date().toISOString() 
    })
    .eq('id', enroll.id)
    .select()
    .maybeSingle();
  if (error) throw error;

  if (isCompleted) {
    await rewardUserXP(userId, 20, "Lesson Completed");
  }

  return data;
};

// --- CERTIFICATES ---
export const getCertificates = async () => {
  const { data, error } = await supabase.from('certificates').select('*');
  if (error) throw error;
  return data || [];
};

export const getUserCertificates = async (userId) => {
  const { data, error } = await supabase.from('certificates').select('*').eq('user_id', userId);
  if (error) throw error;
  return data || [];
};

export const getCertificateById = async (id) => {
  const { data, error } = await supabase
    .from('certificates')
    .select('*')
    .or(`id.eq.${id},certificate_id.eq.${id}`)
    .maybeSingle();
  if (error) throw error;
  return data;
};

export const issueCertificate = async (userId, courseId) => {
  const { data: existing } = await supabase
    .from('certificates')
    .select('*')
    .eq('user_id', userId)
    .eq('course_id', courseId)
    .maybeSingle();
  if (existing) return existing;

  const newCert = {
    id: `cert-${Date.now()}`,
    user_id: userId,
    course_id: courseId,
    certificate_id: `TW-CERT-${Math.floor(100000 + Math.random() * 900000)}`,
    issued_at: new Date().toISOString()
  };

  const { data, error } = await supabase.from('certificates').insert(newCert).select().maybeSingle();
  if (error) throw error;

  // Award Certified Badge & Graduation XP
  const profile = await getUserProfile(userId);
  if (profile) {
    const badges = profile.badges || [];
    if (!badges.includes("Certified")) badges.push("Certified");
    await updateUserProfile(userId, { badges });
    await rewardUserXP(userId, 200, "Bootcamp Graduation");
  }

  return data;
};

// --- ADMIN CREATOR HELPERS ---
export const addCourse = async (courseFields) => {
  const newCourse = {
    id: `course-${Date.now()}`,
    ...courseFields
  };
  const { data, error } = await supabase.from('courses').insert(newCourse).select().maybeSingle();
  if (error) throw error;
  return data;
};

export const deleteCourse = async (courseId) => {
  const { error } = await supabase.from('courses').delete().eq('id', courseId);
  if (error) throw error;
};

export const addModule = async (moduleFields) => {
  const newMod = {
    id: `mod-${Date.now()}`,
    ...moduleFields
  };
  const { data, error } = await supabase.from('modules').insert(newMod).select().maybeSingle();
  if (error) throw error;
  return data;
};

export const addLesson = async (lessonFields) => {
  const newLesson = {
    id: `les-${Date.now()}`,
    ...lessonFields
  };
  const { data, error } = await supabase.from('lessons').insert(newLesson).select().maybeSingle();
  if (error) throw error;
  return data;
};
