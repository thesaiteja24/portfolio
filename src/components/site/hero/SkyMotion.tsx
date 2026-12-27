"use client";

import { MotionConfig } from "motion/react";
import { Spotlight } from "@/components/ui/spotlight-new";
import { StarsBackground } from "@/components/ui/stars-background";
import { useStarry } from "@/hooks/use-starry";

const beam = (alpha: number) => `radial-gradient(68.54% 68.72% at 55.02% 31.46%, hsla(222,100%,82%,${alpha}) 0, hsla(222,100%,62%,.04) 50%, transparent 80%)`;
const first = beam(0.14), second = beam(0.1);

/** The moving part of the hero sky. It carries the Motion library, so it is loaded on demand. */
export default function SkyMotion() {
  const starry = useStarry();
  return (
    <MotionConfig reducedMotion="user">
      <Spotlight gradientFirst={first} gradientSecond={second} />
      {starry && <StarsBackground className="[mask-image:linear-gradient(to_bottom,black_20%,transparent_70%)]" />}
    </MotionConfig>
  );
}
