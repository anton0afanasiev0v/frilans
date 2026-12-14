import type { AudioTargets } from "./scene/flight";

/** Procedural soundscape (engine, wind, freefall rush, canopy). Off by default. */
export class FlightAudio {
  private ctx: AudioContext | null = null;
  private master!: GainNode;
  private engineGain!: GainNode;
  private windGain!: GainNode;
  private rushGain!: GainNode;
  private canopyGain!: GainNode;
  enabled = false;

  private build() {
    if (this.ctx) return;
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    const ctx = new Ctor();
    this.ctx = ctx;

    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    this.master = master;

    // Noise buffer (2 seconds of white noise, looped)
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

    const noise = (type: BiquadFilterType, freq: number, q: number) => {
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = type;
      filter.frequency.value = freq;
      filter.Q.value = q;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      src.connect(filter).connect(gain).connect(master);
      src.start();
      return { filter, gain };
    };

    const wind = noise("lowpass", 520, 0.5);
    this.windGain = wind.gain;
    const rush = noise("bandpass", 780, 0.55);
    this.rushGain = rush.gain;
    const canopy = noise("bandpass", 330, 0.9);
    this.canopyGain = canopy.gain;

    // Engine: two detuned saw oscillators through a low-pass
    const engineGain = ctx.createGain();
    engineGain.gain.value = 0;
    engineGain.connect(master);
    this.engineGain = engineGain;
    const engFilter = ctx.createBiquadFilter();
    engFilter.type = "lowpass";
    engFilter.frequency.value = 260;
    engFilter.Q.value = 1.2;
    engFilter.connect(engineGain);
    for (const [freq, gain] of [
      [46, 0.5],
      [69, 0.26],
      [93, 0.14],
    ] as Array<[number, number]>) {
      const osc = ctx.createOscillator();
      osc.type = "sawtooth";
      osc.frequency.value = freq;
      const g = ctx.createGain();
      g.gain.value = gain;
      osc.connect(g).connect(engFilter);
      osc.start();
    }
    // low rumble modulator
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 5.2;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.08;
    lfo.connect(lfoGain).connect(engineGain.gain);
    lfo.start();
  }

  async setEnabled(on: boolean) {
    this.build();
    if (!this.ctx) return;
    this.enabled = on;
    if (on) {
      try {
        await this.ctx.resume();
      } catch {
        /* ignore */
      }
    }
    const now = this.ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setTargetAtTime(on ? 0.55 : 0, now, 0.25);
  }

  update(t: AudioTargets) {
    if (!this.ctx || !this.enabled) return;
    const now = this.ctx.currentTime;
    const set = (param: AudioParam, value: number, tc = 0.25) => {
      param.setTargetAtTime(value, now, tc);
    };
    set(this.engineGain.gain, t.engine * 0.55);
    set(this.windGain.gain, t.wind * 0.6);
    set(this.rushGain.gain, t.rush * 0.5);
    set(this.canopyGain.gain, t.canopy * 0.5);
  }
}
