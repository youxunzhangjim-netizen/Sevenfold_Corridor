import sea from "../assets/audio/sea.mp3";
import rain from "../assets/audio/rain.mp3";
import clock from "../assets/audio/clock.mp3";
import piano from "../assets/audio/childhood.mp3";
import paper from "../assets/audio/paper.mp3";
/** All media is embedded. No network calls, microphone, autoplay or voice synthesis. */
export class RyokanAudio {
  private ctx: AudioContext | null = null;
  private ambience = [sea, rain, clock, piano].map((url) => {
    const a = new Audio(url);
    a.loop = true;
    a.volume = 0;
    a.preload = "none";
    return a;
  });
  private oneShots: HTMLAudioElement[] = [];
  private targets = [0.2, 0, 0, 0.1];
  private ticker = 0;
  private active = false;
  private paused = true;
  private unavailable = false;
  enabled = true;
  music = true;
  constructor(private problem: (message: string) => void) {}
  async unlock() {
    if (this.unavailable) return;
    try {
      this.ctx ??= new AudioContext();
      await this.ctx.resume();
      this.active = true;
      this.paused = false;
      await this.sync();
      if (!this.ticker) this.ticker = window.setInterval(() => this.fade(), 80);
    } catch (e) {
      this.unavailable = true;
      this.problem(e instanceof Error ? e.message : "Audio unavailable");
    }
  }
  private async sync() {
    if (!this.active || this.paused || !this.enabled) {
      this.ambience.forEach((a) => a.pause());
      return;
    }
    await Promise.all(
      this.ambience.map((a, i) =>
        i === 3 && !this.music
          ? Promise.resolve(a.pause())
          : a.play().catch((e) => {
              this.problem(
                e instanceof Error ? e.message : "Audio playback unavailable",
              );
            }),
      ),
    );
  }
  private fade() {
    this.ambience.forEach((a, i) => {
      const target =
        this.enabled && !this.paused && (i !== 3 || this.music)
          ? this.targets[i]
          : 0;
      a.volume = Math.max(0, Math.min(1, a.volume + (target - a.volume) * 0.1));
    });
  }
  scene(raining: boolean, hasClock: boolean) {
    this.targets = [
      raining ? 0.1 : 0.2,
      raining ? 0.16 : 0,
      hasClock ? 0.055 : 0,
      0.1,
    ];
  }
  async configure(sound: boolean, music: boolean, play = false) {
    this.enabled = sound;
    this.music = music;
    if (!sound) {
      this.pause();
      return;
    }
    if (play) await this.unlock();
    else await this.sync();
  }
  pause() {
    this.paused = true;
    this.oneShots.forEach((a) => a.pause());
    this.oneShots = [];
    this.ambience.forEach((a) => a.pause());
    if (this.ctx?.state === "running")
      void this.ctx.suspend().catch((e) => this.problem(String(e)));
  }
  async resume() {
    if (this.active && this.enabled) await this.unlock();
  }
  cue(kind: "step" | "turn" | "pickup" | "locked" | "win") {
    if (
      !this.ctx ||
      !this.enabled ||
      this.paused ||
      this.ctx.state !== "running"
    )
      return;
    const c = this.ctx,
      t = c.currentTime;
    const notes =
      kind === "win"
        ? [196, 246.94, 293.66, 392]
        : kind === "pickup"
          ? [392, 587.33]
          : kind === "turn"
            ? [196, 220, 293.66]
            : kind === "locked"
              ? [94]
              : [130];
    notes.forEach((freq, i) => {
      const o = c.createOscillator(),
        g = c.createGain();
      o.type = "sine";
      o.frequency.setValueAtTime(freq, t + i * 0.1);
      if (kind === "step")
        o.frequency.exponentialRampToValueAtTime(65, t + 0.065);
      const duration = kind === "step" ? 0.1 : kind === "locked" ? 0.15 : 1.5;
      o.connect(g);
      g.connect(c.destination);
      g.gain.setValueAtTime(0, t + i * 0.1);
      g.gain.linearRampToValueAtTime(
        kind === "step" ? 0.045 : 0.032,
        t + i * 0.1 + 0.012,
      );
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.1 + duration);
      o.start(t + i * 0.1);
      o.stop(t + i * 0.1 + duration + 0.02);
    });
    if (kind === "turn") {
      const a = new Audio(paper);
      this.oneShots.push(a);
      a.onended = () => {
        this.oneShots = this.oneShots.filter((x) => x !== a);
      };
      a.volume = 0.18;
      void a.play().catch((e) => this.problem(String(e)));
    }
  }
  destroy() {
    this.pause();
    clearInterval(this.ticker);
    if (this.ctx) void this.ctx.close().catch((e) => this.problem(String(e)));
  }
}
