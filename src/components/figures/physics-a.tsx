import { PENDULUM_UNIT_CANDIDATES } from "@/course/pendulum-help";
import { useState } from "react";
import { Arrow, Axes, C, DimH, DimV, Ground, Label, plotBox, type FigureMap } from "./kit";
import { AnimatedFigure, clamp, CompareSwitch, GrowArrow, lerp, op, partial, seg } from "./motion";

/* ---------- local helpers ---------- */

/** Arc of radius r about (cx,cy) from angle a0 to a1, degrees, math convention (CCW positive, y up). */
function arc(cx: number, cy: number, r: number, a0: number, a1: number) {
  const p = (a: number) => [cx + r * Math.cos((a * Math.PI) / 180), cy - r * Math.sin((a * Math.PI) / 180)];
  const [x0, y0] = p(a0);
  const [x1, y1] = p(a1);
  const sweep = a1 > a0 ? 0 : 1;
  const large = Math.abs(a1 - a0) > 180 ? 1 : 0;
  return `M${x0.toFixed(1)},${y0.toFixed(1)} A${r},${r} 0 ${large} ${sweep} ${x1.toFixed(1)},${y1.toFixed(1)}`;
}

function ArcMark({ cx, cy, r, a0, a1 }: { cx: number; cy: number; r: number; a0: number; a1: number }) {
  return <path d={arc(cx, cy, r, a0, a1)} fill="none" stroke={C.muted} strokeWidth={1.5} />;
}

/* ---------- Week 1 ---------- */

/** measure: pendulum and the three candidate period formulas, checked by dimensions. */
function Measure() {
  return (
    <AnimatedFigure
      height={320}
      duration={9}
      alt="Schematic pendulum, not a timed experiment. T is one complete cycle, l is pivot-to-bob length and g is acceleration. Checking three proposed formulas gives seconds, inverse seconds and seconds squared. Only the first has period units; that is not proof of its factor or assumptions."
      steps={[
        { at: 0, label: "Setup", caption: "T is the time for a full back-and-forth cycle (s). l is the pivot-to-bob length (m); g is acceleration (m/s²), not a force. The motion is schematic, not a timed experiment." },
        {
          at: 1.8,
          label: "Check units",
          caption: "Use metres and seconds first: m ÷ (m/s²) = s². The square root gives s. Flipping the ratio gives 1/s after the root; omitting the root gives s². 2π is unitless.",
        },
        {
          at: 5.8,
          label: "Keep time",
          caption:
            "Keep only the time-unit candidate: 2π√(l/g). The other results are 1/s and s², not a period. This check does not prove 2π or the small-angle model; those need derivation or measurement.",
        },
      ]}
    >
      {({ t, raw, duration }) => {
        // Swings ±15° throughout; phased so the final frame hangs at the static 15°.
        const th = (15 * Math.cos((2 * Math.PI * (raw - duration)) / 1.7) * Math.PI) / 180;
        const bob = { x: 70 + 130 * Math.sin(th), y: 44 + 130 * Math.cos(th) };
        const verdict = seg(t, 5.8, 6.4);
        const dim = lerp(1, 0.45, seg(t, 6.2, 6.8));
        return (
          <>
            <Ground x={30} y={44} w={80} side="above" />
            <line x1={70} y1={44} x2={70} y2={190} stroke={C.muted} strokeWidth={1.5} strokeDasharray="5 4" />
            <line x1={70} y1={44} x2={bob.x} y2={bob.y} stroke={C.ink} strokeWidth={2} />
            <circle cx={bob.x} cy={bob.y} r={12} fill={C.soft} stroke={C.ink} strokeWidth={2} />
            <Label x={96} y={100} serif size={18}>
              l
            </Label>
            <Arrow x1={132} y1={150} x2={132} y2={206} tone="ink" width={2} />
            <Label x={146} y={178} serif size={18}>
              g
            </Label>

            <Label x={175} y={30} anchor="start" tone="muted" size={15} opacity={op(seg(t, 0.8, 1.4))}>
              [l] = L,  [g] = LT⁻²
            </Label>
            <Label x={175} y={50} anchor="start" tone="muted" size={13}>
              L means length; T means time here
            </Label>
            <rect x={164} y={71} width={312} height={60} rx={6} fill={C.soft} opacity={op(verdict)} />
            {PENDULUM_UNIT_CANDIDATES.map(({ formula: f, working, units, possible: ok }, i) => {
              const y = 90 + i * 70;
              const a = 1.8 + i * 1.2;
              return (
                <g key={f} opacity={op(seg(t, a, a + 0.5) * (ok ? 1 : dim))}>
                  <Label x={175} y={y} anchor="start" serif size={18} tone={ok ? "accent" : "ink"} weight={ok ? 600 : undefined}>
                    {f}
                  </Label>
                  <g opacity={op(seg(t, a + 0.6, a + 1.1))}>
                    <Label x={470} y={y} anchor="end" size={16} tone={ok ? "accent" : "alarm"}>
                      {units} {ok ? "✓" : "✗"}
                    </Label>
                    <Label x={175} y={y + 22} anchor="start" size={12} tone="muted">
                      {working}
                    </Label>
                  </g>
                  {!ok && verdict > 0.02 ? (
                    <line x1={172} y1={y} x2={172 + 136 * verdict} y2={y} stroke={C.alarm} strokeWidth={2} />
                  ) : null}
                </g>
              );
            })}
            <Label x={240} y={287} size={14} tone="muted">Correct units are a check, not proof.</Label>
          </>
        );
      }}
    </AnimatedFigure>
  );
}

/** sigfigs: the density's uncertainty band, and the quadrature triangle that sets it. */
function SigFigs() {
  const nx = (v: number) => 60 + (v - 2.6) * 1800;
  // quadrature triangle, 60 px per percent, right angle at bottom right
  const A = { x: 200, y: 250 };
  const B = { x: A.x - 1.6 * 60, y: A.y };
  const Cc = { x: A.x, y: A.y - 1.7 * 60 };
  return (
    <AnimatedFigure
      height={280}
      duration={5.6}
      alt="A number line from 2.60 to 2.80 kg/L with the band 2.71 ± 0.06 shaded, above a right triangle whose legs are 1.6% and 1.7% and whose hypotenuse is 2.3%."
      steps={[
        { at: 0, label: "Calculate", caption: "The calculator gives ρ = 3.20 / 1.18 = 2.712 kg/L." },
        {
          at: 1.3,
          label: "Inputs",
          caption: "The mass, 3.20 ± 0.05 kg, is uncertain by 1.6%; the volume, 1.18 ± 0.02 L, by 1.7%.",
        },
        {
          at: 2.8,
          label: "Combine",
          caption: "Combined in quadrature they make about 2.3%; applied to the density, that is roughly 0.063 kg/L.",
        },
        {
          at: 4.4,
          label: "Report",
          caption:
            "Relative uncertainties add like perpendicular sides: 1.6% and 1.7% make 2.3%, which puts the honest last digit of 2.712 in the second decimal place.",
        },
      ]}
    >
      {({ t }) => {
        const mass = seg(t, 1.3, 1.8); // legs grow from the right angle's ends, then the hypotenuse
        const vol = seg(t, 1.8, 2.3);
        const hyp = seg(t, 2.8, 3.3);
        const band = seg(t, 4.4, 5); // ± 0.06 opens out from 2.71
        return (
          <>
            <Label x={nx(2.71)} y={28} tone="accent" weight={600} size={18} opacity={op(seg(t, 4.9, 5.4))}>
              ρ = 2.71 ± 0.06 kg/L
            </Label>
            {band > 0 ? (
              <rect x={lerp(nx(2.71), nx(2.65), band)} y={74} width={lerp(0, nx(2.77) - nx(2.65), band)} height={30} fill={C.soft} stroke={C.accent} strokeWidth={1.5} />
            ) : null}
            <line x1={50} y1={89} x2={430} y2={89} stroke={C.ink} strokeWidth={2} />
            {[2.6, 2.65, 2.7, 2.75, 2.8].map((v) => (
              <g key={v}>
                <line x1={nx(v)} y1={82} x2={nx(v)} y2={96} stroke={C.ink} strokeWidth={1.5} />
                <Label x={nx(v)} y={120} tone="muted" size={15}>
                  {v.toFixed(2)}
                </Label>
              </g>
            ))}
            <circle cx={nx(2.712)} cy={89} r={6} fill={C.accent} opacity={op(seg(t, 0.4, 0.9))} />

            <polygon points={`${A.x},${A.y} ${B.x},${B.y} ${Cc.x},${Cc.y}`} fill={C.soft} stroke="none" opacity={op(seg(t, 3, 3.5))} />
            {mass > 0 ? <line x1={B.x} y1={B.y} x2={lerp(B.x, A.x, mass)} y2={A.y} stroke={C.ink} strokeWidth={2} /> : null}
            {vol > 0 ? <line x1={A.x} y1={A.y} x2={Cc.x} y2={lerp(A.y, Cc.y, vol)} stroke={C.ink} strokeWidth={2} /> : null}
            {hyp > 0 ? <line x1={B.x} y1={B.y} x2={lerp(B.x, Cc.x, hyp)} y2={lerp(B.y, Cc.y, hyp)} stroke={C.accent} strokeWidth={3} /> : null}
            <rect x={A.x - 10} y={A.y - 10} width={10} height={10} fill="none" stroke={C.muted} strokeWidth={1.2} opacity={op(seg(t, 2.1, 2.6))} />
            <Label x={(A.x + B.x) / 2} y={266} size={15} opacity={op(seg(t, 1.5, 2))}>
              mass 1.6%
            </Label>
            <Label x={A.x + 8} y={(A.y + Cc.y) / 2} anchor="start" size={15} opacity={op(seg(t, 2, 2.5))}>
              vol. 1.7%
            </Label>
            <Label x={(B.x + Cc.x) / 2 - 10} y={(B.y + Cc.y) / 2 - 12} anchor="end" tone="accent" weight={600} opacity={op(seg(t, 3.1, 3.6))}>
              2.3%
            </Label>

            <Label x={470} y={175} anchor="end" size={15} tone="muted" opacity={op(seg(t, 3.4, 3.9))}>
              √(1.6² + 1.7²) = 2.3%
            </Label>
            <Label x={470} y={230} anchor="end" size={15} tone="muted" opacity={op(seg(t, 3.8, 4.3))}>
              2.712 × 0.023 = 0.063
            </Label>
          </>
        );
      }}
    </AnimatedFigure>
  );
}

/** fermi: the piano-tuner chain walked down a log axis, landing inside the ±1 order band. */
function Fermi() {
  const b = plotBox({ x: 80, y: 30, w: 380, h: 200, xMin: -0.3, xMax: 3.4, yMin: 1, yMax: 7 });
  const pts: Array<[number, number]> = [
    [0, Math.log10(3e6)],
    [1, Math.log10(1.2e6)],
    [2, Math.log10(6e4)],
    [3, Math.log10(120)],
  ];
  const sup = ["¹", "²", "³", "⁴", "⁵", "⁶", "⁷"];
  const hops = [0.9, 1.9, 3.1]; // each hop down the chain takes 0.6 s
  const lands = [0.4, ...hops.map((a) => a + 0.4)]; // a point and its label arrive with the line
  return (
    <AnimatedFigure
      height={272}
      duration={5.3}
      alt="Four points on a powers-of-ten axis: 3 million people, 1.2 million households, 60,000 pianos, and 120 tuners, with the last point inside a band from 10 to 1,000 around the roughly 100 listed tuners."
      steps={[
        {
          at: 0,
          label: "Households",
          caption: "Start from about 3 million people in Chicago, or roughly 1.2 million households.",
        },
        { at: 1.9, label: "Pianos", caption: "Maybe 1 household in 20 has a piano: about 60,000 pianos." },
        {
          at: 3.1,
          label: "Tuners",
          caption: "Each piano is tuned about once a year and a tuner handles roughly 500 jobs a year: 60,000 / 500 gives about 120 tuners.",
        },
        {
          at: 4.3,
          label: "Check",
          caption:
            "Each tick on this scale is a factor of ten. Our estimate of 120 tuners is close to the directory count of about 100.",
        },
      ]}
    >
      {({ t }) => {
        const hop = hops.reduce((n, a) => n + seg(t, a, a + 0.6), 0); // 0–3 hops drawn
        const land = (i: number) => op(seg(t, lands[i], lands[i] + 0.5));
        const listed = op(seg(t, 4.5, 5));
        return (
          <>
            <line x1={b.x} y1={b.py(1)} x2={b.x} y2={b.py(7)} stroke={C.ink} strokeWidth={1.5} />
            {sup.map((s, i) => (
              <g key={s}>
                <line x1={b.x} y1={b.py(i + 1)} x2={b.x + b.w} y2={b.py(i + 1)} stroke={C.line} strokeWidth={1} />
                <Label x={b.x - 8} y={b.py(i + 1)} anchor="end" tone="muted" size={15}>
                  10{s}
                </Label>
              </g>
            ))}
            <rect x={b.px(2.72)} y={b.py(3)} width={b.px(3.28) - b.px(2.72)} height={b.py(1) - b.py(3)} fill={C.soft} stroke={C.accent} strokeWidth={1} strokeDasharray="4 3" opacity={op(seg(t, 4.3, 4.8))} />
            <line x1={b.px(2.72)} y1={b.py(2)} x2={b.px(3.28)} y2={b.py(2)} stroke={C.muted} strokeWidth={2} opacity={listed} />
            <Label x={b.px(3)} y={250} tone="muted" size={15} opacity={listed}>
              ~100 listed
            </Label>
            <path d={b.path(partial(pts, hop / 3))} fill="none" stroke={C.accent} strokeWidth={2.5} />
            {pts.map(([x, y], i) => (
              <circle key={x} cx={b.px(x)} cy={b.py(y)} r={6} fill={C.accent} opacity={land(i)} />
            ))}
            <Label x={b.px(0) + 10} y={b.py(pts[0][1]) - 16} anchor="start" size={15} opacity={land(0)}>
              3M people
            </Label>
            <Label x={b.px(1) - 6} y={b.py(pts[1][1]) + 22} anchor="end" size={15} opacity={land(1)}>
              1.2M homes
            </Label>
            <Label x={b.px(2) + 10} y={b.py(pts[2][1]) - 16} anchor="start" size={15} opacity={land(2)}>
              60,000 pianos
            </Label>
            <Label x={b.px(3) - 40} y={b.py(pts[3][1]) + 16} anchor="end" size={15} tone="accent" weight={600} opacity={land(3)}>
              120 tuners
            </Label>
            <Label x={(b.px(1) + b.px(2)) / 2 + 6} y={(b.py(pts[1][1]) + b.py(pts[2][1])) / 2 - 14} anchor="start" tone="muted" size={15} opacity={op(seg(t, 2, 2.5))}>
              1 in 20
            </Label>
            <Label x={(b.px(2) + b.px(3)) / 2 + 10} y={(b.py(pts[2][1]) + b.py(pts[3][1])) / 2 - 8} anchor="start" tone="muted" size={15} opacity={op(seg(t, 3.2, 3.7))}>
              ÷ 500/yr
            </Label>
          </>
        );
      }}
    </AnimatedFigure>
  );
}

/* ---------- Week 2 ---------- */

/** veccomp: two tug forces added tip to tail; the resultant is shorter than 8.0 kN. */
function VecComp() {
  const s = 50; // px per kN
  const O = { x: 40, y: 175 };
  const rad = (d: number) => (d * Math.PI) / 180;
  const T1 = { x: O.x + s * 5 * Math.cos(rad(30)), y: O.y - s * 5 * Math.sin(rad(30)) };
  const T2 = { x: T1.x + s * 3 * Math.cos(rad(-20)), y: T1.y - s * 3 * Math.sin(rad(-20)) };
  return (
    <AnimatedFigure
      height={250}
      duration={5.2}
      alt="Force F1 of 5.0 kN at 30 degrees above the dock axis, with F2 of 3.0 kN at 20 degrees below drawn from its tip; the resultant R of 7.30 kN at 11.6 degrees runs from the start to the end."
      steps={[
        { at: 0, label: "F₁", caption: "The first tug pulls with F₁ = 5.0 kN at 30° above the dock axis." },
        { at: 1.5, label: "F₂", caption: "The second pulls with F₂ = 3.0 kN at 20° below it, drawn from the tip of F₁." },
        {
          at: 2.8,
          label: "Resultant",
          caption: "F₁ = (4.33, 2.50) and F₂ = (2.82, −1.03) add to R = (7.15, 1.47) kN: 7.30 kN at 11.6°.",
        },
        {
          at: 4.4,
          label: "Compare",
          caption: "Tip to tail, the vertical parts partly cancel: the barge feels 7.30 kN, not the 8.0 kN the magnitudes add to.",
        },
      ]}
    >
      {({ t }) => {
        const angle1 = op(seg(t, 0.8, 1.3));
        const angle2 = op(seg(t, 2, 2.5));
        const rise = op(seg(t, 3.3, 3.8)); // R's 1.47 kN vertical component
        return (
          <>
            <line x1={20} y1={O.y} x2={465} y2={O.y} stroke={C.muted} strokeWidth={1.5} strokeDasharray="6 5" />
            <Label x={465} y={O.y + 18} anchor="end" tone="muted" size={15}>
              dock axis
            </Label>
            <line x1={T1.x} y1={T1.y} x2={T1.x + 70} y2={T1.y} stroke={C.muted} strokeWidth={1.2} strokeDasharray="4 4" opacity={op(seg(t, 1.5, 2))} />
            <line x1={T2.x} y1={T2.y} x2={T2.x} y2={O.y} stroke={C.muted} strokeWidth={1.2} strokeDasharray="4 4" opacity={rise} />
            <Label x={T2.x + 8} y={(T2.y + O.y) / 2} anchor="start" tone="muted" size={15} opacity={rise}>
              1.47
            </Label>

            <GrowArrow p={seg(t, 0.4, 1)} x1={O.x} y1={O.y} x2={T1.x} y2={T1.y} tone="ink" />
            <GrowArrow p={seg(t, 1.6, 2.2)} x1={T1.x} y1={T1.y} x2={T2.x} y2={T2.y} tone="ink" />
            <GrowArrow p={seg(t, 2.8, 3.4)} x1={O.x} y1={O.y} x2={T2.x} y2={T2.y} tone="accent" width={3.5} />

            <g opacity={angle1}>
              <ArcMark cx={O.x} cy={O.y} r={62} a0={11.6} a1={30} />
            </g>
            <g opacity={angle2}>
              <ArcMark cx={T1.x} cy={T1.y} r={50} a0={-20} a1={0} />
            </g>
            <Label x={O.x + 74} y={O.y - 34} anchor="start" size={15} opacity={angle1}>
              30°
            </Label>
            <Label x={T1.x + 56} y={T1.y + 13} anchor="start" size={15} opacity={angle2}>
              20°
            </Label>

            <Label x={(O.x + T1.x) / 2 - 12} y={(O.y + T1.y) / 2 - 16} anchor="end" opacity={op(seg(t, 0.7, 1.2))}>
              F₁ 5.0 kN
            </Label>
            <Label x={(T1.x + T2.x) / 2 + 18} y={(T1.y + T2.y) / 2 - 22} anchor="start" opacity={op(seg(t, 1.9, 2.4))}>
              F₂ 3.0 kN
            </Label>
            <Label x={(O.x + T2.x) / 2 + 20} y={(O.y + T2.y) / 2 + 22} tone="accent" weight={600} opacity={op(seg(t, 3.1, 3.6))}>
              R 7.30 kN
            </Label>
            <Label x={240} y={214} tone="muted" size={15} opacity={op(seg(t, 3.6, 4.1))}>
              R = (7.15, 1.47) kN, at 11.6°
            </Label>
            <Label x={240} y={236} tone="muted" size={15} opacity={op(seg(t, 4.4, 4.9))}>
              |F₁| + |F₂| = 8.0 kN
            </Label>
          </>
        );
      }}
    </AnimatedFigure>
  );
}

/** kingraphs: the derived v–t line; its slope is 4 m/s², its area from 1 to 3 s is 16 m. */
function KinGraphs() {
  const b = plotBox({ x: 70, y: 36, w: 370, h: 190, xMin: 0, xMax: 3.3, yMin: 0, yMax: 14 });
  // v(1) and v(2) come from the position log; v(3) ≈ 12 is read off the line afterwards.
  const shown: Record<number, number> = { 1: 0.3, 2: 0.8, 3: 2.6 };
  return (
    <AnimatedFigure
      height={276}
      duration={5}
      alt="A velocity-time graph rising in a straight line through 4, 8 and 12 m/s at 1, 2 and 3 s, with the trapezoid under it from 1 to 3 s shaded and labelled 16 m."
      steps={[
        {
          at: 0,
          label: "Velocities",
          caption: "Central differences on the position log give v(1) = 4 m/s and v(2) = 8 m/s.",
        },
        {
          at: 1.5,
          label: "Slope",
          caption: "The velocity climbs 4 m/s every second: a steady 4 m/s² that carries the line to about 12 m/s at 3 s.",
        },
        {
          at: 3.3,
          label: "Area",
          caption: "The slope of v–t is the acceleration; the shaded area is the displacement, and it must return the logged 18 − 2 = 16 m.",
        },
      ]}
    >
      {({ t }) => {
        const line = seg(t, 1.5, 2.3);
        const u = 1 + 2 * seg(t, 3.3, 4); // the shading sweeps from 1 s to 3 s
        return (
          <>
            {u > 1 ? <path d={`${b.path([[1, 0], [1, 4], [u, 4 * u], [u, 0]])} Z`} fill={C.soft} stroke="none" /> : null}
            <Axes box={b} xLabel="t (s)" yLabel="v (m/s)" />
            {line > 0 ? <path d={b.path([[0, 0], [3 * line, 12 * line]])} stroke={C.accent} strokeWidth={3} fill="none" /> : null}
            {[1, 2, 3].map((s) => (
              <g key={s}>
                <line x1={b.px(s)} y1={b.py(0)} x2={b.px(s)} y2={b.py(0) + 6} stroke={C.ink} strokeWidth={1.5} />
                <Label x={b.px(s)} y={b.py(0) + 18} tone="muted" size={15}>
                  {s}
                </Label>
                <line x1={b.x - 6} y1={b.py(4 * s)} x2={b.x} y2={b.py(4 * s)} stroke={C.ink} strokeWidth={1.5} />
                <Label x={b.x - 10} y={b.py(4 * s)} anchor="end" tone="muted" size={15}>
                  {4 * s}
                </Label>
                <g opacity={op(seg(t, shown[s], shown[s] + 0.5))}>
                  <line x1={b.x} y1={b.py(4 * s)} x2={b.px(s)} y2={b.py(4 * s)} stroke={C.line} strokeWidth={1} strokeDasharray="4 4" />
                  <circle cx={b.px(s)} cy={b.py(4 * s)} r={6} fill={s === 3 ? C.surface : C.accent} stroke={C.accent} strokeWidth={2} />
                </g>
              </g>
            ))}
            <Label x={b.px(1.2)} y={b.py(9.6)} anchor="end" tone="accent" weight={600} opacity={op(seg(t, 2.1, 2.6))}>
              slope 4 m/s²
            </Label>
            <g opacity={op(seg(t, 4, 4.5))}>
              <Label x={b.px(2.25)} y={b.py(4)} weight={600}>
                area = 16 m
              </Label>
              <Label x={b.px(2.25)} y={b.py(4) + 22} tone="muted" size={15}>
                = x(3) − x(1)
              </Label>
            </g>
          </>
        );
      }}
    </AnimatedFigure>
  );
}

/** projectiles: the 20 m/s, 30° trajectory to true scale, with its range and peak. */
function Projectiles() {
  const g = 9.81;
  const vx = 20 * Math.cos(Math.PI / 6);
  const vy = 20 * Math.sin(Math.PI / 6);
  const T = (2 * vy) / g;
  const s = 11; // px per m, leaving room for the velocity arrow before landing
  const k = 3; // px per m/s, velocity arrows
  const X0 = 30;
  const Y0 = 180;
  const P = (t: number) => [X0 + vx * t * s, Y0 - (vy * t - 0.5 * g * t * t) * s];
  const apex = P(T / 2);
  const land = P(T);
  const flight = (t: number) => clamp(t - 0.6, 0, T); // launch after 0.6 s, then real time
  return (
    <AnimatedFigure
      height={240}
      duration={3.8}
      alt="A true-scale trajectory launched at 20 m/s and 30 degrees, peaking at 5.10 m and landing 35.3 m away, with the horizontal and vertical velocity drawn on the moving ball."
      steps={[
        {
          at: 0,
          label: "Launch",
          caption: "Given launch: 20 m/s at 30°. Assume g = 9.81 m/s² downward, no drag, +y upward. The launch components are 17.3 m/s across and 10 m/s up.",
        },
        {
          at: 0.6,
          label: "Flight",
          caption: "Watch the velocity arrows. The horizontal component stays constant. The vertical component shrinks to zero at the top, then points downward.",
        },
        {
          at: 2.7,
          label: "Result",
          caption: "Dots at equal time steps are evenly spaced across: x runs at a steady 17.3 m/s, because gravity only works on y.",
        },
      ]}
      readouts={(t) => {
        const tau = flight(t);
        const v = vy - g * tau;
        return [
          { label: "t", value: `${tau.toFixed(2)} s` },
          { label: "Horizontal velocity", value: "17.3 m/s", tone: "accent" },
          { label: "Vertical velocity", value: `${v >= 0 ? "+" : "−"}${Math.abs(v).toFixed(1)} m/s`, tone: "ink" },
        ];
      }}
    >
      {({ t }) => {
        const tau = flight(t);
        const n = Math.max(1, Math.ceil((tau / T) * 60));
        const pts = Array.from({ length: n + 1 }, (_, i) => P((tau * i) / n));
        const d = tau > 0 ? pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ") : `M${X0},${Y0}`;
        const dots = Array.from({ length: 9 }, (_, i) => (T * (i + 1)) / 10).filter((u) => tau >= u).map(P);
        const [bx, by] = P(tau);
        const v = vy - g * tau;
        const arrows = t < 0.6 || tau < T;
        return (
          <>
            <Ground x={16} y={Y0} w={452} />
            <g opacity={op(lerp(1, 0.4, seg(t, 0.6, 1.2)))}>
              <Arrow x1={X0} y1={Y0} x2={X0 + 100 * Math.cos(Math.PI / 6)} y2={Y0 - 100 * Math.sin(Math.PI / 6)} tone="ink" width={2.5} />
              <ArcMark cx={X0} cy={Y0} r={42} a0={0} a1={30} />
              <Label x={X0 + 50} y={Y0 - 12} anchor="start" size={15}>
                30°
              </Label>
              <Label x={X0 + 24} y={Y0 - 102} anchor="start">
                v₀ = 20 m/s
              </Label>
            </g>
            <path d={d} fill="none" stroke={C.accent} strokeWidth={3} strokeLinecap="round" />
            {dots.map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r={3.5} fill={C.muted} />
            ))}
            {arrows ? (
              <>
                <Arrow x1={bx} y1={by} x2={bx + vx * k} y2={by} tone="accent" />
                {Math.abs(v) > 0.8 ? <Arrow x1={bx} y1={by} x2={bx} y2={by - v * k} tone="ink" width={Math.min(2.5, Math.abs(v) * k / 7)} /> : null}
              </>
            ) : null}
            <circle cx={bx} cy={by} r={7} fill={C.soft} stroke={C.ink} strokeWidth={2} />
            <g opacity={op(seg(t, 2.8, 3.4))}>
              <line x1={apex[0]} y1={apex[1]} x2={apex[0]} y2={Y0} stroke={C.muted} strokeWidth={1} strokeDasharray="4 4" />
              <DimV x={apex[0] + 16} y1={apex[1]} y2={Y0} label="5.10 m" />
              <Label x={apex[0]} y={apex[1] - 18} tone="muted" size={15}>
                t = 1.02 s
              </Label>
              <Label x={470} y={Y0 - 58} anchor="end" tone="muted" size={15}>
                t = 2.04 s
              </Label>
              <DimH x1={X0} x2={land[0]} y={220} label="range 35.3 m" tone="accent" />
            </g>
          </>
        );
      }}
    </AnimatedFigure>
  );
}

/* ---------- Week 3 ---------- */

/** newton: car free-body along the road — engine 4400 N forward, drag 800 N back, net 3600 N. */
function Newton() {
  const k = 0.03; // px per N
  const drive = (t: number) => clamp(t - 4.8, 0, 1.6); // seconds of driving at 3.0 m/s²
  return (
    <AnimatedFigure
      height={220}
      duration={6.4}
      alt="A 1200 kg car with a 4400 N forward force and an 800 N drag force; the two combine into a 3600 N net force and the car accelerates at 3.0 m/s squared."
      steps={[
        { at: 0, label: "Engine", caption: "The engine pushes the 1200 kg car forward with 4400 N." },
        { at: 1.4, label: "Drag", caption: "Drag pushes back with 800 N." },
        { at: 2.8, label: "Net force", caption: "Put both forces on one line: 4400 − 800 leaves 3600 N." },
        {
          at: 4.8,
          label: "Motion",
          caption:
            "The engine must beat drag before anything is left for acceleration: 4400 − 800 = 3600 N, and 3600 N on 1200 kg is 3.0 m/s².",
        },
      ]}
      readouts={(t) => [
        { label: "t", value: `${drive(t).toFixed(1)} s` },
        { label: "v", value: `${(3 * drive(t)).toFixed(1)} m/s`, tone: "accent" },
      ]}
    >
      {({ t }) => {
        const pE = seg(t, 0.2, 1.2);
        const pD = seg(t, 1.5, 2.4);
        const pC = seg(t, 2.8, 3.5);
        const tau = drive(t);
        const dx = 24 * tau * tau; // ½·3.0 m/s²·τ² at 16 px per m
        const spin = ((dx / 14) * 180) / Math.PI; // wheels roll without slipping
        const fade = lerp(1, 0.4, seg(t, 4.1, 4.7));
        const cx1 = lerp(272, 136, pC);
        const cy = lerp(138, 40, pC);
        return (
          <>
            <Ground x={16} y={180} w={452} />
            <g transform={`translate(${dx.toFixed(1)},0)`}>
              <rect x={110} y={120} width={160} height={40} rx={6} fill={C.soft} stroke={C.ink} strokeWidth={2} />
              <path d="M145,120 L160,94 L222,94 L240,120" fill={C.soft} stroke={C.ink} strokeWidth={2} />
              {[145, 235].map((wx) => (
                <g key={wx}>
                  <circle cx={wx} cy={166} r={14} fill={C.surface} stroke={C.ink} strokeWidth={2} />
                  <line
                    x1={wx}
                    y1={154}
                    x2={wx}
                    y2={178}
                    stroke={C.muted}
                    strokeWidth={1.5}
                    transform={`rotate(${spin.toFixed(1)} ${wx} 166)`}
                  />
                </g>
              ))}
              <Label x={190} y={141} size={15}>
                1200 kg
              </Label>
              <GrowArrow p={pE} x1={272} y1={138} x2={272 + 4400 * k} y2={138} tone="ink" />
              <Label x={272 + 2200 * k} y={120} size={15} opacity={op(seg(t, 0.6, 1.2))}>
                engine 4400 N
              </Label>
              <GrowArrow p={pD} x1={108} y1={138} x2={108 - 800 * k} y2={138} tone="alarm" />
              <Label x={88} y={108} size={15} tone="alarm" opacity={op(seg(t, 1.8, 2.4))}>
                drag 800 N
              </Label>
            </g>

            {t >= 2.8 ? (
              <Arrow x1={cx1} y1={cy} x2={cx1 + 4400 * k} y2={cy} tone="ink" opacity={op(lerp(1, 0.3, seg(t, 4.1, 4.7)))} />
            ) : null}
            <Label x={128} y={40} anchor="end" size={15} opacity={op(seg(t, 3.3, 3.6) * fade)}>
              +4400 N
            </Label>
            <g opacity={op(seg(t, 3.5, 3.9) * fade)}>
              <Arrow x1={268} y1={26} x2={268 - 800 * k} y2={26} tone="alarm" />
              <Label x={276} y={26} anchor="start" size={15} tone="alarm">
                −800 N
              </Label>
            </g>
            <g opacity={op(seg(t, 4.1, 4.7))}>
              <Arrow x1={136} y1={60} x2={136 + 3600 * k} y2={60} tone="accent" width={4} />
              <Label x={136 + 1800 * k} y={80} tone="accent" weight={600}>
                ΣF = 3600 N
              </Label>
              <Label x={136 + 3600 * k + 14} y={60} anchor="start" tone="accent">
                a = 3.0 m/s²
              </Label>
            </g>
          </>
        );
      }}
    </AnimatedFigure>
  );
}

/** contact: block on a 30° incline — weight, normal, and the friction that loses to the downslope pull. */
function Contact() {
  const d = { x: Math.cos(Math.PI / 6), y: Math.sin(Math.PI / 6) }; // down-slope, screen coords
  const n = { x: Math.sin(Math.PI / 6), y: -Math.cos(Math.PI / 6) }; // outward normal
  const top = { x: 50, y: 70 };
  const L = 360;
  const bot = { x: top.x + L * d.x, y: top.y + L * d.y };
  const P = { x: top.x + 170 * d.x, y: top.y + 170 * d.y };
  const hh = 18;
  const hw = 30;
  const Cb = { x: P.x + hh * n.x, y: P.y + hh * n.y };
  const k = 1.8; // px per N
  const rear = { x: P.x - hw * d.x, y: P.y - hw * d.y };
  const front = { x: P.x + hw * d.x, y: P.y + hw * d.y };
  return (
    <AnimatedFigure
      height={276}
      duration={5.1}
      alt="A 5.0 kg block on a 30 degree incline with weight 49.1 N down, normal 42.5 N perpendicular to the slope, a 24.5 N downslope pull, and 12.7 N kinetic friction up the slope."
      steps={[
        {
          at: 0,
          label: "Normal",
          caption: "Given m = 5.0 kg, slope 30°, μs = 0.40 and μk = 0.30; assume g = 9.81 m/s². Weight is 49.1 N and N = mg·cos30° = 42.5 N.",
        },
        { at: 1.8, label: "Pull", caption: "Along the slope, the downslope pull is mg·sin30° = 24.5 N." },
        {
          at: 3,
          label: "Static limit",
          caption: "Static friction can supply at most μs·N = 0.40 × 42.5 = 17.0 N, less than the 24.5 N pull.",
        },
        {
          at: 3.9,
          label: "Slide",
          caption:
            "The downslope pull (24.5 N) beats the static limit μs·N (17.0 N), so the block slides and kinetic friction takes only 12.7 N back.",
        },
      ]}
    >
      {({ t }) => (
        <>
          <polygon points={`${top.x},${top.y} ${top.x},${bot.y} ${bot.x},${bot.y}`} fill={C.line} fillOpacity={0.35} stroke={C.ink} strokeWidth={2} />
          <Ground x={16} y={bot.y} w={452} />
          <ArcMark cx={bot.x} cy={bot.y} r={56} a0={150} a1={180} />
          <Label x={bot.x - 76} y={bot.y - 14} size={15}>
            30°
          </Label>

          <g transform={`translate(${Cb.x.toFixed(1)},${Cb.y.toFixed(1)}) rotate(30)`}>
            <rect x={-hw} y={-hh} width={hw * 2} height={hh * 2} rx={2} fill={C.soft} stroke={C.ink} strokeWidth={2} />
          </g>

          <GrowArrow p={seg(t, 0.4, 0.9)} x1={Cb.x} y1={Cb.y} x2={Cb.x} y2={Cb.y + 49.1 * k} tone="ink" />
          <Label x={Cb.x - 8} y={Cb.y + 49.1 * k - 4} anchor="end" size={15} opacity={op(seg(t, 0.6, 1.1))}>
            mg 49.1 N
          </Label>
          <GrowArrow p={seg(t, 0.9, 1.4)} x1={Cb.x} y1={Cb.y} x2={Cb.x + 42.5 * k * n.x} y2={Cb.y + 42.5 * k * n.y} tone="ink" />
          <Label x={Cb.x + 42.5 * k * n.x + 8} y={Cb.y + 42.5 * k * n.y - 8} anchor="start" size={15} opacity={op(seg(t, 1.1, 1.6))}>
            N 42.5 N
          </Label>
          <GrowArrow p={seg(t, 1.8, 2.3)} x1={front.x} y1={front.y} x2={front.x + 24.5 * k * d.x} y2={front.y + 24.5 * k * d.y} tone="muted" dashed />
          <Label x={front.x + 24.5 * k * d.x + 6} y={front.y + 24.5 * k * d.y - 14} anchor="start" size={15} tone="muted" opacity={op(seg(t, 2, 2.5))}>
            24.5 N
          </Label>
          <GrowArrow p={seg(t, 3.9, 4.4)} x1={rear.x} y1={rear.y} x2={rear.x - 12.7 * k * d.x} y2={rear.y - 12.7 * k * d.y} tone="alarm" />
          <Label x={rear.x - 12.7 * k * d.x - 2} y={rear.y - 12.7 * k * d.y + 30} anchor="end" size={15} tone="alarm" opacity={op(seg(t, 4.1, 4.6))}>
            fk 12.7 N
          </Label>

          <Label x={470} y={112} anchor="end" size={15} opacity={op(seg(t, 2.2, 2.7))}>
            pull 24.5 N
          </Label>
          <Label x={470} y={134} anchor="end" size={15} opacity={op(seg(t, 3, 3.5))}>
            &gt; μs·N 17.0 N
          </Label>
          <Label x={470} y={162} anchor="end" tone="accent" weight={600} opacity={op(seg(t, 4.4, 4.9))}>
            slides: a = 2.36 m/s²
          </Label>
        </>
      )}
    </AnimatedFigure>
  );
}

/** fbd: Atwood machine, each mass with only its own two forces. */
function Fbd() {
  const k = 1.5; // px per N
  const m1 = { x: 160, y: 160, w: 60, h: 44 };
  const pulleyY = 74;
  const m2 = { x: 258, y: 170, w: 64, h: 56 };
  const cx1 = m1.x + m1.w / 2;
  const cx2 = m2.x + m2.w / 2;
  return (
    <AnimatedFigure
      height={310}
      duration={4.6}
      alt="Two masses of 3.0 kg and 5.0 kg hang from an ideal pulley; each carries tension 36.8 N up and its own weight down, 29.4 N and 49.1 N, and they accelerate at 2.45 m/s squared."
      steps={[
        {
          at: 0,
          label: "Mass 1",
          caption: "Isolate the 3.0 kg block: tension T pulls it up, and its weight m₁g = 29.4 N pulls it down.",
        },
        {
          at: 1.8,
          label: "Mass 2",
          caption: "Isolate the 5.0 kg block: the same T pulls it up, and its weight m₂g = 49.1 N pulls it down.",
        },
        {
          at: 3.2,
          label: "Solve",
          caption: "Adding T − m₁g = m₁a and m₂g − T = m₂a cancels T: a = 2.45 m/s², and then T = 36.8 N.",
        },
        {
          at: 4.2,
          label: "Check",
          caption:
            "The tension is greater than the lighter block’s weight and less than the heavier block’s weight. The lighter block accelerates up as the heavier one accelerates down.",
        },
      ]}
    >
      {({ t }) => {
        const a = seg(t, 3.2, 3.7);
        const aLabel = op(seg(t, 3.4, 3.9));
        return (
          <>
            <Ground x={200} y={14} w={80} side="above" />
            <line x1={240} y1={14} x2={240} y2={pulleyY} stroke={C.ink} strokeWidth={2} />
            <circle cx={240} cy={pulleyY} r={50} fill="none" stroke={C.ink} strokeWidth={2} />
            <circle cx={240} cy={pulleyY} r={5} fill={C.ink} />
            <line x1={cx1} y1={pulleyY} x2={cx1} y2={m1.y} stroke={C.muted} strokeWidth={1.5} />
            <line x1={cx2} y1={pulleyY} x2={cx2} y2={m2.y} stroke={C.muted} strokeWidth={1.5} />

            <rect {...{ x: m1.x, y: m1.y, width: m1.w, height: m1.h }} rx={3} fill={C.soft} stroke={C.ink} strokeWidth={2} />
            <Label x={cx1} y={m1.y + m1.h / 2} size={15}>
              3.0 kg
            </Label>
            <rect {...{ x: m2.x, y: m2.y, width: m2.w, height: m2.h }} rx={3} fill={C.soft} stroke={C.ink} strokeWidth={2} />
            <Label x={cx2} y={m2.y + m2.h / 2} size={15}>
              5.0 kg
            </Label>

            <GrowArrow p={seg(t, 0.4, 0.9)} x1={cx1} y1={m1.y} x2={cx1} y2={m1.y - 36.8 * k} tone="accent" />
            <Label x={cx1 - 16} y={m1.y - 30} anchor="end" size={15} tone="accent" opacity={op(seg(t, 0.6, 1.1))}>
              T 36.8 N
            </Label>
            <GrowArrow p={seg(t, 0.9, 1.4)} x1={cx1} y1={m1.y + m1.h} x2={cx1} y2={m1.y + m1.h + 29.4 * k} tone="ink" />
            <Label x={cx1 - 16} y={m1.y + m1.h + 26} anchor="end" size={15} opacity={op(seg(t, 1.1, 1.6))}>
              m₁g 29.4 N
            </Label>

            <GrowArrow p={seg(t, 1.8, 2.3)} x1={cx2} y1={m2.y} x2={cx2} y2={m2.y - 36.8 * k} tone="accent" />
            <Label x={cx2 + 16} y={m2.y - 30} anchor="start" size={15} tone="accent" opacity={op(seg(t, 2, 2.5))}>
              T 36.8 N
            </Label>
            <GrowArrow p={seg(t, 2.3, 2.8)} x1={cx2} y1={m2.y + m2.h} x2={cx2} y2={m2.y + m2.h + 49.1 * k} tone="ink" />
            <Label x={cx2 + 16} y={m2.y + m2.h + 40} anchor="start" size={15} opacity={op(seg(t, 2.5, 3))}>
              m₂g 49.1 N
            </Label>

            <GrowArrow p={a} x1={130} y1={m1.y + 36} x2={130} y2={m1.y - 4} tone="muted" width={2} />
            <Label x={120} y={m1.y + 16} anchor="end" tone="muted" size={15} opacity={aLabel}>
              a
            </Label>
            <GrowArrow p={a} x1={352} y1={m2.y + 4} x2={352} y2={m2.y + 44} tone="muted" width={2} />
            <Label x={362} y={m2.y + 24} anchor="start" tone="muted" size={15} opacity={aLabel}>
              a
            </Label>
            <Label x={470} y={40} anchor="end" tone="muted" size={15} opacity={op(seg(t, 3.6, 4.1))}>
              a = 2.45 m/s²
            </Label>
          </>
        );
      }}
    </AnimatedFigure>
  );
}

/* ---------- Week 4 ---------- */

/** work: crate pushed 5 m, and the signed work ledger that gives its speed. */
function Work() {
  const s = 0.5; // px per J
  const x0 = 130;
  const rows: Array<{ y: number; from: number; to: number; tone: "accent" | "alarm" | "ink"; name: string; val: string }> = [
    { y: 176, from: 0, to: 450, tone: "accent", name: "push", val: "+450 J" },
    { y: 206, from: 450, to: 300, tone: "alarm", name: "friction", val: "−150 J" },
    { y: 236, from: 0, to: 300, tone: "ink", name: "net", val: "300 J → v = 7.75 m/s" },
  ];
  const rowAt = [1.9, 3.1, 4.3]; // ledger rows in the lesson's order: push, friction, net
  return (
    <AnimatedFigure
      height={256}
      duration={5.5}
      alt="A 10 kg crate pushed 5 m by 90 N against 30 N friction, above a ledger of +450 J from the push, −150 J from friction, and 300 J net giving 7.75 m/s."
      steps={[
        {
          at: 0,
          label: "Forces",
          caption: "A 10 kg crate is pushed 5 m across a floor by a horizontal 90 N force, and friction opposes with 30 N.",
        },
        { at: 1.9, label: "Push", caption: "The push does W = 90 × 5 × cos0° = 450 J." },
        { at: 3.1, label: "Friction", caption: "Friction does W = 30 × 5 × cos180° = −150 J." },
        {
          at: 4.3,
          label: "Net",
          caption: "Work is signed: the push adds 450 J, friction takes 150 J back, and the 300 J left over is the crate's kinetic energy.",
        },
      ]}
    >
      {({ t }) => (
        <>
          <Ground x={16} y={126} w={452} />
          <rect x={40} y={66} width={60} height={60} rx={2} fill="none" stroke={C.muted} strokeWidth={1.5} strokeDasharray="5 4" />
          <rect x={300} y={66} width={60} height={60} rx={2} fill={C.soft} stroke={C.ink} strokeWidth={2} />
          <Label x={330} y={96} size={15}>
            10 kg
          </Label>
          <DimH x1={70} x2={330} y={40} label="5 m" />
          <GrowArrow p={seg(t, 0.4, 0.9)} x1={208} y1={88} x2={298} y2={88} tone="accent" />
          <Label x={253} y={72} size={15} tone="accent" opacity={op(seg(t, 0.6, 1.1))}>
            90 N
          </Label>
          <GrowArrow p={seg(t, 1, 1.5)} x1={298} y1={116} x2={268} y2={116} tone="alarm" />
          <Label x={262} y={112} anchor="end" size={15} tone="alarm" opacity={op(seg(t, 1.2, 1.7))}>
            30 N
          </Label>

          {rows.map((r, i) => {
            const at = rowAt[i];
            const to = lerp(r.from, r.to, seg(t, at + 0.1, at + 0.7)); // the bar grows the way its work runs
            const a = x0 + Math.min(r.from, to) * s;
            const w = Math.abs(to - r.from) * s;
            return (
              <g key={r.name}>
                <Label x={x0 - 10} y={r.y} anchor="end" size={15} tone="muted" opacity={op(seg(t, at, at + 0.5))}>
                  {r.name}
                </Label>
                {w > 0 ? (
                  <rect x={a} y={r.y - 9} width={w} height={18} fill={r.tone === "ink" ? C.soft : C[r.tone]} fillOpacity={r.tone === "ink" ? 1 : 0.8} stroke={C[r.tone]} strokeWidth={1.5} />
                ) : null}
                <Label x={x0 + Math.max(r.from, r.to) * s + 8} y={r.y} anchor="start" size={15} tone={r.tone === "ink" ? "accent" : r.tone} weight={r.tone === "ink" ? 600 : undefined} opacity={op(seg(t, at + 0.5, at + 1))}>
                  {r.val}
                </Label>
              </g>
            );
          })}
          <line x1={x0} y1={160} x2={x0} y2={248} stroke={C.ink} strokeWidth={1.5} opacity={op(seg(t, 1.9, 2.4))} />
        </>
      )}
    </AnimatedFigure>
  );
}

/** Coaster run for `potential`: the track after the crest as an arc-length table, and the car's timed progress along it. */
const COASTER = (() => {
  const cubic = (p: number[][], u: number) =>
    [0, 1].map((j) => {
      const m = 1 - u;
      return m * m * m * p[0][j] + 3 * m * m * u * p[1][j] + 3 * m * u * u * p[2][j] + u * u * u * p[3][j];
    });
  const segs = [
    [[110, 60], [180, 60], [210, 220], [290, 220]],
    [[290, 220], [360, 220], [410, 190], [465, 140]],
  ];
  const pts: number[][] = [];
  segs.forEach((s, si) => {
    for (let i = si ? 1 : 0; i <= 200; i++) pts.push(cubic(s, i / 200));
  });
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const L = cum[cum.length - 1];
  /** Point, and tangent angle in degrees, at arc length d. */
  const at = (d: number) => {
    const dd = clamp(d, 0, L);
    let lo = 0;
    let hi = cum.length - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (cum[mid] < dd) lo = mid;
      else hi = mid;
    }
    const q = (dd - cum[lo]) / (cum[hi] - cum[lo] || 1);
    return {
      x: lerp(pts[lo][0], pts[hi][0], q),
      y: lerp(pts[lo][1], pts[hi][1], q),
      ang: (Math.atan2(pts[hi][1] - pts[lo][1], pts[hi][0] - pts[lo][0]) * 180) / Math.PI,
    };
  };
  const h = (y: number) => ((220 - y) / 160) * 20; // m above the dip; 160 px is 20 m
  const v = (y: number) => Math.sqrt(Math.max(0, 2 * 9.81 * (20 - h(y)))); // energy: ½v² = g(20 − h)
  // March at 120 Hz at 7 px per m/s, with a 1.6 m/s floor so the car leaves the crest.
  const dists = [0];
  let d = 0;
  let run = 0;
  let dip = 0;
  while (d < L) {
    const p = at(d);
    d += (Math.max(1.6, v(p.y)) * 7) / 120;
    run += 1 / 120;
    dists.push(Math.min(d, L));
    if (!dip && p.x >= 290) dip = run;
  }
  const lead = 0.6;
  return {
    h,
    v,
    lead,
    run,
    dip: lead + dip,
    /** The car at sequence time t. */
    car: (t: number) => at(dists[Math.min(dists.length - 1, Math.round(clamp(t - lead, 0, run) * 120))]),
  };
})();

/** potential: coaster crest 20 m above the dip; all U at the top becomes K at the bottom. */
function Potential() {
  const crest = { x: 110, y: 60 };
  const dip = { x: 290, y: 220 };
  return (
    <AnimatedFigure
      height={262}
      duration={COASTER.lead + COASTER.run + 1.4}
      alt="A roller-coaster car rolls from a crest 20 m above the dip; bars show potential energy draining into kinetic energy, reaching 19.81 m/s at the bottom."
      steps={[
        { at: 0, label: "Crest", caption: "Start 20 m above the lowest point. The car is nearly at rest, so almost all its mechanical energy is potential energy, U = mgh." },
        { at: COASTER.lead, label: "Drop", caption: "The car speeds up as it descends. Potential energy (U) falls and kinetic energy (K) rises by the same amount." },
        {
          at: COASTER.dip,
          label: "Dip",
          caption: "At the bottom, mgh = ½mv². Cancel the mass on both sides to find the speed, v = √(2gh) ≈ 19.81 m/s.",
        },
        {
          at: COASTER.dip + 0.7,
          label: "Climb",
          caption: "At 10 m the car has regained half its original height. With no friction or drag, half the energy is potential and half is kinetic.",
        },
      ]}
      readouts={(t) => {
        const p = COASTER.car(t);
        return [
          { label: "v", value: `${COASTER.v(p.y).toFixed(1)} m/s`, tone: "accent" },
          { label: "h", value: `${COASTER.h(p.y).toFixed(1)} m` },
        ];
      }}
    >
      {({ t }) => {
        const p = COASTER.car(t);
        const U = COASTER.h(p.y) / 20;
        return (
          <>
            <line x1={20} y1={dip.y} x2={465} y2={dip.y} stroke={C.muted} strokeWidth={1.2} strokeDasharray="6 5" />
            <path
              d={`M20,90 C60,70 80,${crest.y} ${crest.x},${crest.y} C180,${crest.y} 210,${dip.y} ${dip.x},${dip.y} C360,${dip.y} 410,190 465,140`}
              fill="none"
              stroke={C.ink}
              strokeWidth={3}
            />
            <g transform={`translate(${p.x.toFixed(1)},${p.y.toFixed(1)}) rotate(${p.ang.toFixed(1)})`}>
              <rect x={-18} y={-20} width={36} height={16} rx={3} fill={C.soft} stroke={C.ink} strokeWidth={2} />
              <circle cx={-10} cy={-3} r={3.5} fill={C.ink} />
              <circle cx={10} cy={-3} r={3.5} fill={C.ink} />
            </g>
            <Label x={crest.x + 26} y={crest.y - 28} anchor="start" size={15}>
              K = 0, U = mgh
            </Label>
            <DimV x={40} y1={crest.y} y2={dip.y} label="h = 20 m" />

            <Label x={342} y={34} anchor="end" size={15}>
              U
            </Label>
            <rect x={350} y={26} width={110} height={16} fill="none" stroke={C.line} strokeWidth={1} />
            <rect x={350} y={26} width={110 * U} height={16} fill={C.ink} fillOpacity={0.75} />
            <Label x={342} y={58} anchor="end" size={15} tone="accent">
              K
            </Label>
            <rect x={350} y={50} width={110} height={16} fill="none" stroke={C.line} strokeWidth={1} />
            <rect x={350} y={50} width={110 * (1 - U)} height={16} fill={C.accent} />

            <g opacity={op(seg(t, COASTER.dip, COASTER.dip + 0.4))}>
              <Arrow x1={266} y1={162} x2={336} y2={162} tone="accent" />
              <Label x={301} y={138} tone="accent" weight={600}>
                19.81 m/s at the dip
              </Label>
              <Label x={dip.x} y={dip.y + 22} size={15}>
                U = 0, K = ½mv²
              </Label>
            </g>
          </>
        );
      }}
    </AnimatedFigure>
  );
}

/** power: hoist energy budget — 800 W in splits into 490.5 W of lift and 309.5 W of losses. */
function Power() {
  const k = 0.1; // px per W
  const top = 64;
  const inH = 800 * k;
  const useH = 490.5 * k;
  const lossH = 309.5 * k;
  const split = 210;
  const lossMid = top + useH + lossH / 2;
  const lx = split + 70;
  const lossD = `M${split},${lossMid} C${lx - 20},${lossMid} ${lx},${lossMid + 20} ${lx},${lossMid + 60}`;
  /** The loss curve's first fraction u (de Casteljau), so it grows along its own path. */
  const lossTo = (u: number) => {
    const P = [
      [split, lossMid],
      [lx - 20, lossMid],
      [lx, lossMid + 20],
      [lx, lossMid + 60],
    ];
    const mix = (a: number[], b: number[]) => a.map((v, i) => v + (b[i] - v) * u);
    const [a, b2, c] = [mix(P[0], P[1]), mix(P[1], P[2]), mix(P[2], P[3])];
    const [ab, bc] = [mix(a, b2), mix(b2, c)];
    const f = (q: number[]) => q.map((v) => v.toFixed(1)).join(",");
    return `M${split},${lossMid} C${f(a)} ${f(ab)} ${f(mix(ab, bc))}`;
  };
  return (
    <AnimatedFigure
      height={250}
      duration={5}
      alt="An energy-flow band: 800 W of electrical input splits into 490.5 W of useful lifting power, 61.3 percent, and 309.5 W of losses turning downward."
      steps={[
        { at: 0, label: "Input", caption: "A hoist lifts 200 kg by 3 m in 12 s, and its motor draws 800 W electrically." },
        { at: 1.5, label: "Lift", caption: "The useful work is 200 × 9.81 × 3 = 5,886 J in 12 s: about 490.5 W of lift." },
        {
          at: 2.8,
          label: "Losses",
          caption: "The missing 309.5 W heats the windings, fights gear friction, and hums out of the housing.",
        },
        {
          at: 4.3,
          label: "Efficiency",
          caption: "The budget must close: 490.5 W lifts the load and the other 309.5 W leaves as heat, friction and noise, so η = 61.3%.",
        },
      ]}
    >
      {({ t }) => {
        const pIn = seg(t, 0.4, 1);
        const pLift = seg(t, 1.5, 2.2);
        const e = lerp(split, 420, pLift); // the lift band's shoulder, arrow tip 30 px ahead
        const pLoss = seg(t, 2.8, 3.5);
        return (
          <>
            <Label x={240} y={24} tone="muted" size={15}>
              200 kg up 3 m in 12 s
            </Label>
            {pIn > 0 ? <rect x={30} y={top} width={lerp(0, split - 30, pIn)} height={inH} fill={C.soft} stroke={C.accent} strokeWidth={1.5} /> : null}
            <Label x={(30 + split) / 2} y={top + inH / 2} weight={600} opacity={op(seg(t, 0.8, 1.3))}>
              800 W in
            </Label>
            {pLift > 0 ? (
              <path
                d={`M${split},${top} L${e},${top} L${e + 30},${top + useH / 2} L${e},${top + useH} L${split},${top + useH} Z`}
                fill={C.accent}
                fillOpacity={0.3}
                stroke={C.accent}
                strokeWidth={1.5}
                opacity={op(clamp(pLift * 5))}
              />
            ) : null}
            <Label x={325} y={top + useH / 2} weight={600} opacity={op(seg(t, 2, 2.5))}>
              490.5 W lift
            </Label>
            {pLoss > 0 ? (
              <path d={pLoss < 1 ? lossTo(pLoss) : lossD} fill="none" stroke={C.alarm} strokeOpacity={0.35} strokeWidth={lossH} />
            ) : null}
            <polygon
              points={`${lx - lossH / 2 - 6},${lossMid + 60} ${lx + lossH / 2 + 6},${lossMid + 60} ${lx},${lossMid + 88}`}
              fill={C.alarm}
              fillOpacity={0.5}
              opacity={op(seg(t, 3.3, 3.7))}
            />
            <Label x={lx + 30} y={lossMid + 40} anchor="start" tone="alarm" opacity={op(seg(t, 3.4, 3.9))}>
              309.5 W lost
            </Label>
            <Label x={lx + 30} y={lossMid + 62} anchor="start" tone="muted" size={15} opacity={op(seg(t, 3.6, 4.1))}>
              heat, friction, hum
            </Label>
            <Label x={470} y={top - 16} anchor="end" tone="accent" weight={600} opacity={op(seg(t, 4.3, 4.8))}>
              η = 61.3%
            </Label>
          </>
        );
      }}
    </AnimatedFigure>
  );
}

/* ---------- Week 5 ---------- */

/** impulse: force–time pulses of equal area — glove 50 N × 0.12 s, wall 600 N × 0.01 s. */
function Impulse() {
  const b = plotBox({ x: 70, y: 40, w: 370, h: 190, xMin: 0, xMax: 0.14, yMin: 0, yMax: 650 });
  /** Physics time under the playhead: 0.8 s covers the first 0.012 s (slowed), 2.6 s the rest. */
  const phys = (t: number) => {
    const u = t - 0.4;
    return u <= 0 ? 0 : u < 0.8 ? (u / 0.8) * 0.012 : 0.012 + clamp((u - 0.8) / 2.6) * 0.128;
  };
  return (
    <AnimatedFigure
      height={262}
      duration={4.6}
      alt="A force-time graph drawn by a moving playhead: a tall 600 N pulse lasting 0.01 s and a low 50 N pulse lasting 0.12 s, both enclosing 6.0 newton-seconds."
      steps={[
        {
          at: 0,
          label: "Wall",
          caption: "Stopped by a wall, the force climbs to 600 N but lasts only 0.01 s (slowed down here).",
        },
        {
          at: 1.1,
          label: "Glove",
          caption: "A glove stretches the same stop to 0.12 s, so the force only needs to reach 50 N.",
        },
        {
          at: 3.5,
          label: "Same area",
          caption: "Same area, same momentum change: stretch the stop twelve times longer and the average force drops twelve times.",
        },
      ]}
      readouts={(t) => {
        const tp = phys(t);
        const u = t - 0.4;
        return [
          { label: "t", value: `${tp.toFixed(3)} s${u > 0 && u < 0.8 ? " · slowed" : ""}` },
          { label: "wall J", value: `${(600 * Math.min(tp, 0.01)).toFixed(1)} N·s`, tone: "alarm" },
          { label: "glove J", value: `${(50 * Math.min(tp, 0.12)).toFixed(1)} N·s`, tone: "accent" },
        ];
      }}
    >
      {({ t }) => {
        const tp = phys(t);
        return (
          <>
            <rect x={b.px(0)} y={b.py(50)} width={b.px(Math.min(tp, 0.12)) - b.px(0)} height={b.py(0) - b.py(50)} fill={C.accent} fillOpacity={0.35} stroke={C.accent} strokeWidth={2} />
            <rect x={b.px(0)} y={b.py(600)} width={b.px(Math.min(tp, 0.01)) - b.px(0)} height={b.py(0) - b.py(600)} fill={C.alarm} fillOpacity={0.3} stroke={C.alarm} strokeWidth={2} />
            <Axes box={b} xLabel="t (s)" yLabel="F (N)" />
            {[0.01, 0.12].map((u) => (
              <g key={u}>
                <line x1={b.px(u)} y1={b.py(0)} x2={b.px(u)} y2={b.py(0) + 6} stroke={C.ink} strokeWidth={1.5} />
                <Label x={b.px(u)} y={b.py(0) + 18} tone="muted" size={15}>
                  {u.toFixed(2)}
                </Label>
              </g>
            ))}
            <Label x={b.px(0.01) + 10} y={b.py(560)} anchor="start" tone="alarm" weight={600} opacity={op(seg(t, 0.9, 1.3))}>
              wall: 600 N for 0.01 s
            </Label>
            <Label x={b.px(0.06)} y={b.py(50) - 18} tone="accent" weight={600} opacity={op(seg(t, 3.1, 3.5))}>
              glove: 50 N for 0.12 s
            </Label>
            {t > 0.4 && t < 4 ? (
              <line
                x1={b.px(tp)}
                y1={b.py(0) - 200}
                x2={b.px(tp)}
                y2={b.py(0)}
                stroke={C.muted}
                strokeWidth={1.5}
                strokeDasharray="4 4"
                opacity={op(1 - seg(t, 3.6, 4.0))}
              />
            ) : null}
            <Label x={b.px(0.075)} y={b.py(300)} size={15} opacity={op(seg(t, 3.6, 4.1))}>
              each area = 6.0 N·s = Δp
            </Label>
          </>
        );
      }}
    </AnimatedFigure>
  );
}

/** conserve: two skaters push apart; momenta cancel and the center of mass stays put. */
function Conserve() {
  const cm = 240;
  const s = 60; // px per m, positions one second after the push
  const a0 = cm + 15;
  const b0 = cm - 21;
  const a1 = a0 + 2.0 * s;
  const b1 = b0 - 2.8 * s;
  const y = 140;
  const glide = (t: number) => clamp(t - 0.5, 0, 1); // seconds since the push, real time
  return (
    <AnimatedFigure
      height={236}
      duration={3.6}
      alt="Two skaters of 70 kg and 50 kg push apart from rest; one second later the 70 kg skater is 2.0 m to the right and the 50 kg skater 2.8 m to the left, with the center of mass unmoved."
      steps={[
        {
          at: 0,
          label: "Push",
          caption: "A 70 kg and a 50 kg skater push apart from rest on frictionless ice; the 70 kg skater glides off at +2.0 m/s.",
        },
        {
          at: 1.6,
          label: "Momentum",
          caption: "Total momentum starts at 0, so 0 = 70 × 2.0 + 50 × v₂ gives v₂ = −2.8 m/s: the lighter skater leaves faster.",
        },
        {
          at: 2.6,
          label: "Check",
          caption: "Momenta of +140 and −140 kg·m/s cancel, so the center of mass never moves: the push is internal to the two-skater system.",
        },
      ]}
      readouts={(t) => {
        const tau = glide(t);
        const v1 = tau > 0 ? 2.0 : 0;
        const v2 = tau > 0 ? -2.8 : 0;
        const xcm = (70 * (lerp(a0, a1, tau) - a0) + 50 * (lerp(b0, b1, tau) - b0)) / 120 / s; // m, from the start
        return [
          { label: "t", value: `${tau.toFixed(2)} s` },
          { label: "Σp", value: `${Math.abs(70 * v1 + 50 * v2).toFixed(0)} kg·m/s`, tone: "accent" },
          { label: "Δx_cm", value: `${Math.abs(xcm).toFixed(2)} m`, tone: "accent" },
        ];
      }}
    >
      {({ t }) => {
        const tau = glide(t);
        const xa = lerp(a0, a1, tau); // +2.0 m/s
        const xb = lerp(b0, b1, tau); // −2.8 m/s
        const push = seg(t, 0.5, 0.9);
        const names = op(seg(t, 0.55, 1)); // touching at rest, the discs crowd their labels; name them as they part
        const speeds = op(seg(t, 0.7, 1.2));
        const p = op(seg(t, 1.6, 2.1));
        return (
          <>
            <Ground x={16} y={170} w={452} />
            <line x1={cm} y1={36} x2={cm} y2={170} stroke={C.accent} strokeWidth={2} strokeDasharray="6 5" />
            <Label x={cm} y={194} tone="accent" weight={600} opacity={op(seg(t, 2.6, 3.1))}>
              CM stays put
            </Label>
            <circle cx={a0} cy={y} r={26} fill="none" stroke={C.muted} strokeWidth={1.5} strokeDasharray="4 4" />
            <circle cx={b0} cy={y + 4} r={22} fill="none" stroke={C.muted} strokeWidth={1.5} strokeDasharray="4 4" />

            <circle cx={xa} cy={y} r={26} fill={C.soft} stroke={C.ink} strokeWidth={2} />
            <Label x={xa} y={y} size={15} opacity={names}>
              70 kg
            </Label>
            <circle cx={xb} cy={y + 4} r={22} fill={C.soft} stroke={C.ink} strokeWidth={2} />
            <Label x={xb} y={y + 4} size={15} opacity={names}>
              50 kg
            </Label>

            <GrowArrow p={push} x1={cm + 16} y1={72} x2={cm + 16 + 2.0 * 30} y2={72} tone="ink" />
            <Label x={cm + 16 + 30} y={52} size={15} opacity={speeds}>
              +2.0 m/s
            </Label>
            <GrowArrow p={push} x1={cm - 16} y1={72} x2={cm - 16 - 2.8 * 30} y2={72} tone="ink" />
            <Label x={cm - 16 - 42} y={52} size={15} opacity={speeds}>
              −2.8 m/s
            </Label>

            <Label x={a1} y={194} size={15} tone="muted" opacity={p}>
              p = +140
            </Label>
            <Label x={b1 - 22} y={194} anchor="start" size={15} tone="muted" opacity={p}>
              p = −140
            </Label>
            <Label x={470} y={222} anchor="end" size={15} tone="muted" opacity={op(seg(t, 1.8, 2.3))}>
              kg·m/s, 1 s after the push
            </Label>
          </>
        );
      }}
    </AnimatedFigure>
  );
}

/** collisions: one impact, two outcomes — momentum 8 kg·m/s both ways, kinetic energy 16 J vs 6.4 J. */
function Collisions() {
  const [e, setE] = useState<"elastic" | "stick">("elastic");
  const stick = e === "stick";
  const k = 25; // px per m/s·s of travel; the 2 kg cart covers 100 px/s at 4 m/s
  const tc = 1.26; // seconds from the start of travel to contact
  /** Cart speeds and left edges at sequence time t (0.3 s lead-in). */
  const state = (t: number) => {
    const tau = Math.max(0, t - 0.3);
    if (tau < tc) return { tau, vA: 4, vB: 0, xA: 20 + 4 * k * tau, xB: 190 };
    const d = tau - tc;
    const [vA, vB] = stick ? [1.6, 1.6] : [-0.8, 3.2];
    return { tau, vA, vB, xA: 146 + vA * k * d, xB: 190 + vB * k * d };
  };
  return (
    <AnimatedFigure
      height={284}
      duration={3.8}
      alt="A 2 kg cart at 4 m/s hits a 3 kg cart at rest. Bars below track momentum, which stays 8 kg·m/s, and kinetic energy, which stays 16 J if elastic and drops to 6.4 J if the carts stick."
      toolbar={
        <CompareSwitch
          label="Collision type"
          value={e}
          onChange={setE}
          options={[
            { value: "elastic", label: "Elastic, e = 1" },
            { value: "stick", label: "Stuck, e = 0" },
          ]}
        />
      }
      steps={[
        {
          at: 0,
          label: "Before",
          caption: "A 2 kg cart moving at 4 m/s hits a stationary 3 kg cart. Together they start with 8 kg·m/s of momentum and 16 J of kinetic energy.",
        },
        {
          at: 1.56,
          label: "Impact",
          caption: stick
            ? "The carts move together at 1.6 m/s. Their momentum is still 8 kg·m/s. Their kinetic energy drops to 6.4 J."
            : "The lighter cart bounces back at 0.8 m/s. Its momentum is negative because it now moves left. The heavier cart moves right at 3.2 m/s.",
        },
        {
          at: 2.9,
          label: "Compare",
          caption:
            "Both collisions conserve momentum. When the carts stick together, 9.6 J of kinetic energy goes into deformation and heat.",
        },
      ]}
      readouts={(t) => {
        const { vA, vB } = state(t);
        const K = vA * vA + 1.5 * vB * vB;
        return [
          { label: "Σp", value: `${(2 * vA + 3 * vB).toFixed(1)} kg·m/s`, tone: "accent" },
          { label: "K", value: `${K.toFixed(1)} J`, tone: 16 - K > 0.1 ? "alarm" : "accent" },
        ];
      }}
    >
      {({ t }) => {
        const { tau, vA, vB, xA, xB } = state(t);
        const hit = tau >= tc;
        const ring = hit ? clamp((tau - tc) / 0.4) : 0;
        const O = 80; // bar origin
        const kp = 25; // px per kg·m/s
        const ke = 12.5; // px per J
        const KA = vA * vA;
        const KB = 1.5 * vB * vB;
        const lost = 16 - KA - KB;
        const momentum = [{ mass: 2, p: 2 * vA }, { mass: 3, p: 3 * vB }];
        const a1 = vA > 0 ? xA + 46 : xA - 2;
        const a2 = a1 + vA * 12;
        const b1 = xB + 58;
        const b2 = b1 + vB * 12;
        return (
          <>
            <rect x={20} y={8} width={10} height={10} fill={C.ink} fillOpacity={0.8} />
            <Label x={36} y={13} anchor="start" size={15} tone="muted">
              2 kg cart
            </Label>
            <rect x={120} y={8} width={10} height={10} fill={C.accent} />
            <Label x={136} y={13} anchor="start" size={15} tone="muted">
              3 kg cart
            </Label>

            <line x1={20} y1={100} x2={470} y2={100} stroke={C.muted} strokeWidth={1.5} />
            {hit && ring < 1 ? (
              <circle cx={190} cy={80} r={4 + 30 * ring} fill="none" stroke={C.alarm} strokeWidth={2} opacity={1 - ring} />
            ) : null}
            <g transform={`translate(${xA.toFixed(1)},0)`}>
              <rect x={0} y={64} width={44} height={26} rx={3} fill={C.surface} stroke={C.ink} strokeWidth={2} />
              <circle cx={10} cy={95} r={5} fill={C.surface} stroke={C.ink} strokeWidth={1.5} />
              <circle cx={34} cy={95} r={5} fill={C.surface} stroke={C.ink} strokeWidth={1.5} />
              <Label x={22} y={77} size={15}>
                2 kg
              </Label>
            </g>
            <g transform={`translate(${xB.toFixed(1)},0)`}>
              <rect x={0} y={64} width={56} height={26} rx={3} fill={C.soft} stroke={C.accent} strokeWidth={2} />
              <circle cx={10} cy={95} r={5} fill={C.surface} stroke={C.accent} strokeWidth={1.5} />
              <circle cx={46} cy={95} r={5} fill={C.surface} stroke={C.accent} strokeWidth={1.5} />
              <Label x={28} y={77} size={15}>
                3 kg
              </Label>
            </g>
            {stick && hit ? null : (
              <>
                <Arrow x1={a1} y1={50} x2={a2} y2={50} tone="ink" width={hit ? 1.3 : 2.5} />
                <Label x={(a1 + a2) / 2} y={34} size={15}>
                  {hit ? "0.8 m/s" : "4.0 m/s"}
                </Label>
              </>
            )}
            {vB > 0 ? (
              <>
                <Arrow x1={b1} y1={50} x2={b2} y2={50} tone="accent" width={2.5} />
                <Label x={(b1 + b2) / 2} y={34} size={15} tone="accent">
                  {stick ? "1.6 m/s" : "3.2 m/s"}
                </Label>
              </>
            ) : null}

            <Label x={20} y={126} anchor="start" size={15} tone="muted">
              Momentum (kg·m/s)
            </Label>
            <Label x={460} y={126} anchor="end" size={15} weight={600}>Total {(momentum[0].p + momentum[1].p).toFixed(1)}</Label>
            {/* Separate rows keep a rebound visible to the left of zero. */}
            {momentum.map(({ mass, p }, i) => {
              const y = 142 + 24 * i;
              const tone = i === 0 ? "ink" : "accent";
              return (
                <g key={mass}>
                  <rect x={O + Math.min(0, p) * kp} y={y} width={Math.abs(p) * kp} height={16} fill={C[tone]} fillOpacity={i === 0 ? 0.8 : 1} />
                  <Label x={460} y={y + 8} anchor="end" size={15} tone={tone}>
                    {mass} kg cart · {p.toFixed(1)}
                  </Label>
                </g>
              );
            })}
            <line x1={O} y1={136} x2={O} y2={188} stroke={C.ink} strokeWidth={1.5} />
            <Label x={20} y={212} anchor="start" size={15} tone="muted">Kinetic energy (J)</Label>
            <Label x={460} y={212} anchor="end" size={15} weight={600}>Total {(KA + KB).toFixed(1)}</Label>
            <rect x={O} y={230} width={KA * ke} height={16} fill={C.ink} fillOpacity={0.8} />
            <rect x={O + KA * ke} y={230} width={KB * ke} height={16} fill={C.accent} />
            {lost > 0.1 ? (
              <>
                <rect x={O + (KA + KB) * ke} y={230} width={lost * ke} height={16} fill="url(#fig-hatch-alarm)" stroke={C.alarm} strokeWidth={1} />
                <Label x={470} y={264} anchor="end" size={15} tone="alarm">
                  9.6 J to deformation and heat
                </Label>
              </>
            ) : null}
            <line x1={O} y1={224} x2={O} y2={252} stroke={C.ink} strokeWidth={1.5} />
          </>
        );
      }}
    </AnimatedFigure>
  );
}

export const physicsAFigures: FigureMap = {
  "physics/measure": Measure,
  "physics/sigfigs": SigFigs,
  "physics/fermi": Fermi,
  "physics/veccomp": VecComp,
  "physics/kingraphs": KinGraphs,
  "physics/projectiles": Projectiles,
  "physics/newton": Newton,
  "physics/contact": Contact,
  "physics/fbd": Fbd,
  "physics/work": Work,
  "physics/potential": Potential,
  "physics/power": Power,
  "physics/impulse": Impulse,
  "physics/conserve": Conserve,
  "physics/collisions": Collisions,
};
