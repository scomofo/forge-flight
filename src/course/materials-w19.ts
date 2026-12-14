import type { Lesson } from "./types.ts";

/**
 * Materials 101, Week 19 — Selection, corrosion & sustainability.
 * These three lessons are materials-track indices 25–27.
 * Evidence due: Ashby-style shortlist and trade study (shortlist bench).
 *
 * Through-line, as every week: structure → processing → properties →
 * performance. Here the performance question is the whole product life:
 * choosing the material, surviving the environment, and accounting the
 * end of life.
 */
export const materialsW19Lessons: Lesson[] = [
  {
    id: "screenrank",
    track: "materials",
    index: 25,
    title: "Screen, then rank",
    minutes: 35,
    lede: "Build a shortlist, rank candidates using a property index and explain why each rejected option fell short.",
    opening: { mode: "prose", heading: "Start with the physical situation" },
    readFlow: [
      { kind: "example", heading: "Work one case" },
      { kind: "idea", idea: 0, label: "First idea" },
      { kind: "idea", idea: 1, label: "Second idea" },
      { kind: "idea", idea: 2, label: "Third idea" },
      { kind: "move", heading: "When to use it" },
    ],
    start:
      "Material comparisons become much clearer when you separate screening from ranking. || First remove every option that violates a hard requirement such as strength, mass, temperature, or cost. Then rank only the survivors. || The ranking metric has to come from the actual design objective. Different jobs lead to different material indices, so choosing the index is part of the engineering.",
    use: "You need to choose among several materials for a part. || Check each candidate against the required limits for strength, mass, temperature, environment and cost. Rank the ones that meet all limits. || If two options rank closely, look at the factors the index leaves out. Record which one influenced your final decision.",
    example:
      "A 1 m tie rod must meet an axial stiffness target outdoors without a coating. The material budget is $10/kg. || Compare specific stiffness, M = E/ρ. Steel gives 200/7.85 ≈ 25.5, aluminum gives 69/2.7 ≈ 25.6 and carbon fiber composite gives 140/1.55 ≈ 90.3 along the fibers. For the same axial stiffness and length, the two metal rods would weigh nearly the same. || The index favored carbon fiber, but its assumed price of $80/kg exceeds the budget. Bare steel fails the corrosion requirement for this example. That leaves 6061 aluminum.",
    ideas: [
      {
        heading: "Hard screens remove nonviable materials",
        body: "A candidate either meets a required limit or it falls short. If a coating would make bare steel viable, you need to check that the job permits coatings and account for the extra maintenance and cost.",
      },
      {
        heading: "Derive the ranking index from the design objective",
        body: "Write the objective (minimize mass) with the constraint (fixed stiffness or strength), eliminate the free geometric variable, and the material group left standing is the index. A tie in tension gives E/ρ for stiffness and σ/ρ for strength; bending changes the exponents because the section shape enters — a beam sized for stiffness ranks on E^(1/2)/ρ. Memorizing the table works until the loading changes; the derivation works always.",
        formula: "tie (stiff): M = E/ρ; beam (stiff): M = E^(1/2)/ρ; beam (strong): M = σ^(2/3)/ρ; panel (stiff): M = E^(1/3)/ρ",
      },
      {
        heading: "Families cluster on the chart",
        body: "On a log E versus log ρ Ashby chart, each family sits in a bubble: metals up and right, polymers down and left, composites stretched along the top. Constant E/ρ is a line of slope 1, so the selection line cuts diagonally across the families. The chart is a map of the whole trade space — the index tells you which diagonal to read.",
        formula: "log E vs log ρ: constant E/ρ is a line of slope 1",
      },
    ],
    bench: "shortlist",
    prompt:
      "Run the selection: pick the brief, set hard screens, rank the survivors by the index — then write the trade study naming your winner and every reject. || The evidence is the shortlist: winner, runners-up, and one sentence each on why the rejects failed. || Getting “nothing survives” is a result: loosen one constraint and say which design freedom that costs you.",
    note: "Property values are representative teaching numbers, not datasheet values. Real selection ends at a real datasheet and a real supplier.",
    checks: [
      {
        prompt: "A stiffness-limited tie rod should be ranked on…",
        options: ["E/ρ", "E·ρ", "σ/ρ", "E/ρ²"],
        answer: 0,
        why: "For fixed axial stiffness, mass is proportional to ρ/E — so maximizing E/ρ minimizes mass. Strength does not enter a stiffness-limited design; that is exactly the mistake the index prevents.",
      },
      {
        prompt: "Six candidates, one fails the cost ceiling but leads on the index. You…",
        options: [
          "Reject it — screens come before ranking",
          "Keep it as a stretch option",
          "Average cost into the index",
          "Pick it anyway; the index is king",
        ],
        answer: 0,
        why: "If the cost limit is mandatory, a high index cannot offset the extra cost. Revisit that option only if the budget changes.",
      },
      {
        prompt: "On a log E versus log ρ chart, materials with equal E/ρ lie on…",
        options: ["A line of slope 1", "A horizontal line", "A vertical line", "A line of slope 3"],
        answer: 0,
        why: "log(E/ρ) = log E − log ρ = constant rearranges to log E = log ρ + constant — slope 1. The selection line cuts diagonally across the family bubbles.",
      },
      {
        prompt: "The most important sentence in a trade study is…",
        options: [
          "Why each rejected candidate failed",
          "The winner's index value",
          "The number of candidates considered",
          "The chart's axis labels",
        ],
        answer: 0,
        why: "The winner is the conclusion; the rejects are the reasoning. When the requirements change next year, the record of why each option failed is what lets the decision be revisited instead of repeated.",
      },
    ],
  },
  {
    id: "corrosion",
    track: "materials",
    index: 26,
    title: "Corrosion is a design load",
    minutes: 35,
    lede: "Use the location and appearance of corrosion to identify a likely cause and choose protection.",
    opening: { mode: "steps", heading: "Build the idea", labels: ["Situation", "Model", "Takeaway"] },
    readFlow: [
      { kind: "idea", idea: 0, label: "Start here" },
      { kind: "example", heading: "See it in numbers" },
      { kind: "idea", idea: 1, label: "What changes" },
      { kind: "move", heading: "Use the rule" },
      { kind: "idea", idea: 2, label: "One more consequence" },
    ],
    start:
      "Corrosion requires an electrochemical path: anodic dissolution, a cathodic reaction, and an electrolyte connecting them. Geometry and environment can make that process highly localized. || A material that passes a static strength check can still fail if corrosion, sustained stress, and cracking interact. Stress-corrosion cracking is one example where environment becomes part of the load case. || Include corrosion exposure and joint geometry in the design assumptions rather than treating them as maintenance details added later.",
    use: "Whenever metal meets environment — which is every part that leaves the building. || Identify the cell: the anode (the metal that dissolves — the more negative one in the galvanic series), the electrolyte (seawater, road salt, condensate), and the amplifier (small anode area, a crevice starved of oxygen, sustained tensile stress). Match the morphology to the mechanism: pits, crevice attack at joints, branched cracks under stress. || Stop treating when you have broken the cell — drained the electrolyte, isolated the couple, or removed the tensile stress — and named the inspection that watches the spot you could not protect.",
    example:
      "A carbon steel bolt fastens an aluminum cleat on a boat. Salt spray reaches both parts. Which material is more likely to corrode where they touch? || Use representative seawater potentials of −0.75 V for aluminum and −0.60 V for steel. The aluminum is 0.15 V more negative and acts as the anode. A small steel bolt on a large cleat spreads that attack over a large area. Reversing the areas can concentrate damage on a small aluminum fastener. || Check for a crevice beneath the bolt head as well. An insulating washer and sleeve can separate the metals electrically, while a suitable seal can keep salt water out. Inspect both barriers for damage over time.",
    ideas: [
      {
        heading: "The galvanic series helps predict which metal becomes anodic",
        body: "The more negative metal is the anode: it dissolves so the cathode does not have to. The potential difference sets the driving force, but the area ratio sets the speed — a small anode feeding a large cathode concentrates the current into fast, localized death. Same ΔV, opposite area ratios, completely different outcomes.",
        formula: "anode = more negative potential; small anode + large cathode = fast local death",
      },
      {
        heading: "Crevices and joints can create aggressive local corrosion cells",
        body: "You do not need two metals to get a cell. A crevice starves the gap of oxygen, and differential aeration turns the hidden metal into the anode — which is why attack hides under washers and gaskets. Chloride breaks passive films locally and they do not heal, which is pitting. The joint you drew for strength is also the joint that corrodes.",
      },
      {
        heading: "Stress-corrosion cracking needs stress, material susceptibility, and environment",
        body: "Stress-corrosion cracking demands tensile stress, a specific environment, and a susceptible alloy — simultaneously. Remove any one and the cracks stop. That is why the defenses are plural: lower the stress (shot peening, annealing), change the alloy, or remove the environment. Branched cracks with little visible metal loss are the signature; by the time you see them, the design already failed.",
        formula: "SCC ⟺ tensile stress ∧ specific environment ∧ susceptible alloy",
      },
    ],
    bench: "corrocheck",
    prompt:
      "Couple two metals, pick the environment, set the area ratio — then call the risk and name the mechanism. || The verdict must name the anode, the driver, and the protection that breaks the cell. || Run the Silver Bridge case in your head: steel, wet pin, sustained tension — which mechanism, and what would you have inspected?",
    note: "Potentials are approximate seawater values for teaching. Real galvanic work uses measured potentials in the actual electrolyte.",
    checks: [
      {
        prompt: "Aluminum (−0.75 V) bolted to carbon steel (−0.60 V) in seawater: the anode is…",
        options: [
          "Aluminum",
          "Carbon steel",
          "Neither — they are compatible",
          "Whichever part is smaller",
        ],
        answer: 0,
        why: "The more negative metal dissolves: aluminum at −0.75 V is anodic to steel at −0.60 V by 0.15 V. Size sets the rate, not the direction.",
      },
      {
        prompt: "A small anode coupled to a large cathode means…",
        options: [
          "Fast, localized attack on the small part",
          "Slow, even corrosion",
          "No corrosion — the cathode protects everything",
          "The cathode dissolves instead",
        ],
        answer: 0,
        why: "A small anode connected to a large cathode can carry a high current per unit area. This concentrates metal loss in the smaller part.",
      },
      {
        prompt: "Branched cracks in a stainless bolt under tension in chloride service point to…",
        options: [
          "Stress-corrosion cracking",
          "Uniform corrosion",
          "Erosion",
          "Pure mechanical overload",
        ],
        answer: 0,
        why: "The combination of a susceptible alloy, tensile stress and chloride exposure makes stress-corrosion cracking a likely cause. The branched cracks support that diagnosis.",
      },
      {
        prompt: "The most reliable protection is the one that…",
        options: [
          "Breaks the cell — removes electrolyte, couple, or stress",
          "Applies the thickest paint",
          "Uses the noblest alloy everywhere",
          "Doubles the corrosion allowance",
        ],
        answer: 0,
        why: "Corrosion is a circuit: anode, cathode, electrolyte. Break any leg and the current stops. A barrier breaks the cell only while intact; paint thickness and corrosion allowance otherwise just buy time.",
      },
    ],
  },
  {
    id: "sustain",
    track: "materials",
    index: 27,
    title: "Embodied impacts and repair",
    minutes: 35,
    lede: "Compare the energy and emissions of making, using and repairing a part over its service life.",
    opening: { mode: "prose", heading: "Get the rule on the table first" },
    readFlow: [
      { kind: "idea", idea: 0, label: "Rule" },
      { kind: "idea", idea: 1, label: "Why it matters" },
      { kind: "example", heading: "Now apply it" },
      { kind: "idea", idea: 2, label: "Boundary or extension" },
      { kind: "move", heading: "Practical use" },
    ],
    start:
      "Primary production and recycled production can have very different energy and emissions burdens. Those differences belong in the same selection table as cost and mechanical properties. || End-of-life design also matters. A recyclable material is only useful if the product can actually be separated and recovered. || In many products, extending service life through repair or replacement of subcomponents can save more impact than optimizing the material alone.",
    use: "Whenever the brief mentions lifetime cost, carbon, or “sustainable” — and defensively, whenever it does not. || Add embodied energy and CO₂ per kilogram to the candidate table, multiply by the part mass, and compare against the use phase: a lighter part that saves fuel for ten years can repay a heavy embodied debt, and a disposable part never does. Then ask the repair questions: can it be disassembled, are the wear parts separable, does the joint outlive the product? || Stop when the recommendation names the end of life — recycle stream, remanufacture path, or landfill — and the design feature that makes that path real.",
    example:
      "Supplied teaching energy intensities: primary aluminum 200 MJ/kg, steel 30 MJ/kg, recycled aluminum 10 MJ/kg, on the same illustrative factory-gate basis. For the vehicle scenario only, assume a 1.5 MJ saving per kilogram removed per 1000 km. None is a current supplier quote or universal lifecycle value. A 2 kg aluminum bracket versus a 3 kg steel bracket for the same job. || Embodied: aluminum 2 × 200 = 400 MJ; steel 3 × 30 = 90 MJ. At the factory gate, aluminum is more than four times worse — and it is also the lighter part. Make it from recycled aluminum, 2 × 10 = 20 MJ, and it beats the steel's 90 MJ before it moves at all. || If the primary-aluminum bracket rides in a vehicle for 200,000 km, at roughly 1.5 MJ per kg per 1,000 km the 1 kg saved returns ~300 MJ against the 310 MJ debt — about break-even, which is why the use phase has to be computed, not assumed. If it sits in a warehouse rack, steel wins and it is not close. Sustainability is not a material property. It is a material property times a life.",
    ideas: [
      {
        heading: "Include embodied energy and emissions in the selection table",
        body: "MJ/kg and kg CO₂/kg sit in the table next to modulus and strength, and they screen and rank like anything else: a CO₂ ceiling is a hard screen, a carbon weight is a trade-study column. Primary aluminum's ~200 MJ/kg versus recycled's ~10 is a 20:1 spread — larger than almost any property gap between competing candidates, so it moves decisions.",
        formula: "impact = mass × embodied intensity; recycled Al ≈ 5% of primary",
      },
      {
        heading: "Recyclability depends on the whole product system",
        body: "Thermoplastics remelt; thermosets and most composites do not — they downcycle into filler if they are lucky. Alloys contaminate: tramp copper in steel scrap caps how much can be recycled into high-grade product. The material's recyclability is set as much by the collection stream and the alloy chemistry as by the part.",
      },
      {
        heading: "Repairability can reduce lifetime impact substantially",
        body: "The longest life is the one already built. Fasteners come apart; welds and structural adhesives mostly do not. Separable wear parts, accessible joints, and documented disassembly keep a product in service past its first failure — and every extra year divides the embodied debt by a larger number.",
      },
    ],
    bench: "shortlist",
    prompt:
      "Re-run the selection with the carbon column switched on: set a CO₂ ceiling or weight it in the trade study. || Watch which winner changes when embodied energy counts — and which does not, because the use phase dominates. || Write the end-of-life sentence: recycle, remanufacture, or landfill — and the design feature that earns it.",
    note: "Embodied numbers are representative teaching values. Real accounting follows a life-cycle assessment with a stated boundary — gate-to-gate numbers are not comparable to cradle-to-grave ones.",
    checks: [
      {
        prompt: "Recycling aluminum instead of smelting it from bauxite saves roughly…",
        options: ["95% of the energy", "50% of the energy", "10% of the energy", "None of the energy"],
        answer: 0,
        why: "Remelting scrap costs about 10 MJ/kg against ~200 MJ/kg primary — around 95% saved. The smelting step is the marathon; everything after it is cheap by comparison.",
      },
      {
        prompt: "A 2 kg aluminum bracket (200 MJ/kg) versus a 3 kg steel bracket (30 MJ/kg): embodied totals are…",
        options: ["400 MJ vs 90 MJ", "90 MJ vs 400 MJ", "Roughly equal", "Not comparable across metals"],
        answer: 0,
        why: "2 × 200 = 400 MJ against 3 × 30 = 90 MJ. The lighter part carries the heavier embodied debt — which is exactly why the use phase has to enter the trade study.",
      },
      {
        prompt: "The aluminum bracket can still win the trade study if…",
        options: [
          "Use-phase savings repay the embodied debt",
          "It is anodized",
          "Aluminum is always greener",
          "The steel is left unpainted",
        ],
        answer: 0,
        why: "Sustainability is a material property times a life. A kilogram saved on a vehicle repays megajoules in fuel; on a static rack it repays nothing. Surface finish does not move this ledger.",
      },
      {
        prompt: "Design for repair most directly means…",
        options: [
          "Joints that come apart and wear parts that separate",
          "Using as few materials as possible",
          "Thicker sections everywhere",
          "Avoiding fasteners",
        ],
        answer: 0,
        why: "Repair is disassembly plus replaceable wear parts — which is fasteners, not welds. Fewer materials helps recycling; separable joints help repair. They are different goals.",
      },
    ],
  },
];
