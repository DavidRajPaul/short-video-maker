import React from "react";
import { Composition, registerRoot, staticFile } from "remotion";
import { PortraitVideo } from "../../src/components/videos/PortraitVideo";
import { MusicVolumeEnum } from "../../src/types/shorts";

type Props = {
  segments: { file: string; seconds: number }[];
  question: string;
  choices: [string, string, string];
  date: { month: string; day: number; year: string };
};
const defaults: Props = { segments: [{ file: "s0.wav", seconds: 2 }], question: "Preview?", choices: ["A", "B", "C"], date: { month: "December", day: 16, year: "1773" } };

function Preview(p: Props) {
  const scenes = p.segments.map((s) => ({ captions: [], audio: { url: staticFile("otd-preview/" + s.file), duration: s.seconds }, video: "" }));
  const durationMs = p.segments.reduce((n, s) => n + s.seconds, 0) * 1000;
  return <PortraitVideo scenes={scenes} music={{ url: "", file: "", start: 0, end: 1 }} config={{ durationMs, musicVolume: MusicVolumeEnum.muted, quizCard: { question: p.question, choices: p.choices, theme: "history", date: p.date } }} />;
}
registerRoot(() => <Composition id="OtdPreview" component={Preview} width={1080} height={1920} fps={30} durationInFrames={60} defaultProps={defaults} calculateMetadata={({ props }) => ({ durationInFrames: Math.ceil(props.segments.reduce((n, s) => n + s.seconds, 0) * 30) })} />);
