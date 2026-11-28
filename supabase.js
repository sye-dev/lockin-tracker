import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import { SUPABASE_URL, SUPABASE_KEY } from './config.js';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

/**
 * Saves a completed focus session to Supabase.
 * @param {string} taskTag - Subject or task name (e.g. 'Web Dev', 'C++', 'Math')
 * @param {number} durationMinutes - Focus duration in minutes
 * @returns {Promise<Array>} The inserted row data
 */
export async function saveSession(taskTag, durationMinutes) {
  const cleanTag = (taskTag && taskTag.trim()) || 'General Focus';
  const minutes = Math.max(1, Math.round(durationMinutes));

  const { data, error } = await supabase
    .from('focus_sessions')
    .insert([
      {
        task_tag: cleanTag,
        duration_minutes: minutes
      }
    ])
    .select();

  if (error) {
    console.error('Failed to save focus session:', error);
    throw error;
  }

  return data;
}

/**
 * Fetches recent focus sessions ordered by completion time descending.
 * @param {number} [limit=50] - Maximum number of sessions to retrieve
 * @returns {Promise<Array>} List of session records
 */
export async function fetchSessions(limit = 50) {
  const { data, error } = await supabase
    .from('focus_sessions')
    .select('*')
    .order('completed_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Failed to fetch focus sessions:', error);
    throw error;
  }

  return data || [];
}
