// public/pcm-worklet.js
class PCMWorkletProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this._buffer = [];
    this._bufferSize = 0;
    this._targetSize = 1600; // 100ms @ 16kHz (대충). 아래에서 다시 잘라서 보냄.
  }

  process(inputs) {
    const input = inputs[0];
    if (!input || !input[0]) return true;

    // input[0] = Float32Array @ AudioContext sampleRate (보통 48k)
    const chunk = input[0];
    this.port.postMessage({ type: "audio", data: chunk }, [chunk.buffer]);
    return true;
  }
}

registerProcessor("pcm-worklet", PCMWorkletProcessor);
