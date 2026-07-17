// Web Audio API ambient noise generator for ADHD Focus assistance
class SoundSynthesizer {
  private ctx: AudioContext | null = null;
  private sourceNode: AudioBufferSourceNode | null = null;
  private gainNode: GainNode | null = null;
  private currentType: 'none' | 'brown' | 'rain' | 'binaural' = 'none';

  private initContext() {
    if (!this.ctx) {
      // @ts-ignore
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  private createBrownNoiseBuffer(): AudioBuffer {
    if (!this.ctx) throw new Error('AudioContext not initialized');
    const bufferSize = this.ctx.sampleRate * 2; // 2 seconds
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      // Brown noise formula: filter white noise to decay high frequencies
      data[i] = (lastOut + (0.02 * white)) / 1.02;
      lastOut = data[i];
      data[i] *= 3.5; // Compensate loss of amplitude
    }
    return buffer;
  }

  private createRainBuffer(): AudioBuffer {
    if (!this.ctx) throw new Error('AudioContext not initialized');
    const bufferSize = this.ctx.sampleRate * 2;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      // High-pass + Low-pass combination for water rushing feel
      data[i] = (lastOut + (0.05 * white)) / 1.05;
      lastOut = data[i];
      
      // Inject random clicks for droplets
      if (Math.random() < 0.001) {
        data[i] += (Math.random() * 0.4 - 0.2);
      }
      data[i] *= 2.2;
    }
    return buffer;
  }

  public play(type: 'brown' | 'rain' | 'binaural', volumePct: number) {
    try {
      this.initContext();
      if (!this.ctx) return;

      this.stop();

      this.gainNode = this.ctx.createGain();
      this.gainNode.gain.setValueAtTime((volumePct / 100) * 0.15, this.ctx.currentTime); // keep it soft

      if (type === 'brown' || type === 'rain') {
        const buffer = type === 'brown' ? this.createBrownNoiseBuffer() : this.createRainBuffer();
        this.sourceNode = this.ctx.createBufferSource();
        this.sourceNode.buffer = buffer;
        this.sourceNode.loop = true;

        const bandpass = this.ctx.createBiquadFilter();
        bandpass.type = 'lowpass';
        // Low cutoff frequency for warm, cozy feedback sound
        bandpass.frequency.setValueAtTime(type === 'brown' ? 400 : 800, this.ctx.currentTime);

        this.sourceNode.connect(bandpass);
        bandpass.connect(this.gainNode);
        this.gainNode.connect(this.ctx.destination);
        
        this.sourceNode.start(0);
      } else if (type === 'binaural') {
        // Binaural beat: 120Hz oscillator in left ear, 126Hz in right ear (6Hz Theta waves!)
        const merger = this.ctx.createChannelMerger(2);
        
        const oscL = this.ctx.createOscillator();
        oscL.type = 'sine';
        oscL.frequency.setValueAtTime(140, this.ctx.currentTime); // Carrier

        const oscR = this.ctx.createOscillator();
        oscR.type = 'sine';
        oscR.frequency.setValueAtTime(146, this.ctx.currentTime); // Infuses a 6Hz Theta frequency binaural beat

        const pannerL = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;
        const pannerR = this.ctx.createStereoPanner ? this.ctx.createStereoPanner() : null;

        if (pannerL && pannerR) {
          pannerL.pan.setValueAtTime(-1, this.ctx.currentTime);
          pannerR.pan.setValueAtTime(1, this.ctx.currentTime);
          oscL.connect(pannerL).connect(this.gainNode);
          oscR.connect(pannerR).connect(this.gainNode);
        } else {
          oscL.connect(this.gainNode);
          oscR.connect(this.gainNode);
        }

        this.gainNode.connect(this.ctx.destination);
        
        oscL.start(0);
        oscR.start(0);

        // Keep a reference so we can stop them
        // @ts-ignore
        this.sourceNode = {
          stop: () => {
            try {
              oscL.stop();
              oscR.stop();
            } catch (e) {}
          }
        };
      }

      this.currentType = type;
    } catch (e) {
      console.error('Failed to trigger audio synthesis:', e);
    }
  }

  public setVolume(volumePct: number) {
    if (this.gainNode && this.ctx) {
      this.gainNode.gain.setValueAtTime((volumePct / 100) * 0.15, this.ctx.currentTime);
    }
  }

  public stop() {
    try {
      if (this.sourceNode) {
        this.sourceNode.stop();
        this.sourceNode = null;
      }
      this.currentType = 'none';
    } catch (e) {
      console.warn('Playback already stopped or in transition:', e);
    }
  }

  public getCurrentType() {
    return this.currentType;
  }
}

export const audioSynthesizer = new SoundSynthesizer();
