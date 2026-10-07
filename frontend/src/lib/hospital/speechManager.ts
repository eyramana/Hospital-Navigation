import type { AppLanguage } from "./types";

export type SpeechState =
  | "IDLE"
  | "QUEUED"
  | "SPEAKING"
  | "PAUSED"
  | "FINISHED"
  | "CANCELLED"
  | "ERROR";

export enum SpeechPriority {
  EMERGENCY = 1,
  ARRIVAL = 2,
  TURN = 3,
  FLOOR_TRANSITION = 4,
  WALK_INSTRUCTION = 5,
  INFO_NLP = 6,
}

export interface SpeechQueueItem {
  id: string; // Unique ID (e.g. instruction.id or event ID)
  text: string;
  lang: AppLanguage;
  priority: SpeechPriority;
  sessionId: string;
  onStart?: (() => void) | undefined;
  onEnd?: (() => void) | undefined;
  onError?: ((err: any) => void) | undefined;
  onBoundary?: ((charIndex: number, charLength: number) => void) | undefined;
}

export const LANGUAGE_CONFIG: Record<
  AppLanguage,
  {
    name: string;
    nativeName: string;
    locale: string;
    speechRecognition: string;
    speechSynthesis: string;
  }
> = {
  en: {
    name: "English",
    nativeName: "English",
    locale: "en-IN",
    speechRecognition: "en-IN",
    speechSynthesis: "en-IN",
  },
  hi: {
    name: "Hindi",
    nativeName: "हिन्दी",
    locale: "hi-IN",
    speechRecognition: "hi-IN",
    speechSynthesis: "hi-IN",
  },
  ta: {
    name: "Tamil",
    nativeName: "தமிழ்",
    locale: "ta-IN",
    speechRecognition: "ta-IN",
    speechSynthesis: "ta-IN",
  },
  te: {
    name: "Telugu",
    nativeName: "తెలుగు",
    locale: "te-IN",
    speechRecognition: "te-IN",
    speechSynthesis: "te-IN",
  },
};

/**
 * SpeechManager - Authoritative Singleton Speech Controller for HAV NAV.
 * Prevents overlapping voices, prevents cutting sentences midway,
 * prevents duplicate speech on distance updates, and handles multilingual voices.
 */
class SpeechManagerClass {
  private synth: SpeechSynthesis | null =
    typeof window !== "undefined" ? window.speechSynthesis : null;
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private currentItem: SpeechQueueItem | null = null;
  private state: SpeechState = "IDLE";
  private activeSessionId: string = "";
  private spokenIdsThisSession: Set<string> = new Set();
  private queue: SpeechQueueItem[] = [];
  private cachedVoices: SpeechSynthesisVoice[] = [];
  private listeners: Set<(state: SpeechState, currentId: string | null) => void> = new Set();

  constructor() {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      this.initVoices();
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = () => {
          this.initVoices();
        };
      }
    }
  }

  private initVoices(): void {
    if (!this.synth) return;
    try {
      this.cachedVoices = this.synth.getVoices() || [];
    } catch {
      this.cachedVoices = [];
    }
  }

  public subscribe(fn: (state: SpeechState, currentId: string | null) => void): () => void {
    this.listeners.add(fn);
    fn(this.state, this.currentItem?.id ?? null);
    return () => this.listeners.delete(fn);
  }

  private notify(): void {
    for (const fn of this.listeners) {
      fn(this.state, this.currentItem?.id ?? null);
    }
  }

  public getState(): SpeechState {
    return this.state;
  }

  public isSpeaking(): boolean {
    return this.state === "SPEAKING";
  }

  public getActiveSessionId(): string {
    return this.activeSessionId;
  }

  /**
   * Sets new session ID and cancels any ongoing or queued speech from previous session.
   */
  public setSession(sessionId: string): void {
    if (this.activeSessionId !== sessionId) {
      this.cancel("New session started");
      this.activeSessionId = sessionId;
      this.spokenIdsThisSession.clear();
      this.queue = [];
    }
  }

  /**
   * Checks if an instruction has already been spoken in current session.
   */
  public hasSpoken(instructionId: string): boolean {
    return this.spokenIdsThisSession.has(instructionId);
  }

  /**
   * Finds the best matching voice for the requested language.
   */
  public getBestVoice(lang: AppLanguage): SpeechSynthesisVoice | null {
    if (!this.synth) return null;
    if (this.cachedVoices.length === 0) {
      this.initVoices();
    }
    const voices = this.cachedVoices;
    if (voices.length === 0) return null;

    const targetLocale = LANGUAGE_CONFIG[lang]?.speechSynthesis || "en-IN";
    const langPrefix = targetLocale.split("-")[0]!.toLowerCase();

    // 1. Exact locale match (e.g. "hi-IN", "ta-IN")
    const exact = voices.find((v) => v.lang.toLowerCase() === targetLocale.toLowerCase());
    if (exact) return exact;

    // 2. Language prefix match (e.g. starts with "ta", "hi")
    const prefixMatch = voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));
    if (prefixMatch) return prefixMatch;

    // 3. Name match containing language name
    const langName = LANGUAGE_CONFIG[lang]?.name.toLowerCase() || "";
    const nameMatch = voices.find((v) => v.name.toLowerCase().includes(langName));
    if (nameMatch) return nameMatch;

    // 4. Default voice
    const defaultVoice = voices.find((v) => v.default);
    if (defaultVoice) return defaultVoice;

    return voices[0] ?? null;
  }

  /**
   * Enqueues or immediately speaks an instruction.
   * If already spoken in this session, silently ignores to prevent repeat speech on distance changes.
   */
  public speak(item: SpeechQueueItem): void {
    if (!this.synth) {
      item.onEnd?.();
      return;
    }

    // Ignore if session mismatch
    if (this.activeSessionId && item.sessionId && item.sessionId !== this.activeSessionId) {
      return;
    }

    // Deduplication check: do NOT re-speak the same instruction twice in a session
    if (this.spokenIdsThisSession.has(item.id)) {
      return;
    }

    // If currently speaking a lower-priority message and incoming item has higher priority
    if (this.state === "SPEAKING" && this.currentItem) {
      if (item.priority < this.currentItem.priority) {
        // Higher priority preempts current speech (e.g. arrival interrupts walk)
        this.cancelCurrentOnly();
        this.spokenIdsThisSession.add(item.id);
        this.playUtterance(item);
        return;
      } else {
        // If incoming has lower or equal priority and is already queued, don't duplicate
        if (!this.queue.some((q) => q.id === item.id)) {
          this.queue.push(item);
          // Sort queue by priority ascending (1 = highest)
          this.queue.sort((a, b) => a.priority - b.priority);
        }
        return;
      }
    }

    // Ready to speak immediately
    this.spokenIdsThisSession.add(item.id);
    this.playUtterance(item);
  }

  private playUtterance(item: SpeechQueueItem): void {
    if (!this.synth) return;

    try {
      // Ensure any lingering speech is cleanly stopped
      this.synth.cancel();

      const text = item.text.trim();
      if (!text) {
        item.onEnd?.();
        this.processNextInQueue();
        return;
      }

      const utterance = new SpeechSynthesisUtterance(text);
      const targetLocale = LANGUAGE_CONFIG[item.lang]?.speechSynthesis || "en-IN";
      utterance.lang = targetLocale;
      utterance.rate = 0.95;
      utterance.pitch = 1.0;

      const voice = this.getBestVoice(item.lang);
      if (voice) {
        utterance.voice = voice;
      }

      this.currentItem = item;
      this.currentUtterance = utterance;
      this.state = "SPEAKING";
      this.notify();

      utterance.onstart = () => {
        this.state = "SPEAKING";
        this.notify();
        item.onStart?.();
      };

      utterance.onboundary = (e: SpeechSynthesisEvent) => {
        item.onBoundary?.(e.charIndex, (e as any).charLength || 0);
      };

      utterance.onend = () => {
        this.state = "FINISHED";
        this.currentUtterance = null;
        this.currentItem = null;
        this.notify();
        item.onEnd?.();
        this.processNextInQueue();
      };

      utterance.onerror = (e) => {
        // Cancelled errors are expected when user stops or interrupts
        if (e.error !== "canceled" && e.error !== "interrupted") {
          console.warn("[TTS] Speech synthesis error caught safely:", e.error);
        }
        this.state = "ERROR";
        this.currentUtterance = null;
        this.currentItem = null;
        this.notify();
        item.onError?.(e);
        this.processNextInQueue();
      };

      this.synth.speak(utterance);
    } catch (err) {
      console.warn("[TTS] Speech execution failed:", err);
      this.state = "ERROR";
      this.currentUtterance = null;
      this.currentItem = null;
      this.notify();
      item.onError?.(err);
      this.processNextInQueue();
    }
  }

  private processNextInQueue(): void {
    if (this.queue.length === 0) {
      this.state = "IDLE";
      this.notify();
      return;
    }
    const next = this.queue.shift();
    if (next) {
      if (next.sessionId && this.activeSessionId && next.sessionId !== this.activeSessionId) {
        // Discard stale session item
        this.processNextInQueue();
        return;
      }
      this.spokenIdsThisSession.add(next.id);
      this.playUtterance(next);
    }
  }

  private cancelCurrentOnly(): void {
    if (this.synth) {
      try {
        this.synth.cancel();
      } catch {
        // ignore
      }
    }
    this.currentUtterance = null;
    this.currentItem = null;
    this.state = "IDLE";
  }

  /**
   * Completely cancels all speech and clears the queue.
   */
  public cancel(_reason?: string): void {
    this.queue = [];
    this.cancelCurrentOnly();
    this.state = "CANCELLED";
    this.notify();
    // Return to IDLE
    setTimeout(() => {
      if (this.state === "CANCELLED") {
        this.state = "IDLE";
        this.notify();
      }
    }, 50);
  }

  public pause(): void {
    if (this.synth && this.synth.speaking) {
      try {
        this.synth.pause();
        this.state = "PAUSED";
        this.notify();
      } catch {
        // ignore
      }
    }
  }

  public resume(): void {
    if (this.synth && this.synth.paused) {
      try {
        this.synth.resume();
        this.state = "SPEAKING";
        this.notify();
      } catch {
        // ignore
      }
    }
  }
}

export const SpeechManager = new SpeechManagerClass();
