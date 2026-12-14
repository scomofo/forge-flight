import { OrbitControls } from "@react-three/drei";
import { Canvas, useThree } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useState } from "react";
import { useReducedMotion, useTicker } from "@/components/bench/ui";
import * as THREE from "three";
import type { Evaluation, PartInput, VehicleInput } from "@/forge/sim/evaluate";
import { palette, stressTint } from "@/forge/palette";

type Props = {
  artifact: "glider" | "drone_arm" | "water_rocket" | "rc_aircraft" | "payload";
  parts: PartInput[];
  vehicle: VehicleInput | null;
  evaluation: Evaluation;
  exaggerate: number;
  replay: number;
  ortho: boolean;
  cut: number;
};

export function ForgeViewport(props: Props) {
  const [mounted, setMounted] = useState(false);
  const reduced = useReducedMotion();
  const [progress, setProgress] = useState(1);
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    if (props.replay) setProgress(0);
  }, [props.replay]);
  useEffect(() => {
    if (reduced) setProgress(1);
  }, [reduced]);
  useTicker(progress < 1 && !reduced, (dt) => setProgress((t) => Math.min(1, t + dt)));
  // Ease the visual replay of the static solution. The solver and readouts
  // always use the full load, independent of display time and magnification.
  const fraction = reduced ? 1 : progress * progress * (3 - 2 * progress);
  if (!mounted) {
    return <div className="h-56 w-full bg-panel lg:h-full" />;
  }
  if (props.artifact === "water_rocket" || props.artifact === "payload") {
    return <PlateSchematic {...props} fraction={fraction} />;
  }
  return (
    <div className="relative h-full w-full">
      <Canvas
        frameloop="demand"
        key={props.ortho ? "ortho" : "persp"}
        orthographic={props.ortho}
        gl={{ localClippingEnabled: true, antialias: true }}
        camera={
          props.ortho
            ? { position: [0.55, 0.38, 0.72], zoom: 420, near: 0.01, far: 20 }
            : { position: [0.48, 0.28, 0.62], fov: 38, near: 0.01, far: 20 }
        }
        style={{ touchAction: "none" }}
      >
        <color attach="background" args={[palette.hangar]} />
        <ambientLight intensity={1.05} />
        <directionalLight position={[0.4, 0.8, 0.3]} intensity={1.8} />
        <Scene {...props} fraction={fraction} />
        <OrbitControls makeDefault enablePan target={[0.2, 0.02, 0]} />
      </Canvas>

      <p className="pointer-events-none absolute left-3 top-3 rounded bg-hangar/80 px-2 py-1 text-xs text-bone">
        {props.vehicle ? "Gold dot = center of gravity" : "Fixed at the left end"}
      </p>
    </div>
  );
}

function Scene({
  artifact,
  parts,
  vehicle,
  evaluation,
  exaggerate,
  fraction,
  cut,
}: Props & { fraction: number }) {
  const primary = parts[0];
  const result = evaluation.parts.find((part) => part.id === primary.id);
  const glider = artifact === "glider";
  // Cut from the near edge to the centreline. A horizontal slice would
  // lose a bent tube or the wing tips as soon as the load changed.
  const halfWidth = (glider ? primary.params.span_mm : primary.params.outer_mm) / 2000;
  const plane = useMemo(
    () => new THREE.Plane(new THREE.Vector3(0, 0, -1), cut === 0 ? 1 : halfWidth * (1 - cut)),
    [cut, halfWidth],
  );
  const length = (glider ? primary.params.span_mm / 2 : primary.params.length_mm) / 1000;
  const tip = Math.min(length * 0.3, ((result?.deflection_mm ?? 0) * exaggerate) / 1000) * fraction;
  const utilization = result?.utilization ?? 0;
  return (
    <group>
      <gridHelper args={[1.2, 24, palette.panel, palette.panel]} position={[0.2, -0.08, 0]} />
      {glider ? (
        <Glider parts={parts} vehicle={vehicle} plane={plane} tip={tip} utilization={utilization} />
      ) : (
        <Arm part={primary} plane={plane} tip={tip} utilization={utilization} />
      )}
    </group>
  );
}

// Normalized displacement of a cantilever with a tip force. For a wing the
// distance u runs from the centre to each tip, mirroring the solver's two halves.
function cantilever(u: number) {
  return (u * u * (3 - u)) / 2;
}

type BendingProps = { tip: number; utilization: number; plane: THREE.Plane };

function BentPart({
  geometry,
  tip,
  utilization,
  plane,
  wing = false,
}: BendingProps & {
  geometry: THREE.BufferGeometry;
  wing?: boolean;
}) {
  const invalidate = useThree((state) => state.invalidate);
  const { base, distances, colors } = useMemo(() => {
    const base = geometry.getAttribute("position").clone();
    const bounds = new THREE.Box3().setFromBufferAttribute(base);
    const length = wing ? bounds.max.z : bounds.max.x;
    const distances = Float32Array.from(
      { length: base.count },
      (_, i) => (wing ? Math.abs(base.getZ(i)) : base.getX(i)) / length,
    );
    const colors = new THREE.BufferAttribute(new Float32Array(base.count * 3), 3);
    return { base, distances, colors };
  }, [geometry, wing]);
  useLayoutEffect(() => {
    const color = new THREE.Color();
    for (let i = 0; i < distances.length; i++) {
      color.set(stressTint((1 - distances[i]) * utilization));
      colors.setXYZ(i, color.r, color.g, color.b);
    }
    colors.needsUpdate = true;
    geometry.setAttribute("color", colors);
    invalidate();
  }, [colors, distances, geometry, invalidate, utilization]);
  useLayoutEffect(() => {
    const position = geometry.getAttribute("position");
    for (let i = 0; i < base.count; i++) {
      position.setY(i, base.getY(i) + (wing ? tip : -tip) * cantilever(distances[i]));
    }
    position.needsUpdate = true;
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
    invalidate();
  }, [base, distances, geometry, invalidate, tip, wing]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial vertexColors side={THREE.DoubleSide} roughness={0.65} clippingPlanes={[plane]} />
    </mesh>
  );
}

function Arm({ part, ...bending }: BendingProps & { part: PartInput }) {
  const length = part.params.length_mm / 1000;
  const outer = part.params.outer_mm / 1000;
  const wall = part.params.wall_mm / 1000;
  const geometry = useMemo(() => {
    const section = new THREE.Shape();
    section.absarc(0, 0, outer / 2, 0, 2 * Math.PI, false);
    if (wall < outer / 2) {
      const hole = new THREE.Path();
      hole.absarc(0, 0, outer / 2 - wall, 0, 2 * Math.PI, true);
      section.holes.push(hole);
    }
    return new THREE.ExtrudeGeometry(section, {
      depth: length,
      steps: 24,
      bevelEnabled: false,
    }).rotateY(Math.PI / 2);
  }, [length, outer, wall]);

  return (
    <group>
      <BentPart geometry={geometry} {...bending} />
      <mesh>
        <boxGeometry args={[outer * 1.6, outer * 1.6, outer * 1.2]} />
        <meshStandardMaterial color={palette.dust} clippingPlanes={[bending.plane]} />
      </mesh>
    </group>
  );
}

function Glider({
  parts,
  vehicle,
  plane,
  tip,
  utilization,
}: BendingProps & Pick<Props, "parts" | "vehicle">) {
  const wing = parts.find((p) => p.id === "wing");
  const fuse = parts.find((p) => p.id === "fuselage");
  const tail = parts.find((p) => p.id === "tail");
  const span = (wing?.params.span_mm ?? 500) / 1000;
  const chord = (wing?.params.chord_mm ?? 90) / 1000;
  const thick = (wing?.params.thickness_mm ?? 4) / 1000;
  const fuseL = (fuse?.params.length_mm ?? 420) / 1000;
  const fuseW = (fuse?.params.width_mm ?? 12) / 1000;
  const fuseH = (fuse?.params.height_mm ?? 12) / 1000;
  const tailSpan = (tail?.params.span_mm ?? 160) / 1000;
  const tailChord = (tail?.params.chord_mm ?? 50) / 1000;
  const tailT = (tail?.params.thickness_mm ?? 3) / 1000;
  const le = (vehicle?.noseToWingLe_mm ?? 120) / 1000;
  const cg = (vehicle?.cg_fromNose_mm ?? 150) / 1000;
  const clip = [plane];
  const geometry = useMemo(
    () => new THREE.BoxGeometry(chord, thick, span, 1, 1, 48),
    [chord, thick, span],
  );
  return (
    <group>
      <mesh position={[fuseL / 2, 0, 0]}>
        <boxGeometry args={[fuseL, fuseH, fuseW]} />
        <meshStandardMaterial color={palette.bone} clippingPlanes={clip} />
      </mesh>
      <group position={[le + chord / 2, (fuseH + thick) / 2, 0]}>
        <BentPart geometry={geometry} tip={tip} utilization={utilization} plane={plane} wing />
      </group>
      <mesh position={[fuseL - tailChord / 2, (fuseH + tailT) / 2, 0]}>
        <boxGeometry args={[tailChord, tailT, tailSpan]} />
        <meshStandardMaterial color={palette.bone} clippingPlanes={clip} />
      </mesh>
      <mesh position={[cg, fuseH / 2 + 0.02, 0]}>
        <sphereGeometry args={[0.008, 16, 16]} />
        <meshStandardMaterial color={palette.brass} clippingPlanes={clip} />
      </mesh>
    </group>
  );
}

/** The new plate exercises show the modeled boundary conditions, not an
 * invented complete vehicle. Coordinates are a labeled schematic. */
function PlateSchematic({
  artifact,
  parts,
  evaluation,
  exaggerate,
  fraction,
}: Props & { fraction: number }) {
  const part = parts[0];
  const result = evaluation.parts[0];
  const supported = artifact === "payload";
  const span = part?.params.span_mm ?? 0;
  const sag = result?.deflection_mm ?? 0;
  const force =
    part?.loads.find((l) => l.kind === (supported ? "bending_center" : "bending_tip"))
      ?.magnitude_N ?? 0;
  const amplitude =
    fraction * Math.min(55, Math.max(0, (sag / Math.max(span, 1)) * 260 * exaggerate));
  const points = Array.from({ length: 41 }, (_, i) => {
    const u = i / 40;
    const half = Math.min(u, 1 - u);
    const shape = supported ? half * (3 - 4 * half * half) : cantilever(u);
    return `${55 + 260 * u},${95 + amplitude * shape}`;
  }).join(" ");
  const loadX = supported ? 185 : 315;
  return (
    <figure
      data-hangar-diagram={artifact}
      className="flex h-full flex-col justify-center bg-panel p-3 text-bone"
    >
      <svg
        viewBox="0 0 370 205"
        role="img"
        aria-label={
          supported
            ? "Payload plate: full rail-to-rail span, simply supported with a center load"
            : "One fin: full root-to-tip span, fixed root and free tip load"
        }
        className="min-h-0 w-full flex-1"
      >
        <text x="185" y="18" textAnchor="middle" fill="currentColor" fontSize="12">
          {supported ? "Plate between two rails" : "Single fin — fixed root"}
        </text>
        <line
          x1="55"
          y1="95"
          x2="315"
          y2="95"
          stroke="currentColor"
          strokeDasharray="5 4"
          opacity="0.5"
        />
        <polyline points={points} fill="none" stroke={palette.brass} strokeWidth="4" />
        {supported ? (
          <>
            <path
              d="M55 99 l-12 20 h24 Z M315 99 l-12 20 h24 Z"
              fill="none"
              stroke="currentColor"
            />
            <text x="55" y="137" textAnchor="middle" fill="currentColor" fontSize="11">
              Rail
            </text>
            <text x="315" y="137" textAnchor="middle" fill="currentColor" fontSize="11">
              Rail
            </text>
          </>
        ) : (
          <>
            <rect x="42" y="75" width="13" height="50" fill={palette.dust} />
            <text x="48" y="140" fill="currentColor" fontSize="11">
              Root
            </text>
          </>
        )}
        <path
          d={`M${loadX} 43 V${87 + amplitude} m-5 -8 l5 8 l5 -8`}
          fill="none"
          stroke={palette.alarm}
          strokeWidth="2"
        />
        <text x={loadX - 7} y="37" textAnchor="end" fill="currentColor" fontSize="12">
          {force} N
        </text>
        <path d="M55 159 v10 M55 164 H315 M315 159 v10" stroke="currentColor" />
        <text x="185" y="181" textAnchor="middle" fill="currentColor" fontSize="12">
          Full span: {span} mm
        </text>
        <text x="185" y="198" textAnchor="middle" fill="currentColor" fontSize="11">
          Width {part?.params.chord_mm} mm · thickness {part?.params.thickness_mm} mm
        </text>
      </svg>
      <figcaption className="text-center text-xs text-dust">
        The dashed line shows the unloaded part. The curve shows the direction of bending.
      </figcaption>
    </figure>
  );
}
