import type { Lesson } from "./types.ts";

/**
 * Materials 101, Week 20 — Materials synthesis (capstone week of the
 * Materials block). These three lessons are materials-track indices
 * 28–30. Evidence due: closed-book mastery check + Glider Lab II. Block
 * gate: at least 70% on the mastery check, plus a filed correction for
 * every missed chain-reasoning or failure-diagnosis item, before
 * Engineering 101.
 *
 * These are not ordinary lessons. They teach and assess synthesis: tracing
 * every property claim to structure, processing, or test; chaining the
 * whole block into one argument; and finding the binding constraint instead
 * of the "best material".
 */
export const materialsW20Lessons: Lesson[] = [
  {
    id: "matmethod",
    track: "materials",
    index: 28,
    title: "The synthesis method for materials",
    minutes: 40,
    lede: "Document where your material data came from and use a limiting case to check that a prediction makes sense.",
    opening: { mode: "prose", heading: "Start with the physical situation" },
    readFlow: [
      { kind: "example", heading: "Work one case" },
      { kind: "idea", idea: 0, label: "First idea" },
      { kind: "idea", idea: 1, label: "Second idea" },
      { kind: "idea", idea: 2, label: "Third idea" },
      { kind: "move", heading: "When to use it" },
    ],
    start:
      "A defensible material choice includes the assumptions and evidence behind it, not just the material name. || Handbook properties, load factors, manufacturing assumptions, and environmental conditions all have limits. Synthesis means carrying those limits into the final decision. || Record whether each important input is assumed, derived, or measured. When test results disagree with the prediction, use that record to decide what to investigate first.",
    use: "Any problem that needs more than one week's machinery — which is every real problem. || Open the ledger first: for each claim write whether it traces to structure, processing, or test, what breaks if it is false, and which limiting case would expose it. Then chain: structure → processing → properties → performance, each handoff stated in a sentence, dimensions checked at every joint. Then test limits: E → ∞, σ → 0, d → ∞, and demand sane behavior. When prediction and measurement disagree, autopsy the ledger before the arithmetic. || Stop when every claim has a provenance, every joint has a unit check, and you can name the assumption most likely to be wrong and what would prove it.",
    example:
      "Carburizing at 950 °C for 4 h predicts a 0.80 mm diffusion length (W13: 2√(Dt)). || The measured depth, on the same basis, is 0.55 mm. The arithmetic is not wrong — the ledger is: 'furnace held 950 °C' was marked assumed, and the thermocouple read about 60 °C high — the furnace actually held ~890 °C. Arrhenius makes D collapse as the temperature drops, so a small lie in T becomes a large lie in depth. || The disagreement was never in the square root; it was in the assumption nobody wrote down. Write it down next time.",
    ideas: [
      {
        heading: "Record where each important input came from",
        body: "A property number traces to exactly three places: structure (bonding, crystal, defects), processing (what was done to it), or test (what was measured on this part). A number with no provenance is a rumor wearing units. When you catch yourself writing 'steel is strong,' stop and ask which steel, which treatment, which test — the ledger forces the question before the decision.",
      },
      {
        heading: "Check each handoff in the analysis chain",
        body: "A multi-week argument is a supply chain: Week 11's bonding sets Week 18's family, Week 15's treatment sets Week 14's curve, Week 16's toughness sets Week 19's selection. Restate each handoff in a sentence: 'the quench froze zinc and magnesium in solution, so the aged 7075 yields at 505 MPa.' If you cannot say the handoff in words, the chain has a gap in it.",
      },
      {
        heading: "Use limiting cases to test whether the model behaves sensibly",
        body: "Drive the parameters to extremes and demand sane behavior: E → ∞ must drive deflection to zero; σ → 0 must drive the critical crack size to infinity; grain size → ∞ must recover the single-crystal strength σ₀. A model that misbehaves at the limit will not redeem itself at the nominal point. Limit tests cost seconds and they test the model's shape, not its arithmetic.",
      },
    ],
    bench: "matledger",
    prompt:
      "Pick the spar scenario and build its assumption ledger: each claim, whether it traces to structure, processing, or test, what breaks if it is false, and which limiting case would expose it. || Then name the assumption most likely to be wrong, and what would prove it.",
    note: "The ledger persists in this browser. A ledger with three honest 'assumed' entries beats a page of arithmetic with none.",
    checks: [
      {
        prompt: "In a synthesis problem, the first thing you write is…",
        options: [
          "The assumption ledger",
          "The governing equation",
          "The material choice",
          "The numerical answer",
        ],
        answer: 0,
        why: "Claims bound the answer's authority; the equation is only valid inside them. Writing the choice first is how parts get built from handbook numbers nobody traced.",
      },
      {
        prompt: "A number's 'provenance' means…",
        options: [
          "Whether it traces to structure, processing, or test",
          "Which textbook it came from",
          "How many significant figures it has",
          "Whether it is in SI units",
        ],
        answer: 0,
        why: "Provenance is the chain of custody: structure, processing, or test. A textbook citation is not custody — the book's number was measured on someone else's specimen.",
      },
      {
        prompt: "Your predicted diffusion depth is 0.80 mm; the measured depth is 0.55 mm. First move:",
        options: [
          "Interrogate the assumption ledger — especially the furnace temperature",
          "Recheck the diffusion-length arithmetic",
          "Run it longer and average the two depths",
          "Declare diffusion theory useless",
        ],
        answer: 0,
        why: "Disagreement autopsies start with assumptions, not arithmetic: D is exponential in temperature, so a small T error dominates the error budget. Recomputing the same 2√(Dt) returns the same answer.",
      },
      {
        prompt: "A model gives the right nominal deflection but diverges as E → ∞. You should…",
        options: [
          "Distrust the model — limits test the model's shape, not its arithmetic",
          "Use it anyway — the nominal point is what matters",
          "Add a fudge factor at high E",
          "Recompute with more precision",
        ],
        answer: 0,
        why: "A limit failure means the model itself is wrong in that regime; precision cannot fix a wrong shape. The nominal agreement was luck, not validation.",
      },
    ],
  },
  {
    id: "sparsynth",
    track: "materials",
    index: 29,
    title: "The spar, end to end",
    minutes: 50,
    lede: "Calculate the stress and deflection of a 4 × 6 mm wing spar and explain which requirement determines your choice of material.",
    opening: { mode: "steps", heading: "Build the idea", labels: ["Situation", "Model", "Takeaway"] },
    readFlow: [
      { kind: "idea", idea: 0, label: "Start here" },
      { kind: "example", heading: "See it in numbers" },
      { kind: "idea", idea: 1, label: "What changes" },
      { kind: "move", heading: "Use the rule" },
      { kind: "idea", idea: 2, label: "One more consequence" },
    ],
    start:
      "The spar trade study combines load, bending, stiffness, allowables, durability, and manufacturing. No material wins every category. || Work through the chain in order: gust load → root moment → stress and deflection → allowable checks → fatigue and fracture → manufacturing route. || The binding requirement may not be the one you expected. Let the calculations identify what actually controls the decision.",
    use: "Requirements first: name the loads, the section, and the deflection limit. || Compute the chain link by link — M = (L/2)(s/2) with L the total lift, s the half-span and the lift spread uniformly; σ = Mc/I; δ = w·s⁴/(8EI) with w = L/(2s); allowable = strength/FoS — checking units at every joint. Then run the failure sanity checks: fatigue ratio against long-life fatigue strength, critical crack size against the part's dimensions. Then price each survivor: mass, processing route, what the choice assumes. || Stop when every candidate has a strength margin, a stiffness verdict, a mass, and a named binding constraint — and the call cites its week for every link.",
    example:
      "Use the reference glider data. The 100 g glider carries 2.5 times its weight in a gust, or 2.45 N. Each 250 mm half-span supports half that load, uniformly distributed. Its root moment is 0.153 N·m. For the 4 × 6 mm section with 6 mm bending depth, I = 72 mm⁴ and c = 3 mm. The bending stress is 6.4 MPa. || Compare this stress with the supplied strengths divided by the safety factors. The limits are 337 MPa for 7075-T6 aluminum, 17.5 MPa for balsa and 800 MPa for carbon composite. All three meet this requirement. Compare the predicted tip deflections with the 5 mm limit. Balsa deflects 11.1 mm, aluminum 0.46 mm and carbon 0.25 mm. || Balsa is the lightest at 0.96 g but deflects too far. Of the two options that meet both limits, carbon is lighter at 9.6 g per half-wing spar compared with 16.9 g for aluminum. What changes if you can increase the depth of the balsa spar?",
    ideas: [
      {
        heading: "Let the calculations identify the binding constraint",
        body: "Compute every margin and let the smallest one name the driver. Here strength margins run 2.7× to 125× while the stiffness screen disqualifies the lightest candidate outright. Assuming the driver — 'it's a strength problem' — optimizes the wrong link; the chain finds it for you.",
        formula: "σ = M·c/I, δ = w·s⁴/(8·E·I) with s = half-span, allowable = strength / FoS",
      },
      {
        heading: "A stiffness requirement can control even when strength easily passes",
        body: "Balsa's 2.7× strength margin next to its 11 mm sag is the whole lesson in one spar: for light, slender structures, E governs and σ_y is along for the ride. This is why the selection indices of Week 19 exist — E/ρ and E^(1/2)/ρ rank what σ_y/ρ cannot. Match the index to the binding constraint or the ranking lies.",
      },
      {
        heading: "Every link cites its week",
        body: "Traceability is the deliverable: loads from the physics block's force balance, the beam from Weeks 6–7 tools, allowables from Week 14, the fatigue and fracture sanity from Week 16, the T6 route from Weeks 13, 15, and 17, the ranking from Week 19. A chain you can audit link by link is a decision you can defend; a number alone is a preference.",
      },
    ],
    bench: "sparlab",
    prompt:
      "Glider Lab II: lock your predictions for the reference spar — root bending stress, tip deflection in balsa and in aluminum, and which constraint binds. || Then face the chain's numbers and autopsy any disagreement: name the suspect assumption.",
    note: "Locked predictions cannot be edited after reveal — that is the point. A wrong prediction with a good autopsy beats a right one you never committed to.",
    checks: [
      {
        prompt: "In the spar chain, the binding constraint turned out to be…",
        options: ["Stiffness", "Strength", "Corrosion", "Cost"],
        answer: 0,
        why: "All three options have strength margins of at least 2.7 in this calculation. The lightest one, balsa, exceeds the deflection limit. That makes stiffness the deciding constraint.",
      },
      {
        prompt: "Doubling the spar's depth (height) changes the bending stress by…",
        options: [
          "Dividing it by 4 — σ ∝ 1/h²",
          "Halving it — σ ∝ 1/h",
          "Dividing it by 8 — σ ∝ 1/h³",
          "Nothing — depth only affects deflection",
        ],
        answer: 0,
        why: "σ = Mc/I with I = bh³/12 and c = h/2 gives σ = 6M/(bh²) — stress falls with the square of depth. Depth is the cheapest stiffness and strength you can buy, which is why spars are deep, not wide.",
      },
      {
        prompt: "The aluminum spar's critical crack size came out ≈ 6.6 m — longer than the spar. This means…",
        options: [
          "Fracture is not the driver at these stresses; other modes decide",
          "The fracture calculation is wrong",
          "The spar will fail by fracture first",
          "K_IC is irrelevant for aluminum",
        ],
        answer: 0,
        why: "A crack several metres long couldn’t fit in this spar. The simplified equation is outside its geometric range at that size. It suggests fracture is unlikely to govern this classroom comparison, but it cannot establish the strength of a damaged spar.",
      },
      {
        prompt: "The fatigue check showed the aluminum spar's operating stress at 4% of its long-life (5×10⁸-cycle) fatigue strength. The correct reading is…",
        options: [
          "Effectively infinite life — fatigue doesn't drive this design",
          "The part will fail in fatigue anyway",
          "The spar will crack within a few thousand gusts",
          "The gust factor must be wrong",
        ],
        answer: 0,
        why: "The low stress suggests fatigue is unlikely to govern this classroom comparison. Aluminum has no true endurance limit. A service-life estimate would need the actual load history, local stresses and environmental conditions.",
      },
    ],
  },
  {
    id: "matmastery",
    track: "materials",
    index: 30,
    title: "The closed-book mastery check",
    minutes: 60,
    lede: "Use a result from one calculation in the next, identify likely causes of failure and explain any corrections you make.",
    opening: { mode: "prose", heading: "Get the rule on the table first" },
    readFlow: [
      { kind: "idea", idea: 0, label: "Rule" },
      { kind: "idea", idea: 1, label: "Why it matters" },
      { kind: "example", heading: "Now apply it" },
      { kind: "idea", idea: 2, label: "Boundary or extension" },
      { kind: "move", heading: "Practical use" },
    ],
    start:
      "Open Try for the 12-question Materials mastery check. You’ll solve four linked calculation problems, diagnose four failures and answer four questions on other materials topics. || The score target is 70%. Nine correct answers out of twelve is the lowest score that meets it. You’ll also file a correction for each missed chain or failure question. || The Check tab has a separate four-question quiz about this process. All Engineering lessons stay open regardless of your score.",
    use: "After you score the mastery check, review your missed questions. || Find the first point where your reasoning went wrong. Write the corrected steps and explain how you’ll catch that error next time. Select File correction when you’re ready. || Review the number filed. If you scored below 70%, retake the check after working through your corrections.",
    example:
      "An alloy contains 40 wt% of a component. At the two ends of its tie line, α contains 20 wt% and β contains 80 wt%. You calculated that 67% of the alloy is β. || You used the segment nearest β. The opposite segment gives the β fraction, (40 − 20)/(80 − 20) = 1/3, or about 33%. || Check the weighted average. Two thirds of 20 plus one third of 80 gives 40 wt%, the original composition. Swapping the fractions would give 60 wt%.",
    ideas: [
      {
        heading: "Which questions need a correction?",
        body: "Suppose you missed one question in each group. That gives you 9/12, or 75%. File two corrections, one for the chain question and one for the failure question. You can review the mixed question without writing a correction.",
      },
      {
        heading: "Keep the units with the numbers",
        body: "A chain question uses one result in another calculation. For example, if a bending moment is given in N·m and your beam dimensions are in millimetres, convert the moment to N·mm first. The bending stress will then come out in N/mm², which is MPa.",
      },
      {
        heading: "Look for clues in the loading history",
        body: "A part slowly stretching under a steady load at high temperature suggests creep. A crack growing over repeated load cycles suggests fatigue. In your correction, name the observation that supports your choice and one other cause worth checking.",
      },
    ],
    bench: "matcheck",
    prompt:
      "Answer all twelve questions without consulting your notes. || Choose Score the check. Review each question you missed and file any required corrections. || Compare your score with the target and decide what to revisit.",
    note: "This browser saves your drafts as you type. Editing a filed correction turns it back into a draft until you file it again.",
    checks: [
      {
        prompt: "What do you need to complete the 12-question Materials mastery check?",
        options: [
          "≥ 70% on the check plus a filed correction for every missed chain/failure item",
          "≥ 70% on the check, nothing else",
          "A filed correction for every missed item regardless of score",
          "100% on the chain items",
        ],
        answer: 0,
        why: "Nine correct answers meet the 70% target. File a written correction for every missed chain or failure question to finish the mastery exercise.",
      },
      {
        prompt: "Why does the mastery check ask you to correct missed chain and failure questions?",
        options: [
          "They are the load-bearing skills: chaining weeks and diagnosing modes",
          "They are the easiest to grade",
          "The other weeks matter less",
          "Tradition",
        ],
        answer: 0,
        why: "Later design work uses these same skills. A unit error in a calculation or an incorrect diagnosis can change which material you choose.",
      },
      {
        prompt: "A good filed correction contains…",
        options: [
          "The named error, a re-derivation, and the failed instinct",
          "The correct answer letter",
          "An apology for missing it",
          "A promise to study harder",
        ],
        answer: 0,
        why: "When you explain why you picked the original answer, you can spot the same mistake on a different problem.",
      },
      {
        prompt: "You score 67% (8 of 12). What happens?",
        options: [
          "Retake the check — and file corrections for the missed chain/failure items regardless",
          "File corrections and move on",
          "Retake only the missed items",
          "The gate opens on effort",
        ],
        answer: 0,
        why: "Eight out of twelve is about 67%, below the target. Work through the missed chain and failure questions before retaking the check.",
      },
    ],
  },
];
