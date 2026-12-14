/**
 * The 45-minute, open-resource placement diagnostic for the math runway.
 *
 * Four questions per topic. Recommend a lesson if any of its topics
 * scored below 4/4. Placement never changes a lesson score.
 */

export const DIAGNOSTIC_TOPICS = [
  "ratios-units",
  "algebra",
  "powers",
  "graphs",
  "geometry-trig",
  "vectors",
] as const;

export type DiagnosticTopic = (typeof DIAGNOSTIC_TOPICS)[number];

export const TOPIC_LABELS: Record<DiagnosticTopic, string> = {
  "ratios-units": "Ratios & units",
  algebra: "Algebra",
  powers: "Powers & notation",
  graphs: "Graphs",
  "geometry-trig": "Geometry & trig",
  vectors: "Vectors",
};

export type DiagnosticQuestion = {
  id: string;
  topic: DiagnosticTopic;
  prompt: string;
  options: [string, string, string, string];
  answer: 0 | 1 | 2 | 3;
  why: string;
};

export const diagnosticQuestions: DiagnosticQuestion[] = [
  // ——— ratios & units ———
  {
    id: "ru-1",
    topic: "ratios-units",
    prompt: "A bolt measures 12 mm across. About how many inches is that? Use 1 in = 25.4 mm.",
    options: ["0.47 in", "4.7 in", "0.047 in", "305 in"],
    answer: 0,
    why: "Divide by the number of millimetres in an inch. 12 ÷ 25.4 ≈ 0.47 in, just under half an inch.",
  },
  {
    id: "ru-2",
    topic: "ratios-units",
    prompt: "Which expression converts 60 km/h to m/s?",
    options: [
      "60 × (1000 m / 3600 s)",
      "60 × (3600 s / 1000 m)",
      "60 ÷ 1000 × 3600",
      "60 km/h × 1",
    ],
    answer: 0,
    why: "In one hour, you travel 60 × 1000 m. Divide by the 3600 seconds in an hour and you get about 16.7 m/s.",
  },
  {
    id: "ru-3",
    topic: "ratios-units",
    prompt: "Four identical parts take 250 g of resin. How much resin do you need for ten?",
    options: ["625 g", "1000 g", "250 g", "62.5 g"],
    answer: 0,
    why: "Each part takes 250 ÷ 4 = 62.5 g. Multiply that by ten for a total of 625 g.",
  },
  {
    id: "ru-4",
    topic: "ratios-units",
    prompt: "On a 1:50 drawing, a wall measures 4 cm. How long is the actual wall?",
    options: ["2.0 m", "0.08 m", "200 m", "4 m"],
    answer: 0,
    why: "Each centimetre on the drawing stands for 50 cm. The wall is 4 × 50 cm = 200 cm, or 2 m.",
  },
  // ——— algebra ———
  {
    id: "al-1",
    topic: "algebra",
    prompt: "A trip covers distance d at a steady speed v. If v = d/t, how do you find the time t?",
    options: ["d/v", "v/d", "d·v", "v − d"],
    answer: 0,
    why: "Multiply both sides by t to get vt = d. Divide by v for t = d/v. The units are metres divided by metres per second, leaving seconds.",
  },
  {
    id: "al-2",
    topic: "algebra",
    prompt: "A heater uses 2,400 W at 120 V. Using P = VI, what current I does it draw?",
    options: ["20 A", "288,000 A", "0.05 A", "2,520 A"],
    answer: 0,
    why: "Divide power by voltage to get current. I = P/V = 2400 W ÷ 120 V = 20 A.",
  },
  {
    id: "al-3",
    topic: "algebra",
    prompt: "Solve 3x + 7 = 25.",
    options: ["6", "32/3", "18", "4/3"],
    answer: 0,
    why: "Subtract 7 from both sides to get 3x = 18. Divide both sides by 3 to get x = 6. Putting 6 back into the equation gives 3 × 6 + 7 = 25.",
  },
  {
    id: "al-4",
    topic: "algebra",
    prompt: "A circle has an area of 78.5 cm². Using A = πr², what’s its approximate radius?",
    options: ["5 cm", "25 cm", "12.5 cm", "625 cm"],
    answer: 0,
    why: "Dividing by π gives r² ≈ 25 cm². Take the positive square root to get a radius of about 5 cm.",
  },
  // ——— powers ———
  {
    id: "po-1",
    topic: "powers",
    prompt: "How would you write 3.6 × 10⁶ mm³ in cubic metres?",
    options: ["3.6 × 10⁻³ m³", "3.6 × 10⁻⁶ m³", "3.6 × 10³ m³", "3.6 m³"],
    answer: 0,
    why: "One cubic metre contains (10³)³ = 10⁹ cubic millimetres. Dividing by 10⁹ changes the exponent from 6 to 6 − 9 = −3, giving 3.6 × 10⁻³ m³.",
  },
  {
    id: "po-2",
    topic: "powers",
    prompt: "How many pascals are in 250 kPa?",
    options: ["2.5 × 10⁵ Pa", "2.5 × 10² Pa", "2.5 × 10⁸ Pa", "250 Pa"],
    answer: 0,
    why: "Each kilopascal is 1000 Pa. So 250 kPa = 250,000 Pa = 2.5 × 10⁵ Pa.",
  },
  {
    id: "po-3",
    topic: "powers",
    prompt: "What’s the value of (4 × 10⁻³)²?",
    options: ["1.6 × 10⁻⁵", "1.6 × 10⁻⁶", "8 × 10⁻³", "1.6 × 10⁻⁹"],
    answer: 0,
    why: "Square 4 to get 16. Squaring 10⁻³ doubles its exponent to −6. In scientific notation, 16 × 10⁻⁶ becomes 1.6 × 10⁻⁵.",
  },
  {
    id: "po-4",
    topic: "powers",
    prompt: "Each edge of a cube gets 50% longer. How many times the original surface area does it now have?",
    options: ["2.25×", "1.5×", "3.375×", "3×"],
    answer: 0,
    why: "Each face grows in two directions. Its area becomes 1.5 × 1.5 = 2.25 times as large. The same factor applies to all six faces together.",
  },
  // ——— graphs ———
  {
    id: "gr-1",
    topic: "graphs",
    prompt: "What’s the slope of the line through (2, 5) and (6, 17)?",
    options: ["3", "4", "12", "1/3"],
    answer: 0,
    why: "The rise is 17 − 5 = 12 and the run is 6 − 2 = 4. Divide the rise by the run to get 3.",
  },
  {
    id: "gr-2",
    topic: "graphs",
    prompt: "A spring stretches 4 mm under 20 N and 10 mm under 50 N. What’s the slope of force versus extension?",
    options: ["5 N/mm", "0.2 mm/N", "200 N/mm", "30 N/mm"],
    answer: 0,
    why: "An extra 30 N stretches the spring another 6 mm. The slope is 30 N ÷ 6 mm = 5 N/mm.",
  },
  {
    id: "gr-3",
    topic: "graphs",
    prompt: "For a trip of fixed distance, how does travel time depend on speed?",
    options: [
      "inverse: double speed, halve time",
      "direct: double speed, double time",
      "unrelated",
      "quadratic",
    ],
    answer: 0,
    why: "Travel time is distance divided by speed. At twice the speed, you cover the same distance in half the time.",
  },
  {
    id: "gr-4",
    topic: "graphs",
    prompt: "A calibration line passes through (0, 0.2) and (10, 5.2). What’s its y-intercept?",
    options: ["0.2", "0.5", "5.2", "0"],
    answer: 0,
    why: "The y-intercept is the reading when x = 0. The first point gives it directly. The instrument reads 0.2 with no input.",
  },
  // ——— geometry & trig ———
  {
    id: "gt-1",
    topic: "geometry-trig",
    prompt: "A right triangle has a hypotenuse of length 10. How long is the side opposite the 30° angle?",
    options: ["5", "8.66", "10", "0.5"],
    answer: 0,
    why: "Sine is the opposite side divided by the hypotenuse. Multiply 10 by sin 30° to get 10 × 0.5 = 5.",
  },
  {
    id: "gt-2",
    topic: "geometry-trig",
    prompt: "A 6 m ladder leans at 70° to the ground. How high is the top?",
    options: ["6·sin 70° ≈ 5.64 m", "6·cos 70° ≈ 2.05 m", "6·tan 70° ≈ 16.5 m", "6 m"],
    answer: 0,
    why: "The height is opposite the 70° angle, so use 6 m × sin 70° ≈ 5.64 m. Cosine would give the distance along the ground.",
  },
  {
    id: "gt-3",
    topic: "geometry-trig",
    prompt: "How many radians make a 90° angle?",
    options: ["π/2", "π", "2π", "1"],
    answer: 0,
    why: "π rad = 180°, so 90° = π/2.",
  },
  {
    id: "gt-4",
    topic: "geometry-trig",
    prompt: "A ramp rises 3 m over a horizontal distance of 12 m. Which equation gives its angle θ above the ground?",
    options: ["tan θ = 3/12", "sin θ = 12/3", "cos θ = 3/12", "θ = 3/12 degrees"],
    answer: 0,
    why: "Tangent is the opposite side divided by the adjacent side. Here that’s rise over run, so tan θ = 3/12 and θ ≈ 14°.",
  },
  // ——— vectors ———
  {
    id: "ve-1",
    topic: "vectors",
    prompt: "A force has horizontal and vertical components of 6 N and 8 N. What’s its magnitude?",
    options: ["10 N", "14 N", "48 N", "100 N"],
    answer: 0,
    why: "The components meet at a right angle. Use the Pythagorean theorem to find the magnitude, √(6² + 8²) N = 10 N.",
  },
  {
    id: "ve-2",
    topic: "vectors",
    prompt: "One tugboat pulls a barge east with 300 N and another pulls north with 400 N. How large is their combined pull?",
    options: ["500 N", "700 N", "100 N", "120,000 N"],
    answer: 0,
    why: "East and north are perpendicular. Treat the pulls as the two legs of a right triangle. The combined pull is √(300² + 400²) N = 500 N.",
  },
  {
    id: "ve-3",
    topic: "vectors",
    prompt: "A force of 100 N points straight down. What’s its horizontal component?",
    options: ["0 N", "100 N", "50 N", "−100 N"],
    answer: 0,
    why: "The entire pull is vertical. Its projection on the horizontal axis is 100 N × cos 90° = 0 N.",
  },
  {
    id: "ve-4",
    topic: "vectors",
    prompt: "If A = (2, −1) and B = (3, 4), what is A + B?",
    options: ["(5, 3)", "(5, 5)", "(−1, −5)", "(6, −4)"],
    answer: 0,
    why: "Add the x components to get 2 + 3 = 5. For y, keep the negative sign in −1 + 4 = 3. The sum is (5, 3).",
  },
];

export type TopicScore = { correct: number; total: number };

export type ModuleId = "ratios-units" | "algebra" | "powers" | "graphs" | "triangles-vectors";

export const MODULE_TITLES: Record<ModuleId, string> = {
  "ratios-units": "Ratios, units, and the factor-label method",
  algebra: "Algebra as a design tool",
  powers: "Powers and scientific notation",
  graphs: "Graphs and proportional reasoning",
  "triangles-vectors": "Geometry, triangles, and vectors",
};

export const MODULE_ORDER: ModuleId[] = [
  "ratios-units",
  "algebra",
  "powers",
  "graphs",
  "triangles-vectors",
];

/** Which diagnostic topics feed each module's recommendation. */
const MODULE_TOPICS: Record<ModuleId, DiagnosticTopic[]> = {
  "ratios-units": ["ratios-units"],
  algebra: ["algebra"],
  powers: ["powers"],
  graphs: ["graphs"],
  "triangles-vectors": ["geometry-trig", "vectors"],
};

/** 4 of 4 on a topic tests out, matching the module's own pass mark; 0–3 takes the module. */
export const TEST_OUT_AT = 4;

export type ModuleRecommendation = {
  moduleId: ModuleId;
  title: string;
  take: boolean;
  reason: string;
};

const REVIEW_TIPS: Record<DiagnosticTopic, string> = {
  "ratios-units": "Practice setting up a conversion so that the units cancel.",
  algebra: "Try rearranging a formula, then check your answer by substituting it back in.",
  powers: "Review how an exponent on a unit affects its conversion factor.",
  graphs: "Use two readings to find a slope and check what the intercept means.",
  "geometry-trig": "Label the sides of a right triangle and check your calculator’s angle setting.",
  vectors: "Split a force into components before you add it to another force.",
};

export function recommendModules(
  byTopic: Record<DiagnosticTopic, TopicScore>,
): ModuleRecommendation[] {
  return MODULE_ORDER.map((moduleId) => {
    const topics = MODULE_TOPICS[moduleId];
    const weak = topics.filter(
      (t) => (byTopic[t]?.correct ?? 0) < TEST_OUT_AT,
    );
    const take = weak.length > 0;
    return {
      moduleId,
      title: MODULE_TITLES[moduleId],
      take,
      reason: take
        ? weak.map((topic) => REVIEW_TIPS[topic]).join(" ")
        : "You answered every question on this material correctly.",
    };
  });
}
