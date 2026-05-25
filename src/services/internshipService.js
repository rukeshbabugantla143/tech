import { supabase } from '../lib/supabase';
import { rewardUserXP, getUserProfile, updateUserProfile } from './authService';

export const getInternships = async () => {
  const { data, error } = await supabase.from('internships').select('*');
  if (error) throw error;
  return (data || []).map(i => ({
    id: i.id,
    user_id: i.user_id,
    status: i.status,
    level: i.level,
    taskTitle: i.task_title,
    taskDescription: i.task_description,
    submissions: i.submissions || []
  }));
};

export const getUserInternship = async (userId) => {
  const { data, error } = await supabase
    .from('internships')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return {
    id: data.id,
    user_id: data.user_id,
    status: data.status,
    level: data.level,
    taskTitle: data.task_title,
    taskDescription: data.task_description,
    submissions: data.submissions || []
  };
};

export const startInternship = async (userId, level = 'beginner') => {
  const existing = await getUserInternship(userId);
  if (existing) return existing;

  const tasks = {
    beginner: {
      title: "Interactive Dynamic Portfolio Landing Page",
      desc: "Implement a highly dynamic, glowing cyber portfolio showcase incorporating local state preservation, dark modes, CSS grid frameworks, and rich responsive frameworks."
    },
    intermediate: {
      title: "E-Commerce SaaS Dashboard with Real-Time Analytics",
      desc: "Build a stateful administration dashboard utilizing graph charting pipelines, live webhooks, checkout simulations, and state preservation."
    },
    expert: {
      title: "Real-Time Microblogging Platform with Secure Ledger",
      desc: "Deploy a high-frequency fullstack serverless architecture incorporating PostgreSQL triggers, search functions, and RLS policies."
    }
  };

  const selected = tasks[level] || tasks.beginner;

  const newIntern = {
    id: `intern-${Date.now()}`,
    user_id: userId,
    status: 'active',
    level,
    task_title: selected.title,
    task_description: selected.desc,
    submissions: []
  };

  const { data, error } = await supabase.from('internships').insert(newIntern).select().maybeSingle();
  if (error) throw error;
  return data;
};

export const submitInternshipProject = async (userId, githubUrl, liveUrl) => {
  const intern = await getUserInternship(userId);
  if (!intern) return null;

  const newSub = {
    githubUrl,
    liveUrl,
    submittedAt: new Date().toISOString(),
    evaluation: "pending",
    feedback: ""
  };

  const subs = [...(intern.submissions || []), newSub];
  const { data, error } = await supabase
    .from('internships')
    .update({ submissions: subs, status: 'submitted' })
    .eq('id', intern.id)
    .select()
    .maybeSingle();
  if (error) throw error;
  
  await rewardUserXP(userId, 100, "Internship Project Submission");
  return data;
};

export const approveInternshipSubmission = async (userId, status, feedback) => {
  const intern = await getUserInternship(userId);
  if (!intern) return null;

  const subs = [...(intern.submissions || [])];
  if (subs.length > 0) {
    subs[subs.length - 1].evaluation = status;
    subs[subs.length - 1].feedback = feedback;
  }

  const nextStatus = status === 'approved' ? 'completed' : 'active';
  const { data, error } = await supabase
    .from('internships')
    .update({ submissions: subs, status: nextStatus })
    .eq('id', intern.id)
    .select()
    .maybeSingle();
  if (error) throw error;

  if (status === 'approved') {
    await rewardUserXP(userId, 500, "Internship Evaluation Approved");
    
    // Add badge
    const profile = await getUserProfile(userId);
    if (profile) {
      const badges = profile.badges || [];
      const badgeName = `${intern.level.toUpperCase()} Intern`;
      if (!badges.includes(badgeName)) badges.push(badgeName);
      await updateUserProfile(userId, { badges });
    }
  }

  return data;
};

export const promoteInternshipLevel = async (userId) => {
  const intern = await getUserInternship(userId);
  if (!intern || intern.status !== 'completed') return null;

  let nextLevel = 'beginner';
  if (intern.level === 'beginner') nextLevel = 'intermediate';
  else if (intern.level === 'intermediate') nextLevel = 'expert';
  else return intern; // Already expert complete

  const tasks = {
    intermediate: {
      title: "E-Commerce SaaS Dashboard with Real-Time Analytics",
      desc: "Build a stateful administration dashboard utilizing graph charting pipelines, live webhooks, checkout simulations, and state preservation."
    },
    expert: {
      title: "Real-Time Microblogging Platform with Secure Ledger",
      desc: "Deploy a high-frequency fullstack serverless architecture incorporating PostgreSQL triggers, search functions, and RLS policies."
    }
  };

  const selected = tasks[nextLevel];

  const { data, error } = await supabase
    .from('internships')
    .update({
      level: nextLevel,
      status: 'active',
      task_title: selected.title,
      task_description: selected.desc,
      submissions: []
    })
    .eq('id', intern.id)
    .select()
    .maybeSingle();
  if (error) throw error;
  return data;
};
