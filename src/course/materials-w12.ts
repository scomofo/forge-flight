import type { Lesson } from "./types.ts";

/**
 * Materials 101, Week 12 — Atomic order and microstructure.
 * Materials-track indices 4–6, following the week-11 bonding lessons. The
 * block through-line is structure → processing → properties → performance.
 * Evidence due: microstructure interpretation set (graintex bench).
 */
export const materialsW12Lessons: Lesson[] = [
  {
    id: "crystal",
    track: "materials",
    index: 4,
    title: "Crystal structures",
    minutes: 35,
    lede: "Count the atoms in a crystal cell, estimate density and explain why two metals with the same packing efficiency can bend differently.",
    opening: { mode: "prose", heading: "Start with the physical situation" },
    readFlow: [
      { kind: "example", heading: "Work one case" },
      { kind: "idea", idea: 0, label: "First idea" },
      { kind: "idea", idea: 1, label: "Second idea" },
      { kind: "idea", idea: 2, label: "Third idea" },
      { kind: "move", heading: "When to use it" },
    ],
    start:
      "A piece of aluminum looks solid all the way through. Zoom in on a single crystal and you’ll find a pattern of atoms that repeats in three directions. A unit cell is one block of that pattern. || In aluminum, atoms sit at the corners of a cube and at the center of each face. That arrangement is called face-centered cubic (FCC). In body-centered cubic (BCC) iron, one atom sits in the middle of the cube instead. || Magnesium has a third arrangement, hexagonal close-packed (HCP). Compare it with aluminum. The atoms pack just as tightly, yet magnesium sheet can be harder to bend at room temperature.",
    use: "You have a proposed crystal structure and want to check it against a measured density. || Count the atoms in the cell. Multiply by the mass of one atom, then divide by the cell volume. Convert the edge length before you cube it. || If the values disagree, check the units, atom count and radius. A close match is useful evidence, but more than one structure can fit.",
    example:
      "For aluminum, use an atomic radius r = 143 pm and a molar mass M = 26.98 g/mol. With Avogadro’s constant N_A = 6.02214076 × 10²³ mol⁻¹, each atom has mass M/N_A. || Follow the diagonal across a face. Two corner radii plus one diameter give 4r. Since the diagonal is a√2, the edge a = 2√2 × 143 pm ≈ 404.465 pm. Each picometre is 10⁻¹⁰ cm, so a³ ≈ 6.617 × 10⁻²³ cm³. Four atoms have mass 4M/N_A ≈ 1.792 × 10⁻²² g. Divide mass by volume to get 2.71 g/cm³. || The reference value is 2.70 g/cm³. The estimate comes from the radius and molar mass as well as the atom arrangement, not from geometry alone. Rounding the edge to 404 pm before cubing gives 2.72 g/cm³.",
    ideas: [
      {
        heading: "Counting atoms shared by several cells",
        body: "Look at a corner of the cube. Four cubes meet there on one level and four more meet on the next level. Each cube gets one eighth of the corner atom. A face atom belongs to two cubes, so it contributes half an atom. That gives four atoms per FCC cell. For BCC, the same corners plus one whole atom in the center give two.",
        formula: "FCC: 8×(1/8) + 6×(1/2) = 4 atoms",
      },
      {
        heading: "What packing efficiency tells you",
        body: "Divide the volume of the spheres by the volume of the cell. For FCC, four spheres give 4 × (4πr³/3). Divide by (2√2 r)³ to get about 0.74. Simple cubic (SC) gives 0.52. The spaces between spheres are gaps in this geometric model, not air pockets in the metal.",
        formula: "SC 52% · BCC 68% · FCC 74% · HCP 74%",
      },
      {
        heading: "Why packing alone can’t predict a bend",
        body: "A slip system pairs a plane of atoms with a direction in which layers can slide. FCC metals have twelve common slip systems. In HCP magnesium at room temperature, the three easiest systems all lie on parallel planes. Some bends need slip on other planes, which takes more stress. Forming also depends on the alloy, temperature and grain orientation.",
        formula: "Pure iron at ordinary pressure changes from BCC (α) to FCC (γ) near 912 °C.",
      },
    ],
    bench: "unitcell",
    prompt:
      "Start with FCC aluminum at 143 pm. Predict what happens to density if you increase the radius to 150 pm while keeping the mass fixed. || Return to 143 pm. Switch from FCC to HCP without changing the element. How much does the density change? || Compare the slip systems. Explain why a density measurement alone can’t identify the crystal structure.",
    note: "The model treats atoms as touching spheres. Switching structure lets you test a hypothetical arrangement. Real aluminum at room temperature is FCC.",
    checks: [
      {
        prompt: "How many atoms are in one FCC conventional unit cell?",
        options: ["4", "2", "6", "1"],
        answer: 0,
        why: "Corners give 8 × 1/8 = 1, faces give 6 × 1/2 = 3, total 4. BCC has 2, HCP's conventional cell has 6, simple cubic has 1.",
      },
      {
        prompt:
          "Copper is FCC with a measured cell edge a = 361.5 pm and molar mass 63.55 g/mol. What theoretical density does the structure predict?",
        options: ["≈ 8.94 g/cm³", "≈ 4.47 g/cm³", "≈ 2.23 g/cm³", "≈ 13.4 g/cm³"],
        answer: 0,
        why: "The edge is 361.5 × 10⁻¹⁰ cm, so the volume is 4.72 × 10⁻²³ cm³. The four atoms weigh 4 × 63.55 / (6.022 × 10²³) ≈ 4.22 × 10⁻²² g. Dividing gives about 8.94 g/cm³. An answer half as large often means you counted two atoms instead of four.",
      },
      {
        prompt: "Which structure gives common metals such as copper and aluminum many easy slip directions on different planes at room temperature?",
        options: ["FCC", "HCP", "Simple cubic", "Diamond cubic"],
        answer: 0,
        why: "The twelve common FCC slip systems give grains with different orientations several ways to deform. HCP magnesium often has fewer easy options at room temperature. The processing history also matters.",
      },
      {
        prompt: "Room-temperature α-iron is…",
        options: ["BCC", "FCC", "HCP", "Amorphous"],
        answer: 0,
        why: "At ordinary pressure, pure iron has a BCC structure at room temperature. Near 912 °C it changes to FCC, a structure that can hold more dissolved carbon. In steel, the transformation temperatures depend on composition.",
      },
    ],
  },
  {
    id: "graintex",
    track: "materials",
    index: 5,
    title: "Grains, texture, and anisotropy",
    minutes: 35,
    lede: "Estimate the effect of grain size on yield strength and decide how to test whether a rolled sheet is stronger in one direction.",
    opening: { mode: "steps", heading: "Build the idea", labels: ["Situation", "Model", "Takeaway"] },
    readFlow: [
      { kind: "idea", idea: 0, label: "Start here" },
      { kind: "example", heading: "See it in numbers" },
      { kind: "idea", idea: 1, label: "What changes" },
      { kind: "move", heading: "Use the rule" },
      { kind: "idea", idea: 2, label: "One more consequence" },
    ],
    start:
      "Take two samples of the same steel and polish and etch their surfaces. The dark outlines mark where one crystal ends and another begins. Each crystal is a grain. || A moving defect called a dislocation lets layers of atoms slip. Grain boundaries can slow it down. In this steel, smaller grains put more boundaries in its path, so it takes more stress to start permanent deformation. || Grain size is only part of the story. If many grains point the same way, the metal has texture. It may then behave differently along and across the sheet. That dependence on direction is called anisotropy.",
    use: "You’re comparing samples of the same alloy with different grain sizes. || Check the units of the Hall–Petch constant k. If it contains √m, convert the mean grain diameter d to metres before taking its square root. || Check that both samples fall within the size range used to fit the constants. If loading direction matters, compare tests along and across the sheet.",
    example:
      "One steel sample has grains averaging 100 μm across. The other averages 25 μm. Use the same fitted constants for both, σ₀ = 100 MPa and k = 0.50 MPa·√m. || For the coarse grains, √d = √(100 × 10⁻⁶ m) = 0.010 √m, so σy = 100 + 0.50/0.010 = 150 MPa. For the fine grains, √d = 0.005 √m and σy = 100 + 0.50/0.005 = 200 MPa. || Reducing the diameter to a quarter doubles the contribution from grain boundaries, from 50 to 100 MPa. The total yield strength rises by only a third because the starting term stays at 100 MPa.",
    ideas: [
      {
        heading: "Grain boundaries interrupt the lattice",
        body: "A boundary separates regions where the atoms line up differently. On a polished surface, an etchant can attack the boundaries faster than the grain interiors. Look for lines that meet to outline grains. A polishing scratch usually cuts straight across several of them.",
        formula: "σy = σ₀ + k / √d",
        help: [{ concept: "hall-petch" }],
      },
      {
        heading: "Hall–Petch has limits",
        body: "Hall–Petch is a fit to measurements. In some metals with grains only a few nanometres across, sliding along boundaries can replace slip within the grains. At high temperatures, boundary sliding can also contribute to slow deformation under a steady load, called creep.",
        formula: "σ₀ is the fitted starting stress. The term k/√d estimates the extra strength from grain boundaries.",
      },
      {
        heading: "Test a sheet in two directions",
        body: "Cut two identical test strips from the same rolled sheet. Align the first with the rolling direction and turn the second 90°. If the yield stresses differ consistently across repeated tests, you have evidence of anisotropy. Rolling can rotate grains into preferred orientations, but you need the test results to say which direction is stronger.",
      },
    ],
    bench: "microinterp",
    prompt:
      "Read each microscope description. Which detail helped you identify the feature? || Choose its likely effect on the material, then compare your reasoning with the feedback. || For the copper sample, predict what would happen to yield strength if the grain diameter were cut in half.",
    note: "Each case describes a view through a microscope. In a real comparison, check the scale bar first. A few grains might fill the view simply because you increased the magnification.",
    checks: [
      {
        prompt: "Refining grain size from 100 μm to 25 μm does what to yield strength?",
        options: [
          "Raises it — more boundary per volume blocks slip",
          "Lowers it — smaller grains slide past each other",
          "Nothing — chemistry is unchanged",
          "Raises ductility but not strength",
        ],
        answer: 0,
        why: "For these samples the grain-boundary term rises from 50 to 100 MPa. Add the same 100 MPa starting stress to each.",
      },
      {
        prompt: "Why are some high-temperature turbine blades cast as single crystals?",
        options: [
          "Eliminate grain boundaries as creep paths",
          "Raise the melting point",
          "Make them cheaper to machine",
          "Improve room-temperature hardness",
        ],
        answer: 0,
        why: "Under steady load at high temperature, grains can slide past each other and tiny cavities can grow along the boundaries. A single crystal removes this route to creep. Other creep mechanisms can still operate.",
      },
      {
        prompt: "A rolled sheet's strength can differ by direction because…",
        options: [
          "Rolling develops texture — preferred grain orientation",
          "Rolling adds carbon to the steel",
          "The sheet is thicker along that direction",
          "Rolling removes all grain boundaries",
        ],
        answer: 0,
        why: "Deformation rotates grains into preferred orientations, so slip systems line up unevenly with the load. But which direction tests strongest depends on the grade and its processing — use the measured orientation for the grade; never assume the rolling direction is strongest.",
      },
      {
        prompt: "An etchant reveals a network of dark lines outlining individual grains. What are the lines most likely to be?",
        options: [
          "Grain boundaries, attacked faster by the etchant",
          "Scratches from polishing",
          "Cracks in the sample",
          "The microscope's reticle",
        ],
        answer: 0,
        why: "The disordered boundary corrodes faster than the ordered grain interior, so etching reveals the mosaic as dark lines. Polish scratches run straight across grains; these follow the grain shapes.",
      },
    ],
  },
  {
    id: "disorder",
    track: "materials",
    index: 6,
    title: "Amorphous solids and what microscopes show",
    minutes: 35,
    lede: "Predict when a cooling liquid forms glass and compare the elastic energy stored in two materials.",
    opening: { mode: "prose", heading: "Get the rule on the table first" },
    readFlow: [
      { kind: "idea", idea: 0, label: "Rule" },
      { kind: "idea", idea: 1, label: "Why it matters" },
      { kind: "example", heading: "Now apply it" },
      { kind: "idea", idea: 2, label: "Boundary or extension" },
      { kind: "move", heading: "Practical use" },
    ],
    start:
      "Pull a piece of steel and a sample of metallic glass. Both stretch and spring back under small loads. Which one can store more energy before it stops springing back? || The steel contains crystals. The metallic glass is amorphous, which means its atoms have local neighbors but no repeating pattern over long distances. Ordinary crystal slip is unavailable. || A metallic glass can stretch elastically quite far. Once permanent deformation starts, it can concentrate in a thin region called a shear band. The sample may then break abruptly.",
    use: "You’re examining a broken part. || Look for small dimples where tiny voids grew and joined or for flat facets where a crack followed crystal planes. Record which features appear near the origin and which appear near the final break. || Check the load history and material before drawing a conclusion. For example, a fatigue crack can grow slowly, then leave dimples when the remaining section tears.",
    example:
      "The example zirconium-based metallic glass reaches its elastic limit at 1.9 GPa and 2% strain. The steel reaches its limit at 1.5 GPa and 0.75%. || Calculate each shaded triangle as ½ × stress × strain. Use a fraction for strain and MPa for stress. For the glass, ½ × 1900 × 0.020 = 19 MJ/m³. For the steel, ½ × 1500 × 0.0075 ≈ 5.6 MJ/m³. || The glass stores about 3.4 times as much recoverable energy per unit volume at its limit. If the load exceeds that limit, the steel in this example can stretch permanently before breaking. Those are two different reasons to choose a material.",
    ideas: [
      {
        heading: "How glass softens",
        body: "At fixed pressure, a pure crystal in equilibrium melts at a particular temperature. Many alloys melt over a range. A glass has no crystal lattice to melt. As you heat it, the atoms can rearrange more quickly and the material softens over a range called the glass transition.",
        formula: "Tg marks the glass transition. Its measured value depends on how fast the sample is heated or cooled.",
      },
      {
        heading: "How fast does the liquid have to cool?",
        body: "Crystals need time to start and grow. Cool a liquid fast enough and its atoms lose mobility before a crystal can form. The minimum rate needed is the critical cooling rate. It varies widely, from a modest rate for a window glass composition to much faster cooling for many metal alloys.",
      },
      {
        heading: "Which microscope would help?",
        body: "A light microscope can reveal grain outlines on an etched surface. A scanning electron microscope (SEM) shows fine surface details such as dimples. A transmission electron microscope (TEM) sends electrons through a thin sample and can reveal individual dislocations.",
        formula: "Typical detail visible in these examples ranges from micrometres (optical) to nanometres (SEM) and atomic columns (TEM).",
      },
    ],
    bench: "glassform",
    prompt:
      "Set the cooling rate to 100 K/s and compare the three materials. Which ones form glass in the model? || Choose the zirconium-based alloy. Lower the rate until crystals form, then raise it one step. What is the minimum rate for glass? || In a thick casting, the center may cool more slowly than the surface. Where would you expect crystals to form first?",
    note: "The bench uses example cooling rates and a sharp cutoff. A real sample can contain both glass and crystals. A cooling rate alone cannot tell you its strength or corrosion resistance.",
    checks: [
      {
        prompt: "A metallic glass is very strong mainly because…",
        options: [
          "It has no dislocations or slip planes to move",
          "Its atoms are packed tighter than any crystal",
          "It contains no grain boundaries to corrode",
          "It is always a composite",
        ],
        answer: 0,
        why: "Crystals can deform as dislocations move through a lattice. A metallic glass lacks that lattice. It can still deform by local rearrangements of groups of atoms.",
      },
      {
        prompt: "What do tiny dimples on one region of a fracture surface tell you about that region?",
        options: [
          "Ductile — microvoids nucleated, grew, and coalesced",
          "Brittle cleavage along crystal planes",
          "Fatigue, from cyclic loading",
          "Corrosion-assisted cracking",
        ],
        answer: 0,
        why: "Each dimple marks a tiny void where the material stretched before it tore. This evidence describes local deformation. Other parts of the fracture can tell a different story.",
      },
      {
        prompt: "The glass transition differs from melting in that…",
        options: [
          "It happens over a temperature range with no latent heat",
          "It only occurs in metals",
          "It is sharper and releases latent heat",
          "It requires a crystal lattice to break",
        ],
        answer: 0,
        why: "The glass transition is a gradual change in mobility. Melting involves the latent heat needed to transform a crystalline solid into a liquid.",
      },
      {
        prompt: "Which cooling strategy is most likely to produce a metallic glass from a liquid alloy?",
        options: [
          "Cool faster than its critical cooling rate",
          "Cool as slowly as possible",
          "Add grain refiners",
          "Anneal after casting",
        ],
        answer: 0,
        why: "Rapid cooling can leave too little time for crystals to form and grow. Each alloy has its own critical rate.",
      },
    ],
  },
];
