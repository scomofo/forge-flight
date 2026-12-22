import assert from "node:assert/strict";
import test from "node:test";
import { createStore } from "zustand/vanilla";
import { connectHangar, HANGAR_KEY, missionKey } from "./persistence.ts";
import { createForgeState, normalizeRun } from "./store.ts";

function profile() {
  const disk = {
    records: new Map<string, string>(),
    get data() {
      return this.getItem(missionKey("glider"));
    },
    writes: 0,
    full: false,
    getItem(key: string) {
      return this.records.get(key) ?? null;
    },
    setItem(key: string, value: string) {
      if (this.full) throw new Error("Quota exceeded");
      this.records.set(key, value);
      this.writes++;
    },
  };
  function tab(lock?: Parameters<typeof connectHangar>[3]) {
    const store = createStore(createForgeState);
    const saves = connectHangar(store, normalizeRun, () => disk, lock);
    const state = store.getState;
    state().ensure("glider");
    return { state, ...saves };
  }
  return { disk, tab };
}

test("hydration, hints, nudges and unchanged inputs never write a stale mission", () => {
  const { disk, tab } = profile();
  const a = tab(),
    b = tab();
  a.state().setVehicle("glider", { cg_fromNose_mm: 150 });
  const saved = disk.data;
  b.state().see("lift");
  b.state().nudge();
  b.state().setVehicle("glider", { cg_fromNose_mm: 120 });
  b.refresh({ active: "glider" });
  assert.equal(b.state().saveStatus.glider, "changed");
  assert.equal(tab().state().runs.glider.vehicle?.cg_fromNose_mm, 150);
  assert.equal(disk.writes, 2);
  assert.equal(disk.data, saved);
});

test("a conflicting draft survives refresh until its owner explicitly loads the save", () => {
  const { disk, tab } = profile();
  const a = tab(),
    b = tab();
  a.state().patch("glider", { reflection: "saved" });
  const saved = disk.data;
  // No storage event has arrived in b yet.
  b.state().patch("glider", { reflection: "draft" });
  b.refresh();
  assert.equal(b.state().saveStatus.glider, "conflict");
  assert.equal(b.state().runs.glider.reflection, "draft");
  assert.equal(disk.data, saved);
  b.refresh({ discard: "glider" });
  assert.equal(b.state().saveStatus.glider, undefined);
  assert.equal(b.state().runs.glider.reflection, "saved");
  b.state().patch("glider", { reflection: "new" });
  assert.equal(tab().state().runs.glider.reflection, "new");
});

test("when the other tab reverts its edit the open bench is current again", () => {
  const { tab } = profile();
  const a = tab(),
    b = tab();
  a.state().patch("glider", { reflection: "temporary" });
  b.refresh({ active: "glider" });
  assert.equal(b.state().saveStatus.glider, "changed");
  a.state().patch("glider", { reflection: "" });
  b.refresh({ active: "glider" });
  assert.equal(b.state().saveStatus.glider, undefined);
});

test("a late storage notification keeps a locally edited bench recoverable", () => {
  const { tab } = profile();
  const a = tab();
  a.state().patch("glider", { reflection: "my version" });
  const b = tab();
  b.state().patch("glider", { reflection: "another version" });
  a.refresh({ active: "glider" });
  assert.equal(a.state().saveStatus.glider, "conflict");
  a.refresh();
  assert.equal(a.state().runs.glider.reflection, "my version");
  assert.equal(tab().state().runs.glider.reflection, "another version");
});

test("queued writes coalesce keystrokes, merge other missions and recheck the base under lock", () => {
  const { tab } = profile();
  const a = tab();
  const queue: (() => void)[] = [];
  const b = tab(async (write) => {
    queue.push(write);
  });
  b.state().patch("glider", { reflection: "first" });
  b.state().patch("glider", { reflection: "finished" });
  assert.equal(queue.length, 1);
  assert.equal(b.state().saveStatus.glider, "saving");
  a.state().ensure("drone_arm");
  a.state().patch("drone_arm", { quantity: 7 });
  queue.shift()!();
  const latest = tab().state().runs;
  assert.equal(latest.glider.reflection, "finished");
  assert.equal(latest.drone_arm.quantity, 7);
  b.state().patch("glider", { reflection: "pending" });
  a.refresh();
  a.state().patch("glider", { reflection: "winner" });
  b.refresh();
  queue.shift()!();
  assert.equal(b.state().saveStatus.glider, "conflict");
  assert.equal(b.state().runs.glider.reflection, "pending");
  assert.equal(tab().state().runs.glider.reflection, "winner");
});

test("quota failures retain the draft and allow a safe retry", () => {
  const { disk, tab } = profile();
  const a = tab();
  disk.full = true;
  a.state().patch("glider", { reflection: "recover me" });
  assert.equal(a.state().saveStatus.glider, "unavailable");
  a.refresh();
  assert.equal(a.state().runs.glider.reflection, "recover me");
  disk.full = false;
  a.save("glider");
  assert.equal(a.state().saveStatus.glider, undefined);
  assert.equal(tab().state().runs.glider.reflection, "recover me");
});

test("reloading before a lock callback saves the latest edit and still rejects a stale draft", () => {
  const { disk, tab } = profile();
  const a = tab();
  const queue: (() => void)[] = [];
  const b = tab(async (write) => {
    queue.push(write);
  });
  b.state().patch("glider", { reflection: "pending" });
  b.flushPending();
  assert.equal(tab().state().runs.glider.reflection, "pending");
  queue.shift()!();
  assert.equal(disk.writes, 2);
  a.refresh();
  b.state().patch("glider", { reflection: "draft" });
  a.state().patch("glider", { reflection: "newer" });
  b.flushPending();
  assert.equal(b.state().saveStatus.glider, "conflict");
  assert.equal(tab().state().runs.glider.reflection, "newer");
  queue.shift()!();
  assert.equal(disk.writes, 3);
});

test("blocked, malformed and newer stores never get replaced by a blank save", () => {
  const store = createStore(createForgeState);
  connectHangar(store, normalizeRun, () => {
    throw new Error("Storage blocked");
  });
  store.getState().ensure("glider");
  assert.equal(store.getState().saveStatus.glider, "unavailable");
  for (const data of [
    "{",
    "{}",
    '{"version":1,"state":{"runs":{}}}',
    '{"state":{"runs":{"glider":{}}}}',
  ]) {
    const { disk, tab } = profile();
    disk.records.set(HANGAR_KEY, data);
    const b = tab();
    assert.equal(b.state().saveStatus.glider, "unavailable");
    assert.equal(disk.getItem(HANGAR_KEY), data);
    assert.equal(disk.writes, 0);
  }
});

test("legacy saves migrate one mission at a time without rewriting the old record", () => {
  const originals = profile().tab();
  originals.state().ensure("drone_arm");
  originals.state().patch("glider", { reflection: "my original" });
  const legacy = JSON.stringify({ state: { runs: originals.state().runs }, version: 0 });
  const { disk, tab } = profile();
  disk.records.set(HANGAR_KEY, legacy);
  const a = tab();
  assert.equal(a.state().runs.glider.reflection, "my original");
  assert.equal(disk.writes, 0);
  a.state().patch("drone_arm", { quantity: 23 });
  assert.equal(disk.getItem(HANGAR_KEY), legacy);
  assert.equal(disk.data, null);
  const b = tab();
  assert.equal(b.state().runs.drone_arm.quantity, 23);
  assert.equal(b.state().runs.glider.reflection, "my original");
});
