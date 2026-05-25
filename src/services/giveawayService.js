import { supabase } from '../lib/supabase';

export const getGiveaways = async () => {
  const { data, error } = await supabase.from('giveaways').select('*');
  if (error) throw error;
  return data || [];
};

export const joinGiveaway = async (giveawayId, userEmail) => {
  const { data: g, error: getErr } = await supabase.from('giveaways').select('*').eq('id', giveawayId).maybeSingle();
  if (getErr || !g) return null;

  const list = g.participants || [];
  if (!list.includes(userEmail)) {
    list.push(userEmail);
  }

  const { data, error } = await supabase
    .from('giveaways')
    .update({ participants: list })
    .eq('id', giveawayId)
    .select()
    .maybeSingle();
  if (error) throw error;
  return data;
};

export const selectGiveawayWinner = async (giveawayId) => {
  const { data: g, error: getErr } = await supabase.from('giveaways').select('*').eq('id', giveawayId).maybeSingle();
  if (getErr || !g || !g.participants || g.participants.length === 0) return "No entrants available";

  const idx = Math.floor(Math.random() * g.participants.length);
  const winner = g.participants[idx];

  const { error } = await supabase
    .from('giveaways')
    .update({ winner_email: winner, status: 'completed' })
    .eq('id', giveawayId);
  if (error) throw error;

  return winner;
};
