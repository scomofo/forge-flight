import test from "node:test";
import assert from "node:assert/strict";
import { BADGES, useAchievements } from "./achievements.ts";
import { useAudioStore } from "../lib/audio.ts";

test("BADGES catalog contains 7 uniquely identified engineering milestones", () => {
  assert.equal(BADGES.length, 7);
  const ids = new Set(BADGES.map((b) => b.id));
  assert.equal(ids.size, 7);
});

test("useAchievements store unlocks new badges and manages state", () => {
  const store = useAchievements.getState();
  store.clearNewlyUnlocked();

  assert.equal(store.newlyUnlocked, null);
  store.unlockBadge("first_flight");

  const updated = useAchievements.getState();
  assert.ok(updated.unlockedBadges.includes("first_flight"));
  assert.equal(updated.newlyUnlocked, "first_flight");

  updated.clearNewlyUnlocked();
  assert.equal(useAchievements.getState().newlyUnlocked, null);
});

test("badge writes keep other tabs' awards and dismissing a toast never saves", (t) => {
  const state = useAchievements.getState();
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
  t.after(() => {
    useAchievements.setState(state);
    if (descriptor) Object.defineProperty(globalThis, "localStorage", descriptor);
    else Reflect.deleteProperty(globalThis, "localStorage");
  });
  const old = { state: { unlockedBadges: ["first_flight"] }, version: 0 };
  const writes: string[] = [];
  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: () => JSON.stringify(old),
      setItem: (_key: string, value: string) => {
        writes.push(value);
        if (writes.length > 1) throw new Error("Quota exceeded");
      },
    },
  });
  useAchievements.setState({ unlockedBadges: [], newlyUnlocked: null });
  state.unlockBadge("dfm_pro");
  state.clearNewlyUnlocked();
  assert.equal(writes.length, 1);
  assert.deepEqual(JSON.parse(writes[0]).state, { unlockedBadges: ["first_flight", "dfm_pro"] });
  state.unlockBadge("featherspar");
  assert.ok(useAchievements.getState().unlockedBadges.includes("featherspar"));
});

test("useAudioStore toggles sound settings correctly", () => {
  const store = useAudioStore.getState();
  const initial = store.enabled;

  store.toggleSound();
  assert.equal(useAudioStore.getState().enabled, !initial);

  store.setEnabled(true);
  assert.equal(useAudioStore.getState().enabled, true);
});
