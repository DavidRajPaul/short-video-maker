import React from "react";
import { Composition, registerRoot } from "remotion";
import { BibleQuizVideo } from "../../src/components/videos/BibleQuizVideo";

// Local preview only: renders the real quiz component with silent narration.
const Root: React.FC = () => <Composition id="QuizPreview" component={BibleQuizVideo as any} width={1080} height={1920} fps={25} durationInFrames={450}
  defaultProps={{} as any}
  calculateMetadata={async ({ props }: any) => ({ props, durationInFrames: Math.floor(props.config.durationMs / 1000 * 25) })} />;
registerRoot(Root);
