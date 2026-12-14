import type { Lesson } from "./types.ts";
import { pendulumUnitSections } from "./pendulum-help.ts";

/**
 * Physics 101, Week 1 — Measurement, units & estimation.
 * These three lessons open the physics track (indices 1–3); the rest of the
 * physics weeks follow from index 4. Evidence due: measurement memo
 * (lesson 2 bench) + dimensional-analysis set (lesson 1 bench and checks).
 */
export const physicsW1Lessons: Lesson[] = [
  {
    id: "measure",
    track: "physics",
    index: 1,
    title: "SI units and dimensions",
    minutes: 35,
    lede: "Check whether a formula makes sense by writing each quantity in terms of mass (M), length (L) and time (T).",
    opening: { mode: "prose", heading: "Start with the failure" },
    readFlow: [
      { kind: "idea", idea: 0, label: "First habit" },
      { kind: "example", heading: "Try it before memorizing" },
      { kind: "idea", idea: 1, label: "What the check catches" },
      { kind: "aside", heading: "Important limit", body: "Dimensional consistency is necessary, not sufficient. A dimensionally correct equation can still have the wrong constant, sign, or physics." },
      { kind: "idea", idea: 2, label: "One more pattern" },
      { kind: "move", heading: "When to use it" },
    ],
    start:
      "In 1999, one team working on the Mars Climate Orbiter supplied data in pound-force seconds. The navigation software expected newton-seconds. The conversion error contributed to the loss of the spacecraft. Both units describe force times time, so matching dimensions alone would not catch the mistake. || Think about the width of a wing. Its dimension is length, whether you measure it in metres or feet. Before adding two lengths, convert them to the same unit. || There are two checks to make. Do both sides of the equation describe the same kind of quantity? Have you converted the numbers to compatible units?",
    use: "Before substituting numbers, write each quantity in terms of M, L and T. Add exponents when you multiply and subtract them when you divide. || For example, speed has dimensions LT⁻¹. Multiply by time and the T terms cancel, leaving a length. || Compare the powers on each side. A mismatch tells you where to start looking for an error. If they match, check the units, signs and numerical factors next.",
    example:
      "How long does one complete back-and-forth swing take? That time is the period T, measured in seconds. In the ideal small-angle model, we test combinations of l, the pivot-to-bob length in metres, and g, gravitational acceleration in m/s². No numerical value is required here. || Try the units first. l/g gives m ÷ (m/s²) = m × s²/m = s²; its square root gives s. The flipped ratio g/l gives 1/s², so its square root gives 1/s, a rate. Without any square root, l/g remains s². The factor 2π has no units, so it changes none of those results. || Only √(l/g) has time units among these three candidates. We have ruled out two wrong forms, not proved the survivor. Unit checking cannot determine the factor 2π or show that the small-angle model describes a particular real pendulum.",
    exampleHelp: [{ concept: "pendulum-unit-check" }],
    ideas: [
      {
        heading: "Why SI helps",
        body: "Suppose a 2 kg cart accelerates at 3 m/s². Multiplying mass by acceleration gives a net force of 6 kg·m/s². The SI system gives that combination of units a shorter name, so you can write the same answer as 6 newtons.",
        formula: "1 N = 1 kg·m/s²",
        help: [{ concept: "dimensional-analysis", trigger: "How do dimensions help?" }],
      },
      {
        heading: "Can you add those terms?",
        body: "A cart travels 3.00 m, then another 50 cm. Convert the second distance to 0.50 m and you can add them to get 3.50 m. If someone gave you 50 seconds instead, you’d need more information, such as the speed during that time, to find the distance.",
        formula: "[F] = MLT⁻², [E] = ML²T⁻²",
        formulaNote: "[F] means the dimension of force; [E] means the dimension of energy. T⁻² means divided by time squared. Here M, L and T are dimension labels, not measured values.",
        sections: pendulumUnitSections,
      },
      {
        heading: "When the units disappear",
        body: "If a 1,000 mm strip stretches by 2 mm, its strain is ΔL/L = 2 mm / 1,000 mm = 0.002. Both lengths use the same unit, so the ratio is dimensionless. The inputs to eˣ, sin(x) and ln(x) also have to be dimensionless.",
        formula: "sin(x), eˣ, ln(x) demand [x] = 1",
      },
    ],
    bench: "dimcheck",
    prompt:
      "Start with one candidate equation and enter the M/L/T exponents on both sides. || If they do not match, do not keep calculating. Identify the mismatch and say what dimension each side actually has. || Work through all four candidates. When you are done, write the rule you would use next time without the checker.",
    note: "The checker uses the three base dimensions you’ll need for mechanics. A negative exponent means that dimension appears in the denominator.",
    checks: [
      {
        prompt: "The dimension of force is…",
        options: ["MLT⁻²", "ML²T⁻²", "MLT⁻¹", "M²LT⁻²"],
        answer: 0,
        why: "F = ma gives M × LT⁻² = MLT⁻². ML²T⁻² is energy, which is force multiplied by distance. If you got that one, you probably carried one extra L.",
      },
      {
        prompt: "A wave speed v on a string of tension F and mass per length μ. Which form is dimensionally possible?",
        options: ["v = √(F/μ)", "v = √(μ/F)", "v = F/μ", "v = F·μ"],
        answer: 0,
        why: "[F] = MLT⁻² and [μ] = ML⁻¹, so [F/μ] = L²T⁻² and its square root is LT⁻¹, which is a speed. The other options land on the wrong kind of quantity.",
      },
      {
        prompt: "An equation adds ½at² to vt. Dimensionally…",
        options: [
          "Fine — both terms are lengths",
          "Broken — you cannot add time-squared to time",
          "Fine, but only in SI units",
          "Broken — the ½ carries dimensions",
        ],
        answer: 0,
        why: "[at²] = LT⁻²·T² = L and [vt] = LT⁻¹·T = L, so the two terms can be added. The ½ is just a pure number and carries no dimensions.",
      },
      {
        prompt: "In the decay e^(−t/τ), the constant τ must have dimension…",
        options: ["T (time)", "T⁻¹", "Dimensionless", "L (length)"],
        answer: 0,
        why: "Anything in an exponential must be dimensionless. Since t has units of time, τ must also have units of time so that t/τ has no units.",
      },
    ],
  },
  {
    id: "sigfigs",
    track: "physics",
    index: 2,
    title: "Significant figures and uncertainty",
    minutes: 35,
    lede: "Decide how many digits to report and work out how uncertainty in the measurements affects your result.",
    start:
      "You measure the edge of a hand-sawn bracket with a digital caliper. It reads 12.345 mm. Move the jaws a few millimetres along the edge and the reading changes. Which measurement belongs on the drawing? || Try measuring the same spot several times. Then compare the readings at different points along the edge. That helps you separate variation in the measurements from variation in the part. || When you report a result, say where you measured it and how you estimated the uncertainty.",
    use: "Keep the extra digits while you calculate. When you have only the reported digits to go on, use the fewest significant figures for products and quotients. For sums and differences, use the least precise decimal place. || If you have independent standard uncertainties, combine them in quadrature. Use relative uncertainties for products and quotients and absolute uncertainties for sums and differences. || Round the result to the same decimal place as its reported uncertainty.",
    example:
      "A bracket has a mass of 3.20 ± 0.05 kg and a volume of 1.18 ± 0.02 L. Treat the quoted uncertainties as independent standard uncertainties. What density should you report? || Dividing mass by volume gives ρ = 3.20 / 1.18 ≈ 2.712 kg/L. The fractional uncertainties are 0.05/3.20 and 0.02/1.18. Squaring them, adding and taking the square root gives about 0.023, or 2.3%. || Multiply 2.712 kg/L by 0.023 to get about 0.063 kg/L. Rounding the uncertainty to one significant figure gives 0.06 kg/L, so report the density to the nearest hundredth too. The result is 2.71 ± 0.06 kg/L.",
    ideas: [
      {
        heading: "Repeatability and accuracy",
        body: "A scale that reads 70.00 kg every time you step on it is precise. If it is miscalibrated by 5 kg, it is still wrong. Repeated measurements help with random scatter, but they do not fix a systematic offset. If the readings cluster tightly around the wrong value, check the instrument or calibration before you collect more data.",
      },
      {
        heading: "Where to stop writing digits",
        body: "The number 0.00450 has three significant figures. The leading zeros locate the decimal point. The final zero tells us how finely the value was recorded. Multiply 12.3 by 4.56 and you get 56.088, which rounds to 56.1 at three significant figures. Add the same numbers and you get 16.86, which rounds to 16.9 because 12.3 goes only to the tenths place.",
        formula: "0.00450 → three significant figures",
      },
      {
        heading: "Which measurement should you improve?",
        body: "Suppose your mass measurement has a relative uncertainty of 1% and your volume measurement has 10%. In the density calculation, the volume contributes 100 times as much to the sum of squares. A better volume measurement would do far more for your result than a better balance.",
        formula: "δ(AB)/AB = √((δA/A)² + (δB/B)²)",
        formulaNote:
          "This approximation assumes small, uncorrelated standard uncertainties. A shared calibration error can change the result. Use a separate worst-case calculation if you need a guaranteed bound.",
        help: [{ concept: "quadrature" }],
      },
    ],
    bench: "memo",
    prompt:
      "Write the measurement memo as if another student has to reproduce your reasoning without asking you questions. State what you measured and the unit, report value ± uncertainty with sensible digits, justify the instrument, and identify the dominant error source. || Before you submit it, read the rubric once more and make sure each claim can actually be found in the memo.",
    note: "The memo stays in this browser. Include enough detail for someone else to repeat your measurement.",
    checks: [
      {
        prompt: "How many significant figures does 0.00450 have?",
        options: ["Three", "Two", "Five", "Four"],
        answer: 0,
        why: "The leading zeros only locate the decimal point. The 4, 5, and final 0 are significant, so 0.00450 has three significant figures.",
      },
      {
        prompt: "12.3 × 4.56 = 56.088 on the calculator. Honestly reported:",
        options: ["56.1", "56.09", "56.088", "56"],
        answer: 0,
        why: "12.3 and 4.56 each have three significant figures, so the product is honestly reported with three: 56.1. Keep the extra calculator digits only during the working.",
      },
      {
        prompt: "A thermometer reads 21.3, 21.4, 21.3, 21.4 °C in a room that is actually 25 °C. The readings are…",
        options: [
          "Precise but not accurate",
          "Accurate but not precise",
          "Both precise and accurate",
          "Neither",
        ],
        answer: 0,
        why: "The readings are tightly grouped, so they are precise. They are also about 3.6 °C low, so they are not accurate. More repeats would not remove that systematic offset.",
      },
      {
        prompt: "A = 10.0 ± 0.2 and B = 5.0 ± 0.1 are multiplied. The relative uncertainty of AB is about…",
        options: ["3%", "2%", "1%", "4%"],
        answer: 0,
        why: "Each input contributes about 2% relative uncertainty. Combining them in quadrature gives √(2² + 2²)% ≈ 2.8%, which rounds to about 3%.",
      },
    ],
  },
  {
    id: "fermi",
    track: "physics",
    index: 3,
    title: "Orders of magnitude and Fermi estimation",
    minutes: 35,
    lede: "Estimate the size of an answer from familiar quantities, then check how much it depends on your assumptions.",
    start:
      "How many people could watch a glider demonstration in the school gym? The caretaker might know the official capacity. You can still estimate the scale from the floor area, the space each person needs and how much room you leave clear for the demonstration. || This is a Fermi estimate. Replace one difficult question with a few smaller ones, then combine the answers. The result should tell you whether to expect tens, hundreds or thousands. Each factor of ten is one order of magnitude. || Try doubling the space you allow each person. The crowd estimate falls by half. That tells you which assumption to check before you trust the answer.",
    use: "Use Fermi estimation early, when you do not yet have enough data for a detailed model, and later as a sanity check on one. || Break the question into factors you can estimate from experience or simple references. One significant figure is usually enough. Being off by a factor of two on an input is acceptable at this stage. Multiply, then compare the result with something familiar. || Stop when you know the order of magnitude and can point to the weakest assumption. If the answer feels wrong, do not add more decimal places. Revisit the assumptions.",
    example:
      "How many piano tuners could a city the size of Chicago keep busy? Start by estimating the number of tunings people need each year. || For this estimate, assume 3 million residents and 2.5 people per household. That gives 1.2 million households. If one in 20 has a piano and each piano gets tuned once a year, that’s 60,000 tunings a year. || A tuner who does two jobs a day for 250 days can handle 500 tunings a year. Divide 60,000 by 500 and you get about 120 full-time tuners. If owners tune their pianos every two years, the estimate drops to 60.",
    ideas: [
      {
        heading: "Break the question apart",
        help: [{ concept: "fermi-estimate" }],
        body: "Write the units beside each factor. Jobs per year divided by jobs per tuner per year leaves tuners. If you still have years in your answer, check which factor you multiplied or divided by.",
      },
      {
        heading: "Rough inputs can still give a useful answer",
        body: "Several rough estimates do not automatically make the final answer useless. Some assumptions will be high and others low, and on a logarithmic scale those errors can partly cancel. Do not count on perfect cancellation, though. If several inputs are all biased in the same direction, the result will be biased too. This is estimation, not magic.",
        formula: "log₁₀(ABC) = log₁₀A + log₁₀B + log₁₀C",
      },
      {
        heading: "Get the scale before the detail",
        body: "The difference between 10³ N and 10⁶ N can change the entire design. The difference between 3,000 N and 4,000 N usually does not, at least not this early. Get the scale right first. Precision is worth buying only after you know you are working in the right neighbourhood.",
      },
    ],
    bench: "fermi",
    prompt:
      "Work the bench's Fermi question one factor at a time. Use powers of ten first; tidy coefficients can come later. || When you finish, compare with the reference and identify the assumption you trust least. That is usually the first place to improve if you need a better estimate.",
    note: "Compare your estimate with the reference. If they differ by a factor of three, which of your assumptions could account for that gap?",
    checks: [
      {
        prompt: "The order of magnitude of 2,300 is…",
        options: ["10³", "10⁴", "10²", "2 × 10³"],
        answer: 0,
        why: "2,300 = 2.3 × 10³, so its order of magnitude is 10³. The 2.3 is the coefficient; the order of magnitude is the power of ten.",
      },
      {
        prompt: "Why does decomposing into factors beat one direct guess?",
        options: [
          "Each factor draws on something you know, and errors partly cancel in log space",
          "More steps always means more precision",
          "Multiplication is inherently more accurate than guessing",
          "It eliminates systematic error",
        ],
        answer: 0,
        why: "Breaking the problem apart gives you smaller quantities you can actually estimate. Some errors may cancel, but shared bias across several assumptions will still carry into the result.",
      },
      {
        prompt: "Fermi's paper-drop estimate of the Trinity yield was ~10 kt against ~20 kt measured. The lesson is…",
        options: [
          "A rough physical argument can land within a factor of two of the truth",
          "Paper scraps are precision instruments",
          "Blast waves are easy to model exactly",
          "Estimation only works for nuclear weapons",
        ],
        answer: 0,
        why: "Fermi used a simple observation and a rough model to get the right scale of the answer. That is exactly the point of a Fermi estimate.",
      },
      {
        prompt: "A detailed calculation says a bracket sees 40 N; your Fermi says ~10⁴ N. You should…",
        options: [
          "Distrust the calculation until the discrepancy is found",
          "Split the difference and design for 5,000 N",
          "Trust the calculation — it has more digits",
          "Redo the Fermi with more significant figures",
        ],
        answer: 0,
        why: "A difference of more than two orders of magnitude is too large to ignore. Check for a missed load, a unit error, or a bad assumption before trusting either result.",
      },
    ],
  },
];
