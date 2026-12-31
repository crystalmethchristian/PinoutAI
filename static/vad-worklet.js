// Dedicated audio-thread PCM + RMS processor for screen-locked Live Calls.
// Runs on Web Audio's real-time rendering thread so VAD keeps working even
// when requestAnimationFrame and timers are throttled on a locked Android screen.
class MauriceVadProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this._chunkSize = 2048; // ~42.7ms at 48kHz
    this._buf = new Float32Array(this._chunkSize);
    this._offset = 0;
  }

  process(inputs) {
    const input = inputs[0];
    if (!input || !input[0]) return true;
    const ch = input[0];
    let idx = 0;
    while (idx < ch.length) {
      const space = this._chunkSize - this._offset;
      const take = Math.min(space, ch.length - idx);
      this._buf.set(ch.subarray(idx, idx + take), this._offset);
      this._offset += take;
      idx += take;

      if (this._offset >= this._chunkSize) {
        let sum = 0;
        for (let i = 0; i < this._chunkSize; i++) {
          const s = this._buf[i];
          sum += s * s;
        }
        const rms = Math.sqrt(sum / this._chunkSize);
        const out = this._buf;
        this._buf = new Float32Array(this._chunkSize);
        this._offset = 0;
        this.port.postMessage({ rms, pcm: out }, [out.buffer]);
      }
    }
    return true;
  }
}

registerProcessor("maurice-vad-processor", MauriceVadProcessor);
