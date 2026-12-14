import { KokoroTTS, TextSplitterStream } from "kokoro-js";
import {
  VoiceEnum,
  type kokoroModelPrecision,
  type Voices,
} from "../../types/shorts";
import { KOKORO_MODEL, logger } from "../../config";
import fs from "fs";
import path from "path";

// Deep, natural narrator for On This Day: a fixed style blend of two stock voices.
const BLENDS: Record<string, [string, number][]> = {
  am_deep: [["am_onyx", 0.6], ["am_michael", 0.4]],
};
const BLEND_FALLBACK: Record<string, Voices> = { am_deep: "am_onyx" as Voices };

export class Kokoro {
  private readyBlends = new Set<string>();

  constructor(private tts: KokoroTTS) {}

  /**
   * kokoro-js reads voice style tensors from its own voices folder. Each blend
   * is written there once as a weighted sum of its source voices; kokoro-js
   * then loads it like any stock voice. Any failure falls back to a stock voice.
   */
  private prepareBlends() {
    let voicesDir: string;
    try {
      voicesDir = path.resolve(path.dirname(require.resolve("kokoro-js")), "../voices");
    } catch (error) {
      logger.warn({ error }, "Kokoro voices folder not found; voice blends disabled");
      return;
    }
    for (const [name, parts] of Object.entries(BLENDS)) {
      try {
        const target = path.join(voicesDir, `${name}.bin`);
        if (!fs.existsSync(target)) {
          const sources = parts.map(([voice, weight]) => {
            const buf = fs.readFileSync(path.join(voicesDir, `${voice}.bin`));
            return { data: new Float32Array(buf.buffer, buf.byteOffset, buf.byteLength / 4), weight };
          });
          const length = sources[0].data.length;
          if (sources.some((x) => x.data.length !== length)) throw new Error("voice size mismatch");
          const out = new Float32Array(length);
          for (const { data, weight } of sources) for (let i = 0; i < length; i++) out[i] += data[i] * weight;
          fs.writeFileSync(target, Buffer.from(out.buffer));
        }
        this.readyBlends.add(name);
      } catch (error) {
        logger.warn({ error, name }, "Voice blend unavailable; using fallback voice");
      }
    }
    if (this.readyBlends.size) {
      const engine = this.tts as unknown as { _validate_voice: (voice: string) => string };
      const original = engine._validate_voice.bind(this.tts);
      engine._validate_voice = (voice: string) => (this.readyBlends.has(voice) ? "a" : original(voice));
    }
  }

  async generate(
    text: string,
    voice: Voices,
    speed = 1,
  ): Promise<{
    audio: ArrayBuffer;
    audioLength: number;
  }> {
    if (BLENDS[voice] && !this.readyBlends.has(voice)) voice = BLEND_FALLBACK[voice];
    const splitter = new TextSplitterStream();
    const stream = this.tts.stream(splitter, {
      // Blend names are valid here once prepareBlends registered them.
      voice: voice as "af_heart",
      speed,
    });
    splitter.push(text);
    splitter.close();

    const output = [];
    for await (const audio of stream) {
      output.push(audio);
    }

    const audioBuffers: ArrayBuffer[] = [];
    let audioLength = 0;
    for (const audio of output) {
      audioBuffers.push(audio.audio.toWav());
      audioLength += audio.audio.audio.length / audio.audio.sampling_rate;
    }

    const mergedAudioBuffer = Kokoro.concatWavBuffers(audioBuffers);
    logger.debug({ text, voice, audioLength }, "Audio generated with Kokoro");

    return {
      audio: mergedAudioBuffer,
      audioLength: audioLength,
    };
  }

  static concatWavBuffers(buffers: ArrayBuffer[]): ArrayBuffer {
    const header = Buffer.from(buffers[0].slice(0, 44));
    let totalDataLength = 0;

    const dataParts = buffers.map((buf) => {
      const b = Buffer.from(buf);
      const data = b.slice(44);
      totalDataLength += data.length;
      return data;
    });

    header.writeUInt32LE(36 + totalDataLength, 4);
    header.writeUInt32LE(totalDataLength, 40);

    return Uint8Array.from(Buffer.concat([header, ...dataParts])).buffer;
  }

  static async init(dtype: kokoroModelPrecision): Promise<Kokoro> {
    const tts = await KokoroTTS.from_pretrained(KOKORO_MODEL, {
      dtype,
      device: "cpu", // only "cpu" is supported in node
    });

    const kokoro = new Kokoro(tts);
    kokoro.prepareBlends();
    return kokoro;
  }

  listAvailableVoices(): Voices[] {
    const voices = Object.values(VoiceEnum) as Voices[];
    return voices;
  }
}
