import { useState } from "react";
import { ConceptHelp } from "@/components/concept-help";
import { TRIG_MEASUREMENT_NOTE } from "@/course/trig-help";
import { ProportionPractice } from "./proportion-practice";
import { BenchShell, Readouts, Segmented, Slider, fmt } from "./ui";

const LEN_TO_M: Record<string, number> = {
  mm: 0.001,
  cm: 0.01,
  m: 1,
  in: 0.0254,
  ft: 0.3048,
};
const LEN_UNITS = ["mm", "cm", "m", "in", "ft"] as const;
type LenUnit = (typeof LEN_UNITS)[number];

export function UnitsBench() {
  const [value, setValue] = useState(250);
  const [from, setFrom] = useState<LenUnit>("mm");
  const [to, setTo] = useState<LenUnit>("in");
  const factor = LEN_TO_M[from] / LEN_TO_M[to];
  const result = value * factor;
  // A small result such as 1 mm in feet would otherwise round to 0.00.
  const display = `${fmt(result, result < 0.1 ? 5 : 2)} ${to}`;

  return (
    <BenchShell
      prompt="Start with 250 mm and select inches. || You should get about 9.84 in. For 6 ft to metres the factor is 0.3048. Switch the direction and the factor becomes about 3.28."
      note="The result is rounded for display. If you need the length for another calculation, use the original conversion factors."
      controls={
        <>
          <Slider
            label="Value"
            min={1}
            max={500}
            step={1}
            value={value}
            display={`${value}`}
            onChange={setValue}
          />
          <Segmented
            label="From"
            value={from}
            onChange={setFrom}
            options={LEN_UNITS.map((u) => ({ value: u, label: u }))}
          />
          <Segmented
            label="To"
            value={to}
            onChange={setTo}
            options={LEN_UNITS.map((u) => ({ value: u, label: u }))}
          />
        </>
      }
    >
      <Readouts
        items={[
          { label: "Result", value: display },
          { label: `Factor (${to} per ${from})`, value: fmt(factor, 5) },
        ]}
      />
      <p className="text-sm leading-relaxed text-well-dim">
        {value} {from}
        {from !== "m" && <> × ({LEN_TO_M[from]} m / 1 {from})</>}
        {to !== "m" && <> × (1 {to} / {LEN_TO_M[to]} m)</>}
        {" ≈ "}{display}
      </p>
    </BenchShell>
  );
}

type Known = {
  key: string;
  label: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  def: number;
};

type Formula = {
  id: string;
  label: string;
  unknowns: string[];
  formFor: (u: string) => string;
  knownsFor: (u: string) => [Known, Known];
  solve: (u: string, x: number, y: number) => string;
};

const FORMULAS: Formula[] = [
  {
    id: "stress",
    label: "σ = F / A",
    unknowns: ["σ", "F", "A"],
    formFor: (u) => (u === "σ" ? "σ = F / A" : u === "F" ? "F = σ · A" : "A = F / σ"),
    knownsFor: (u) => {
      const F: Known = { key: "F", label: "Force", unit: "kN", min: 1, max: 20, step: 0.5, def: 12 };
      const A: Known = { key: "A", label: "Area", unit: "mm²", min: 20, max: 400, step: 5, def: 80 };
      const S: Known = { key: "σ", label: "Stress", unit: "MPa", min: 50, max: 300, step: 5, def: 150 };
      return u === "σ" ? [F, A] : u === "F" ? [S, A] : [F, S];
    },
    solve: (u, x, y) =>
      u === "σ" ? `${fmt((x * 1000) / y, 1)} MPa` : u === "F" ? `${fmt((x * y) / 1000, 2)} kN` : `${fmt((x * 1000) / y, 1)} mm²`,
  },
  {
    id: "ohm",
    label: "V = I · R",
    unknowns: ["V", "I", "R"],
    formFor: (u) => (u === "V" ? "V = I · R" : u === "I" ? "I = V / R" : "R = V / I"),
    knownsFor: (u) => {
      const V: Known = { key: "V", label: "Voltage", unit: "V", min: 1, max: 48, step: 1, def: 12 };
      const I: Known = { key: "I", label: "Current", unit: "A", min: 0.5, max: 10, step: 0.1, def: 2 };
      const R: Known = { key: "R", label: "Resistance", unit: "Ω", min: 1, max: 100, step: 1, def: 24 };
      return u === "V" ? [I, R] : u === "I" ? [V, R] : [V, I];
    },
    solve: (u, x, y) =>
      u === "V" ? `${fmt(x * y, 1)} V` : u === "I" ? `${fmt(x / y, 2)} A` : `${fmt(x / y, 1)} Ω`,
  },
  {
    id: "density",
    label: "ρ = m / V",
    unknowns: ["ρ", "m", "V"],
    formFor: (u) => (u === "ρ" ? "ρ = m / V" : u === "m" ? "m = ρ · V" : "V = m / ρ"),
    knownsFor: (u) => {
      const M: Known = { key: "m", label: "Mass", unit: "g", min: 10, max: 2000, step: 10, def: 270 };
      const V: Known = { key: "V", label: "Volume", unit: "cm³", min: 10, max: 1000, step: 10, def: 100 };
      const D: Known = { key: "ρ", label: "Density", unit: "g/cm³", min: 0.5, max: 10, step: 0.1, def: 2.7 };
      return u === "ρ" ? [M, V] : u === "m" ? [D, V] : [M, D];
    },
    solve: (u, x, y) =>
      u === "ρ" ? `${fmt(x / y, 2)} g/cm³` : u === "m" ? `${fmt(x * y, 0)} g` : `${fmt(x / y, 1)} cm³`,
  },
];

export function RearrangeBench() {
  const [formulaId, setFormulaId] = useState("stress");
  const [unknown, setUnknown] = useState("A");
  const formula = FORMULAS.find((f) => f.id === formulaId) ?? FORMULAS[0];
  const [kx, ky] = formula.knownsFor(unknown);
  const [x, setX] = useState(kx.def);
  const [y, setY] = useState(ky.def);

  const pickFormula = (id: string) => {
    const f = FORMULAS.find((q) => q.id === id) ?? FORMULAS[0];
    const u = f.unknowns[f.unknowns.length - 1];
    const [ax, ay] = f.knownsFor(u);
    setFormulaId(id);
    setUnknown(u);
    setX(ax.def);
    setY(ay.def);
  };
  const pickUnknown = (u: string) => {
    const [ax, ay] = formula.knownsFor(u);
    setUnknown(u);
    setX(ax.def);
    setY(ay.def);
  };

  return (
    <BenchShell
      prompt="Select σ = F/A and solve for A with a load of 12 kN and a stress of 150 MPa. || The area is 80 mm². If you switch the unknown to F, can you get back to 12 kN?"
      note="The bench resets the inputs each time you change the formula or the unknown. Check the slider values before comparing results."
      controls={
        <>
          <Segmented
            label="Formula"
            value={formulaId}
            onChange={pickFormula}
            options={FORMULAS.map((f) => ({ value: f.id, label: f.label }))}
          />
          <Segmented
            label="Solve for"
            value={unknown}
            onChange={pickUnknown}
            options={formula.unknowns.map((u) => ({ value: u, label: u }))}
          />
          <Slider
            label={`${kx.label} (${kx.unit})`}
            min={kx.min}
            max={kx.max}
            step={kx.step}
            value={x}
            display={`${x} ${kx.unit}`}
            onChange={setX}
          />
          <Slider
            label={`${ky.label} (${ky.unit})`}
            min={ky.min}
            max={ky.max}
            step={ky.step}
            value={y}
            display={`${y} ${ky.unit}`}
            onChange={setY}
          />
        </>
      }
    >
      <Readouts
        items={[
          { label: "Rearranged", value: formula.formFor(unknown) },
          { label: `${unknown} =`, value: formula.solve(unknown, x, y) },
        ]}
      />
    </BenchShell>
  );
}

function Cube({ x, k }: { x: number; k: number }) {
  // Isometric projection. Both cubes share a scale and a baseline.
  const h = k * 18;
  const w = h * Math.sqrt(3) / 2;
  return (
    <g transform={`translate(${x} 156)`} stroke="currentColor" strokeLinejoin="round" fill="currentColor">
      <path d={`M0 0 L${-w} ${-h / 2} v${-h} L0 ${-h} Z`} fillOpacity=".14" />
      <path d={`M0 0 L${w} ${-h / 2} v${-h} L0 ${-h} Z`} fillOpacity=".05" />
      <path d={`M0 ${-h} L${-w} ${-1.5 * h} L0 ${-2 * h} L${w} ${-1.5 * h} Z`} fillOpacity=".3" />
      <text y="22" fontSize="14" textAnchor="middle" stroke="none">{fmt(10 * k, 0)} mm</text>
    </g>
  );
}

export function PowersBench() {
  const [k, setK] = useState(1);
  const side = 10 * k;
  const volumeFactor = Number((k ** 3).toFixed(3));
  const mass = 2.7 * volumeFactor;

  return (
    <BenchShell
      prompt="Double the edge length by setting k to 2. || The surface area quadruples. Volume and mass both increase eightfold. What happens when you halve the original edge length?"
      note="The cubes are solid. Holes or hollow sections would change how much material each cube contains."
      controls={
        <Slider
          label="Scale factor k"
          min={0.5}
          max={4}
          step={0.1}
          value={k}
          display={`× ${fmt(k, 1)}`}
          onChange={setK}
        />
      }
    >
      <Readouts
        items={[
          { label: "Side", value: `${fmt(side, 1)} mm` },
          { label: "Area", value: `× ${fmt(k * k, 2)}` },
          { label: "Volume", value: `× ${volumeFactor}` },
          { label: "Mass", value: `${fmt(mass, 2)} g` },
        ]}
      />
      <svg viewBox="0 0 260 188" className="mx-auto w-full max-w-72" aria-hidden>
        <Cube x={54} k={1} />
        <Cube x={178} k={k} />
      </svg>
      <p className="mt-2 text-center text-sm text-well-dim">
        The original 10 mm cube is on the left. The slider changes all three dimensions of the cube on the right.
      </p>
    </BenchShell>
  );
}

const SX = (x: number) => 160 + x * 24;
const SY = (y: number) => 100 - y * 14;

export function SlopeBench() {
  const [m, setM] = useState(-0.5);
  const [b, setB] = useState(0);
  const tm = 0.5;
  const tb = 1;
  const dev = Math.max(
    Math.abs((m - tm) * -5 + (b - tb)),
    Math.abs(b - tb),
    Math.abs((m - tm) * 5 + (b - tb)),
  );

  return (
    <>
    <BenchShell
      prompt="Try changing the intercept first, then the slope. || The intercept moves the line up or down. Changing the slope turns the line around its intercept. When the lines overlap, the error falls to zero."
      note="Match error is the largest vertical gap between the two lines at x = −5, 0, and 5. Real sensors also have measurement noise."
      controls={
        <>
          <Slider
            label="Slope m"
            min={-2}
            max={2}
            step={0.25}
            value={m}
            display={fmt(m, 2)}
            onChange={setM}
          />
          <Slider
            label="Intercept b"
            min={-5}
            max={5}
            step={0.5}
            value={b}
            display={fmt(b, 1)}
            onChange={setB}
          />
        </>
      }
    >
      <Readouts
        items={[
          { label: "Your line", value: `y = ${fmt(m, 2)}x ${b < 0 ? "−" : "+"} ${fmt(Math.abs(b), 1)}` },
          { label: "Match error", value: dev < 0.005 ? "0 — on the line" : fmt(dev, 2) },
        ]}
      />
      <svg viewBox="0 0 320 200" className="h-48 w-full" aria-hidden>
        {[-5, -4, -3, -2, -1, 1, 2, 3, 4, 5].map((g) => (
          <g key={g} opacity="0.18" stroke="currentColor" strokeWidth="1">
            <line x1={SX(g)} y1={SY(-6)} x2={SX(g)} y2={SY(6)} />
            <line x1={SX(-6)} y1={SY(g)} x2={SX(6)} y2={SY(g)} />
          </g>
        ))}
        <line x1={SX(-6)} y1={SY(0)} x2={SX(6)} y2={SY(0)} stroke="currentColor" strokeWidth="1.5" />
        <line x1={SX(0)} y1={SY(-6)} x2={SX(0)} y2={SY(6)} stroke="currentColor" strokeWidth="1.5" />
        <svg x={SX(-6)} y={SY(6)} width="288" height="168" viewBox="16 16 288 168" overflow="hidden">
          <line
            x1={SX(-6)}
            y1={SY(m * -6 + b)}
            x2={SX(6)}
            y2={SY(m * 6 + b)}
            stroke="var(--color-accent-soft)"
            strokeWidth="2.5"
          />
          <circle cx={SX(0)} cy={SY(b)} r={4} fill="var(--color-accent-soft)" />
          <line
            x1={SX(-6)}
            y1={SY(tm * -6 + tb)}
            x2={SX(6)}
            y2={SY(tm * 6 + tb)}
            stroke="var(--color-brass)"
            strokeWidth="2"
            strokeDasharray="7 5"
          />
        </svg>
        <g fill="currentColor" fontSize="12" textAnchor="middle">
          <text x={SX(0)} y={11}>y</text>
          <text x={313} y={SY(0) + 4}>x</text>
          {[-5, 0, 5].map((v) => (
            <g key={v}>
              <text x={SX(v)} y={196}>{v}</text>
              <text x={7} y={SY(v) + 4}>{v}</text>
            </g>
          ))}
        </g>
      </svg>
      <p className="mt-2 text-center text-sm text-well-dim">
        Match the dashed line y = 0.50x + 1. The dot marks where your line crosses the y-axis.
      </p>
    </BenchShell>
    <ProportionPractice />
    </>
  );
}

export function TrigBench() {
  const [deg, setDeg] = useState(35);
  const th = (deg * Math.PI) / 180;
  const F = 500;
  const L = 110;
  const ox = 40;
  const oy = 140;
  const ex = ox + L * Math.cos(th);
  const ey = oy - L * Math.sin(th);
  const fx = F * Math.cos(th);
  const fy = F * Math.sin(th);
  const arcR = 26;
  const arcEndX = ox + arcR * Math.cos(th);
  const arcEndY = oy - arcR * Math.sin(th);

  return (
    <>
    <BenchShell
      prompt="Set the cable angle to 35°. || About 410 N pulls to the right and 287 N pulls upward. As the cable approaches vertical, the horizontal component approaches zero."
      note={TRIG_MEASUREMENT_NOTE}
      controls={
        <Slider
          label="Angle θ"
          min={0}
          max={90}
          step={1}
          value={deg}
          display={`${deg}°`}
          onChange={setDeg}
        />
      }
    >
      <Readouts
        items={[
          { label: "sin θ", value: fmt(Math.sin(th), 3) },
          { label: "cos θ", value: fmt(Math.cos(th), 3) },
          { label: "Fx = 500·cos θ", value: `${fmt(fx, 0)} N` },
          { label: "Fy = 500·sin θ", value: `${fmt(fy, 0)} N` },
        ]}
      />
      <svg viewBox="0 0 320 170" className="h-44 w-full" aria-hidden>
        <line x1={ox} y1={oy} x2={ox + L} y2={oy} stroke="currentColor" strokeWidth="1" opacity="0.4" strokeDasharray="4 3" />
        <line x1={ox} y1={oy} x2={ex} y2={oy} stroke="currentColor" strokeWidth="2" />
        <line x1={ex} y1={ey} x2={ex} y2={oy} stroke="currentColor" strokeWidth="2" />
        {ex - ox > 18 && oy - ey > 18 &&
          <rect x={ex - 8} y={oy - 8} width={8} height={8} fill="none" stroke="currentColor" strokeWidth="1" opacity="0.65" />}
        <line x1={ox} y1={oy} x2={ex} y2={ey} stroke="var(--color-brass)" strokeWidth="3" />
        <path
          d={`M ${ox + arcR} ${oy} A ${arcR} ${arcR} 0 0 0 ${arcEndX} ${arcEndY}`}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        />
        <g fill="currentColor" fontSize="14">
          <text x={197} y={52} fill="var(--color-brass)">500 N at {deg}°</text>
          <text x={197} y={80}>Fx = {fmt(fx, 0)} N</text>
          <text x={197} y={102}>Fy = {fmt(fy, 0)} N</text>
          {ex - ox > 18 && <text x={(ox + ex) / 2} textAnchor="middle" y={oy + 20}>Fx</text>}
          {oy - ey > 18 && <text x={ex + 8} y={(ey + oy) / 2 + 4}>Fy</text>}
        </g>
      </svg>
      <p className="mt-2 text-center text-sm text-well-dim">
        The gold line shows the cable pull. Fx and Fy show how much of that pull acts in each direction.
      </p>
    </BenchShell>
    <ConceptHelp help={[{ concept: "angle-measurement" }]} />
    </>
  );
}
