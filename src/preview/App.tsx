import { useEffect, useState } from "react";
import Slide from "../../slide";
import { SLIDE_WIDTH, SLIDE_HEIGHT } from "../constants";

export default function App() {
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const update = () =>
      setScale(
        Math.min(window.innerWidth / SLIDE_WIDTH, window.innerHeight / SLIDE_HEIGHT),
      );
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return (
    <div
      style={{
        width: "100vw",
        height: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#111111",
        overflow: "hidden",
        margin: 0,
      }}
    >
      <div
        id="slide-canvas"
        style={{
          width: SLIDE_WIDTH,
          height: SLIDE_HEIGHT,
          transform: `scale(${scale})`,
          flexShrink: 0,
        }}
      >
        <Slide />
      </div>
    </div>
  );
}
