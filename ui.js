/**
 * UI Rendering Module - Isolated DOM manipulation and state rendering.
 */

export function formatTime(totalSeconds) {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safeSeconds / 60);
  const seconds = safeSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function formatDateTime(isoString) {
  if (!isoString) return 'Just now';
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return 'Recently';
  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit'
  }).format(date);
}

export function renderTimer(seconds, activeTag = '') {
  const displayEl = document.getElementById('timer-display');
  const formatted = formatTime(seconds);
  if (displayEl) {
    displayEl.textContent = formatted;
  }
  const prefix = activeTag ? `[${activeTag}] ` : '';
  document.title = `${prefix}${formatted} - Lock-In Tracker`;
}

export function renderControls({ isRunning, isPaused, remainingSeconds, totalSeconds }) {
  const startBtn = document.getElementById('btn-start');
  const pauseBtn = document.getElementById('btn-pause');
  const resetBtn = document.getElementById('btn-reset');
  if (!startBtn || !pauseBtn || !resetBtn) return;

  if (isRunning) {
    startBtn.disabled = true;
    startBtn.textContent = 'Start';
    pauseBtn.disabled = false;
    resetBtn.disabled = false;
  } else if (isPaused) {
    startBtn.disabled = false;
    startBtn.textContent = 'Resume';
    pauseBtn.disabled = true;
    resetBtn.disabled = false;
  } else {
    startBtn.disabled = false;
    startBtn.textContent = 'Start';
    pauseBtn.disabled = true;
    resetBtn.disabled = remainingSeconds === totalSeconds;
  }
}

export function renderPresets(activeSeconds) {
  const presetButtons = document.querySelectorAll('[data-preset-seconds]');
  presetButtons.forEach(btn => {
    const seconds = Number(btn.getAttribute('data-preset-seconds'));
    const isMatch = seconds === activeSeconds;
    btn.classList.toggle('active', isMatch);
    btn.setAttribute('aria-pressed', String(isMatch));
  });
}

export function renderTags(currentTag) {
  const tagButtons = document.querySelectorAll('[data-tag]');
  const customInput = document.getElementById('custom-tag-input');
  let matched = false;

  tagButtons.forEach(btn => {
    const isMatch = btn.getAttribute('data-tag').toLowerCase() === currentTag.toLowerCase();
    btn.classList.toggle('active', isMatch);
    btn.setAttribute('aria-pressed', String(isMatch));
    if (isMatch) matched = true;
  });

  if (customInput && !matched && customInput.value !== currentTag) {
    customInput.value = currentTag;
  }
}

export function renderTotalMinutes(sessions) {
  const badgeEl = document.getElementById('total-minutes-badge');
  if (!badgeEl) return;

  const total = (sessions || []).reduce((sum, s) => sum + (Number(s.duration_minutes) || 0), 0);
  if (total >= 60) {
    const hrs = (total / 60).toFixed(1);
    badgeEl.textContent = `${total} min (${hrs} hrs)`;
  } else {
    badgeEl.textContent = `${total} min`;
  }
}

export function renderSessionList(sessions, isLoading = false) {
  const listEl = document.getElementById('session-list');
  if (!listEl) return;

  if (isLoading) {
    listEl.innerHTML = '<li class="session-item state-msg">Loading sessions...</li>';
    return;
  }

  if (!sessions || sessions.length === 0) {
    listEl.innerHTML = '<li class="session-item state-msg">No completed sessions yet. Start locking in!</li>';
    return;
  }

  listEl.innerHTML = sessions.map(session => {
    const tag = escapeHtml(session.task_tag || 'General Focus');
    const mins = Number(session.duration_minutes) || 0;
    const time = formatDateTime(session.completed_at);
    return `
      <li class="session-item">
        <div class="session-info">
          <span class="session-tag">${tag}</span>
          <span class="session-time">${time}</span>
        </div>
        <div class="session-duration">
          <span class="duration-badge">${mins} min</span>
          <button type="button" class="btn-delete" data-id="${session.id}" aria-label="Delete session">×</button>
        </div>
      </li>
    `;
  }).join('');
}

let toastTimeoutId = null;
export function showToast(message, type = 'info', duration = 3000) {
  const toastEl = document.getElementById('toast');
  if (!toastEl) return;

  clearTimeout(toastTimeoutId);
  toastEl.textContent = message;
  toastEl.className = `toast toast-${type} toast-visible`;

  if (duration > 0) {
    toastTimeoutId = setTimeout(() => {
      toastEl.classList.remove('toast-visible');
    }, duration);
  }
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
