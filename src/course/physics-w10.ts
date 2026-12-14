import type { Lesson } from "./types.ts";

/**
 * Physics 101, Week 10. The twelve-question review in Try has its own
 * score and correction requirements. Each lesson also has a four-question
 * check. Neither activity limits access to the rest of the course.
 */
export const physicsW10Lessons: Lesson[] = [
  {
    id: "synthmethod",
    track: "physics",
    index: 28,
    title: "The synthesis method",
    minutes: 40,
    lede: "A 20 m drop takes longer than you predicted. How can you tell whether to check the timing, the calculation or the assumptions?",
    opening: { mode: "prose", heading: "Write the assumptions before the equations" },
    readFlow: [
      { kind: "idea", idea: 0, label: "Ledger" },
      { kind: "idea", idea: 2, label: "Limit checks" },
      { kind: "example", heading: "When measurement disagrees" },
      { kind: "idea", idea: 1, label: "Model handoffs" },
      { kind: "move", heading: "What to check when results disagree" },
    ],
    start:
      "Imagine a crate falling from rest. You predict a fall time of 2.02 seconds, but the timer reads 2.3 seconds. What would you want to know before you tried to explain the difference? || Start with the conditions you used to get 2.02 seconds. Did the crate start from rest? Did you measure the height from its lowest edge? Did your calculation include air resistance? || Keep a short record of those choices. You’ll use it to decide what to measure next.",
    use: "Use this method when a calculation depends on several assumptions or when a measurement surprises you. || Write down the inputs, their units and how you got them. Check the arithmetic and try a simple case where you already know the answer. Then vary one uncertain input at a time. || Which changes move the prediction closer to the measurement? Decide what evidence would help you tell the possible explanations apart.",
    example:
      "A crate drops 20 m from rest. Use g = 9.81 m/s² and ignore air resistance. How long should the fall take, and what can you infer if the timer reads 2.3 s? || With constant acceleration, h = ½gt², so t = √(2h/g) = √(40 m ÷ 9.81 m/s²) ≈ 2.02 s. The units under the square root are s². As h approaches zero, so does the time. At a fixed height, the time grows without bound as g approaches zero. || The recorded fall took about 0.28 s longer. Air resistance could slow the crate, but a delay between starting the timer and releasing the crate could also explain a longer reading. Check the height and compare the release and impact times on video before drawing a conclusion.",
    ideas: [
      {
        heading: "Keep a record of your assumptions",
        body: "An assumption ledger records what you measured, what you calculated and what you took for granted. For each assumption, ask how the result would change if it were wrong. For instance, ignoring drag makes a falling object reach the ground sooner in your model than it would in air.",
      },
      {
        heading: "Connect one calculation to the next",
        body: "A result from one model often becomes an input to another. Suppose an energy calculation gives you a speed in m/s. You can use that speed in a drag calculation once you’ve checked that it’s the speed relative to the air. A ground speed has the same units, but a headwind makes the two speeds different.",
      },
      {
        heading: "Try a case with a known answer",
        body: "A limiting case gives you a quick way to spot a mistake. Imagine flattening a frictionless ramp until it’s level. The acceleration along the ramp should fall to zero. If your formula gives g instead, check how you resolved the weight. Passing this test is useful evidence, but the formula could still be wrong elsewhere.",
      },
    ],
    bench: "synthledger",
    prompt:
      "Choose Glider range. For each entry, mark whether you assumed, derived or measured it. Explain what would change if the entry were wrong and give a simple case you can check. || Pick the assumption you’d test first and explain what you’d measure.",
    note: "This browser saves your ledger. When you revisit it, look for entries you can replace with measurements.",
    checks: [
      {
        prompt: "Before you choose a model for a new problem, what should you write down?",
        options: [
          "The assumption ledger",
          "The governing equation",
          "The numerical answer",
          "The unit conversion",
        ],
        answer: 0,
        why: "An assumption ledger helps you decide which equations fit the situation. For example, starting from rest lets you drop the initial velocity term from a displacement equation.",
      },
      {
        prompt: "A formula matches one measurement but tends to infinity as θ approaches zero, where you expect a finite answer. What should you do?",
        options: [
          "Distrust the formula — limits test the model's shape, not its arithmetic",
          "Use it anyway — the nominal point is what matters",
          "Add a fudge factor at small θ",
          "Recompute with more precision",
        ],
        answer: 0,
        why: "The formula fails a check where you know what should happen. Look for a mistake in the derivation or a limit on where the model applies. More decimal places won’t resolve that problem.",
      },
      {
        prompt: "You checked your units and arithmetic. The predicted glide range is 261 m and the measured range is 210 m. What would you check next?",
        options: [
          "Interrogate the assumption ledger — especially 'no wind' and the drag estimate",
          "Recheck the arithmetic",
          "Fly it again and average the two flights",
          "Declare the model useless",
        ],
        answer: 0,
        why: "A headwind or extra drag could shorten the glide. Check the wind record and compare the assumed drag with evidence from the flight. One distance alone can’t tell you which explanation fits.",
      },
      {
        prompt: "For a result to pass from one model to another, the handoff must…",
        options: [
          "Be statable in a sentence, with a unit check at the joint",
          "Use the same symbols throughout",
          "Be re-derived from first principles each time",
          "Skip the intermediate units to save time",
        ],
        answer: 0,
        why: "State what the quantity means and check its units. For example, a speed in m/s is only suitable for the lift equation if it’s measured relative to the air.",
      },
    ],
  },
  {
    id: "towlaunch",
    track: "physics",
    index: 29,
    title: "Tow launch, worked end to end",
    minutes: 45,
    lede: "A glider leaves the tow line 30 m above the ground. Estimate how far it will travel and see why a small change in drag matters.",
    opening: { mode: "prose", heading: "One system, several models" },
    readFlow: [
      { kind: "move", heading: "From release to landing" },
      { kind: "idea", idea: 0, label: "Release energy" },
      { kind: "idea", idea: 1, label: "Force balance" },
      { kind: "idea", idea: 2, label: "Aerodynamic performance" },
      { kind: "example", heading: "Reference glider, end to end" },
    ],
    start:
      "At release, the glider is moving at 8 m/s. The speed you’ll calculate for a steady glide is closer to 10.5 m/s. Where does the extra speed come from? || The glider can gain speed as it descends. Some of its gravitational potential energy becomes kinetic energy, and some goes into the surrounding air. || First estimate the range as if the steady glide began immediately. Then check how much height the glider might lose while it speeds up.",
    use: "Use this estimate for an unpowered glider descending steadily through still air. || Find the energy at release. Use the wing dimensions and angle of attack to calculate the lift and drag coefficients. Their ratio gives the horizontal distance per metre of height lost. Multiply by the available height. || Compare the release speed with the speed needed for steady flight. If they differ, the glider will spend some time changing speed before this estimate applies.",
    example:
      "The 0.10 kg glider has a rectangular wing 500 mm across with a 90 mm chord. It leaves the tow line at 8 m/s, 30 m above the landing area. Estimate the still-air range at a 4° angle of attack. || Wing area S = 0.50 × 0.09 = 0.045 m² and aspect ratio AR = 0.50/0.09 ≈ 5.56. The lift slope 2π·AR/(AR + 2) is 4.62 per radian. At 4° (0.0698 rad), CL ≈ 0.323. Using cd0 = 0.030 and e = 0.85 gives CD ≈ 0.030 + 0.0070 = 0.0370. Keep the unrounded values to get L/D ≈ 8.71. That gives a glide angle of arctan(1/8.71) ≈ 6.5° and a range of 30 × 8.71 ≈ 261 m. The neutral point is 15 mm behind the centre of gravity, giving a static margin of (135 − 120)/90 ≈ 16.7% of the chord. || Change only cd0 by ±30%. At 0.021 the estimate rises to 345 m, and at 0.039 it falls to 210 m. This range shows how sensitive the result is to one input. It leaves out wind and the transition to steady flight. Even without drag, speeding up from 8 to 10.5 m/s would take (10.5² − 8²)/(2 × 9.81) ≈ 2.4 m of height.",
    ideas: [
      {
        heading: "Find the energy at release",
        body: "At release the glider has ½ × 0.10 × 8² = 3.2 J of kinetic energy. Its height adds 0.10 × 9.81 × 30 ≈ 29.4 J of potential energy relative to the ground. If the tow starts from rest at ground level and we neglect losses, the tow line supplies their sum, 32.6 J.",
        formula: "W_tow = ½mv² + mgh ≈ 32.6 J",
      },
      {
        heading: "Balance the forces in a steady glide",
        body: "Weight W = mg = 0.981 N points down. Resolve it along and across the glide path, which slopes down at angle γ. Drag D balances W·sin γ and lift L balances W·cos γ. At 6.5°, that’s about 0.112 N of drag and 0.975 N of lift. For a shallow glide, using L ≈ W gives a simple speed estimate. For air density ρ = 1.225 kg/m³, wing area S = 0.045 m² and lift coefficient CL ≈ 0.323, the estimated trim speed is v ≈ √(2W/(ρSCL)) ≈ 10.5 m/s.",
        formula: "tan γ = D/L = 1/(L/D)",
      },
      {
        heading: "How drag affects range",
        body: "A drag polar relates the drag coefficient CD to the lift coefficient CL. Here cd0 estimates parasite drag and the second term represents induced drag. AR is the wing’s aspect ratio and e is its span efficiency. The ratio CL/CD equals L/D. In this model, L/D peaks when the two drag terms are equal. At CL ≈ 0.67, the best L/D is about 11.1, or roughly 330 m from 30 m in a steady glide.",
        formula: "CD = cd0 + CL²/(π·AR·e)",
      },
    ],
    bench: "gliderlab",
    prompt:
      "Predict the trim speed, static margin and glide range from 30 m, then lock your predictions. || Compare each prediction with the model. Choose one assumption and explain how changing it could affect the result.",
    note: "Measure both positions from the nose. The neutral point is 135 mm back and the centre of gravity is 120 mm back. Divide the difference by the 90 mm chord, then express the result as a percentage.",
    checks: [
      {
        prompt: "At a given lift coefficient, what can you find from the drag polar?",
        options: [
          "L/D — how far each meter of altitude buys",
          "The release speed",
          "The tow line's work",
          "The flight-path angle, directly",
        ],
        answer: 0,
        why: "The polar gives CD for a chosen CL. Their ratio CL/CD gives L/D. In still air, that’s how many metres the glider travels horizontally for each metre it descends in a steady glide.",
      },
      {
        prompt: "Which approximation does this lab use to estimate trim speed in a shallow glide?",
        options: [
          "Lift equal to weight in the lift equation",
          "Thrust equal to drag",
          "Kinetic energy equal to potential energy",
          "The static margin to 10%",
        ],
        answer: 0,
        why: "In a shallow glide, L = W·cos γ is close to W. Setting ½ρv²SCL ≈ W gives v ≈ √(2W/(ρSCL)). The lab assumes the angle of attack and leaves out pitching moments.",
      },
      {
        prompt: "In this simplified model, how does a glider released below trim speed gain the speed it needs?",
        options: [
          "Trades altitude for speed until it reaches trim",
          "Stalls immediately",
          "Holds 8 m/s all the way down",
          "Climbs back to release altitude",
        ],
        answer: 0,
        why: "As the glider descends, potential energy can become kinetic energy. The ideal estimate is a drop of about 2.4 m. Predicting how the glider actually settles into a steady glide would require a model of the transition.",
      },
      {
        prompt: "Why report a range of roughly 210–345 m when the calculation gives 261.4 m?",
        options: [
          "The parasite-drag estimate owns the error budget",
          "The arithmetic only deserves two digits",
          "Glide range is always approximate",
          "The wind is unknown",
        ],
        answer: 0,
        why: "Varying only the estimated parasite-drag coefficient from 0.021 to 0.039 changes the range from about 345 m to 210 m. Extra decimal places would hide how much that estimate matters.",
      },
    ],
  },
  {
    id: "masterycheck",
    track: "physics",
    index: 30,
    title: "The mastery check",
    minutes: 60,
    lede: "Use the 12-question Physics 101 review to find out which problems you can solve without notes and where you’d like more practice.",
    opening: { mode: "steps", heading: "Two activities, two scores", labels: ["Try · Physics review", "Scoring and corrections", "Check · Lesson quiz"] },
    readFlow: [
      { kind: "move", heading: "How to take the review" },
      { kind: "idea", idea: 0, label: "Reasoning" },
      { kind: "idea", idea: 1, label: "Topics" },
      { kind: "idea", idea: 2, label: "Corrections" },
      { kind: "example", heading: "What a useful correction looks like" },
    ],
    start:
      "Open Try for 12 questions covering Physics 101. Work through them in one sitting without notes. You can sketch diagrams and work out equations on paper. || Aim for at least 70%, which takes 9 correct answers out of 12. To finish the review, also file a written correction for each conservation or free-body diagram (FBD) question you miss. || Check has four questions about how the review works. Three correct answers pass the lesson quiz. The two scores are separate, and you can open Materials 101 at any time.",
    use: "Try the review after you’ve worked through the physics lessons. Give yourself enough time to solve all 12 problems. || For each question, sketch the situation and decide which forces or energy transfers matter. After you score the review, compare each missed answer with the explanation. Write and file the required corrections. || Check your score and the number of corrections filed. A score below 9 out of 12 means you’ll need another attempt to meet the target. If you’ve met the score target, you can finish by filing any outstanding corrections.",
    example:
      "On a frictionless 30° incline, you chose a = g·cos30°. What would you write in your correction? || “I used the component of weight pressing into the slope. The normal force balances that component. Along the slope, the remaining force is mg·sin30°, so ma = mg·sin30° and a = 9.81 × 0.5 ≈ 4.9 m/s² downhill.” || “I picked cosine before drawing the axes. Next time I’ll sketch the forces and check a level surface. At 0°, the downhill acceleration should be zero.”",
    ideas: [
      {
        heading: "Work from a sketch",
        body: "A quick drawing can help you recover an equation. For a pulley problem, draw the forces on each mass separately. Give each mass a positive direction, then write its force balance. Look for the tension that appears in both equations.",
      },
      {
        heading: "What the review covers",
        body: "Four questions cover conservation laws, four cover free-body diagrams and four draw on other topics. These skills come together in a glider problem. Energy tells you how much speed a loss of height can provide. A force diagram tells you whether the glider can maintain that speed.",
      },
      {
        heading: "Write a correction you can use again",
        body: "Start with the step where your reasoning changed course. Show the calculation or diagram that fixes it. Finish with one specific check you can repeat on a new problem. You can use the same approach for any missed question, even when a written correction is optional.",
      },
    ],
    bench: "mastery",
    prompt:
      "Open the 12-question review and answer without notes. || Check your results. For each missed conservation or free-body diagram question, write a correction and select File correction.",
    note: "This browser saves your answers, drafts and filed corrections. The review records whether you filed a correction. Use the explanation to check your reasoning.",
    checks: [
      {
        prompt: "When is the 12-question Physics review complete?",
        options: [
          "Score ≥ 70% AND all missed conservation/FBD items have filed corrections",
          "Score ≥ 70%",
          "All twelve questions correct",
          "Corrections filed for every missed item",
        ],
        answer: 0,
        why: "You need both the score and the required corrections. For example, 11 out of 12 meets the score target. If the missed question was about conservation, you still need to file its correction.",
      },
      {
        prompt: "How many questions must you answer correctly to meet the 70% target on a 12-question review?",
        options: ["9 correct", "8 correct", "7 correct", "10 correct"],
        answer: 0,
        why: "Eight correct answers give 66.7%. Nine give 75%, the first whole-question score at or above 70%.",
      },
      {
        prompt: "What’s the aim of working without notes?",
        options: [
          "Derive what you need; recall is not the skill under test",
          "Write nothing down at all",
          "Memorize every formula beforehand",
          "Answer from instinct without checking",
        ],
        answer: 0,
        why: "You can draw diagrams and work out equations on paper. For example, use the area under a velocity–time graph to find displacement.",
      },
      {
        prompt: "What makes a correction useful on the next problem?",
        options: [
          "Names the error, re-derives the answer, and identifies the failed instinct",
          "States the correct answer",
          "Explains why the question was tricky",
          "Promises to study harder",
        ],
        answer: 0,
        why: "Explain where you went wrong and show the corrected reasoning. A specific check, such as testing a level ramp, helps you catch the same mistake next time.",
      },
    ],
  },
];
