import { practice, type LessonEnrichment } from "./enrichment-types.ts";
import { ladderPractice } from "./ladder-practice.ts";
import { lessonKey, type Lesson } from "./types.ts";

// These exercises supplement the source-based readings. The three closed-book
// reviews intentionally go straight to their own question sets.
const additionalPractice: Readonly<Record<string, LessonEnrichment["practice"]>> = {
  ...ladderPractice,
  "math/ratios-units": practice(
    "The plan calls for a 500 mm wing. The supplier sells balsa in 18 in and 24 in lengths. Which is the shortest piece that will work? Use 1 in = 25.4 mm and ignore cutting waste.",
    "Multiply 500 mm by 1 in / 25.4 mm. The millimetres cancel, leaving about 19.69 in. Choose 24 in. As a check, the shorter piece measures only 18 × 25.4 = 457.2 mm.",
  ),
  "math/algebra": practice(
    "A 60 cm³ block must weigh at most 12 g. Starting from m = ρV, find the highest density you can use. Would wood with a density of 0.18 g/cm³ work?",
    "Divide both sides by the volume. The limit is ρ = m/V = 12 g / 60 cm³ = 0.20 g/cm³. The wood is below that limit. Substituting back gives 0.18 × 60 = 10.8 g, leaving 1.2 g to spare.",
  ),
  "math/powers": practice(
    "A rectangular plate measures 30 mm by 20 mm. A classmate writes its area as 0.6 m². Check the answer by converting each side to metres first.",
    "The sides are 0.030 m and 0.020 m. Their product is 0.0006 m², or 6 × 10⁻⁴ m². Starting from 600 mm² gives the same result if you multiply by (10⁻³ m/mm)². Using the length conversion just once makes the answer 1,000 times too large.",
  ),
  "math/graphs": practice(
    "A sensor reads 1.0 V with an empty tray and 3.0 V with 4 kg on it. Assume the response is linear. What mass gives 2.5 V? Is voltage directly proportional to mass?",
    "The slope is (3.0 − 1.0) V / 4 kg = 0.5 V/kg. Subtract the empty reading first, then divide 1.5 V by 0.5 V/kg to get 3 kg. The graph is straight, but the 1.0 V offset keeps it from passing through the origin.",
  ),
  "math/triangles-vectors": practice(
    "A 100 N pull points 30° above the horizontal toward the left. With right and up positive, predict the signs of both components. Then find their values.",
    "Left makes the horizontal component negative, so Fx = −100 cos 30° ≈ −86.6 N. Up makes Fy = 100 sin 30° = 50 N. Check the length with √(86.6² + 50²) ≈ 100 N. That check alone would miss a wrong sign.",
  ),
  "physics/measure": practice(
    "A cart starts from rest with constant acceleration a. Someone proposes d = at for the distance after time t. What does at actually measure? Would a unit check distinguish at² from ½at²?",
    "Acceleration times time gives (m/s²) × s = m/s, a change in velocity. Both expressions with t² give metres. For this cart the average speed is half the final speed, so d = (at/2)t = ½at². The motion supplies the factor of ½.",
  ),
  "physics/sigfigs": practice(
    "Two spacers measure 10.00 ± 0.03 mm and 5.00 ± 0.04 mm. Treat the quoted values as independent standard uncertainties. What length and standard uncertainty should you report for the stack?",
    "Add the lengths to get 15.00 mm. For independent measurements add the variances, then take the square root. That gives √(0.03² + 0.04²) = 0.05 mm. Report 15.00 ± 0.05 mm. A shared calibration error would require a different calculation.",
  ),
};

export function getLessonPractice(lesson: Pick<Lesson, "track" | "id">, enrichment: LessonEnrichment | undefined) {
  return enrichment?.practice ?? additionalPractice[lessonKey(lesson.track, lesson.id)];
}
