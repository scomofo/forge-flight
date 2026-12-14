import type { Lesson } from "./types.ts";

/**
 * Materials 101, Week 18 — Metals, ceramics, polymers & composites.
 * These three lessons are materials-track indices 22–24. Evidence due:
 * material family decision under constraints (lesson 3 bench).
 *
 * The block's through-line: structure → processing → properties →
 * performance. Bonding sets the family's property pack; processing moves
 * you inside the pack but never out of it; the job's constraints pick the
 * pack.
 */
export const materialsW18Lessons: Lesson[] = [
  {
    id: "famlook",
    track: "materials",
    index: 22,
    title: "Four families, four property packs",
    minutes: 35,
    lede: "Compare stiffness, density and service temperature across metals, ceramics, polymers and composites.",
    opening: { mode: "prose", heading: "Start with the physical situation" },
    readFlow: [
      { kind: "example", heading: "Work one case" },
      { kind: "idea", idea: 0, label: "First idea" },
      { kind: "idea", idea: 1, label: "Second idea" },
      { kind: "idea", idea: 2, label: "Third idea" },
      { kind: "move", heading: "When to use it" },
    ],
    start:
      "Aluminum is about a third as dense as steel. Would an aluminum tie rod weigh a third as much if it had to stretch just as little under the same load? || Aluminum has a lower elastic modulus, so a rod of the same length needs a larger cross section to match the steel rod’s stiffness. The extra volume can offset the lower density. || A useful comparison for this job is specific stiffness, the elastic modulus divided by density. A different job, such as carrying current or resisting heat, calls for different evidence.",
    use: "You need to narrow a long list of materials. || Write down the required performance and check the range of each property in a family. Keep families whose ranges could meet the requirements. || Check whether a single grade can meet all the requirements at once. The highest strength and lowest density in a family may belong to different materials.",
    example:
      "Compare equal-length tie rods that must have the same axial stiffness. Use E (GPa) for elastic modulus and ρ (g/cm³) for density. The carbon-fiber reinforced polymer (CFRP) is loaded along the fibers. || Divide E by ρ. Steel gives 200/7.85 ≈ 25.5, aluminum gives 69/2.7 ≈ 25.6 and CFRP gives 140/1.55 ≈ 90 GPa per g/cm³. || The two metal rods would weigh almost the same. With a specific stiffness about 3.5 times as high, the composite rod could weigh about 28% as much in this simple comparison. Check joint strength and the service temperature before choosing a grade.",
    ideas: [
      {
        heading: "Bonding helps define each material family's property range",
        body: "Copper can be drawn into wire and conducts electricity well. Many ceramics withstand high temperatures but tolerate little stretching. Many polymers are light and easy to shape. In a composite, the direction of the fibers can matter as much as their composition.",
        formula: "A family is a group of related materials. A grade identifies a particular composition or specification.",
      },
      {
        heading: "Improving one property usually affects others",
        body: "The rod has axial stiffness EA/L, where A is cross-sectional area and L is length. To keep stiffness and length fixed, doubling E lets you halve A. Since mass is ρAL, choose a high E/ρ to reduce mass. If the rod must also resist yielding, check its strength separately.",
        formula: "At fixed length and axial stiffness, mass is proportional to ρ/E.",
      },
      {
        heading: "Processing moves properties within a family",
        body: "A heat treatment can change the yield strength of a steel without changing its density very much. Changing the orientation of composite layers can improve stiffness in one direction while reducing it in another. Compare values for the process you plan to use.",
        formula: "Check the grade, processing history, test direction and temperature together.",
      },
    ],
    bench: "famcompare",
    prompt:
      "Compare the four families on one axis at a time. || Find two families whose stiffness ranges overlap. Do their service temperature ranges overlap too? || Answer the three questions and name one other property you’d check before choosing a grade.",
    note: "These ranges describe selected examples. For composites, the stiffness values apply along the fibers.",
    checks: [
      {
        prompt: "Why do aluminum and steel tie on specific stiffness?",
        options: [
          "Aluminum is a weaker metal in every way",
          "Their E/ρ happens to be nearly equal (~25) — Fe, Al, Ti and Mg all cluster there",
          "Steel's extra strength cancels its extra mass",
          "Specific stiffness is not a real quantity",
        ],
        answer: 1,
        why: "Steel gives 200/7.85 ≈ 25.5 and aluminum gives 69/2.7 ≈ 25.6. These rods have nearly identical mass at equal length and axial stiffness.",
      },
      {
        prompt: "A part must conduct electricity and be drawn into thin wire. The family is…",
        options: ["Ceramic", "Polymer", "Metal", "Composite"],
        answer: 2,
        why: "Copper is a good example. It conducts electricity readily and can deform enough to be drawn into wire. Conductivity alone would tell you little about whether the wire can be drawn.",
      },
      {
        prompt: "Processing (heat treatment, layup, drawing) can…",
        options: [
          "Move a material outside its family's envelope",
          "Move a material within its family's envelope",
          "Change which family a material belongs to",
          "Remove the family's characteristic failure mode",
        ],
        answer: 1,
        why: "Heat treatment changes the strength of a steel, but it remains a metal. The range for the family includes different grades and processing conditions.",
      },
      {
        prompt: "A quoted strength of 1500 MPa, with no temperature or direction given, is…",
        options: [
          "Sufficient to select the material",
          "A rumor — strength needs a temperature and a direction",
          "Conservative, since real parts are weaker",
          "Only meaningful for metals",
        ],
        answer: 1,
        why: "A composite might reach 1500 MPa along the fibers at room temperature. Its strength across the fibers or at another temperature could be much lower.",
      },
    ],
  },
  {
    id: "dirtemp",
    track: "materials",
    index: 23,
    title: "Direction and temperature",
    minutes: 35,
    lede: "Estimate a composite’s stiffness along and across the fibers, then check how service temperature affects material choice.",
    opening: { mode: "steps", heading: "Build the idea", labels: ["Situation", "Model", "Takeaway"] },
    readFlow: [
      { kind: "idea", idea: 0, label: "Start here" },
      { kind: "example", heading: "See it in numbers" },
      { kind: "idea", idea: 1, label: "What changes" },
      { kind: "move", heading: "Use the rule" },
      { kind: "idea", idea: 2, label: "One more consequence" },
    ],
    start:
      "A material property quoted in a datasheet is only meaningful for the direction and temperature at which it applies. || Composites can be very stiff along the fibers and much less stiff across them. Temperature changes can soften polymers, accelerate creep in metals, or create thermal-shock problems in ceramics. || Check the weak direction and the actual service temperature before using a headline property value.",
    use: "You need stiffness in more than one direction or expect sustained heat. || List the directions in which the part carries load. Estimate the stiffness in each direction and check the service temperature against data for the material. || Identify which direction and temperature give the smallest margin. Check for sudden temperature changes separately.",
    example:
      "A unidirectional composite contains 60% carbon fiber by volume with modulus 230 GPa and 40% epoxy with modulus 3 GPa. A second option, alumina, may cool by 500 K. For alumina use E = 300 GPa, thermal expansion coefficient α = 8 × 10⁻⁶/K and tensile strength 300 MPa. || Along the fibers, the Voigt estimate is 0.6 × 230 + 0.4 × 3 = 139.2 GPa. Across them, the Reuss estimate is 1/(0.6/230 + 0.4/3) ≈ 7.4 GPa. For alumina fully restrained in one direction, the estimated tensile stress on cooling is Eα|ΔT| = 300,000 × 8 × 10⁻⁶ × 500 = 1200 MPa. || The composite estimates differ by a factor of about 19. Check measured properties for the actual layup. The alumina stress estimate is four times the supplied strength, so we need to know how much restraint the part experiences. Free, uniform contraction would produce no thermal stress.",
    ideas: [
      {
        heading: "Rule-of-mixtures bounds depend on loading direction",
        body: "In the Voigt model, the fibers and matrix stretch by the same fraction. The stiffer fibers carry most of the load. In the Reuss model, both experience the same stress and the softer matrix stretches more. These models give idealized estimates. Actual transverse stiffness depends on the fiber arrangement and bonding.",
        formula: "E∥ ≈ Vf·Ef + Vm·Em    1/E⊥ ≈ Vf/Ef + Vm/Em",
      },
      {
        heading: "Different families lose performance by different high-temperature mechanisms",
        body: "Heating can soften a polymer matrix. Metals can deform slowly under sustained load, a process called creep. Around 40% of the melting temperature in kelvin is a useful reminder to check for creep. Actual rates depend on stress, temperature and grade. Uneven cooling can crack a ceramic even below its temperature limit.",
        formula: "For a fully restrained bar, the magnitude of thermal stress is approximately Eα|ΔT|.",
      },
      {
        heading: "Check the weakest loading direction",
        body: "A panel may carry most of its load along the fibers but also see transverse stress around a fastener. A single value for stiffness along the fibers misses that second load. Check both directions at the temperatures the joint will experience.",
      },
    ],
    bench: "templim",
    prompt:
      "Raise the temperature from −50 °C to 1600 °C and record where each family exceeds its limit. || At 900 °C, which ordinary materials are still candidates? Check whether a specialty metal could also work. || Explain why the slider alone cannot tell you whether a ceramic will crack during rapid cooling.",
    note: "These example limits cover continuous service. The slider doesn’t model a sudden temperature change, restraint, or how long a load acts.",
    checks: [
      {
        prompt: "Using the Reuss estimate for the 60% carbon and 40% epoxy example, what modulus do you get across the fibers?",
        options: ["139 GPa", "70 GPa", "7 GPa", "230 GPa"],
        answer: 2,
        why: "In this series model, both phases see equal stress. The softer epoxy dominates the strain. The estimate is 1/(0.6/230 + 0.4/3) ≈ 7.4 GPa.",
      },
      {
        prompt: "The fully restrained alumina model predicts fracture after cooling by 500 K. Why?",
        options: [
          "Ceramics cannot survive any temperature change",
          "1200 MPa exceeds its flaw-limited tensile strength (~300 MPa)",
          "Alumina melts at 500 K",
          "Thermal stress only affects metals",
        ],
        answer: 1,
        why: "The estimate of 1200 MPa in tension exceeds the supplied 300 MPa strength. If the part can contract freely, the stress may be much lower.",
      },
      {
        prompt: "A steel part under sustained load at 500°C is a creep concern because…",
        options: [
          "Steel melts at 500°C",
          "500°C is above ~0.4× steel's melting point in kelvin",
          "All metals creep at any temperature",
          "Creep only happens in polymers",
        ],
        answer: 1,
        why: "Using a representative melting point of 1811 K, the guideline gives 0.4 × 1811 ≈ 724 K, or 451 °C. At 500 °C, look up creep data for the actual steel, load and duration.",
      },
      {
        prompt: "For a first stiffness check on a unidirectional composite that may be loaded across the fibers, which value would you use?",
        options: [
          "The fiber-direction value, since fibers carry the load",
          "The transverse (matrix-dominated) value, unless load direction is guaranteed",
          "The average of the two bounds",
          "Whatever the supplier's datasheet headlines",
        ],
        answer: 1,
        why: "The lower transverse estimate is a useful first check when the loading direction may vary. A full analysis also considers off-axis loads and shear.",
      },
    ],
  },
  {
    id: "choosefam",
    track: "materials",
    index: 24,
    title: "Choosing under constraints",
    minutes: 35,
    lede: "Separate requirements from preferences, compare the candidates that meet the requirements and explain your recommendation.",
    opening: { mode: "prose", heading: "Get the rule on the table first" },
    readFlow: [
      { kind: "idea", idea: 0, label: "Rule" },
      { kind: "idea", idea: 1, label: "Why it matters" },
      { kind: "example", heading: "Now apply it" },
      { kind: "idea", idea: 2, label: "Boundary or extension" },
      { kind: "move", heading: "Practical use" },
    ],
    start:
      "Material selection works best when hard constraints are separated from preferences. || A hard constraint is a requirement the material must meet: service temperature, minimum stiffness, corrosion resistance, or some other non-negotiable limit. Materials that fail a hard screen are removed before ranking. || After screening, rank the survivors on softer tradeoffs such as mass, cost, manufacturability, or repairability, and state the downside of the final choice.",
    use: "You have several candidates and more than one requirement. || Mark each requirement as essential or preferred. Remove a candidate if it fails any essential requirement. Rank the remaining choices on cost, mass or other preferences. || Record what ruled out the closest alternative. If nothing qualifies, check assumptions and consider another geometry, material or process before proposing a change to a requirement.",
    example:
      "A bracket bolted to a steel frame carries 50 MPa continuously at 900 °C in air. The surface must remain uncoated. || In the bench data, ordinary metals, polymers and polymer composites have temperature limits below 900 °C. Ceramics and nickel superalloys remain candidates. The superalloy carries an assumed cost penalty of about 20 times the cost of ordinary steel. || The exercise favors a ceramic on cost. A ceramic bracket can crack if the frame expands more than the bracket. Check the mounting arrangement and verify the chosen grade’s strength at 900 °C before accepting the recommendation.",
    ideas: [
      {
        heading: "Use hard screens before soft tradeoffs",
        body: "A bracket with a temperature limit of 400 °C falls short at 900 °C, whatever it costs. Once you’ve removed unsuitable candidates, cost can help you decide between the remaining ones.",
      },
      {
        heading: "State the compromise that comes with the selected material",
        body: "A ceramic may tolerate high temperatures but crack at a sharp corner. A composite may meet a mass target only when its fibers line up with the load. Explain how the design would address the drawback and what you would test.",
        formula: "Which requirement decided the choice? What still needs checking?",
      },
      {
        heading: "Process and environment are constraints too",
        body: "For a fastener in salt water, check corrosion, thread manufacture and impact loads. A simple strength comparison misses two of those requirements. Service conditions matter, too. In the Challenger accident, low temperatures reduced the resilience of rubber O-rings, contributing to a joint sealing failure.",
      },
    ],
    bench: "famdecision",
    prompt:
      "Compare three jobs, a hot bracket, a lightweight panel and a saltwater fastener. || Toggle one requirement at a time to see which options change. Select a family and answer both questions for each job. || Write a short memo explaining what you chose, which requirement mattered most and how you’d address the main drawback.",
    note: "The animation uses example limits for the bracket. The bench uses broader family data with different cutoffs, including 150 °C for its polymer group and 400 °C for ordinary metals. Both comparisons give the same shortlist at 900 °C. Check any real grade at its actual temperature and load.",
    checks: [
      {
        prompt: "The Challenger O-ring failure is presented here as…",
        options: [
          "A strength failure — the rubber was too weak",
          "A selection failure — the service temperature fell outside the family's envelope",
          "A processing failure — the rings were badly molded",
          "Unavoidable — no material could have sealed that joint",
        ],
        answer: 1,
        why: "The cold slowed the O-rings’ response as the joint moved. Service temperature is one part of this failure. Joint design and the launch decision also mattered.",
      },
      {
        prompt: "A hard screen differs from a tradeoff in that…",
        options: [
          "Screens are about cost, tradeoffs about performance",
          "Violating a screen is failure; a tradeoff ranks the survivors",
          "Screens apply to metals only",
          "Tradeoffs are decided before screens",
        ],
        answer: 1,
        why: "A hard screen removes candidates that fail an essential requirement. A tradeoff helps compare acceptable options. Cost can play either role, depending on the brief.",
      },
      {
        prompt: "A 900°C continuous bracket in air screens out ordinary steels and aluminum because…",
        options: [
          "Metals melt at 900°C",
          "They creep or soften well below 900°C sustained",
          "Metals cannot be bolted to steel",
          "Ceramics are cheaper",
        ],
        answer: 1,
        why: "Aluminum would already be molten at 900 °C. The ordinary steels in this comparison cannot sustain the required load at that temperature. The example nickel superalloys are a separate option.",
      },
      {
        prompt: "A material decision is finished when…",
        options: [
          "The winner is named",
          "The winner, the forcing demand, and the price are all stated",
          "The cheapest survivor is picked",
          "Three families have been screened out",
        ],
        answer: 1,
        why: "State the requirement that drove your decision and explain how you’ll handle the main compromise. For instance, choosing a ceramic makes the thermal expansion of its mounting frame important.",
      },
    ],
  },
];
