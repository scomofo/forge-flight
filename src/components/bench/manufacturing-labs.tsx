import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { BenchShell, fmt, Readouts, Slider, useReducedMotion, useTicker } from "./ui";

const jobs: { job: string; answer: string; why: string }[] = [
  {
    job: "A million identical aluminum clips, bent from sheet.",
    answer: "Deform",
    why: "A forming die bends the sheet quickly, and you can spread the tooling cost over a million clips.",
  },
  {
    job: "One steel bracket, needed this week, with a precise hole and a slot.",
    answer: "Cut",
    why: "Both features are accessible from outside. Machining a single bracket avoids the cost and lead time of making a die.",
  },
  {
    job: "An engine block: thick, hollow, with passages a tool cannot enter from outside.",
    answer: "Freeze",
    why: "In casting, molten metal solidifies around removable cores that form the passages. You can then machine the faces that need a precise finish.",
  },
  {
    job: "Two plates that must become one load path.",
    answer: "Join",
    why: "A weld or a fastener transfers load from one plate to the other. Check the joint and the material around it.",
  },
  {
    job: "One lattice, never to be repeated, with tunnels a cutter cannot enter.",
    answer: "Add",
    why: "A printer can build layers around the tunnels. You still need to check whether you can clear any supports or powder trapped inside.",
  },
];

const acts = ["Freeze", "Deform", "Cut", "Join", "Add"];

export function MechanismBench() {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [correct, setCorrect] = useState(0);
  const done = i >= jobs.length;
  const item = jobs[i];

  return (
    <BenchShell
      prompt="Choose the main process for each part. || The explanation shows how the shape or the number of parts affects the choice."
      note="The five examples focus on the main shaping or joining step. A finished part may need more than one process."
      controls={
        <div className="sm:col-span-2">
          {done ? (
            <button
              type="button"
              className="min-h-11 rounded-lg px-4 text-sm text-well-fg ring-1 ring-white/25"
              onClick={() => {
                setI(0);
                setPicked(null);
                setCorrect(0);
              }}
            >
              Sort them again
            </button>
          ) : picked ? (
            <button
              type="button"
              className="min-h-11 rounded-lg bg-well-fg px-4 text-sm text-well"
              onClick={() => {
                if (picked === item.answer) setCorrect((c) => c + 1);
                setPicked(null);
                setI((n) => n + 1);
              }}
            >
              {i === jobs.length - 1 ? "See the tally" : "Next part"}
            </button>
          ) : (
            <p className="text-sm text-well-dim">
              Part {i + 1} of {jobs.length}
            </p>
          )}
        </div>
      }
    >
      {done ? (
        <div>
          <Readouts items={[{ label: "Matched", value: `${correct} of ${jobs.length}` }]} />
          <p className="max-w-prose text-sm leading-relaxed text-well-dim">
            {correct >= 4
              ? "Next, try changing the size of a chip to see what happens to cutting force."
              : "Try again. Look for a feature a tool can’t reach or a production run large enough to justify custom tooling."}
          </p>
        </div>
      ) : (
        <div>
          <p className="font-serif text-2xl leading-snug text-balance">{item.job}</p>
          <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {acts.map((act) => {
              const show = picked !== null;
              const isAnswer = act === item.answer;
              const isPick = act === picked;
              return (
                <button
                  key={act}
                  type="button"
                  disabled={picked !== null}
                  onClick={() => setPicked(act)}
                  className={cn(
                    "min-h-11 rounded-lg px-3 text-sm transition-transform duration-150 active:scale-[0.96]",
                    !show && "ring-1 ring-white/25",
                    show && isAnswer && "bg-well-fg text-well",
                    show && isPick && !isAnswer && "ring-1 ring-well-fg",
                    show && !isAnswer && !isPick && "opacity-40 ring-1 ring-white/15",
                  )}
                >
                  {act}
                </button>
              );
            })}
          </div>
          {picked ? (
            <>
              <ActFilm act={item.answer} />
              <p className="mt-4 text-sm leading-relaxed text-well-dim">{item.why}</p>
            </>
          ) : null}
        </div>
      )}
    </BenchShell>
  );
}

function ActFilm({ act }: { act: string }) {
  const [t, setT] = useState(0);
  const reduce = useReducedMotion();
  useTicker(!reduce, (dt) => setT((s) => s + dt));
  const p = reduce ? 1 : (t % 2.6) / 2.6;
  const grow = Math.min(1, p / 0.72);
  const line =
    act === "Freeze"
      ? "Casting starts with liquid metal that solidifies in a mold."
      : act === "Deform"
        ? "The punch bends the sheet and leaves a permanent change in shape."
        : act === "Cut"
          ? "The cutter removes a thin layer of metal as a chip."
          : act === "Join"
            ? "Weld metal fills the seam between the two plates."
            : "The lower layers form two walls. Later layers bridge the gap to make a passage.";
  return (
    <div className="mt-5">
      <svg viewBox="0 0 320 78" className="h-20 w-full" aria-hidden>
        {act === "Freeze" ? (
          <>
            <path d="M90 18 H230 V68 H90 Z" fill="none" stroke="currentColor" strokeWidth="2" />
            <rect x="91" y={67 - grow * 44} width="138" height={grow * 44} fill="currentColor" opacity="0.35" />
          </>
        ) : null}
        {act === "Deform" ? (
          <>
            <rect x="148" y={18 + grow * 28} width="24" height="16" fill="currentColor" />
            <path
              d={`M40 34 L148 ${34 + grow * 28} H172 L280 34`}
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
            />
          </>
        ) : null}
        {act === "Cut" ? (
          <>
            <path d={`M24 40 H${180 - grow * 112} V50 H280 V68 H24 Z`} fill="none" stroke="currentColor" strokeWidth="2" />
            <g transform={`translate(${180 - grow * 112} 50)`}>
              <path d="M0 0 L16 -36 H60 L54 -4 Z" opacity=".65" fill="currentColor" />
              <path d="M0 0 Q10 -34 -14 -34 Q-26 -34 -22 -24" fill="none" stroke="var(--color-brass)" strokeWidth="5" />
            </g>
          </>
        ) : null}
        {act === "Join" ? (
          <>
            <rect x="40" y="28" width="110" height="28" fill="none" stroke="currentColor" strokeWidth="2" />
            <rect x="170" y="28" width="110" height="28" fill="none" stroke="currentColor" strokeWidth="2" />
            <rect x="150" y={56 - 28 * grow} width="20" height={28 * grow} fill="currentColor" opacity=".6" />
          </>
        ) : null}
        {act === "Add" ? (
          <>
            {[0, 1, 2, 3, 4].map((i) =>
              grow * 5 > i ? (
                <g key={i} fill="currentColor" opacity=".75">
                  {i < 3 ? (
                    <>
                      <rect x="70" y={62 - (i + 1) * 10} width="70" height="9" />
                      <rect x="180" y={62 - (i + 1) * 10} width="70" height="9" />
                    </>
                  ) : (
                    <rect x="70" y={62 - (i + 1) * 10} width="180" height="9" />
                  )}
                </g>
              ) : null,
            )}
          </>
        ) : null}
      </svg>
      <p className="mt-2 text-sm leading-relaxed text-well-dim">{line}</p>
    </div>
  );
}

const chipMats = [
  { id: "al", name: "Aluminum", short: "Aluminum", u: 800 },
  { id: "steel", name: "Mild steel", short: "Steel", u: 2500 },
  { id: "ti", name: "Titanium", short: "Titanium", u: 3500 },
];

export function ChipBench() {
  const [id, setId] = useState("steel");
  const [h, setH] = useState(0.1);
  const [v, setV] = useState(80);
  const mat = chipMats.find((m) => m.id === id) ?? chipMats[1];
  const width = 3;
  const area = width * h;
  const force = mat.u * area;
  const powerKw = (force * (v / 60)) / 1000;
  const chipPx = 3 + h * 35;
  const [clock, setClock] = useState(0);
  const reduce = useReducedMotion();
  useTicker(!reduce, (dt) => setClock((s) => s + dt));
  const feed = reduce ? 0 : (clock * (12 + v / 8)) % 14;
  const chipPath = "M188 78 C205 26 146 14 140 39 Q136 56 154 52";

  return (
    <BenchShell
      prompt="Choose steel and double the uncut thickness from 0.10 to 0.20 mm. || Cutting force doubles. If you keep the speed the same, cutting power doubles too."
      note="Width is fixed at 3 mm. The example values of u depend on the assumed cutting conditions. The model omits wear, tool geometry, and machine losses."
      controls={
        <>
          <div className="flex flex-wrap gap-2 sm:col-span-2">
            {chipMats.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setId(m.id)}
                className={cn(
                  "min-h-11 rounded-lg px-3 py-2 text-sm",
                  m.id === id ? "bg-well-fg text-well" : "ring-1 ring-white/25",
                )}
              >
                {m.short}
              </button>
            ))}
          </div>
          <Slider
            label="Uncut thickness"
            min={0.05}
            max={0.4}
            step={0.01}
            value={h}
            display={`${fmt(h, 2)} mm`}
            onChange={setH}
          />
          <Slider
            label="Speed"
            min={20}
            max={200}
            step={5}
            value={v}
            display={`${fmt(v, 0)} m/min`}
            onChange={setV}
          />
        </>
      }
    >
      <Readouts
        items={[
          { label: "Uncut area", value: `${fmt(area, 2)} mm²` },
          { label: "Force", value: `${fmt(force, 0)} N` },
          { label: "Power", value: `${fmt(powerKw, 2)} kW` },
        ]}
      />
      <svg viewBox="0 0 320 130" className="h-32 w-full" aria-hidden>
        <path d={`M20 ${78 - chipPx} H188 V78 H290 V112 H20 Z`} fill="none" stroke="currentColor" strokeWidth="2" />
        <path d="M188 78 L206 18 L270 22 L264 70 Z" fill="currentColor" fillOpacity=".16" stroke="currentColor" strokeWidth="2" />
        <path d={chipPath} fill="none" stroke="var(--color-brass)" strokeWidth={chipPx} />
        <path d={chipPath} fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="5 9" strokeDashoffset={-feed} />
      </svg>
      <p className="mt-3 text-sm leading-relaxed text-well-dim">
        {mat.name} uses u = {mat.u} N/mm². Multiplying by {fmt(area, 2)} mm² gives {fmt(force, 0)} N. The moving marks show chip flow at an illustrative speed.
      </p>
    </BenchShell>
  );
}

const bendMats = [
  { id: "mild", name: "Mild steel", short: "Mild steel", e: 200000, y: 250 },
  { id: "hs", name: "HS steel", short: "HS steel", e: 200000, y: 800 },
  { id: "al", name: "Aluminum", short: "Aluminum", e: 70000, y: 270 },
  { id: "ti", name: "Titanium", short: "Titanium", e: 110000, y: 880 },
];

// Keep the developed length constant as the unloaded bend opens.
function bendArc(deg: number) {
  const theta = (deg * Math.PI) / 180;
  if (theta < 1e-5) return "M56 120 H236";
  const r = 70 / theta;
  const x = 111 + r * Math.sin(theta);
  const y = 120 - r * (1 - Math.cos(theta));
  return `M56 120 H111 A${r} ${r} 0 0 0 ${x} ${y} l${55 * Math.cos(theta)} ${-55 * Math.sin(theta)}`;
}

export function SpringbackBench() {
  const [id, setId] = useState("al");
  const [t, setT] = useState(1);
  const [radius, setRadius] = useState(15);
  const mat = bendMats.find((m) => m.id === id) ?? bendMats[2];
  const kappa = 1 / radius;
  const kappaY = (2 * mat.y) / (mat.e * t);
  const flat = kappa <= kappaY + 1e-12;
  const kappaF = flat ? 0 : kappa - 1.5 * kappaY + (0.5 * kappaY ** 3) / (kappa * kappa);
  const lose = kappa - kappaF;
  const rf = flat ? Infinity : 1 / kappaF;
  const turning = flat ? 0 : 90 * (radius / rf);
  const included = flat ? 180 : 180 - turning;
  const opened = flat ? 90 : 90 - turning;
  const [clock, setClock] = useState(0);
  const reduce = useReducedMotion();
  useTicker(!reduce, (dt) => setClock((s) => s + dt));
  const phase = clock % 2.6;
  const openedFrac = reduce
    ? 1
    : phase < 1.1
      ? phase / 1.1
      : phase < 2.15
        ? 1
        : Math.max(0, 1 - (phase - 2.15) / 0.45);
  const shownTurning = flat ? 90 * (1 - openedFrac) : 90 - (90 - turning) * openedFrac;

  return (
    <BenchShell
      prompt="Bend 1 mm aluminum over a 15 mm radius. Now switch to titanium. || The titanium strip opens farther because it has a higher ratio of yield strength to elastic modulus."
      note="The strip bends without friction, tension, or strain hardening. The faint line shows the bend under load. The bright line shows how it opens when released."
      controls={
        <>
          <div className="flex flex-wrap gap-2 sm:col-span-2">
            {bendMats.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setId(m.id)}
                className={cn(
                  "min-h-11 rounded-lg px-3 py-2 text-sm",
                  m.id === id ? "bg-well-fg text-well" : "ring-1 ring-white/25",
                )}
              >
                {m.short}
              </button>
            ))}
          </div>
          <Slider
            label="Thickness"
            min={0.8}
            max={4}
            step={0.1}
            value={t}
            display={`${fmt(t, 1)} mm`}
            onChange={setT}
          />
          <Slider
            label="Radius under load"
            min={8}
            max={50}
            step={1}
            value={radius}
            display={`${fmt(radius, 0)} mm`}
            onChange={setRadius}
          />
        </>
      }
    >
      <Readouts
        items={[
          { label: "Under the punch", value: "90°" },
          { label: "After you let go", value: flat ? "Flat" : `${fmt(included, 1)}°` },
          { label: "Opens by", value: `${fmt(opened, 1)}°` },
          { label: "Radius after", value: flat ? "—" : `${fmt(rf, 1)} mm` },
        ]}
      />
      <svg viewBox="0 0 320 150" className="h-36 w-full" aria-hidden>
        <path d={bendArc(90)} fill="none" stroke="currentColor" strokeWidth="3" strokeDasharray="5 4" opacity=".5" />
        <path d={bendArc(shownTurning)} fill="none" stroke="var(--color-brass)" strokeWidth="4" />
      </svg>
      <p className="mt-3 text-sm leading-relaxed text-well-dim">
        {flat
          ? `The applied curvature, ${fmt(kappa, 4)} per mm, is at or below first yield (${fmt(kappaY, 4)} per mm). The strip springs flat.`
          : `For ${mat.name.toLowerCase()}, σ_y/E = ${fmt(mat.y / mat.e, 5)}. The strip loses ${fmt(lose, 4)} per mm of curvature and opens by ${fmt(opened, 1)}°.`}
      </p>
    </BenchShell>
  );
}

export function FreezeBench() {
  const [thick, setThick] = useState(20);
  const [d, setD] = useState(60);
  const length = 120;
  const width = 80;
  const volume = length * width * thick;
  const area = 2 * (length * width + length * thick + width * thick);
  const plate = volume / area;
  const riser = d / 6;
  const plateLast = plate > riser;
  const timeRatio = (riser * riser) / (plate * plate);
  const [clock, setClock] = useState(0);
  const reduce = useReducedMotion();
  useTicker(!reduce, (dt) => setClock((s) => s + dt));
  // Keep the freezing-time ratio exact while fitting both phases in a short cycle.
  const plateDur = 2.8 / Math.max(1, timeRatio);
  const riserDur = plateDur * timeRatio;
  const cycle = Math.max(plateDur, riserDur) + 0.7;
  const phase = reduce ? cycle : clock % cycle;
  const plateSolid = Math.min(1, phase / plateDur);
  const riserSolid = Math.min(1, phase / riserDur);
  const plateH = thick * 1.25;
  const riserSize = d * 0.8;
  const voidOpen = plateLast && plateSolid >= 1;

  return (
    <BenchShell
      prompt="Reduce the riser diameter until its V/A falls below the plate’s. || The plate now freezes last. The oval shows where a shrinkage cavity could form."
      note="The riser’s height equals its diameter. Both shapes use the same mold constant. The drawing shows the freezing order, with liquid shaded in gold. It omits heat flow across the shared face."
      controls={
        <>
          <Slider
            label="Plate thickness"
            min={8}
            max={40}
            step={1}
            value={thick}
            display={`${fmt(thick, 0)} mm`}
            onChange={setThick}
          />
          <Slider
            label="Riser diameter"
            min={20}
            max={90}
            step={1}
            value={d}
            display={`${fmt(d, 0)} mm`}
            onChange={setD}
          />
        </>
      }
    >
      <Readouts
        items={[
          { label: "Plate V/A", value: `${fmt(plate, 2)} mm` },
          { label: "Riser V/A", value: `${fmt(riser, 2)} mm` },
          { label: "Riser time / plate time", value: fmt(timeRatio, 2) },
        ]}
      />
      <svg viewBox="0 0 320 140" className="h-32 w-full" aria-hidden>
        <rect x="70" y="80" width="180" height={plateH} fill="none" stroke="currentColor" strokeWidth="2" />
        <rect x={160 - riserSize / 2} y={80 - riserSize} width={riserSize} height={riserSize} fill="none" stroke="currentColor" strokeWidth="2" />
        <g fill="var(--color-brass)">
          <rect x={70 + 90 * plateSolid} y={80 + (plateH * plateSolid) / 2} width={180 * (1 - plateSolid)} height={plateH * (1 - plateSolid)} />
          <rect x={160 - riserSize * (1 - riserSolid) / 2} y={80 - riserSize * (1 - riserSolid)} width={riserSize * (1 - riserSolid)} height={riserSize * (1 - riserSolid)} />
        </g>
        <g fill="currentColor" fontSize="14">
          <text x="212" y={85 - riserSize / 2}>Riser</text>
          <text x="264" y={85 + plateH / 2}>Plate</text>
        </g>
        {voidOpen && <ellipse cx="160" cy={80 + plateH / 2} rx="18" ry={Math.min(7, plateH * 0.3)} fill="currentColor" />}
      </svg>
      <p className="mt-3 text-sm leading-relaxed text-well-dim">
        {plateLast
          ? "The plate freezes later. Once the riser solidifies, it can no longer feed the shrinking plate."
          : plate === riser
            ? "The model gives the same freezing time for both shapes. The riser needs to stay liquid longer."
            : "The riser freezes later. It can feed the plate if enough liquid remains and the feed path stays open."}
      </p>
    </BenchShell>
  );
}

export function HazBench() {
  const [q, setQ] = useState(40);
  const fused = q >= 100;
  const width = 0.28 * Math.sqrt(q);
  const base = 400;
  const filler = 460;
  const haz = fused ? Math.max(200, base - Math.max(0, width - 2.2) * 40) : 0;
  const weak = fused ? Math.min(filler, haz, base) : 0;
  const where = !fused ? "No fusion" : haz < base ? "Heat-affected zone" : "Base metal";
  const band = fused ? Math.min(54, width * 8) : 0;
  const reduce = useReducedMotion();
  const [clock, setClock] = useState(0);
  useTicker(fused && !reduce, (dt) => setClock((s) => s + dt));
  const soak = fused ? (reduce ? 1 : (clock % 2.2) / 2.2) : 0;

  return (
    <BenchShell
      prompt="Increase the heat input from 40 to 100 J/mm, then to 200 J/mm. || The model first shows fusion, then a wider band of softened metal on each side."
      note="This example assumes full fusion at 100 J/mm and softening above a band width of 2.2 mm. Actual alloys and joint geometries can behave differently."
      controls={
        <Slider
          label="Heat per length"
          min={40}
          max={500}
          step={10}
          value={q}
          display={`${fmt(q, 0)} J/mm`}
          onChange={setQ}
        />
      }
    >
      <Readouts
        items={[
          { label: "Band width", value: fused ? `${fmt(width, 1)} mm` : "—" },
          { label: "Model strength", value: `${fmt(weak, 0)} MPa` },
          { label: "Limiting region", value: where },
        ]}
      />
      <svg viewBox="0 0 320 110" className="h-28 w-full" aria-hidden>
        <rect x="20" y="40" width={120 - band} height="36" fill="none" stroke="currentColor" strokeWidth="2" />
        <rect x={180 + band} y="40" width={120 - band} height="36" fill="none" stroke="currentColor" strokeWidth="2" />
        {fused ? (
          <>
            <rect x={140 - band} y="40" width={band} height="36" fill="currentColor" opacity="0.18" />
            <rect x="180" y="40" width={band} height="36" fill="currentColor" opacity="0.18" />
            <rect x={140 - band * soak} y="40" width={band * soak} height="36" fill="currentColor" opacity="0.45" />
            <rect x="180" y="40" width={band * soak} height="36" fill="currentColor" opacity="0.45" />
            <path d="M140 76 V40 Q160 20 180 40 V76 Z" fill="var(--color-brass)" />
          </>
        ) : (
          <path d="M158 40 H182" stroke="currentColor" strokeWidth="2" strokeDasharray="4 3" />
        )}
      </svg>
      <p className="mt-3 text-sm leading-relaxed text-well-dim">
        {!fused
          ? "Below the model’s threshold, the plates remain separate and the joint carries no load."
          : `The filler is ${filler} MPa and the unaffected plate is ${base} MPa. The shaded band beside the weld has the lowest modeled strength at ${fmt(haz, 0)} MPa.`}
      </p>
    </BenchShell>
  );
}

export function SpreadBench() {
  const [mean, setMean] = useState(10);
  const [sigma, setSigma] = useState(0.04);
  const lsl = 9.9;
  const usl = 10.1;
  const cp = (usl - lsl) / (6 * sigma);
  const cpk = Math.min(usl - mean, mean - lsl) / (3 * sigma);
  const gate = cpk >= 1.33;
  const x0 = 9.7;
  const x1 = 10.3;
  const px = (x: number) => 24 + ((x - x0) / (x1 - x0)) * 272;
  let peak = 0;
  const samples: { x: number; y: number }[] = [];
  for (let i = 0; i <= 64; i++) {
    const x = x0 + ((x1 - x0) * i) / 64;
    const z = (x - mean) / sigma;
    const y = Math.exp(-0.5 * z * z);
    samples.push({ x, y });
    if (y > peak) peak = y;
  }
  const line = samples
    .map((s) => `${px(s.x).toFixed(1)},${(108 - (s.y / peak) * 78).toFixed(1)}`)
    .join(" ");
  const reduce = useReducedMotion();
  const [dots, setDots] = useState<{ x: number; y: number }[]>([]);
  const wait = useRef(0);
  useEffect(() => {
    setDots([]);
    wait.current = 0;
  }, [mean, sigma]);
  useTicker(!reduce, (dt) => {
    wait.current += dt;
    const spawn = wait.current > 0.2;
    if (spawn) wait.current = 0;
    setDots((prev) => {
      const fallen = prev.map((d) => ({ x: d.x, y: Math.min(112, d.y + dt * 90) }));
      if (!spawn) return fallen;
      const u1 = Math.max(1e-6, Math.random());
      const u2 = Math.random();
      const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
      return [...fallen, { x: mean + z * sigma, y: 16 }].slice(-24);
    });
  });

  return (
    <BenchShell
      prompt="Set the mean to 10.00 mm and the standard deviation to 0.025 mm. Now shift the mean to 10.06 mm. || The distribution moves closer to the upper limit. Its width stays the same, so only Cpk falls."
      note="Each setting represents a stable normal process. The solid lines are the limits in millimetres. The dashed line marks the mean. Each falling dot represents one simulated pin."
      controls={
        <>
          <Slider
            label="Mean"
            min={9.8}
            max={10.2}
            step={0.01}
            value={mean}
            display={`${fmt(mean, 2)} mm`}
            onChange={setMean}
          />
          <Slider
            label="Standard deviation"
            min={0.01}
            max={0.08}
            step={0.005}
            value={sigma}
            display={`${fmt(sigma, 3)} mm`}
            onChange={setSigma}
          />
        </>
      }
    >
      <Readouts
        items={[
          { label: "Cp", value: fmt(cp, 2) },
          { label: "Cpk", value: fmt(cpk, 2) },
          { label: "Cpk ≥ 1.33", value: gate ? "Yes" : "No" },
        ]}
      />
      <svg viewBox="0 0 320 130" className="h-32 w-full" aria-hidden>
        <g fill="currentColor" textAnchor="middle" fontSize="13">
          <text x={px(lsl)} y={15}>9.90</text>
          <text x={px(usl)} y={15}>10.10</text>
        </g>
        <line x1={px(lsl)} y1="22" x2={px(lsl)} y2="112" stroke="currentColor" strokeWidth="1.5" />
        <line x1={px(usl)} y1="22" x2={px(usl)} y2="112" stroke="currentColor" strokeWidth="1.5" />
        <line
          x1={px(mean)}
          y1="28"
          x2={px(mean)}
          y2="112"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeDasharray="4 3"
        />
        <polyline points={line} fill="none" stroke="currentColor" strokeWidth="2" />
        {dots.map((d, i) => (
          <rect
            key={i}
            x={px(d.x) - 2}
            y={d.y}
            width="4"
            height="4"
            fill="currentColor"
            opacity={d.x < lsl || d.x > usl ? 1 : 0.55}
          />
        ))}
      </svg>
      <p className="mt-3 text-sm leading-relaxed text-well-dim">
        {mean < lsl || mean > usl
          ? "The mean is outside the specification limits. This makes Cpk negative."
          : gate
            ? "The closer limit is about four standard deviations or more from the mean. This meets the example requirement."
            : cp >= 1.33
              ? "The spread would meet the requirement if centred. Move the mean toward 10.00 mm."
              : "Even at the centre, the variation is too large for this requirement. Try reducing the standard deviation."}
      </p>
    </BenchShell>
  );
}

export function StackBench() {
  const [tol, setTol] = useState(0.2);
  const count = 3;
  const worst = count * tol;
  const rss = tol * Math.sqrt(count);
  const allow = 0.5;
  const worstFits = worst <= allow + 1e-9;
  const rssFits = rss <= allow + 1e-9;
  const reduce = useReducedMotion();
  const [clock, setClock] = useState(0);
  useTicker(!reduce, (dt) => setClock((s) => s + dt));
  const roll = Math.floor(clock / 1.8);
  const unit = (seed: number) => {
    const x = Math.sin(seed * 12.9898) * 43758.5453;
    return x - Math.floor(x);
  };
  const extras = [0, 1, 2].map((i) => (unit(roll * 3 + i + 1) * 2 - 1) * tol);
  const stack = extras.reduce((sum, part) => sum + part, 0);
  const showExtras = reduce ? [tol, tol, tol] : extras;
  const showStack = reduce ? worst : stack;

  return (
    <BenchShell
      prompt="Start with a tolerance of ±0.20 mm on each block. || The statistical estimate fits inside ±0.50 mm. The worst-case stack is 0.10 mm beyond that limit."
      note="The blocks illustrate possible lengths. RSS assumes independent, centred errors with each input representing the same multiple of its standard deviation."
      controls={
        <Slider
          label="Tolerance on each part"
          min={0.05}
          max={0.4}
          step={0.05}
          value={tol}
          display={`±${fmt(tol, 2)} mm`}
          onChange={setTol}
        />
      }
    >
      <Readouts
        items={[
          { label: "Worst case", value: `${fmt(worst, 2)} mm` },
          { label: "Root sum square", value: `${fmt(rss, 2)} mm` },
          { label: "Allowance", value: "±0.50 mm" },
        ]}
      />
      <svg viewBox="0 0 320 110" className="h-28 w-full" aria-hidden>
        <g fill="currentColor" fontSize="13">
          <text x="16" y="19">All three at the upper limit</text>
          <text x="16" y="70">Example assembly</text>
        </g>
        {[[tol, tol, tol], showExtras].map((parts, row) => (
          <g key={row} transform={`translate(16 ${row * 51 + 26})`}>
            {parts.map((error, i) => (
              <rect
                key={i}
                x={parts.slice(0, i).reduce((x, e) => x + 72 + 50 * e, 0)}
                width={72 + 50 * error}
                height="23"
                stroke="currentColor"
                fill="currentColor"
                fillOpacity={i === 1 ? 0.20 : 0.07}
              />
            ))}
          </g>
        ))}
        <line x1="257" y1="5" x2="257" y2="106" stroke="var(--color-brass)" strokeWidth="2" strokeDasharray="4 3" />
      </svg>
      <p className="mt-3 text-sm leading-relaxed text-well-dim">
        The gold line marks the upper assembly limit.{" "}
        {reduce
          ? "Both rows show the longest allowed blocks."
          : `The example assembly differs from its target by ${fmt(showStack, 2)} mm.`}
        {" "}
        {worstFits
          ? "Even the worst case fits within ±0.50 mm."
          : rssFits
            ? "The statistical estimate fits, but some allowed combinations are still too long or too short."
            : "Both results exceed ±0.50 mm. Try a tighter part tolerance."}
      </p>
    </BenchShell>
  );
}
