import assert from "node:assert/strict";
import test from "node:test";
import { materials, missionById, processes } from "./content/catalog.ts";
import { sealEntry } from "./ledger.ts";
import { evaluate, MODEL_REVISION, runAnalysis } from "./sim/evaluate.ts";
import {
  normalizeRun,
  sealBlocker,
  toDesign,
  unlocked,
  useForge,
  virtualTestKind,
} from "./store.ts";
import type { AnalysisKind } from "./types.ts";

const reflection = "The linear model trades stiffness against mass. The revised margin passes.";

function openMission(id = "glider") {
  useForge.setState({ runs: {} });
  const store = useForge.getState();
  const mission = missionById(id)!;
  store.ensure(id);
  const run = () => useForge.getState().runs[id];
  const input = () => toDesign(run(), mission);
  const solve = (kind: AnalysisKind) => runAnalysis(kind, input(), materials, processes);
  const check = (kind: AnalysisKind) => {
    assert.ok(store.recordAnalysis(id, kind, solve(kind).inputHash));
  };
  const testKind = virtualTestKind(mission);
  const virtualTest = () => {
    const result = solve(testKind);
    assert.ok(store.recordTest(id, testKind, result.inputHash));
    return result;
  };
  const blocker = () =>
    sealBlocker(run(), mission, evaluate(input(), materials, processes).passDfm);
  const review = () => {
    for (const kind of mission.requiredAnalyses) if (kind !== "dfm") check(kind);
    virtualTest();
    store.patch(id, { phase: "review", reflection });
  };
  return { id, store, run, solve, check, virtualTest, blocker, review };
}

test("sealing requires review, analyses, cost, a matching virtual test and a reflection", () => {
  const { id, store, run, solve, check, virtualTest, blocker } = openMission();
  store.patch(id, { reflection });
  const blocked = (reason: RegExp) => {
    assert.match(blocker() ?? "", reason);
    store.submit(id);
    assert.equal(run().sealedCount, 0);
  };
  blocked(/Review/);
  store.patch(id, { phase: "review" });
  check("static_stress");
  check("aero_polar");
  blocked(/Simulate/);
  check("stability");
  blocked(/cost/);
  check("cost");
  assert.equal(store.recordTest(id, "static_stress", solve("static_stress").inputHash), false);
  blocked(/virtual test/);
  virtualTest();
  store.patch(id, { reflection: "   too short   " });
  blocked(/30 characters/);
  store.patch(id, { reflection });
  assert.equal(blocker(), null);
  store.submit(id);
  assert.equal(run().sealedCount, 1);
});

test("clicking the selected material, process or flight setting cannot reopen a seal", () => {
  const { id, store, run, review } = openMission();
  store.setVehicle(id, { cg_fromNose_mm: 150 });
  review();
  store.submit(id);
  const sealed = run();
  assert.equal(sealed.bestRubric, 90);
  for (let i = 0; i < 2; i++) {
    store.setPart(id, "wing", { materialId: "balsa", processId: "cnc_3axis" });
    store.setVehicle(id, { cg_fromNose_mm: 150 });
    store.setParam(id, "wing", "span_mm", 500);
    store.patch(id, { parts: structuredClone(sealed.parts), quantity: 1, fidelity: "L0" });
    store.submit(id);
    assert.equal(run(), sealed);
  }
  assert.equal(run().sealedCount, 1);
  assert.equal(unlocked(useForge.getState().runs, missionById("drone_arm")!), false);
});

test("changing the design in Review clears evidence and rejects stale results", () => {
  const { id, store, run, review, solve } = openMission();
  review();
  const stale = solve("aero_polar").inputHash;
  store.setVehicle(id, { cg_fromNose_mm: 150 });
  assert.equal(run().testDone, false);
  assert.equal(run().testInputHash, undefined);
  assert.deepEqual(run().analyses, []);
  assert.equal(store.recordTest(id, "aero_polar", stale), false);
  assert.equal(store.recordAnalysis(id, "aero_polar", stale), false);
  store.submit(id);
  assert.equal(run().sealedCount, 0);
  review();
  store.submit(id);
  store.setParam(id, "wing", "thickness_mm", 3);
  assert.equal(run().iteration, 2);
  assert.equal(run().reflection, "");
  assert.equal(run().ledger.at(-1)?.note, reflection);
  store.patch(id, { reflection });
  store.submit(id);
  assert.equal(run().sealedCount, 1);
});

test("only distinct tested designs count, including after revisiting an older design", () => {
  const { id, store, run, blocker, review } = openMission();
  const drone = missionById("drone_arm")!;
  for (const [cg, expected] of [
    [150, 1],
    [150, 1],
    [155, 2],
    [150, 2],
    [160, 3],
  ]) {
    if (run().sealed) store.go(id, "design");
    store.setVehicle(id, { cg_fromNose_mm: cg });
    if (run().sealedCount === 1) store.patch(id, { fidelity: "L1" });
    review();
    if (expected === run().sealedCount) assert.match(blocker() ?? "", /already sealed/);
    else assert.equal(blocker(), null);
    store.submit(id);
    assert.equal(run().sealedCount, expected);
    assert.equal(unlocked(useForge.getState().runs, drone), expected === 3);
  }
});

test("a failed virtual test can be reviewed once the manufacturing override is recorded", () => {
  const { id, store, run, review, solve, blocker } = openMission("water_rocket");
  assert.equal(solve("static_stress").pass, false);
  review();
  assert.match(blocker() ?? "", /override/);
  store.submit(id);
  assert.equal(run().sealedCount, 0);
  store.patch(id, { dfmOverride: true });
  assert.equal(blocker(), null);
  store.submit(id);
  assert.equal(run().sealedCount, 1);
  assert.equal(run().rubric?.find((item) => item.rubricItemId === "constraints")?.score, 1);
  store.patch(id, { quantity: 4 });
  assert.equal(run().dfmOverride, false);
  assert.equal(run().testDone, false);
  assert.deepEqual(run().analyses, []);
});

test("restoring a run preserves matching test evidence and drops stale evidence", () => {
  const { run, review } = openMission();
  review();
  const restored = normalizeRun(JSON.parse(JSON.stringify(run())));
  assert.equal(restored.testDone, true);
  assert.equal(restored.testInputHash, run().testInputHash);
  assert.equal(normalizeRun({ ...restored, testInputHash: undefined }).testDone, false);
  const mismatched = normalizeRun({ ...restored, quantity: 7, dfmOverride: true });
  assert.equal(mismatched.testDone, false);
  assert.deepEqual(mismatched.analyses, []);
  assert.equal(mismatched.dfmOverride, false);
  const previous = normalizeRun({ ...restored, modelRevision: "old", dfmOverride: true });
  assert.equal(previous.modelRevision, MODEL_REVISION);
  assert.deepEqual(previous.analyses, []);
  assert.equal(previous.testDone, false);
  assert.equal(previous.dfmOverride, false);
  assert.equal(previous.reflection, reflection);
});

test("legacy duplicate seals keep their history but cannot inflate counts or best scores", () => {
  const { id, store, run, review } = openMission();
  store.setVehicle(id, { cg_fromNose_mm: 150 });
  review();
  store.submit(id);
  const original = run();
  assert.equal(normalizeRun({ ...original, bestRubric: 80 }).bestRubric, 80);
  const first = original.ledger.at(-1)!;
  const ledger = [first];
  for (const iteration of [2, 3]) {
    ledger.push(
      sealEntry({
        id: `glider-${iteration}-seal`,
        iteration,
        phase: "review",
        parentHash: ledger.at(-1)!.hash,
        snapshot: { ...(first.snapshot as object), iteration, fidelity: "L1" },
        action: "Reflection sealed",
        note: reflection,
      }),
    );
  }
  const restored = normalizeRun({ ...original, ledger, sealedCount: 3, bestRubric: 100 });
  assert.equal(restored.sealedCount, 1);
  assert.equal(restored.bestRubric, original.bestRubric);
  assert.equal(restored.ledger.length, 3);
  assert.deepEqual(normalizeRun(restored), restored);
  const previous = normalizeRun({ ...original, modelRevision: "old" });
  assert.equal(previous.sealed, false);
  assert.equal(previous.testDone, false);
  assert.equal(previous.ledger.at(-1)?.note, reflection);
  assert.equal(previous.sealedCount, 1);
});
