import { Composition } from "remotion";
import { SeedSquareDemo } from "./SeedSquareDemo";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="SeedSquareDemo"
      component={SeedSquareDemo}
      durationInFrames={2850}
      fps={30}
      width={1920}
      height={1080}
    />
  );
};
