import { Timer } from "./timer.js";
import {
  renderTimer,
  renderControls,
  renderPresets,
  renderTags,
  renderTotalMinutes,
  renderSessionList,
  showToast,
} from "./ui.js";
import { saveSession, fetchSessions, deleteSession } from "./supabase.js";

// Application State
let activePresetSeconds = 1500;
let activePresetMinutes = 25;
let activeTag = "Web Dev";
let activeWorkspace = localStorage.getItem("lockin_workspace") || "public";

/**
 * Plays a simple pleasant audio chime using Web Audio API on timer completion.
 */
function playCompletionChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const playTone = (freq, startTime, duration) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, startTime);
      gain.gain.setValueAtTime(0.15, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + duration);
    };

    const now = ctx.currentTime;
    playTone(587.33, now, 0.25); // D5
    playTone(880.0, now + 0.2, 0.45); // A5
  } catch (err) {
    console.warn("Audio chime unavailable:", err);
  }
}

/**
 * Handle timer tick updates.
 */
function handleTick(remainingSeconds) {
  renderTimer(remainingSeconds, activeTag);
  renderControls(timer.getState());
}

/**
 * Handle timer completion.
 */
async function handleComplete() {
  playCompletionChime();
  showToast(`Completed! Saving "${activeTag}" to cloud...`, "info", 4000);

  const durationToSave = activePresetMinutes;
  const tagToSave = activeTag;

  try {
    await saveSession(tagToSave, durationToSave, activeWorkspace);
    showToast(
      `✓ Logged ${tagToSave} (${durationToSave}m) successfully!`,
      "success",
      3500,
    );

    // Refresh history and totals
    await loadHistory();
  } catch (err) {
    console.error("Failed to save session:", err);
    showToast("Failed to save session to cloud. See console.", "error", 5000);
  } finally {
    // Reset timer to current preset
    timer.reset();
  }
}

// Initialize Timer instance
const timer = new Timer({
  duration: activePresetSeconds,
  onTick: handleTick,
  onComplete: handleComplete,
});

/**
 * Fetches recent sessions from Supabase and updates the UI.
 */
async function loadHistory() {
  try {
    const sessions = await fetchSessions(activeWorkspace);
    renderSessionList(sessions, false);
    renderTotalMinutes(sessions);
  } catch (err) {
    console.error("Failed to load session history:", err);
    renderSessionList([], false);
    showToast("Could not load session history.", "error", 4000);
  }
}

/**
 * Sets up all DOM event listeners.
 */
function setupEventListeners() {
  // Preset buttons
  const presetButtons = document.querySelectorAll("[data-preset-seconds]");
  presetButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (timer.getState().isRunning) {
        const confirmSwitch = window.confirm(
          "Timer is running. Switch preset and reset?",
        );
        if (!confirmSwitch) return;
      }

      const seconds = Number(btn.getAttribute("data-preset-seconds"));
      const minutes =
        Number(btn.getAttribute("data-preset-minutes")) ||
        Math.ceil(seconds / 60);

      activePresetSeconds = seconds;
      activePresetMinutes = minutes;

      timer.setDuration(seconds);
      renderPresets(seconds);
      renderControls(timer.getState());
    });
  });

  // Quick tag buttons
  const tagButtons = document.querySelectorAll("[data-tag]");
  const customTagInput = document.getElementById("custom-tag-input");

  tagButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selectedTag = btn.getAttribute("data-tag");
      activeTag = selectedTag;
      if (customTagInput) customTagInput.value = "";
      renderTags(activeTag);
      renderTimer(timer.getState().remainingSeconds, activeTag);
    });
  });

  // Custom tag input
  if (customTagInput) {
    const handleTagInput = (e) => {
      const val = e.target.value.trim();
      if (val) {
        activeTag = val;
      } else {
        activeTag = "Web Dev";
      }
      renderTags(activeTag);
      renderTimer(timer.getState().remainingSeconds, activeTag);
    };

    customTagInput.addEventListener("input", handleTagInput);
  }
  const workspaceInput = document.getElementById("workspace-input");
  if (workspaceInput) {
    if (activeWorkspace !== "public") {
      workspaceInput.value = activeWorkspace;
    }

    workspaceInput.addEventListener("change", async (e) => {
      activeWorkspace = e.target.value.trim() || "public";
      localStorage.setItem("lockin_workspace", activeWorkspace);
      await loadHistory();
    });
  }
  // Timer controls
  const startBtn = document.getElementById("btn-start");
  const pauseBtn = document.getElementById("btn-pause");
  const resetBtn = document.getElementById("btn-reset");

  if (startBtn) {
    startBtn.addEventListener("click", () => {
      timer.start();
      renderControls(timer.getState());
    });
  }

  if (pauseBtn) {
    pauseBtn.addEventListener("click", () => {
      timer.pause();
      renderControls(timer.getState());
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      timer.reset();
      renderControls(timer.getState());
    });
  }

  // Delete session (event delegation)
  const sessionList = document.getElementById('session-list');
  if (sessionList) {
    sessionList.addEventListener('click', async (e) => {
      const deleteBtn = e.target.closest('.btn-delete');
      if (!deleteBtn) return;

      const sessionId = deleteBtn.getAttribute('data-id');
      try {
        await deleteSession(sessionId);
        showToast('Session deleted.', 'info', 2500);
        await loadHistory();
      } catch (err) {
        console.error('Failed to delete session:', err);
        showToast('Failed to delete session.', 'error', 4000);
      }
    });
  }
}

/**
 * App bootstrap.
 */
async function init() {
  setupEventListeners();

  renderPresets(activePresetSeconds);
  renderTags(activeTag);
  renderTimer(activePresetSeconds, activeTag);
  renderControls(timer.getState());

  // Initial fetch of session history
  renderSessionList([], true);
  await loadHistory();
}

// Start application
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", init);
} else {
  init();
}
