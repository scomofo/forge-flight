import { useEffect, useState } from "react";
import { HANGAR_KEY } from "./persistence";
import { hangarSaves, useForge } from "./store";

/** The home screen follows every mission. Leave an open bench under the learner's control. */
export function useHangar(active?: string) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    hangarSaves?.refresh();
    useForge.getState().ensure(active ?? "glider");
    setReady(true);
    const sync = (event: StorageEvent) => {
      if (
        event.key === null ||
        event.key === HANGAR_KEY ||
        event.key.startsWith(`${HANGAR_KEY}:`)
      ) {
        hangarSaves?.refresh({ active });
      }
    };
    const warnIfUnsaved = (event: BeforeUnloadEvent) => {
      hangarSaves?.flushPending();
      const { runs, saveStatus } = useForge.getState();
      if (Object.keys(runs).some((id) => saveStatus[id] && saveStatus[id] !== "changed")) {
        event.preventDefault();
        event.returnValue = true;
      }
    };
    window.addEventListener("storage", sync);
    window.addEventListener("beforeunload", warnIfUnsaved);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener("beforeunload", warnIfUnsaved);
    };
  }, [active]);
  return ready;
}
