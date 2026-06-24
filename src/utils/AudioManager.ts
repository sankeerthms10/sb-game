import { Howler } from 'howler';

interface AudioSettings {
  masterVolume: number;
  musicVolume: number;
  sfxVolume: number;
  muted: boolean;
}

class AudioManager {
  private settings: AudioSettings = {
    masterVolume: 1,
    musicVolume: 0.5,
    sfxVolume: 0.8,
    muted: false,
  };
  private initialized = false;
  private girlShoutInterval: ReturnType<typeof setInterval> | null = null;
  private lastBoyShout = 0;
  private lastGirlShout = 0;

  initialize() {
    if (this.initialized) return;
    this.initialized = true;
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

  playJumpSound = () => this.playSynthTone([400, 500, 600], 0.15, 'square');
  playSlideSound = () => this.playSynthTone([200, 150], 0.2, 'sawtooth');
  playCoinSound = () => this.playSynthTone([800, 1000, 1200], 0.1, 'sine');
  playPowerupSound = () => this.playSynthTone([400, 600, 800, 1000], 0.3, 'sine');
  playCrashSound = () => this.playSynthTone([100, 80, 60], 0.3, 'sawtooth');
  playGameOverSound = () => this.playSynthTone([400, 300, 200, 100], 0.8, 'sawtooth');

  playGirlShout() {
    if (this.settings.muted) return;

    // Use Web Speech API to speak Malayalam: "ഗൗതമ് അവിടെ നിക്കൂ" (Gautham avde nikku - Gautham, stop there!)
    if ('speechSynthesis' in window) {
      speechSynthesis.cancel();

      // Malayalam text: "ഗൗതമ് അവിടെ നിക്കൂ!"
      const utterance = new SpeechSynthesisUtterance('ഗൗതമ് അവിടെ നിക്കൂ!');
      utterance.lang = 'ml-IN'; // Malayalam language code
      utterance.rate = 1.1;
      utterance.pitch = 1.3;
      utterance.volume = this.settings.masterVolume * this.settings.sfxVolume;

      // Try to get a Malayalam voice, or fallback to any Indian voice
      const voices = speechSynthesis.getVoices();
      const malayalamVoice = voices.find(voice =>
        voice.lang.includes('ml') ||
        voice.lang.includes('ML') ||
        voice.name.toLowerCase().includes('malayalam')
      );

      if (malayalamVoice) {
        utterance.voice = malayalamVoice;
      } else {
        // Fallback to any Indian voice
        const indianVoice = voices.find(voice =>
          voice.lang.includes('IN') ||
          voice.name.toLowerCase().includes('indian')
        );
        if (indianVoice) {
          utterance.voice = indianVoice;
        }
      }

      utterance.onerror = () => {
        this.playSynthTone([300, 350, 400, 350, 300], 0.5, 'sawtooth');
      };

      speechSynthesis.speak(utterance);
    } else {
      this.playSynthTone([300, 350, 400, 350, 300], 0.5, 'sawtooth');
    }
  }

  playBoyShout() {
    if (this.settings.muted || Date.now() - this.lastBoyShout < 3000) return;
    this.lastBoyShout = Date.now();

    // Use Web Speech API to speak Malayalam: "നിന്നെ എന്നെ കിട്ടൂലാ" (Nink enne kitoola - You can't catch me!)
    if ('speechSynthesis' in window) {
      speechSynthesis.cancel();

      // Malayalam text: "നിന്നെ എന്നെ കിട്ടൂലാ!"
      const utterance = new SpeechSynthesisUtterance('നിന്നെ എന്നെ കിട്ടൂലാ!');
      utterance.lang = 'ml-IN';
      utterance.rate = 1.2;
      utterance.pitch = 0.9;
      utterance.volume = this.settings.masterVolume * this.settings.sfxVolume;

      // Try to get a Malayalam voice
      const voices = speechSynthesis.getVoices();
      const malayalamVoice = voices.find(voice =>
        voice.lang.includes('ml') ||
        voice.lang.includes('ML') ||
        voice.name.toLowerCase().includes('malayalam')
      );

      if (malayalamVoice) {
        utterance.voice = malayalamVoice;
      } else {
        const indianVoice = voices.find(voice =>
          voice.lang.includes('IN') ||
          voice.name.toLowerCase().includes('indian')
        );
        if (indianVoice) {
          utterance.voice = indianVoice;
        }
      }

      speechSynthesis.speak(utterance);
    } else {
      this.playSynthTone([200, 250, 300, 250], 0.4, 'square');
    }
  }

  startGirlShoutLoop() {
    if (this.girlShoutInterval) return;

    // Load voices (needed for some browsers)
    if ('speechSynthesis' in window) {
      speechSynthesis.getVoices();
    }

    this.girlShoutInterval = setInterval(() => {
      if (!this.settings.muted && Date.now() - this.lastGirlShout > 4000) {
        this.lastGirlShout = Date.now();
        this.playGirlShout();
      }
    }, 4000 + Math.random() * 2000);
  }

  stopGirlShoutLoop() {
    if (this.girlShoutInterval) {
      clearInterval(this.girlShoutInterval);
      this.girlShoutInterval = null;
    }
    if ('speechSynthesis' in window) {
      speechSynthesis.cancel();
    }
  }

  startBGM() {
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
      if ('speechSynthesis' in window) {
        speechSynthesis.cancel();
      }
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
  }
}

export const audioManager = new AudioManager();
