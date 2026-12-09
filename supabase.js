import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';
import { SUPABASE_URL, SUPABASE_KEY } from './config.js';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

/**
 * Saves a completed focus session to Supabase.
 * @param {string} taskTag - Subject or task name (e.g. 'Web Dev', 'C++', 'Math')
 * @param {number} durationMinutes - Focus duration in minutes
 * @param {string} [workspaceId='public'] - Private workspace passcode
 * @returns {Promise<Array>} The inserted row data
 */
export async function saveSession(taskTag, durationMinutes, workspaceId = 'public') {
  const cleanTag = (taskTag && taskTag.trim()) || 'General Focus';
  const minutes = Math.max(1, Math.round(durationMinutes));
  const cleanWorkspace = (workspaceId && workspaceId.trim()) || 'public';

  const { data, error } = await supabase
    .from('focus_sessions')
    .insert([
      {
        task_tag: cleanTag,
        duration_minutes: minutes,
        workspace_id: cleanWorkspace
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
 * Fetches recent focus sessions for a workspace ordered by completion time descending.
 * @param {string} [workspaceId='public'] - Private workspace passcode
 * @param {number} [limit=50] - Maximum number of sessions to retrieve
 * @returns {Promise<Array>} List of session records
 */
export async function fetchSessions(workspaceId = 'public', limit = 50) {
  const cleanWorkspace = (workspaceId && workspaceId.trim()) || 'public';

  const { data, error } = await supabase
    .from('focus_sessions')
    .select('*')
    .eq('workspace_id', cleanWorkspace)
    .order('completed_at', { ascending: false })
    .limit(limit);

  if (error) {
    console.error('Failed to fetch focus sessions:', error);
    throw error;
  }

  return data || [];
}

/**
 * Deletes a focus session by its UUID from Supabase.
 * @param {string} id - Primary key UUID of the session row
 * @returns {Promise<void>}
 */
export async function deleteSession(id) {
  if (!id) throw new Error('Session ID is required');

  const { error } = await supabase
    .from('focus_sessions')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Failed to delete focus session:', error);
    throw error;
  }
}