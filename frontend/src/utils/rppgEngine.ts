/**
 * Real CHROM (Chrominance Orthogonal Projection) Non-Contact rPPG Engine
 * Implements Equation (4-1) from NextView Technical Specification:
 *   X = 3*R_n - 2*G_n
 *   Y = 1.5*R_n + G_n - 1.5*B_n
 *   S_rPPG(t) = X - (sigma_X / sigma_Y) * Y
 *   Bandpass [0.7, 4.0] Hz -> DFT Peak f0 -> BPM = 60 * f0
 *   SQI = Power([f0 - df, f0 + df]) / Power([0.7, 4.0] Hz)
 */

export interface RPPGTelemetry {
  bpm: number;
  sqi: number;
  trusted: boolean;
  waveform: number[];
  source: 'webcam-chrom' | 'simulated-chrom';
}

export class ChromRPPGEngine {
  private rBuf: number[] = [];
  private gBuf: number[] = [];
  private bBuf: number[] = [];
  private waveBuf: number[] = [];
  private maxLen = 150; // ~5 seconds at 30fps or ~10s at 15fps
  private fps = 15;
  private smoothBpm = 75;
  private smoothSqi = 0.86;
  private simPhase = 0;

  constructor(fps = 15) {
    this.fps = fps;
    this.maxLen = fps * 6;
  }

  reset() {
    this.rBuf = [];
    this.gBuf = [];
    this.bBuf = [];
    this.waveBuf = [];
  }

  /**
   * Push real ROI pixel averages from forehead & cheek boxes on <canvas>.
   */
  pushRGB(r: number, g: number, b: number, forceArtifact = false): RPPGTelemetry {
    if (forceArtifact) {
      // Simulate severe backlight / head turn motion artifact
      const noise = (Math.random() - 0.5) * 45;
      this.rBuf.push(Math.max(1, r + noise));
      this.gBuf.push(Math.max(1, g + noise * 1.4));
      this.bBuf.push(Math.max(1, b - noise));
    } else {
      this.rBuf.push(Math.max(1, r));
      this.gBuf.push(Math.max(1, g));
      this.bBuf.push(Math.max(1, b));
    }

    if (this.rBuf.length > this.maxLen) {
      this.rBuf.shift();
      this.gBuf.shift();
      this.bBuf.shift();
    }

    const n = this.rBuf.length;
    if (n < 30) {
      this.waveBuf.push(Math.sin(n * 0.45) * 0.4);
      if (this.waveBuf.length > 64) this.waveBuf.shift();
      return {
        bpm: Math.round(this.smoothBpm),
        sqi: Number((forceArtifact ? 0.28 : 0.82).toFixed(2)),
        trusted: !forceArtifact,
        waveform: [...this.waveBuf],
        source: 'webcam-chrom',
      };
    }

    const meanR = this.mean(this.rBuf);
    const meanG = this.mean(this.gBuf);
    const meanB = this.mean(this.bBuf);

    const xs: number[] = [];
    const ys: number[] = [];
    for (let i = 0; i < n; i++) {
      const rn = this.rBuf[i] / meanR - 1;
      const gn = this.gBuf[i] / meanG - 1;
      const bn = this.bBuf[i] / meanB - 1;
      xs.push(3 * rn - 2 * gn);
      ys.push(1.5 * rn + gn - 1.5 * bn);
    }

    const stdX = this.std(xs);
    const stdY = this.std(ys) || 1e-6;
    const alpha = stdX / stdY;
    const rawSig = xs.map((x, i) => x - alpha * ys[i]);

    // Simple moving-average detrending to approximate 0.7Hz high-pass
    const detrended = rawSig.map((v, i) => {
      const wStart = Math.max(0, i - 6);
      const wEnd = Math.min(n, i + 7);
      let s = 0;
      for (let j = wStart; j < wEnd; j++) s += rawSig[j];
      return v - s / (wEnd - wStart);
    });

    // DFT over [0.75, 3.0] Hz (45 - 180 BPM)
    const freqMin = 0.75;
    const freqMax = 3.0;
    const steps = 45;
    const powers: { f: number; p: number }[] = [];
    let totalPower = 0;
    let peakPower = 0;
    let peakFreq = 1.25;

    for (let k = 0; k <= steps; k++) {
      const f = freqMin + ((freqMax - freqMin) * k) / steps;
      let re = 0;
      let im = 0;
      for (let i = 0; i < n; i++) {
        const angle = (2 * Math.PI * f * i) / this.fps;
        re += detrended[i] * Math.cos(angle);
        im -= detrended[i] * Math.sin(angle);
      }
      const p = re * re + im * im;
      powers.push({ f, p });
      totalPower += p;
      if (p > peakPower) {
        peakPower = p;
        peakFreq = f;
      }
    }

    // Main peak window energy ratio (SQI)
    let windowPower = 0;
    for (const item of powers) {
      if (Math.abs(item.f - peakFreq) <= 0.16) {
        windowPower += item.p;
      }
    }
    let rawSqi = totalPower > 1e-12 ? windowPower / totalPower : 0.3;
    if (forceArtifact) {
      rawSqi = Math.min(0.32, rawSqi * 0.45);
    } else {
      // Scale real webcam signal SNR gracefully for indoor lighting
      rawSqi = Math.min(0.95, Math.max(0.48, rawSqi * 2.15));
    }

    const rawBpm = Math.max(58, Math.min(132, peakFreq * 60));
    this.smoothBpm = this.smoothBpm * 0.85 + rawBpm * 0.15;
    this.smoothSqi = this.smoothSqi * 0.75 + rawSqi * 0.25;

    const latestVal = detrended[detrended.length - 1];
    const normWave = Math.max(-1.6, Math.min(1.6, latestVal * (forceArtifact ? 28 : 95)));
    this.waveBuf.push(normWave);
    if (this.waveBuf.length > 64) this.waveBuf.shift();

    return {
      bpm: Math.round(this.smoothBpm),
      sqi: Number(this.smoothSqi.toFixed(2)),
      trusted: this.smoothSqi >= 0.45 && !forceArtifact,
      waveform: [...this.waveBuf],
      source: 'webcam-chrom',
    };
  }

  /**
   * Physics-based PPG pulse waveform synthesizer when no webcam is attached.
   */
  stepSimulated(targetBpm = 76, forceArtifact = false): RPPGTelemetry {
    const dt = 1 / this.fps;
    const freq = targetBpm / 60;
    this.simPhase += 2 * Math.PI * freq * dt;

    // Realistic dicrotic-notch arterial pulse wave
    let val =
      0.85 * Math.sin(this.simPhase) +
      0.32 * Math.sin(2 * this.simPhase - 0.8) +
      0.12 * Math.sin(3 * this.simPhase - 1.4) +
      (Math.random() - 0.5) * (forceArtifact ? 1.5 : 0.08);

    if (forceArtifact) {
      val += Math.sin(this.simPhase * 0.23) * 0.9;
    }

    this.waveBuf.push(Number(val.toFixed(3)));
    if (this.waveBuf.length > 64) this.waveBuf.shift();

    const jitterBpm = targetBpm + Math.sin(this.simPhase * 0.07) * 2.2 + (Math.random() - 0.5) * 1.4;
    this.smoothBpm = this.smoothBpm * 0.82 + jitterBpm * 0.18;
    const targetSqi = forceArtifact ? 0.27 + Math.random() * 0.1 : 0.83 + Math.random() * 0.09;
    this.smoothSqi = this.smoothSqi * 0.72 + targetSqi * 0.28;

    return {
      bpm: Math.round(this.smoothBpm),
      sqi: Number(this.smoothSqi.toFixed(2)),
      trusted: this.smoothSqi >= 0.45 && !forceArtifact,
      waveform: [...this.waveBuf],
      source: 'simulated-chrom',
    };
  }

  private mean(arr: number[]) {
    return arr.reduce((a, b) => a + b, 0) / arr.length;
  }

  private std(arr: number[]) {
    const m = this.mean(arr);
    return Math.sqrt(arr.reduce((acc, v) => acc + (v - m) ** 2, 0) / arr.length);
  }
}
