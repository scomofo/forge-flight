import type { Lesson } from "./types.ts";

/**
 * Engineering 101, Week 30 — Capstone integration (capstone week of the
 * Engineering block and of the whole course). These three lessons close the
 * engineering track (indices 28–30). Evidence due: capstone design
 * package + final review. Final gate: a simulation score alone is
 * insufficient — the learner must show a requirement, a model, a test, a
 * mismatch, and a justified revision; the closed-book check closes at 70%
 * with corrections filed for missed full-cycle items.
 *
 * These are not ordinary lessons. They teach and assess the full design
 * cycle: stating demands a design can lose to, predicting before testing,
 * naming the disagreement honestly, and changing one thing for a stated
 * reason. The glider is the integrating artifact.
 */
export const engineeringW30Lessons: Lesson[] = [
  {
    id: "capmethod",
    track: "engineering",
    index: 28,
    title: "The full cycle is the course",
    minutes: 40,
    lede: "Build a design report that explains what you expected, what the test showed and what you’d change.",
    opening: { mode: "prose", heading: "Start with the physical situation" },
    readFlow: [
      { kind: "example", heading: "Work one case" },
      { kind: "idea", idea: 0, label: "First idea" },
      { kind: "idea", idea: 1, label: "Second idea" },
      { kind: "idea", idea: 2, label: "Third idea" },
      { kind: "move", heading: "When to use it" },
    ],
    start:
      "Suppose a wing bends more than you predicted but still meets the limit. Would you change the wing, the test or your model? || Start by writing down what the wing has to do and how you’ll measure it. Record a prediction before you look at the test result. Then compare the two numbers and ask which assumptions could explain the difference. || Your capstone report has five sections. A reader should be able to follow your reasoning from the requirement to the change you propose.",
    use: "Start a report as soon as you know the requirement. || Write down the limit, units and load case. Explain how you predicted the result, including any assumptions. Record the test conditions and uncertainty, then describe the difference and one change you would test. || Check that all five sections have evidence. Score each from 0 to 2. You need at least 1 in each section and 7 out of 10 overall.",
    example:
      "The spar tip must deflect no more than 5 mm under the 2.5 g gust load. For the 7075-T6 aluminum spar, a beam with a perfectly fixed root gives a prediction of 0.46 mm. A hypothetical rig test under the same distributed load gives 0.61 ± 0.05 mm. || The test value is 0.15 mm higher, about 33% of the prediction. The predicted value falls outside the supplied range of 0.56–0.66 mm. Prediction uncertainty is not yet quantified, so we can’t judge statistical significance from those numbers alone. || Could the glued joint rotate slightly? If it accounts for the entire difference, a 250 mm spar needs only 0.15/250 = 0.0006 radians of root rotation. Model the joint as a torsional spring, predict the deflection at a second load, and test that prediction before accepting the change.",
    ideas: [
      {
        heading: "Each stage of the cycle checks a different kind of error",
        body: "A requirement gives the pass line. A model gives a prediction. A test gives you something to compare it with. The last two sections explain the difference and how you’d check a possible cause.",
        formula: "requirement → model → test → mismatch → revision",
      },
      {
        heading: "Record the prediction before seeing the test result",
        body: "If you use a measurement to adjust your model, that measurement has helped set the model’s parameters. Keep a second load case aside so you can see how well the revised model predicts a new result.",
      },
      {
        heading: "Use the mismatch to justify a specific revision",
        body: "A spring at the root represents flexibility in the joint. A lower beam modulus would also increase tip movement. Measuring rotation at the joint helps distinguish those explanations. Check the affected margins again after any change.",
      },
    ],
    bench: "cappackage",
    prompt:
      "Write a requirement, a model prediction, a test result, a comparison and one justified revision. || Score each section from 0 to 2 using the rubric. Check that all five have evidence and that your total reaches 70%.",
    note: "Your work stays in this browser. The score records your own assessment. Ask someone else to read your reasoning if you want an independent review.",
    checks: [
      {
        prompt: "The capstone gate fails a package that…",
        options: [
          "Scores 100% on the simulation but shows no test, mismatch, or revision",
          "Shows a test that disagrees with the model",
          "Revises the model after the test",
          "Files a correction for a missed item",
        ],
        answer: 0,
        why: "The report needs evidence in all five sections and a total of at least 70%. A result that differs from your prediction gives you something to investigate.",
      },
      {
        prompt: "Why lock the prediction before the test?",
        options: [
          "To make the arithmetic harder",
          "A prediction written after the test is a description, and descriptions never fail",
          "The bench requires it for scoring",
          "To save time",
        ],
        answer: 1,
        why: "Recording the prediction first lets you see how much the model missed. If you fit it to the test result, you’ll need another test to check that fit.",
      },
      {
        prompt: "A justified revision…",
        options: [
          "Changes one thing, names why that thing and not another, and re-checks the margins it touched",
          "Changes everything until the numbers match",
          "Adds margin to cover the gap",
          "Blames the measurement",
        ],
        answer: 0,
        why: "Changing one variable makes it easier to tell what helped. Recheck any limits affected by the change.",
      },
      {
        prompt: "The five sections exist because…",
        options: [
          "Reports need five chapters",
          "Each catches a different failure of honesty — designs that cannot lose, predictions written after the test, claims with no uncertainty, disagreements averaged away, changes that explain nothing",
          "The syllabus says so",
          "Grading is easier in fives",
        ],
        answer: 1,
        why: "The five sections let a reader see which claims come from requirements, calculations or tests, and why you chose a particular revision.",
      },
    ],
  },
  {
    id: "glidersynth",
    track: "engineering",
    index: 29,
    title: "The glider, end to end",
    minutes: 50,
    lede: "Choose a spar for a 100 g glider and check whether the spar, its mounting and the test results support your choice.",
    opening: { mode: "steps", heading: "Build the idea", labels: ["Situation", "Model", "Takeaway"] },
    readFlow: [
      { kind: "idea", idea: 0, label: "Start here" },
      { kind: "example", heading: "See it in numbers" },
      { kind: "idea", idea: 1, label: "What changes" },
      { kind: "move", heading: "Use the rule" },
      { kind: "idea", idea: 2, label: "One more consequence" },
    ],
    start:
      "A 100 g glider needs a light, stiff wing. The spar carries the bending load, and its connection to the fuselage can affect how far the wing tip moves. || Use the classroom beam model to compare two spar materials. Then check the fit of the socket and compare the prediction with a hypothetical test. || Keep the two questions separate. Does the spar meet the limit? How well does the model represent the assembly?",
    use: "Use these checks before recommending a material or changing a design. || Compare stress and deflection with their limits. Check that the joint fits, identify the least certain input and decide what to measure next. || Explain which requirement ruled out an option. List any issues still open, even if the material you chose passes the beam calculation.",
    example:
      "Under the 2.5 g gust load, the spar must keep tip deflection at or below 5 mm. The aluminum example gives a bending stress of 6.39 MPa and deflection of 0.46 mm. Its strength allowance is about 53 times the stress, giving a margin of safety of about 52. The balsa spar deflects 11.1 mm. || Stiffness rules out balsa at this size. Aluminum passes the beam checks, but the socket still needs attention. A worst-case variation of 0.25 mm exceeds the 0.20 mm clearance by 0.05 mm. For the assumed uncertainty budget, the gust factor contributes most, so flight acceleration data would help refine the load estimate. || The hypothetical rig result is 0.61 ± 0.05 mm under the same distributed load. It exceeds the nominal prediction by about 33%. Prediction uncertainty remains unquantified. Check the root for rotation, then test a revised model at a second load. The clearance issue still needs a separate fix.",
    ideas: [
      {
        heading: "The final design depends on several models and decisions at once",
        body: "The beam equation predicts the movement of the spar relative to its support. If the support can turn, a measurement at the tip includes that extra movement. Even a good material choice can give an unexpected test result.",
        formula: "σ = M·c/I, δ = w·L⁴/(8·E·I), MS = FoS − 1, RPN = S·O·D",
      },
      {
        heading: "Check the binding constraint in both analysis and test",
        body: "Both materials can carry the specified load in this example. Only the aluminum spar meets the deflection limit. Changing the section depth could change that comparison, so record the dimensions alongside the material.",
      },
      {
        heading: "Plan the test as part of the design process",
        body: "Decide where to measure deflection, how to apply the load and how to check the support before you run the test. That way you can compare the same quantity under the same conditions.",
      },
    ],
    bench: "cappredict",
    prompt:
      "Predict tip deflection for the aluminum and balsa spars. Choose the constraint you think will determine the material choice, then lock your answers. || Compare your predictions with the results. What could explain the 0.61 mm reading, and how would you test your explanation?",
    note: "Use the 4 × 6 mm section, 250 mm half-span and 2.5 g gust load on the 100 g glider. You can start over after the reveal.",
    checks: [
      {
        prompt: "Why does stiffness determine the material choice here?",
        options: [
          "The materials block said so",
          "Strength margins clear 53× while balsa's 11.1 mm sag fails the 5 mm screen — the chain names the driver, twice",
          "Stiffness is always the driver",
          "The test measured it",
        ],
        answer: 1,
        why: "Both materials pass the strength check. The balsa spar bends 11.1 mm, more than twice the 5 mm limit.",
      },
      {
        prompt: "Which measurement would help most with the load estimate?",
        options: [
          "The caliper — dimensions are cheap to measure well",
          "An accelerometer flight log — the gust factor is the least certain input and owns the uncertainty",
          "More significant figures",
          "A nicer test fixture",
        ],
        answer: 1,
        why: "The gust factor contributes most to the uncertainty in this example. Flight acceleration data would help estimate it. A more precise caliper would only improve the dimensions.",
      },
      {
        prompt: "The socket clearance stacks 0.25 mm worst-case against 0.20 mm available. For a flight part you…",
        options: [
          "Ship it — RSS passes",
          "Redesign — tighten the dominant tolerance or open the socket clearance; worst-case is the risk posture for flight hardware",
          "Average the methods",
          "Ship it and inspect every part",
        ],
        answer: 1,
        why: "The specified worst case exceeds the clearance by 0.05 mm. To guarantee fit under those limits, reduce the variation or increase the clearance and check the joint again.",
      },
      {
        prompt: "After reviewing the 0.61 mm result, which proposal should you take to the next design review?",
        options: [
          "The original model — tests have noise",
          "The revised design, with the root modeled as a spring, margins re-checked, and all five sections on the page",
          "A stiffer spar — just add material",
          "Whatever the simulation says now",
        ],
        answer: 1,
        why: "The revised model gives you a specific hypothesis to test. Check it at a new load and review the margins. This exercise does not qualify the design for flight.",
      },
    ],
  },
  {
    id: "capmastery",
    track: "engineering",
    index: 30,
    title: "The final gate",
    minutes: 45,
    lede: "Check your understanding of the design process and explain how you’d correct a missed decision.",
    opening: { mode: "prose", heading: "How the final review works" },
    readFlow: [
      { kind: "idea", idea: 0, label: "Rule" },
      { kind: "idea", idea: 1, label: "Why it matters" },
      { kind: "example", heading: "Now apply it" },
      { kind: "idea", idea: 2, label: "Boundary or extension" },
      { kind: "move", heading: "Practical use" },
    ],
    start:
      "The review on Try has twelve questions. Some ask you to follow a design from the original requirement through a test and revision. These are the full-cycle questions. || Aim for at least 70%, which takes nine correct answers. If you miss a full-cycle question, write a correction even if your total score is high enough. || The four questions on Check cover how the review works. They’re scored separately from the twelve on Try.",
    use: "When you’re ready, close your notes and open Try. || Answer all twelve questions in one sitting. Review your results and file a correction for each missed full-cycle question. || Check that you’ve met the score target and filed every required correction. If you need another attempt, review the steps that gave you trouble first.",
    example:
      "The beam calculation gives 0.46 mm of deflection and the hypothetical test gives 0.61 mm. You’ve checked the arithmetic twice. What would you look at next? || The calculation assumes the wing root stays fixed. A glued joint can rotate a little under load. Measure that rotation and check whether it can explain the extra 0.15 mm at the tip. || A useful correction might read, “I assumed the support was rigid because it looked fixed. Next time I’ll check how the joint moves under load before I change the spar.”",
    ideas: [
      {
        heading: "What counts as complete?",
        body: "Nine correct answers give 75%. That meets the score target. If any of the other three questions covered the full design cycle, you still need a written correction for each one.",
      },
      {
        heading: "Closed book means reconstruct the reasoning yourself",
        body: "Start with the requirement. Which model fits the loading and supports? What would you measure, and what would make you question the prediction? Sketching those steps can help you decide between plausible answers.",
      },
      {
        heading: "How to write a correction",
        body: "Name the first step that went wrong. Show the correct reasoning and finish with a specific check you can use next time. A note such as “measure root rotation” is more useful than “be careful.”",
      },
    ],
    bench: "capreview",
    prompt:
      "Answer all twelve questions without notes. || Aim for at least nine correct and file a correction for every missed full-cycle question.",
    note: "Your corrections stay in this browser. Select File correction when you finish writing each one.",
    checks: [
      {
        prompt: "The final gate requires…",
        options: [
          "70% and filed corrections for every missed full-cycle item",
          "100% — anything less is failure",
          "70% and nothing else",
          "Filing corrections instead of answering",
        ],
        answer: 0,
        why: "You need at least 9 of 12 correct. You also need to file a correction for each missed full-cycle question.",
      },
      {
        prompt: "A filed correction contains…",
        options: [
          "An apology and a promise",
          "The right reasoning, where yours left the cycle, and the sentence you carry forward",
          "The correct option letter",
          "A complaint about the question",
        ],
        answer: 1,
        why: "Explain what you overlooked, show the corrected reasoning and describe how you’ll catch the same mistake next time.",
      },
      {
        prompt: "Closed book matters because…",
        options: [
          "It is harder",
          "It tests whether the cycle became a habit or stayed a reference",
          "Tradition",
          "Benches are unreliable",
        ],
        answer: 1,
        why: "Working without notes shows which steps you can reconstruct and which ones need more practice.",
      },
      {
        prompt: "You score 83% but missed two full-cycle items. You are…",
        options: [
          "Done — 83 clears 70",
          "Not done — file both corrections first",
          "Done if the misses were hard questions",
          "Not done — retake until 100%",
        ],
        answer: 1,
        why: "You met the score target. File a correction for each of the two full-cycle questions you missed.",
      },
    ],
  },
];
