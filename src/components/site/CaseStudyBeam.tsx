"use client";

import { MotionConfig } from "motion/react";
import { TracingBeam } from "@/components/ui/tracing-beam";

/** The reading-progress line beside a case study, honouring the reduced-motion setting. */
export function CaseStudyBeam({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <TracingBeam>{children}</TracingBeam>
    </MotionConfig>
  );
}
