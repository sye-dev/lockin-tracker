/**
 * Isolated countdown timer with callback hooks for tick updates and completion.
 */
export class Timer {
  /**
   * @param {Object} options
   * @param {number} [options.duration=1500] - Duration in seconds (default 25 min)
   * @param {function(number, number): void} [options.onTick] - Called every second with (remainingSeconds, totalSeconds)
   * @param {function(): void} [options.onComplete] - Called when timer reaches 0
   */
  constructor({ duration = 1500, onTick = () => {}, onComplete = () => {} } = {}) {
    this.totalSeconds = duration;
    this.remainingSeconds = duration;
    this.onTick = onTick;
    this.onComplete = onComplete;
    this.intervalId = null;
    this.isRunning = false;
    this.isPaused = false;
  }

  /**
   * Updates initial duration and resets remaining time.
   * @param {number} seconds
   */
  setDuration(seconds) {
    this.stopInterval();
    this.totalSeconds = Math.max(1, Math.floor(seconds));
    this.remainingSeconds = this.totalSeconds;
    this.isRunning = false;
    this.isPaused = false;
    this.onTick(this.remainingSeconds, this.totalSeconds);
  }

  /**
   * Starts or resumes countdown.
   */
  start() {
    if (this.isRunning) return;

    if (this.remainingSeconds <= 0) {
      this.remainingSeconds = this.totalSeconds;
    }

    this.isRunning = true;
    this.isPaused = false;

    this.stopInterval();
    this.intervalId = setInterval(() => {
      this.tick();
    }, 1000);
  }

  /**
   * Internal tick handler.
   */
  tick() {
    if (this.remainingSeconds > 0) {
      this.remainingSeconds -= 1;
      this.onTick(this.remainingSeconds, this.totalSeconds);

      if (this.remainingSeconds === 0) {
        this.stopInterval();
        this.isRunning = false;
        this.isPaused = false;
        this.onComplete();
      }
    }
  }

  /**
   * Pauses the timer without resetting remaining time.
   */
  pause() {
    if (!this.isRunning) return;
    this.stopInterval();
    this.isRunning = false;
    this.isPaused = true;
  }

  /**
   * Resets timer back to totalSeconds.
   */
  reset() {
    this.stopInterval();
    this.remainingSeconds = this.totalSeconds;
    this.isRunning = false;
    this.isPaused = false;
    this.onTick(this.remainingSeconds, this.totalSeconds);
  }

  /**
   * Helper to safely clear interval.
   */
  stopInterval() {
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  /**
   * Current timer status.
   */
  getState() {
    return {
      isRunning: this.isRunning,
      isPaused: this.isPaused,
      remainingSeconds: this.remainingSeconds,
      totalSeconds: this.totalSeconds
    };
  }
}
