// Magical Birthday Surprise - Shared JS Helpers

// Audio Synthesizer Engine
class BirthdayAudioEngine {
  constructor() {
    this.audioCtx = null;
    this.isPlaying = false;
    this.melodyInterval = null;
    this.chordInterval = null;
    this.notes = {
      'C4': 261.63, 'D4': 293.66, 'E4': 329.63, 'F4': 349.23, 'G4': 392.00, 'A4': 440.00, 'B4': 493.88,
      'C5': 523.25, 'D5': 587.33, 'E5': 659.25, 'F5': 698.46, 'G5': 783.99, 'A5': 880.00, 'B5': 987.77,
      'C6': 1046.50
    };

    // Happy Birthday Melody in C major
    // Format: [note, duration (in beats)]
    this.melody = [
      ['G4', 0.75], ['G4', 0.25], ['A4', 1], ['G4', 1], ['C5', 1], ['B4', 2],
      ['G4', 0.75], ['G4', 0.25], ['A4', 1], ['G4', 1], ['D5', 1], ['C5', 2],
      ['G4', 0.75], ['G4', 0.25], ['G5', 1], ['E5', 1], ['C5', 1], ['B4', 1], ['A4', 2],
      ['F5', 0.75], ['F5', 0.25], ['E5', 1], ['C5', 1], ['D5', 1], ['C5', 2]
    ];
    this.melodyIndex = 0;
  }

  init() {
    if (!this.audioCtx) {
      this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
  }

  playMusic() {
    try {
      this.init();
      if (this.isPlaying) return;
      this.isPlaying = true;
      this.playNextMelodyNote();
      this.playChords();
    } catch (e) {
      console.warn("Failed to play background music:", e);
    }
  }

  stopMusic() {
    try {
      this.isPlaying = false;
      if (this.melodyInterval) {
        clearTimeout(this.melodyInterval);
        this.melodyInterval = null;
      }
      if (this.chordInterval) {
        clearInterval(this.chordInterval);
        this.chordInterval = null;
      }
    } catch (e) {
      console.warn("Failed to stop background music:", e);
    }
  }

  // Soft marimba/chime synth node for melody
  playNote(frequency, duration) {
    try {
      if (!this.audioCtx) return;
      const now = this.audioCtx.currentTime;
      
      // Two oscillators for a richer chime tone
      const osc1 = this.audioCtx.createOscillator();
      const osc2 = this.audioCtx.createOscillator();
      const gainNode = this.audioCtx.createGain();

      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(frequency, now);

      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(frequency * 2, now); // Octave higher, quiet

      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(0.08, now + 0.02); // Quick attack
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + duration - 0.05); // Decay

      osc1.connect(gainNode);
      osc2.connect(gainNode);
      gainNode.connect(this.audioCtx.destination);

      // Muted volume for osc2
      const osc2Gain = this.audioCtx.createGain();
      osc2Gain.gain.value = 0.25;
      osc2.disconnect(gainNode);
      osc2.connect(osc2Gain);
      osc2Gain.connect(gainNode);

      osc1.start(now);
      osc2.start(now);
      
      osc1.stop(now + duration);
      osc2.stop(now + duration);
    } catch (e) {
      console.warn("Failed to play note:", e);
    }
  }

  playNextMelodyNote() {
    try {
      if (!this.isPlaying) return;
      
      const currentNoteInfo = this.melody[this.melodyIndex];
      const noteName = currentNoteInfo[0];
      const beats = currentNoteInfo[1];
      
      const tempo = 110; // BPM
      const beatDuration = 60 / tempo;
      const duration = beats * beatDuration;

      if (this.notes[noteName]) {
        this.playNote(this.notes[noteName], duration * 0.9);
      }

      this.melodyIndex = (this.melodyIndex + 1) % this.melody.length;
      
      this.melodyInterval = setTimeout(() => {
        this.playNextMelodyNote();
      }, duration * 1000);
    } catch (e) {
      console.warn("Failed in melody playback loop:", e);
    }
  }

  // Ambient chord pad in background
  playChords() {
    try {
      const chords = [
        [130.81, 164.81, 196.00], // C major (C3, E3, G3)
        [130.81, 164.81, 196.00], // C major
        [130.81, 146.83, 196.00], // G major (G3, B3, D3)
        [146.83, 196.00, 246.94], // G major 
        [146.83, 196.00, 246.94], // G major 
        [130.81, 164.81, 196.00], // C major
        [130.81, 174.61, 220.00], // F major (F3, A3, C4)
        [130.81, 164.81, 196.00]  // C major
      ];
      let chordIndex = 0;

      const playChordSequence = () => {
        try {
          if (!this.isPlaying) return;
          const currentChord = chords[chordIndex];
          const now = this.audioCtx.currentTime;
          const duration = 3.0; // 3 seconds per chord

          currentChord.forEach(freq => {
            const osc = this.audioCtx.createOscillator();
            const gainNode = this.audioCtx.createGain();
            
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq, now);
            
            // Super slow attack/release pad
            gainNode.gain.setValueAtTime(0, now);
            gainNode.gain.linearRampToValueAtTime(0.04, now + 1.0);
            gainNode.gain.setValueAtTime(0.04, now + duration - 1.0);
            gainNode.gain.exponentialRampToValueAtTime(0.001, now + duration);
            
            osc.connect(gainNode);
            gainNode.connect(this.audioCtx.destination);
            osc.start(now);
            osc.stop(now + duration);
          });

          chordIndex = (chordIndex + 1) % chords.length;
        } catch (e) {
          console.warn("Failed in chord sequence player:", e);
        }
      };

      playChordSequence();
      this.chordInterval = setInterval(playChordSequence, 3000);
    } catch (e) {
      console.warn("Failed in playChords initialization:", e);
    }
  }

  // Interactive sounds
  playBlowSound() {
    try {
      this.init();
      if (!this.audioCtx) return;
      const now = this.audioCtx.currentTime;
      const duration = 0.4;

      const bufferSize = this.audioCtx.sampleRate * duration;
      const buffer = this.audioCtx.createBuffer(1, bufferSize, this.audioCtx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      const noise = this.audioCtx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.audioCtx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(800, now);
      filter.frequency.exponentialRampToValueAtTime(100, now + duration);

      const gain = this.audioCtx.createGain();
      gain.gain.setValueAtTime(0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + duration);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.audioCtx.destination);

      noise.start();
    } catch (e) {
      console.warn("Failed to play blow sound:", e);
    }
  }

  playChime() {
    try {
      this.init();
      if (!this.audioCtx) return;
      const now = this.audioCtx.currentTime;
      const duration = 0.25;

      const osc = this.audioCtx.createOscillator();
      const gainNode = this.audioCtx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(880 + Math.random() * 400, now);
      osc.frequency.exponentialRampToValueAtTime(1400, now + duration);

      gainNode.gain.setValueAtTime(0.12, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + duration);

      osc.connect(gainNode);
      gainNode.connect(this.audioCtx.destination);

      osc.start(now);
      osc.stop(now + duration);
    } catch (e) {
      console.warn("Failed to play chime:", e);
    }
  }

  playFireworkSound() {
    try {
      this.init();
      if (!this.audioCtx) return;
      const now = this.audioCtx.currentTime;

      // 1. Bass Boom
      const osc = this.audioCtx.createOscillator();
      const gainNode = this.audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(30, now + 0.4);

      gainNode.gain.setValueAtTime(0.4, now);
      gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

      osc.connect(gainNode);
      gainNode.connect(this.audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.45);

      // 2. Crackling Sparkles
      for (let i = 0; i < 6; i++) {
        const crackleTime = now + 0.15 + Math.random() * 0.25;
        const cOsc = this.audioCtx.createOscillator();
        const cGain = this.audioCtx.createGain();
        cOsc.type = 'sine';
        cOsc.frequency.value = 1600 + Math.random() * 1200;
        cGain.gain.setValueAtTime(0.04, crackleTime);
        cGain.gain.exponentialRampToValueAtTime(0.001, crackleTime + 0.08);
        cOsc.connect(cGain);
        cGain.connect(this.audioCtx.destination);
        cOsc.start(crackleTime);
        cOsc.stop(crackleTime + 0.08);
      }
    } catch (e) {
      console.warn("Failed to play firework sound:", e);
    }
  }
}

// Global Audio Engine Instance
const audio = new BirthdayAudioEngine();

// Background Stars Generator
function createBackgroundStars() {
  const container = document.createElement('div');
  container.className = 'star-bg';
  document.body.prepend(container);

  const starCount = 60;
  for (let i = 0; i < starCount; i++) {
    const star = document.createElement('div');
    star.className = 'star';
    
    // Random styling
    const size = Math.random() * 3;
    star.style.width = `${size}px`;
    star.style.height = `${size}px`;
    star.style.left = `${Math.random() * 100}%`;
    star.style.top = `${Math.random() * 100}%`;
    
    // Random animation delay & duration
    star.style.animationDuration = `${2 + Math.random() * 4}s`;
    star.style.animationDelay = `${Math.random() * 5}s`;
    
    container.appendChild(star);
  }
}

// Global Balloons Generator
function createBalloons() {
  const colors = ['#ff6b6b', '#f7d070', '#4cc9f0', '#7209b7', '#f72585', '#3a0ca3'];
  const numBalloons = 12;

  for (let i = 0; i < numBalloons; i++) {
    const balloon = document.createElement('div');
    balloon.className = 'balloon';
    
    const color = colors[Math.floor(Math.random() * colors.length)];
    balloon.style.backgroundColor = color;
    balloon.style.color = color;
    balloon.style.left = `${Math.random() * 100}%`;
    balloon.style.animationDuration = `${10 + Math.random() * 8}s`;
    balloon.style.animationDelay = `${Math.random() * 4}s`;

    // String
    const string = document.createElement('div');
    string.className = 'balloon-string';
    balloon.appendChild(string);

    document.body.appendChild(balloon);
  }
}

// Global Confetti Generator
function createConfetti() {
  const colors = ['#f72585', '#7209b7', '#3f37c9', '#4cc9f0', '#ffbe0b', '#fb5607', '#ff006e', '#8338ec'];
  const numConfetti = 60;

  for (let i = 0; i < numConfetti; i++) {
    const confetti = document.createElement('div');
    confetti.className = 'balloon'; // reuse floatUp animation or custom
    confetti.style.position = 'absolute';
    confetti.style.width = `${5 + Math.random() * 7}px`;
    confetti.style.height = `${5 + Math.random() * 10}px`;
    confetti.style.borderRadius = Math.random() > 0.5 ? '50%' : '0%';
    confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    confetti.style.left = `${Math.random() * 100}%`;
    
    // Random custom falling animation or float up
    confetti.style.animation = `floatUp ${4 + Math.random() * 4}s infinite linear`;
    confetti.style.animationDelay = `${Math.random() * 4}s`;
    
    document.body.appendChild(confetti);
  }
}

// Add Music toggle button to the top-right
function addMusicToggleButton() {
  const button = document.createElement('button');
  button.className = 'music-toggle';
  button.innerHTML = '<i class="fas fa-music"></i>';
  button.title = "Toggle Magical Music";
  document.body.appendChild(button);

  button.addEventListener('click', () => {
    if (audio.isPlaying) {
      audio.stopMusic();
      button.classList.remove('playing');
      button.innerHTML = '<i class="fas fa-volume-mute"></i>';
    } else {
      audio.playMusic();
      button.classList.add('playing');
      button.innerHTML = '<i class="fas fa-music"></i>';
    }
  });

  // Start music automatically on first user click anywhere if browser blocks autoplay
  const startOnInteraction = () => {
    if (!audio.isPlaying) {
      audio.playMusic();
      button.classList.add('playing');
    }
    document.removeEventListener('click', startOnInteraction);
  };
  document.addEventListener('click', startOnInteraction);
}

// Initialize stars and music toggle on load
document.addEventListener('DOMContentLoaded', () => {
  createBackgroundStars();
  addMusicToggleButton();
});
