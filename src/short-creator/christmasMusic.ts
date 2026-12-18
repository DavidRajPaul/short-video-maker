import { createHash } from "node:crypto";
import fs from "fs-extra";
import path from "path";
import type { Config } from "../config";
import type { ChristmasCard } from "./christmas";

/**
 * Commercial-use instrumental recordings from the COMPOSER'S official site.
 * Kevin MacLeod permits Creative Commons Attribution 4.0 use with credit.
 * This is NOT a license for the Polar Express soundtrack.
 *
 * https://incompetech.com/music/royalty-free/index.html
 * https://creativecommons.org/licenses/by/4.0/
 */
export const CHRISTMAS_TRACKS = [
  {
    key: "deck-the-halls",
    title: "Deck the Halls B",
    artist: "Kevin MacLeod",
    filename: "Deck the Halls B.mp3",
    extension: "mp3",
    license: "CC BY 4.0",
    credit: '"Deck the Halls B" Kevin MacLeod (incompetech.com)\nLicensed under Creative Commons: By Attribution 4.0 License\nhttp://creativecommons.org/licenses/by/4.0/',
    source: "https://incompetech.com/music/royalty-free/index.html?Search=Search&isrc=USUAN1100368",
  },
  {
    key: "jingle-bells",
    title: "Jingle Bells",
    artist: "Kevin MacLeod",
    filename: "Jingle Bells.mp3",
    extension: "mp3",
    license: "CC BY 4.0",
    credit: '"Jingle Bells" Kevin MacLeod (incompetech.com)\nLicensed under Creative Commons: By Attribution 4.0 License\nhttp://creativecommons.org/licenses/by/4.0/',
    source: "https://incompetech.com/music/royalty-free/index.html?Search=Search&isrc=USUAN1100187",
  },
  {
    key: "silent-night",
    title: "Silent Night",
    artist: "Kevin MacLeod",
    filename: "Silent Night.mp3",
    extension: "mp3",
    license: "CC BY 4.0",
    credit: '"Silent Night" Kevin MacLeod (incompetech.com)\nLicensed under Creative Commons: By Attribution 4.0 License\nhttp://creativecommons.org/licenses/by/4.0/',
    source: "https://incompetech.com/music/royalty-free/index.html?Search=Search&isrc=USUAN1100075",
  },
] as const;

export function selectChristmasTrack(card: ChristmasCard) {
  if (card.mode === "christmas_day" || card.emphasis === "Birth of Christ") return CHRISTMAS_TRACKS[2];
  if (card.mode === "finale") return CHRISTMAS_TRACKS[0];
  return card.colorway === "green" ? CHRISTMAS_TRACKS[1] : CHRISTMAS_TRACKS[0];
}

const MIN_MUSIC_BYTES = 50000;
const MAX_MUSIC_BYTES = 20000000;
// Byte-pinned alternate sources: the same Kevin MacLeod recordings and ISRCs as the direct catalog.
// Wikimedia Commons file pages list provenance and checksums; creator's catalog licenses these recordings CC BY 4.0.
const CHRISTMAS_MUSIC_MIRRORS = {
  "deck-the-halls": {
    url: "https://upload.wikimedia.org/wikipedia/commons/6/64/Deck_the_Halls_B_%28ISRC_USUAN1100368%29.mp3",
    sha256: "8c6bf086410083192ef3988910d116bad3d8910eab05e9500084db906e023161",
  },
  "jingle-bells": {
    url: "https://upload.wikimedia.org/wikipedia/commons/4/4d/Jingle_Bells_%28ISRC_USUAN1100187%29.mp3",
    sha256: "cb029b223a6e42c60714263616a1400f1a81141e298c29c7b20895030cba843b",
  },
  "silent-night": {
    url: "https://upload.wikimedia.org/wikipedia/commons/0/0f/Silent_Night_%28ISRC_USUAN1100075%29.mp3",
    sha256: "4303f2a73ffd4e872503eb0898f62d7d0b9f1f15c783fcb3495e01c7383b6c00",
  },
} as const satisfies Record<(typeof CHRISTMAS_TRACKS)[number]["key"], { url: string; sha256: string }>;

async function downloadMusic(url: string, trackKey: string, sha256?: string): Promise<Buffer> {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(sha256 ? 35000 : 20000),
    redirect: sha256 ? "error" : "follow",
    headers: { "User-Agent": "GraceInAMinuteChristmasRenderer/1.1 (licensed seasonal audio)" },
  });
  if (!response.ok) throw new Error("HTTP " + response.status);
  const sizeHint = Number(response.headers.get("content-length") || 0);
  if (sizeHint > MAX_MUSIC_BYTES) throw new Error("Music exceeds size limit");
  const bytes = Buffer.from(await response.arrayBuffer());
  if (bytes.length < MIN_MUSIC_BYTES || bytes.length > MAX_MUSIC_BYTES) {
    throw new Error("Invalid Christmas music file size: " + trackKey);
  }
  const validMp3 = bytes.subarray(0, 3).toString("ascii") === "ID3" ||
    (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0);
  if (!validMp3) throw new Error("Source did not provide MP3 audio: " + trackKey);
  if (sha256 && createHash("sha256").update(bytes).digest("hex") !== sha256) {
    throw new Error("Christmas music checksum mismatch: " + trackKey);
  }
  return bytes;
}

export async function ensureChristmasMusic(config: Config, card: ChristmasCard) {
  const track = selectChristmasTrack(card);
  const localName = "christmas-" + track.key + ".mp3";
  const destination = path.join(config.tempDirPath, localName);
  if (!(await fs.pathExists(destination)) || (await fs.stat(destination)).size < MIN_MUSIC_BYTES) {
    // Never accept caller-supplied URLs; tracks and fallback URL are hard-coded.
    const primary = "https://incompetech.com/music/royalty-free/mp3-royaltyfree/" + encodeURIComponent(track.filename);
    let bytes: Buffer | undefined;
    let lastError: unknown;
    const attempts: { url: string; sha256?: string }[] = [{ url: primary }, CHRISTMAS_MUSIC_MIRRORS[track.key]];
    for (const source of attempts) {
      try {
        bytes = await downloadMusic(source.url, track.key, source.sha256);
        break;
      } catch (error: unknown) {
        lastError = error;
      }
    }
    if (!bytes) {
      throw new Error("Christmas music unavailable: " + track.key + " (" +
        (lastError instanceof Error ? lastError.message : String(lastError)) + ")", { cause: lastError });
    }
    const tempName = destination + ".download";
    await fs.writeFile(tempName, bytes);
    await fs.move(tempName, destination, { overwrite: true });
  }
  return {
    track,
    music: {
      file: localName,
      url: "http://localhost:" + config.port + "/api/tmp/" + encodeURIComponent(localName),
      start: 0,
      end: 15,
    },
  };
}
