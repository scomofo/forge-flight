import type { Lesson, Track } from "./types.ts";
import { triangleSidesIdea, angleUnitsIdea, vectorComponentsIdea, vectorResultantSections, TRIG_MEASUREMENT_NOTE } from "./trig-help.ts";

export const mathTrack: Track = {
  id: "math",
  index: "00",
  title: "Math",
  course: "Math Runway",
  lede: "Practice the math you’ll use in the workshop, from converting a drawing to inches to finding the force in a cable. The optional diagnostic can help you choose where to start.",
};

/**
 * Each Math Runway check takes 4 of 4 to pass. Other tracks default to
 * 3 of 4. Every lesson stays open regardless of the score.
 */
const RUNWAY_PASS_AT = 4;

export const mathLessons: Lesson[] = [
  {
    id: "ratios-units",
    track: "math",
    index: 1,
    title: "Ratios, units, and the factor-label method",
    minutes: 35,
    lede: "Convert measurements, check your answer against an estimate, and work out how a change in scale affects a model’s size and mass.",
    opening: { mode: "prose", heading: "Will the stock fit?" },
    readFlow: [
      { kind: "example", heading: "Reading a drawing and pricing a part" },
      { kind: "idea", idea: 0, label: "Conversion factors" },
      { kind: "aside", heading: "What if the unit is already on the bottom?", body: "At 60 km/h, the hour is in the denominator. Put hours on top of the next fraction so they cancel. Now 60 km/h × (1 h / 60 min) = 1 km/min. Multiply by (1000 m / 1 km) and (1 min / 60 s) to get about 16.7 m/s." },
      { kind: "idea", idea: 2, label: "Estimation" },
      { kind: "idea", idea: 1, label: "Scaling" },
      { kind: "move", heading: "Checking another conversion" },
    ],
    start:
      "The drawing calls for a 240 mm bar. The stock list gives lengths in inches. Is a 10 in piece long enough before cutting? || An inch is exactly 25.4 mm. Since the two lengths are equal, the fraction 1 in / 25.4 mm is worth one. Multiplying by it lets you change units and keep the same length. || Write 240 mm × (1 in / 25.4 mm). The millimetres cancel, leaving about 9.45 in. So 10 in is long enough, with about 0.55 in to spare.",
    use: "You need a measurement in a different unit. || Write the starting value with its unit. Arrange each conversion fraction so the unit you want to remove appears once above and once below the line. || Check the unit you have left. If you switched to a larger unit, like inches in place of millimetres, expect a smaller number.",
    example:
      "Convert 240 mm to inches. Then find the price of a 3.2 kg bracket at $4.10 per pound. Use 1 in = 25.4 mm and 1 kg ≈ 2.20462 lb. || The length is 240 mm × (1 in / 25.4 mm) ≈ 9.45 in. For the price, keep both conversions together. 3.2 kg × (2.20462 lb / 1 kg) × ($4.10 / 1 lb) ≈ $28.92. || The length rounds to 9.45 in to two decimal places. In the cost calculation, kilograms and pounds both cancel, leaving dollars. Round once at the end. For a rough budget, allow about $29.",
    ideas: [
      {
        heading: "Which way up does the fraction go?",
        body: "Check which units cancel before you multiply. If you flip the fraction here, you get 6096 mm²/in. That still describes a length, but the number 6096 is in mm²/in. Calling it 6096 inches would give you a very different bar.",
        formula: "240 mm × (1 in / 25.4 mm) ≈ 9.45 in",
        help: [
          {
            trigger: "Why do the units cancel?",
            title: "The factor-label method",
            intro: "Treat units like algebraic factors. A conversion factor is equal to 1, so it can change the label without changing the physical quantity.",
            sections: [
              {
                heading: "What the setup is doing",
                body: "In 240 mm × (1 in / 25.4 mm), millimetres appear once on top and once on the bottom, so they cancel. Inches are left as the answer unit.",
              },
              {
                heading: "Why the direction matters",
                body: "The unwanted unit must appear on the opposite side of the fraction from where it started. If mm remains after the multiplication, flip or rebuild the factor before calculating.",
              },
              {
                heading: "Quick check",
                items: [
                  "240 mm is about a quarter of a metre.",
                  "A metre is about 40 inches.",
                  "So an answer near 10 inches is plausible.",
                ],
              },
            ],
            caution: "Never strip the units off and convert only the number. The units are part of the error check.",
          },
        ],
      },
      {
        heading: "Scale every length by the same factor",
        body: "A 1:8 model glider has one eighth of the original wingspan. Its wing also measures one eighth as far from front to back. Together those changes give it 1/8 × 1/8 = 1/64 of the wing area. A full-size wing of 1.6 m² becomes 1.6/64 = 0.025 m². Scale the thickness too and the volume falls to 1/512. The mass follows the same ratio if the density stays the same.",
        formula: "lengths ×k ⇒ areas ×k² ⇒ volumes ×k³",
        formulaNote: "The symbol ⇒ means “implies.” If k is the factor for each length, an area gets two factors of k and a volume gets three.",
        help: [{ concept: "scaling-notation" }],
      },
      {
        heading: "Estimate before you calculate",
        body: "You can get close by rounding 25.4 mm to 25 mm. Ten inches would then be about 250 mm. That puts 240 mm just under 10 inches, so a result like 94.5 tells you to check the decimal point.",
      },
    ],
    bench: "units",
    prompt:
      "Convert 250 mm to inches, then 6 ft to metres. || Reverse the units for the second conversion. How does the factor for metres to feet compare with the factor for feet to metres?",
    note: "The bench converts lengths. Use 1 ft = 0.3048 m to check your second answer on paper.",
    checks: [
      {
        prompt: "What is 240 mm in inches, rounded to two decimal places?",
        options: ["9.45 in", "94.5 in", "0.945 in", "6100 in"],
        answer: 0,
        why: "240 ÷ 25.4 ≈ 9.45. A quarter of a metre is about 10 inches. If you got 94.5 or 0.945, check your decimal point. A result around 6100 means you multiplied by 25.4.",
      },
      {
        prompt: "Which setup correctly converts 5 ft to meters?",
        options: [
          "5 ft × (0.3048 m / 1 ft)",
          "5 ft × (1 ft / 0.3048 m)",
          "5 ft + 0.3048 m",
          "5 ft × (3.2808 ft / 1 m)",
        ],
        answer: 0,
        why: "Putting feet on the bottom gives 5 ft × (0.3048 m / 1 ft) = 1.524 m. Turning that fraction over leaves ft²/m, so you’d still have a conversion to do.",
      },
      {
        prompt: "A glider has a 4.0 m wingspan. How wide is the wing on a 1:8 scale model, tip to tip?",
        options: ["0.50 m", "0.25 m", "32 m", "2.0 m"],
        answer: 0,
        why: "Lengths scale by k = 1/8, so 4.0 / 8 = 0.50 m. The 1/64 and 1/512 factors apply to area and volume, not to lengths.",
      },
      {
        prompt: "If you double every dimension of a solid steel bracket, by what factor does its mass increase?",
        options: ["2", "4", "8", "16"],
        answer: 2,
        why: "With the same material, mass follows volume. Doubling every length multiplies volume by 2³ = 8, so the mass also goes up by a factor of 8.",
      },
    ],
    passAt: RUNWAY_PASS_AT,
  },
  {
    id: "algebra",
    track: "math",
    index: 2,
    title: "Algebra as a design tool",
    minutes: 40,
    lede: "Rearrange a formula to find a missing measurement. Check the answer by putting it back in the original equation.",
    opening: { mode: "prose", heading: "How much cross-sectional area do we need?" },
    readFlow: [
      { kind: "idea", idea: 0, label: "Equality" },
      { kind: "idea", idea: 1, label: "Order of operations" },
      { kind: "example", heading: "Finding the minimum area" },
      { kind: "idea", idea: 2, label: "Changing the load" },
      { kind: "move", heading: "Solving for a different quantity" },
    ],
    start:
      "A bar has to carry a pull of 12 kN. The allowable stress is 150 MPa. How much cross-sectional area does the bar need? || For a straight bar pulled along its centre, the average stress σ (sigma) is the force F divided by the cross-sectional area A. The formula is σ = F/A. || We want A. Multiply both sides by A to get σA = F. Then divide both sides by σ to get A = F/σ. Now we can put in the numbers.",
    use: "You know all but one quantity in a formula. || Circle the unknown. Undo the outermost operation first, applying the same change to both sides. Keep going until the unknown stands alone. || Substitute the numbers with their units. Put the result back in the original equation to see whether it gives the expected value.",
    example:
      "Find the area that puts the bar right at its 150 MPa limit. A kilonewton is 1000 N, so 12 kN is 12,000 N. One megapascal (MPa) is one newton per square millimetre. || A = F/σ = 12,000 N ÷ (150 N/mm²) = 80 mm². A rectangular bar 10 mm wide and 8 mm thick has exactly this area. || Check the stress. 12,000 N ÷ 80 mm² = 150 N/mm² = 150 MPa. A smaller area would exceed the limit. At 80 mm² there’s no extra margin in this calculation.",
    ideas: [
      {
        heading: "Treat both sides the same",
        body: "Both sides of an equation represent the same value. Add 7 to each side of x − 7 = 12 and you get x = 19. Try it in the original equation. Does 19 − 7 give you 12?",
        formula: "a = b  ⇒  a + c = b + c",
        help: [
          {
            trigger: "Why equality is preserved",
            title: "Addition property of equality",
            intro: "If two expressions are equal, adding the same amount to both sides keeps them equal. This is one of the basic rules that lets you solve equations.",
            sections: [
              {
                heading: "What the symbols mean",
                body: "a = b says the two sides have the same value. The ⇒ symbol means “implies”: if the statement on the left is true, the statement on the right must also be true.",
              },
              {
                heading: "Why it works",
                body: "Picture a balanced scale. If both pans weigh the same, adding the same 5 lb weight to each pan keeps the scale balanced. It only tips if you change one side and not the other.",
              },
              {
                heading: "Solve a simple equation",
                items: [
                  "x − 7 = 12",
                  "Add 7 to both sides: x − 7 + 7 = 12 + 7",
                  "Result: x = 19",
                ],
              },
              {
                heading: "Shop example",
                items: [
                  "A 3.25 in part needs a shim to sit flush with a 4.00 in surface.",
                  "3.25 + s = 4.00",
                  "Add −3.25 to both sides: s = 0.75 in",
                ],
              },
              {
                heading: "The larger rule",
                body: "Subtracting is adding a negative. There are matching equality rules for multiplying and dividing both sides by the same nonzero number.",
              },
            ],
            caution: "Division by zero is not allowed. And whatever operation you use, apply it to the entire left and right sides—not just the convenient-looking term.",
          },
        ],
      },
      {
        heading: "Undo the operations in reverse",
        body: "In y = kx² + c, you square x, multiply by k, then add c. To find x from y, work backwards. Subtract c, divide by k, then take the square root.",
        formula: "y = kx² + c  ⇒  x = ±√((y − c)/k)",
        formulaNote: "This assumes k is nonzero and (y − c)/k is at least zero. The ± sign gives both possible roots. For a length, choose the nonnegative value.",
        help: [
          {
            trigger: "Run a formula backward",
            title: "Rearranging a formula for the quantity you need",
            intro: "In design, you often know the result you need and have to solve backward for the missing input. The safe way is to isolate the unknown symbolically first, then substitute numbers.",
            sections: [
              {
                heading: "Core idea",
                body: "Stress is σ = F/A. If force F and area A are known, you can calculate stress. But if the load and allowable stress are known, the design question is reversed: what area A is required?",
              },
              {
                heading: "Step 1 — do the same thing to both sides",
                items: [
                  "Start with σ = F/A.",
                  "Multiply both sides by A: σA = F.",
                  "Divide both sides by σ: A = F/σ.",
                ],
              },
              {
                heading: "Step 2 — undo operations in reverse",
                body: "If the unknown is buried under several operations, remove the outer operations first. For y = kx² + c, subtract c, divide by k, then take the square root: x = ±√((y − c)/k).",
              },
              {
                heading: "Step 3 — put the numbers in last",
                body: "Keeping the symbols until the unknown is alone reduces repeated rounding and leaves you with a formula you can reuse for another load case.",
              },
              {
                heading: "Worked design example",
                items: [
                  "Required load: F = 12,000 N.",
                  "Allowable stress: σ = 150 MPa = 150 N/mm².",
                  "A = F/σ = 12,000 / 150 = 80 mm².",
                  "A 10 × 8 mm bar is exactly 80 mm², so it sits right at the limit. In a real design you would normally choose the next suitable size up to provide margin.",
                ],
              },
              {
                heading: "Check the answer",
                body: "Put 80 mm² back into the original formula: 12,000 N / 80 mm² = 150 N/mm² = 150 MPa. The original relationship is satisfied.",
              },
            ],
            caution: "Do not move a term across the equals sign by changing its sign as a memorized trick. Perform the actual inverse operation on both sides; that method still works when the equation gets more complicated.",
          },
        ],
      },
      {
        heading: "Put the numbers in last",
        body: "A = F/σ lets you predict what will happen if the design changes. Double the pull to 24 kN while keeping the same stress limit, and you’ll need twice the area, or 160 mm².",
        help: [
          {
            trigger: "Why symbols first?",
            title: "Why substitute numbers at the end",
            intro: "Solving symbolically keeps the reasoning visible and makes the result reusable.",
            sections: [
              {
                heading: "Less rounding",
                body: "If you substitute decimal values early, each intermediate step can introduce rounding. Keeping symbols until the last line usually means one numerical calculation and one final rounding step.",
              },
              {
                heading: "Reusable result",
                body: "A = F/σ is not just the answer to one problem. It is a design relationship you can reuse for any load and allowable stress.",
              },
              {
                heading: "Easier checking",
                body: "A symbolic result makes unit and dependency checks easier. From A = F/σ you can immediately see that more force requires more area and a higher allowable stress requires less area.",
              },
            ],
          },
        ],
      },
    ],
    bench: "rearrange",
    prompt:
      "Solve σ = F/A for A. Write the formula down before you select A on the bench. || Change the unknown to F. Then try the same approach with voltage (V = I · R) and density (ρ = m/V).",
    note: "The letter V means voltage in the electrical formula and volume in the density formula. Use the units beside each slider to tell them apart.",
    checks: [
      {
        prompt: "How do you solve F = ma for acceleration a?",
        options: ["F/m", "m/F", "F·m", "F − m"],
        answer: 0,
        why: "Divide both sides by the mass m. On the right, ma/m simplifies to a, leaving a = F/m.",
      },
      {
        prompt: "Given pressure P = F/A, which expression gives the force F?",
        options: ["P·A", "P/A", "A/P", "P + A"],
        answer: 0,
        why: "Multiply both sides by A to get F = P·A. The units confirm it because (N/m²) × m² = N.",
      },
      {
        prompt: "If y = 2x² and y = 72, what’s the positive value of x?",
        options: ["6", "36", "12", "−6"],
        answer: 0,
        why: "Divide 72 by 2 first to get x² = 36. Both 6 and −6 work, and the question asks for the positive root.",
      },
      {
        prompt: "Why substitute numbers only after the unknown stands alone?",
        options: [
          "The calculator requires it",
          "One rounding, a reusable formula, and a checkable result",
          "Symbols are harder to misread than digits",
          "It makes the final answer larger",
        ],
        answer: 1,
        why: "You can reuse A = F/σ for another load, check that it gives units of area, and wait until the end to round your result.",
      },
    ],
    passAt: RUNWAY_PASS_AT,
  },
  {
    id: "powers",
    track: "math",
    index: 3,
    title: "Powers and scientific notation",
    minutes: 30,
    lede: "Read scientific notation, convert squared and cubed units, and predict how a part’s size affects its mass.",
    opening: { mode: "steps", heading: "Why does a unit have an exponent?", labels: ["A bracket on the scale", "Powers of ten", "A fourth power"] },
    readFlow: [
      { kind: "idea", idea: 0, label: "Metric prefixes" },
      { kind: "idea", idea: 1, label: "Unit conversions" },
      { kind: "example", heading: "Estimating the mass of a bracket" },
      { kind: "idea", idea: 2, label: "Scale models" },
      { kind: "move", heading: "Converting a unit raised to a power" },
    ],
    start:
      "You’ve measured a small aluminum bracket in millimetres. Your material table lists density in kilograms per cubic metre. How many times do you need to convert from millimetres to metres to find the mass? || Once for each of the three lengths. A millimetre is 10⁻³ m, or 1/1000 of a metre. A cubic millimetre is (10⁻³)³ m³ = 10⁻⁹ m³. That’s one billionth of a cubic metre. || You’ll even see m⁴ in beam calculations. The second moment of area I describes cross-section geometry about an axis. It weights area (length²) by squared distance from that axis (length²). To convert I = 2.4 × 10⁻⁹ m⁴ to mm⁴, use (10³)⁴ = 10¹². That gives 2.4 × 10⁻⁹ × 10¹² = 2.4 × 10³ mm⁴, or 2400 mm⁴.",
    use: "You’re changing the units of an area, a volume, or another quantity with an exponent. || Write the conversion for one length. Raise the whole conversion factor to the unit’s power. Multiply the coefficients and add the exponents of ten. || Check which way the number changed. Expressing the same volume in smaller units should give a larger number.",
    example:
      "An aluminum bracket measures 80 × 50 × 6 mm. Estimate its mass. Given: ρ(aluminum) ≈ 2700 kg/m³ (typical, from material tables). ρ is the Greek letter rho and means density: mass per unit volume. This number is looked up, not calculated from the dimensions; you are not expected to memorize it. || Geometry gives the volume: V = 80 × 50 × 6 = 24,000 mm³ = 2.4 × 10⁴ mm³. Since 1 m = 10³ mm, 1 m³ = 10⁹ mm³, so V = 2.4 × 10⁻⁵ m³. The material supplies the density: ρ ≈ 2700 kg/m³. Now use mass = density × volume: m = ρV = (2700 kg/m³)(2.4 × 10⁻⁵ m³) = 0.0648 kg = 64.8 g ≈ 65 g. || The cubic metres cancel and kilograms remain. The dimensions gave us volume; the material table gave us density; their product gave us mass. 65 g is plausible for this small solid bracket. Use the actual alloy datasheet when a precise density matters.",
    exampleHelp: [{ concept: "material-density" }],
    ideas: [
      {
        heading: "Know the common prefixes",
        body: "Metric prefixes tell you how many powers of ten to use. Milli, micro, and nano mean 10⁻³, 10⁻⁶, and 10⁻⁹. Kilo, mega, and giga mean 10³, 10⁶, and 10⁹. To convert 150 MPa, start with 150 × 10⁶ Pa. Scientific notation needs one nonzero digit before the decimal point. Write 150 as 1.5 × 10², then combine the powers to get 1.5 × 10⁸ Pa, or 150,000,000 Pa.",
        formula: "1 GPa = 10⁹ Pa,   1 mm = 10⁻³ m",
        formulaNote: "Capital M means mega (one million). Lowercase m means milli in a prefix, but m alone is the unit metre. Read the complete unit.",
        help: [{ concept: "scientific-notation-normalize" }],
      },
      {
        heading: "When do you add exponents?",
        body: "Multiplying powers of ten adds their exponents. For the bracket, 2.4 × 10⁴ mm³ × (10⁻⁹ m³ / 1 mm³) gives 2.4 × 10⁻⁵ m³ because 4 + (−9) = −5. Dividing powers of ten works the other way. Subtract the exponent in the denominator.",
        formula: "(a × 10ᵐ)(b × 10ⁿ) = ab × 10ᵐ⁺ⁿ",
        help: [
          { concept: "powered-unit-conversion" },
          {
            trigger: "Why add the exponents?",
            title: "Multiplying powers of ten",
            intro: "Powers tell you how many factors of ten are present. When you multiply, you combine those factors, so the exponents add.",
            sections: [
              {
                heading: "Small example",
                body: "10³ × 10² means (10×10×10) × (10×10). That is five factors of ten: 10⁵.",
              },
              {
                heading: "With coefficients",
                body: "(3 × 10⁴)(2 × 10⁻³) = 6 × 10¹ = 60. Multiply the ordinary numbers, then add the exponents.",
              },
              {
                heading: "Units raised to powers",
                body: "If 1 m = 10³ mm, then 1 m⁴ = (10³)⁴ mm⁴ = 10¹² mm⁴. The unit's exponent applies to the conversion factor too.",
              },
            ],
            caution: "A very common mistake is changing m⁴ to mm⁴ but applying only one factor of 10³.",
          },
        ],
      },
      {
        heading: "Scaling changes area and volume faster",
        body: "If every length doubles, area goes up by 2² = 4 and volume by 2³ = 8. A geometrically similar part that is ten times larger in every direction has a thousand times the volume and, at the same density, a thousand times the mass.",
        formula: "L → kL  ⇒  A → k²A,  V → k³V",
        formulaNote: "Reading this line: → means “becomes” here; ⇒ means “implies.” L is length, A is area, V is volume, and k is the length scale factor. With k = 10, lengths grow 10×, area 100×, and volume 1000×. Mass also grows 1000× only if density stays the same.",
        help: [{ concept: "scaling-notation" }],
      },
    ],
    bench: "powers",
    prompt:
      "Predict the area, volume, and mass when every edge doubles. Set k = 2 to check. || Now set k = 0.5. Compare the smaller cube with the original 10 mm cube.",
    note: "Both cubes use the same density of 2.7 g/cm³. For this material, doubling the volume also doubles the mass.",
    checks: [
      {
        prompt: "2.4 × 10⁻⁹ m⁴ expressed in mm⁴ is…",
        options: ["2.4 × 10³ mm⁴", "2.4 × 10⁻⁶ mm⁴", "2.4 × 10⁻⁹ mm⁴", "2.4 × 10¹² mm⁴"],
        answer: 0,
        why: "1 m = 10³ mm, so 1 m⁴ = (10³)⁴ mm⁴ = 10¹² mm⁴ (3 × 4 = 12). Then 2.4 × 10⁻⁹ × 10¹² = 2.4 × 10³ mm⁴ = 2400 mm⁴ (−9 + 12 = 3). The 10¹² option drops the original 10⁻⁹; the 10⁻⁶ option uses the factor only once, −9 + 3 = −6; the unchanged 10⁻⁹ just relabels the number. A smaller unit should give a bigger number, but 10⁻⁶ also passes that rough check: the required factor is specifically 10¹².",
      },
      {
        prompt: "150 MPa in pascals is…",
        options: ["1.5 × 10⁸ Pa", "1.5 × 10⁵ Pa", "1.5 × 10⁶ Pa", "1.5 × 10¹¹ Pa"],
        answer: 0,
        why: "Mega supplies 10⁶: 150 MPa = 150 × 10⁶ Pa. Rewrite 150 = 1.5 × 10², then add exponents: (1.5 × 10²) × 10⁶ = 1.5 × 10⁸ Pa. The extra 10² comes from rewriting 150. Check: 150 million is 150,000,000 Pa. This given stress does not specify any particular alloy’s yield strength.",
      },
      {
        prompt: "Every dimension of a part triples. Its volume changes by…",
        options: ["3×", "6×", "9×", "27×"],
        answer: 3,
        why: "k³ = 27. Lengths ×3, areas ×9, volumes ×27 — the exponent matches the dimension of the thing being measured.",
      },
      {
        prompt: "(3 × 10⁴) × (2 × 10⁻³) equals…",
        options: ["6 × 10¹", "6 × 10⁷", "5 × 10¹", "6 × 10⁻¹²"],
        answer: 0,
        why: "Multiply the digits (3×2 = 6), add the exponents (4 + (−3) = 1). 6 × 10¹ = 60.",
      },
    ],
    passAt: RUNWAY_PASS_AT,
  },
  {
    id: "graphs",
    track: "math",
    index: 4,
    title: "Graphs and proportional reasoning",
    minutes: 35,
    lede: "Use two sensor readings to find a slope and an intercept. Test whether a relationship is directly proportional, inversely proportional, or neither.",
    opening: { mode: "prose", heading: "What does the sensor reading mean?" },
    readFlow: [
      { kind: "example", heading: "From millivolts to kilograms" },
      { kind: "idea", idea: 0, label: "Reading the axes" },
      { kind: "idea", idea: 1, label: "Comparing measurements" },
      { kind: "idea", idea: 2, label: "Calibration check" },
      { kind: "move", heading: "Fitting a line to your own readings" },
    ],
    start:
      "A load cell is a sensor that turns a force into an electrical signal. A 10 kg mass gives a reading of 2.1 millivolts (mV). With 50 kg the reading rises to 10.5 mV. How could we use the sensor to measure an unknown mass? || Put mass on the horizontal axis and voltage on the vertical axis. If we assume a straight line between the readings, its slope tells us how much voltage each extra kilogram adds. || The line’s intercept is the voltage it predicts with nothing on the sensor. Together, the slope m and intercept b give the equation y = mx + b.",
    use: "The measurements look close to a straight line. || Choose two points with different x values. Calculate the slope m = Δy/Δx. Use either point to find b = y − mx. || Test your equation on a fresh measurement. Compare the difference with the precision of the instrument and look for a pattern across several readings.",
    example:
      "Use the readings (10 kg, 2.1 mV) and (50 kg, 10.5 mV). What mass gives 6.93 mV? || The voltage rises by 8.4 mV as the mass increases by 40 kg. The slope is 8.4/40 = 0.21 mV/kg. At 10 kg, b = 2.1 − 0.21 × 10 = 0 mV. Divide the new reading by the slope to get 6.93 mV ÷ (0.21 mV/kg) = 33 kg. || The answer falls between 10 and 50 kg. Using a line between known points is called interpolation. Predicting what happens outside that range, even at zero load, takes another check.",
    exampleHelp: [
      {
            "trigger": "Where did 50 − 10 come from?",
            "title": "Rise and run use the same two readings",
            "intro": "Those numbers are the loads you calibrated at: 10 kg and 50 kg. They are not extra constants.",
            "sections": [
                  {
                        "heading": "Keep each point together",
                        "items": [
                              "First point: (10 kg, 2.1 mV). Second point: (50 kg, 10.5 mV).",
                              "Rise = second voltage − first voltage = 10.5 − 2.1 = 8.4 mV.",
                              "Run = second load − first load = 50 − 10 = 40 kg.",
                              "Slope = 8.4 mV ÷ 40 kg = 0.21 mV/kg."
                        ]
                  },
                  {
                        "heading": "What that means",
                        "body": "Each extra kilogram raises the reading by 0.21 mV in this fitted model. The 40 kg is the horizontal gap between the points, not the final load."
                  },
                  {
                        "heading": "Reverse both, not just one",
                        "body": "(2.1 − 10.5)/(10 − 50) = (−8.4)/(−40) = 0.21. Reversing just one subtraction changes the sign incorrectly."
                  }
            ]
      },
      {
            "trigger": "Why does b become zero?",
            "title": "Find the voltage left at zero load",
            "intro": "b is the intercept: the voltage the fitted line predicts when the load is zero. Use a known reading to find it; do not guess it.",
            "sections": [
                  {
                        "heading": "Substitute the 10 kg point",
                        "items": [
                              "Start with V = mW + b.",
                              "We know V = 2.1 mV, m = 0.21 mV/kg and W = 10 kg.",
                              "2.1 = 0.21 × 10 + b.",
                              "0.21 × 10 = 2.1, so 2.1 = 2.1 + b.",
                              "Subtract 2.1 from both sides: b = 2.1 − 2.1 = 0 mV."
                        ]
                  },
                  {
                        "heading": "Check with the other point",
                        "body": "b = 10.5 − 0.21 × 50 = 0 mV too. Both calibration readings give the same intercept."
                  },
                  {
                        "heading": "Why the +b disappears",
                        "body": "Adding zero changes nothing, so V = 0.21W + 0 becomes V = 0.21W. The fitted relationship is directly proportional for this example."
                  }
            ],
            "caution": "Real sensors can have zero-load offsets. These two readings give b = 0; they do not prove zero output or linear behavior at every load."
      }
],
    ideas: [
      {
        heading: "Slope tells you the rate of change",
        body: "The units of slope are y-units per x-unit. Here that is millivolts per kilogram, so a slope of 0.21 mV/kg means each additional kilogram changes the signal by 0.21 mV. A negative slope simply means y decreases as x increases.",
        formula: "m = Δy/Δx,   y = mx + b",
        formulaNote: "Δ means change. Here x is load W (kg) and y is voltage V (mV): rise = (10.5 − 2.1) mV and run = (50 − 10) kg. The 10 and 50 are supplied calibration loads. b = V − mW is the voltage left over after subtracting the load-dependent part.",
        help: [
          {
            trigger: "Slope and intercept?",
            title: "Reading y = mx + b",
            intro: "The equation describes a straight line. m tells you how fast y changes as x changes, and b tells you the y-value when x is zero.",
            sections: [
              {
                heading: "Slope m",
                body: "m = Δy/Δx is rise over run. Its units are y-units per x-unit, such as millivolts per kilogram.",
              },
              {
                heading: "Intercept b",
                body: "b is where the line crosses the y-axis. In a sensor calibration, a nonzero intercept can represent an offset that exists even when the true input is zero.",
              },
              {
                heading: "Example",
                items: [
                  "Points (0, 3) and (4, 11)",
                  "m = (11 − 3)/(4 − 0) = 2",
                  "Because x = 0 gives y = 3, b = 3",
                  "The line is y = 2x + 3",
                ],
              },
            ],
            caution: "Two points always define a line; they do not prove the real system is linear. Check additional data when that assumption matters.",
          },
        ],
      },
      {
        heading: "Direct versus inverse",
        body: "Ask what stays the same. In a direct proportion, the ratio y/x stays constant. In an inverse proportion, the product x × y stays constant. Both involve a constant k, but they describe different patterns.",
        formula: "direct: y = kx, constant y/x   ·   inverse: y = k/x, constant x × y",
        formulaNote: "The examples below use positive quantities and k > 0. Do not divide by x = 0. A straight line with a nonzero intercept is not a direct proportion.",
        sections: [
        {
                "heading": "Direct proportion: keep the ratio constant",
                "body": "For y = kx, doubling x doubles y. The line passes through the origin (0, 0), and y/x stays at k for nonzero x. For an ideal spring, F = kx. Here k = 5 N/mm is the supplied spring stiffness, and x is extension from the unloaded length. Use this model only within its linear range.",
                "table": {
                        "caption": "Ideal spring: supplied k = 5 N/mm",
                        "columns": [
                                "Stretch x (mm)",
                                "Force F (N)",
                                "F/x (N/mm)"
                        ],
                        "rows": [
                                [
                                        "2",
                                        "10",
                                        "5"
                                ],
                                [
                                        "4",
                                        "20",
                                        "5"
                                ],
                                [
                                        "8",
                                        "40",
                                        "5"
                                ]
                        ]
                }
        },
        {
                "heading": "Inverse proportion: keep the product constant",
                "body": "For y = k/x, doubling x halves y; x × y stays at k. Our example is a fixed 12 kJ job with constant useful power and no losses. Time = work/power, and 1 kW = 1 kJ/s, so kJ ÷ kW gives seconds. For positive x and k, the curve falls and flattens, approaching—but never reaching—either axis.",
                "table": {
                        "caption": "Fixed work: supplied 12 kJ",
                        "columns": [
                                "Power P (kW)",
                                "Time t (s)",
                                "P × t (kJ)"
                        ],
                        "rows": [
                                [
                                        "2",
                                        "6",
                                        "12"
                                ],
                                [
                                        "4",
                                        "3",
                                        "12"
                                ],
                                [
                                        "6",
                                        "2",
                                        "12"
                                ]
                        ]
                }
        },
        {
                "heading": "The trap: linear does not always mean proportional",
                "body": "The line y = 2x + 3 has a constant slope, but its +3 offset stays put when x doubles. The ratios below change, so it is linear but not a direct proportion. Our fitted load-cell line V = 0.21W is a direct proportion because its intercept is zero: V/W = 0.21 mV/kg for nonzero W.",
                "table": {
                        "caption": "An offset line: y = 2x + 3",
                        "columns": [
                                "x",
                                "y",
                                "y/x"
                        ],
                        "rows": [
                                [
                                        "1",
                                        "5",
                                        "5"
                                ],
                                [
                                        "2",
                                        "7",
                                        "3.5"
                                ],
                                [
                                        "4",
                                        "11",
                                        "2.75"
                                ]
                        ]
                }
        },
        {
                "heading": "Check the shape, then the numbers",
                "items": [
                        "Plot the data. A straight line through the origin suggests direct proportion; check whether y/x is constant for nonzero x.",
                        "A falling curve is only a clue. Check x × y: not every decreasing relationship is inverse.",
                        "For y = k/x, plotting y against 1/x gives a straight line through the origin with slope k. x cannot be zero.",
                        "Real readings scatter. Compare differences against measurement uncertainty and use extra points. A line fitted to a curve can be misleading within the measured range as well as beyond it."
                ]
        }
],
        help: [{ trigger: "How does this show up at a drill press?", title: "Same cutting speed, different drill diameter", intro: "Keep the surface cutting speed fixed and a larger drill must turn more slowly.", sections: [{ heading: "Where the factor comes from", body: "RPM = 12 × SFM/(π × D) ≈ 3.82 × SFM/D when D is in inches and SFM is surface feet per minute. The 12 converts feet to inches, πD is the circumference, and 3.82 is the rounded 12/π—not a material property." }, { heading: "Use the supplied practice speed", items: ["At a given 100 SFM and D = 0.5 in: RPM ≈ 3.82 × 100/0.5 = 764.", "At the same 100 SFM and D = 1 in: RPM ≈ 382.", "Doubling diameter halves RPM because RPM × D stays constant at this cutting speed."] }], caution: "100 SFM is an exercise input, not a recommended speed for every drill or material. Use the tool maker’s guidance for an actual cut." }],
      },
      {
        heading: "Test the line with a fresh reading",
        body: "A residual is the measured value minus the value your line predicts. At 30 kg the line predicts 0.21 × 30 = 6.30 mV. If the sensor reads 6.34 mV, the residual is +0.04 mV. A single difference could come from measurement noise. If the residuals trace a curve over several loads, a straight line may miss part of the sensor’s response.",
      },
    ],
    bench: "slope",
    prompt:
      "Match the dashed line by adjusting the slope and intercept. || Classify each set of three points as direct, inverse, or neither. Check both the ratio and the product.",
    note: "The bench uses an exact line. The practice sets let you test what stays constant as x changes.",
    checks: [
      {
        prompt: "What’s the slope of the line through (0, 3) and (4, 11)?",
        options: ["2", "3", "8", "1/2"],
        answer: 0,
        why: "(11 − 3)/(4 − 0) = 8/4 = 2. Rise 8 over run 4.",
      },
      {
        prompt: "A load cell follows V = 0.21·W, with V in millivolts and W in kilograms. What mass gives a reading of 6.93 mV?",
        options: ["33 kg", "3.3 kg", "330 kg", "0.21 kg"],
        answer: 0,
        why: "W = V/m = 6.93/0.21 = 33. The units work: mV ÷ (mV/kg) = kg.",
      },
      {
        prompt: "If you double the useful power, how long does the same amount of work take?",
        options: ["half the time", "twice the time", "the same time", "four times the time"],
        answer: 0,
        why: "Time equals work divided by power. For the same job, doubling the power halves the time.",
      },
      {
        prompt: "The fitted calibration line has an intercept of zero. What does the line predict?",
        options: [
          "No load gives no signal",
          "The cell is broken",
          "The slope must be zero",
          "Calibration was unnecessary",
        ],
        answer: 0,
        why: "b is the zero-load reading predicted by this fitted line. These example readings give b = 0, so the model predicts no signal at zero load. A real sensor can have an offset; test zero load and additional points rather than treating b = 0 as proof of linearity.",
      },
    ],
    passAt: RUNWAY_PASS_AT,
  },
  {
    id: "triangles-vectors",
    track: "math",
    index: 5,
    title: "Geometry, triangles, and vectors",
    minutes: 45,
    lede: "Split a force into horizontal and vertical components, convert between degrees and radians, and find the combined pull of two cables.",
    opening: { mode: "prose", heading: "How much of the pull lifts the bracket?" },
    readFlow: [
      { kind: "idea", idea: 0, label: "Name the sides" },
      { kind: "idea", idea: 1, label: "Choose the angle unit" },
      { kind: "example", heading: "Resolve the cable force" },
      { kind: "idea", idea: 2, label: "Combine the pulls" },
      { kind: "move", heading: "When to use it" },
    ],
    start:
      "A cable pulls on a bracket with 500 newtons (N) of force at 35° above horizontal. How much of that pull acts upward, and how much acts to the right? || Draw an arrow along the cable. Drop a vertical line from its tip to the horizontal line through its base. The two short sides of the right triangle now show the horizontal and vertical parts of the pull. || The force has both a size and a direction. That makes it a vector. We call the two parts its components, and we can use sine and cosine to find them.",
    use: "You need to combine forces, velocities, or displacements that point in different directions. || Choose positive directions for x and y. For a vector at angle θ measured counterclockwise from positive x, multiply its magnitude by cos θ for x and by sin θ for y. Add the signed components on each axis. || For one vector, √(Fx² + Fy²) should recover its original magnitude. For several forces, √(Rx² + Ry²) gives the size of their combined pull.",
    example:
      "Split a 500 N pull at 35° above horizontal into its rightward and upward components. Set the calculator to degrees. || The horizontal side is adjacent to 35°, so Fx = 500 N × cos 35° ≈ 410 N. The vertical side is opposite the angle, so Fy = 500 N × sin 35° ≈ 287 N. || Because 35° is less than 45°, the horizontal pull should be larger. It is. The rounded components also give √(410² + 287²) ≈ 500 N, close to the original pull.",
    exampleHelp: [{ concept: "angle-measurement" }],
    ideas: [
      triangleSidesIdea,
      angleUnitsIdea,
      vectorComponentsIdea,
    ],
    bench: "trig",
    prompt:
      "Set the cable angle to 35° and read both components. || Predict which component will reach zero at 0° and which will reach zero at 90°. Check both ends of the slider.",
    note: TRIG_MEASUREMENT_NOTE,
    checks: [
      {
        prompt: "sin 30° equals…",
        options: ["0.5", "√3/2 ≈ 0.866", "1", "0"],
        answer: 0,
        why: "The side opposite 30° in a right triangle is half the length of the hypotenuse. Dividing the two lengths gives sin 30° = 0.5.",
      },
      {
        prompt: "The cable's horizontal component (500 N at 35°) is…",
        options: ["500·cos 35° ≈ 410 N", "500·sin 35° ≈ 287 N", "500·tan 35° ≈ 350 N", "500 N"],
        answer: 0,
        why: "The angle is measured from the horizontal, so the horizontal side is adjacent to 35°. Multiply the full force by cos 35° to get about 410 N.",
      },
      {
        prompt: "180° expressed in radians is…",
        options: ["π", "2π", "π/2", "360"],
        answer: 0,
        why: "π rad = 180° by definition. 2π is the full circle.",
      },
      {
        prompt:
          "Two cables pull a stand across a workshop floor. Viewed from above, the first pulls 500 N along a line on the floor. The second pulls 300 N at 60° to that line. What is the combined pull?",
        options: [
          "700 N at 21.8° to the floor line",
          "800 N at 30° to the floor line",
          "583 N at 31.0° to the floor line",
          "774 N at 11.2° to the floor line",
        ],
        answer: 0,
        why: "Resolve both pulls along the same axes. The totals are Rx = 650 N to the right and Ry ≈ 260 N up on the diagram. Those are the perpendicular legs of the resultant triangle, giving about 700 N at 21.8° to the floor reference line. Here is where each total and the angle come from.",
        feedbackSections: vectorResultantSections,
        help: [{ concept: "atan2-direction" }],
      },
    ],
    passAt: RUNWAY_PASS_AT,
  },
];
