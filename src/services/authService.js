import { supabase } from '../lib/supabase';

/**
 * Signs up a new student account using Supabase Auth.
 * Automatically saves custom metadata which trigger copies into public.profiles!
 */
export const signUpUser = async (name, email, password, college, branch, year, phone) => {
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password,
    options: {
      data: {
        name,
        phone,
        college,
        branch,
        year,
        role: 'student'
      }
    }
  });
  if (error) throw error;
  return data.user;
};

/**
 * Authenticates email and password session.
 */
export const signInUser = async (email, password) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password
  });
  if (error) throw error;
  return data.user;
};

/**
 * Clears current session token.
 */
export const signOutUser = async () => {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
};

/**
 * Retreives extra profile details.
 */
export const getUserProfile = async (userId) => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();
  if (error) throw error;
  return data;
};

/**
 * Updates profile fields.
 */
export const updateUserProfile = async (userId, fields) => {
  const { data, error } = await supabase
    .from('profiles')
    .update(fields)
    .eq('id', userId)
    .select()
    .maybeSingle();
  if (error) throw error;
  return data;
};

/**
 * Retreives active students (Admin).
 */
export const getUsers = async () => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*');
  if (error) throw error;
  return data || [];
};

/**
 * Rewards student XP.
 */
export const rewardUserXP = async (userId, amount, reason = "Activity Reward") => {
  const profile = await getUserProfile(userId);
  if (!profile) return null;
  
  const updatedXP = (profile.xp || 0) + amount;
  return await updateUserProfile(userId, { xp: updatedXP });
};

/**
 * Increments daily login streak.
 */
export const incrementStreak = async (userId) => {
  const profile = await getUserProfile(userId);
  if (!profile) return null;
  
  const updatedStreak = (profile.streak || 0) + 1;
  return await updateUserProfile(userId, { 
    streak: updatedStreak, 
    last_login: new Date().toISOString() 
  });
};

/**
 * Retrieves profile by email.
 */
export const getUserByEmail = async (email) => {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('email', email.trim())
    .maybeSingle();
  if (error) throw error;
  return data;
};

/**
 * Creates a silent profile with a random password (useful for slot transfers).
 */
export const createSilentProfile = async (email) => {
  const tempPassword = `Temp-${Math.random().toString(36).slice(-8)}`;
  const { data, error } = await supabase.auth.signUp({
    email: email.trim(),
    password: tempPassword,
    options: {
      data: {
        name: email.split('@')[0],
        role: 'student'
      }
    }
  });
  if (error) throw error;
  return await getUserProfile(data.user.id);
};

/**
 * Creates a raw profile row directly in the public.profiles table.
 */
export const createProfileRow = async (id, email, name, role, college, branch, year, phone) => {
  const { data, error } = await supabase
    .from('profiles')
    .insert([{
      id,
      email,
      name,
      role: role || 'student',
      college: college || '',
      branch: branch || '',
      year: year || '',
      phone: phone || '',
      xp: 0,
      streak: 0
    }])
    .select()
    .maybeSingle();
  if (error) throw error;
  return data;
};
