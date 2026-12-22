/* بيحوّل صوت المايك لـ 16 كيلو هرتز PCM، حتة كل 40 مللي ثانية */
registerProcessor("engaz-mic", class extends AudioWorkletProcessor {
  constructor() { super(); this.step = sampleRate / 16000; this.sum = 0; this.n = 0; this.pos = 0; this.out = new Int16Array(640); this.len = 0; this.sq = 0; }
  process([[ch]]) {
    if (!ch) return true;
    for (const v of ch) {
      this.sum += v; this.n++; this.pos++;
      if (this.pos < this.step) continue;
      this.pos -= this.step;
      const s = Math.max(-1, Math.min(1, this.sum / this.n)); this.sum = this.n = 0;
      this.out[this.len++] = s * 32767; this.sq += s * s;
      if (this.len === 640) { this.port.postMessage({pcm: this.out.slice().buffer, level: Math.sqrt(this.sq / 640)}); this.len = 0; this.sq = 0; }
    }
    return true;
  }
});
