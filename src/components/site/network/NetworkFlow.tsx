import { Diagram } from "./Diagram";
import { summary, tall, wide } from "./layouts";
import { PauseOffscreen } from "./PauseOffscreen";

export function NetworkFlow() {
  return (
    <PauseOffscreen>
      <Diagram layout={wide} label={summary} className="hidden max-w-[62rem] lg:block" />
      <Diagram layout={tall} label={summary} className="max-w-[420px] lg:hidden" />
    </PauseOffscreen>
  );
}
