import { Howl, Howler } from 'howler';

type SoundType =
  | 'bgm'
  | 'jump'
  | 'slide'
  | 'coin'
  | 'powerup'
  | 'crash'
  | 'gameover'
  | 'girlShout'
  | 'boyShout'
  | 'ambience';

interface AudioSettings {
  masterVolume: number;
  musicVolume: number;
  sfxVolume: number;
  muted: boolean;
}

class AudioManager {
  private sounds: Map<SoundType, Howl> = new Map();
  private settings: AudioSettings = {
    masterVolume: 1,
    musicVolume: 0.5,
    sfxVolume: 0.8,
    muted: false,
  };
  private initialized = false;
  private girlShoutInterval: ReturnType<typeof setInterval> | null = null;
  private lastBoyShout = 0;

  initialize() {
    if (this.initialized) return;

    // Generate audio using Web Audio API
    this.createSynthSounds();
    this.initialized = true;
  }

  private createSynthSounds() {
    // Create audio context for synthetic sounds
    const createTone = (frequency: number, duration: number, type: OscillatorType = 'sine') => {
      return () => {
        if (this.settings.muted) return;

        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.value = frequency;
        oscillator.type = type;

        const volume = this.settings.masterVolume * this.settings.sfxVolume;
        gainNode.gain.setValueAtTime(volume * 0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);

        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + duration);
      };
    };

    // Create sound effects using data URIs and Web Audio
    this.sounds.set('jump', new Howl({
      src: ['data:audio/wav;base64,UklGRl9vT19XQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YU'],
      volume: 0.5,
      onloaderror: () => {
        // Fallback to synth
        console.log('Using synth for jump');
      },
    }));

    // Use Web Audio API for all sounds with proper synthesis
    this.playJumpSound = () => this.playSynthTone([400, 500, 600], 0.15, 'square');
    this.playSlideSound = () => this.playSynthTone([200, 150], 0.2, 'sawtooth');
    this.playCoinSound = () => this.playSynthTone([800, 1000, 1200], 0.1, 'sine');
    this.playPowerupSound = () => this.playSynthTone([400, 600, 800, 1000], 0.3, 'sine');
    this.playCrashSound = () => this.playSynthTone([100, 80, 60], 0.3, 'sawtooth');
    this.playGameOverSound = () => this.playSynthTone([400, 300, 200, 100], 0.8, 'sawtooth');
  }

  private playSynthTone = (frequencies: number[], duration: number, type: OscillatorType = 'sine') => {
    if (this.settings.muted) return;

    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const gainNode = audioContext.createGain();

      gainNode.connect(audioContext.destination);

      const volume = this.settings.masterVolume * this.settings.sfxVolume;
      const timeSlice = duration / frequencies.length;

      frequencies.forEach((freq, i) => {
        const oscillator = audioContext.createOscillator();
        oscillator.connect(gainNode);
        oscillator.frequency.value = freq;
        oscillator.type = type;

        const startTime = audioContext.currentTime + (i * timeSlice);
        oscillator.start(startTime);
        oscillator.stop(startTime + timeSlice * 0.9);
      });

      gainNode.gain.setValueAtTime(volume * 0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
    } catch (e) {
      console.warn('Audio playback failed:', e);
    }
  };

  // Public sound methods
  playJumpSound: () => void = () => {};
  playSlideSound: () => void = () => {};
  playCoinSound: () => void = () => {};
  playPowerupSound: () => void = () => {};
  playCrashSound: () => void = () => {};
  playGameOverSound: () => void = () => {};

  playGirlShout() {
    if (this.settings.muted) return;
    this.playSynthTone([300, 350, 400, 350, 300], 0.5, 'sawtooth');
  }

  playBoyShout() {
    if (this.settings.muted || Date.now() - this.lastBoyShout < 3000) return;
    this.lastBoyShout = Date.now();
    this.playSynthTone([200, 250, 300, 250], 0.4, 'square');
  }

  startGirlShoutLoop() {
    if (this.girlShoutInterval) return;

    this.girlShoutInterval = setInterval(() => {
      if (!this.settings.muted) {
        this.playGirlShout();
      }
    }, 5000 + Math.random() * 3000);
  }

  stopGirlShoutLoop() {
    if (this.girlShoutInterval) {
      clearInterval(this.girlShoutInterval);
      this.girlShoutInterval = null;
    }
  }

  startBGM() {
    // Create ambient battlefield sound
    this.playBattlefieldAmbience();
  }

  private playBattlefieldAmbience() {
    if (this.settings.muted) return;

    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const gainNode = audioContext.createGain();
      const filter = audioContext.createBiquadFilter();

      gainNode.connect(filter);
      filter.connect(audioContext.destination);

      filter.type = 'lowpass';
      filter.frequency.value = 200;

      const volume = this.settings.masterVolume * this.settings.musicVolume * 0.1;
      gainNode.gain.value = volume;

      // Create noise for wind/explosion ambience
      const bufferSize = 2 * audioContext.sampleRate;
      const noiseBuffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
      const output = noiseBuffer.getChannelData(0);

      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      const whiteNoise = audioContext.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;
      whiteNoise.connect(gainNode);
      whiteNoise.start();
    } catch (e) {
      console.warn('Ambience playback failed:', e);
    }
  }

  stopBGM() {
    // Stop all sounds
    Howler.stop();
  }

  setMasterVolume(volume: number) {
    this.settings.masterVolume = volume;
    Howler.volume(volume);
  }

  setMusicVolume(volume: number) {
    this.settings.musicVolume = volume;
  }

  setSFXVolume(volume: number) {
    this.settings.sfxVolume = volume;
  }

  toggleMute() {
    this.settings.muted = !this.settings.muted;
    if (this.settings.muted) {
      Howler.mute(true);
    } else {
      Howler.mute(false);
    }
    return this.settings.muted;
  }

  getSettings() {
    return { ...this.settings };
  }

  cleanup() {
    this.stopBGM();
    this.stopGirlShoutLoop();
    this.sounds.forEach((sound) => sound.unload());
    this.sounds.clear();
  }
}

export const audioManager = new AudioManager();
