import { practice, type LessonEnrichment } from "./enrichment-types.ts";

// The manufacturing tracks already have exercises in the transcript-based enrichment.
export const ladderPractice: Readonly<Record<string, LessonEnrichment["practice"]>> = {
  "physics-201/torque": practice(
    "A 0.30 m handle needs 9 N·m of torque. You can pull at only 30° to the handle. How hard do you have to pull? What would change at 90°?",
    "At 30°, the lever arm is 0.30 × sin 30° = 0.15 m. Divide the torque by that distance to get 9 / 0.15 = 60 N. At 90° you can use all 0.30 m, so 30 N is enough.",
  ),
  "physics-201/inertia": practice(
    "A thin hoop has a radius of 0.20 m. A solid disk has a radius of 0.30 m. Each has a mass of 2 kg and turns about its central axle. Which needs more torque for the same angular acceleration?",
    "The hoop has I = 2 × 0.20² = 0.080 kg·m². The disk has I = ½ × 2 × 0.30² = 0.090 kg·m². The larger disk needs 0.090 / 0.080 = 1.125 times as much torque. The usual two-to-one comparison assumes equal radii.",
  ),
  "physics-201/spin": practice(
    "A skater turns at 6 rad/s with a moment of inertia of 0.80 kg·m². They extend their arms and slow to 3 rad/s. If external torque is negligible, what is their new moment of inertia?",
    "Angular momentum stays at 0.80 × 6 = 4.8 kg·m²/s. Divide by the new angular speed to get 4.8 / 3 = 1.60 kg·m². Moving mass away from the axis doubled the moment of inertia.",
  ),
  "physics-201/period": practice(
    "A 1 kg instrument bounces on a 100 N/m spring. Its replacement has twice the mass. What spring stiffness would keep the same time between bounces?",
    "The period is 2π√(m/k). To keep m/k unchanged when the mass doubles, double the stiffness to 200 N/m. Either combination gives a period of about 0.63 s.",
  ),
  "physics-201/float": practice(
    "A sealed block with a volume of 0.002 m³ and mass of 1.5 kg floats in fresh water at 1000 kg/m³. How much of its volume is underwater? How much extra mass on top would bring it just level with the water?",
    "The block displaces 1.5 / 1000 = 0.0015 m³ of water, or 75% of its volume. Fully submerged, it displaces 2 kg of water. The difference is 0.5 kg, assuming the added mass stays dry.",
  ),
  "physics-301/depth": practice(
    "A sensor reads 150 kPa absolute in a lake. Air pressure is 101 kPa. Each metre of fresh water adds 9.81 kPa. How deep is the sensor?",
    "First subtract the pressure already present at the surface. The water contributes 150 − 101 = 49 kPa. Dividing by 9.81 kPa/m gives 4.99 m, about 5 m down.",
  ),
  "physics-301/flow": practice(
    "Water speeds up from 4 to 12 m/s in a level pipe. The upstream static pressure is 192 kPa. With density 1000 kg/m³ and negligible losses, what static pressure do you expect downstream?",
    "The water is moving at both points. Its dynamic pressure rises from ½ × 1000 × 4² = 8000 Pa to ½ × 1000 × 12² = 72,000 Pa. That increase of 64 kPa leaves 192 − 64 = 128 kPa of static pressure.",
  ),
  "physics-301/drag": practice(
    "A plate falls at a terminal speed of 8 m/s. A second plate has the same mass and drag coefficient but twice the frontal area. Estimate its terminal speed in the same air.",
    "Drag balances the same weight in both cases. With drag proportional to area × speed², doubling area halves the required speed squared. The new speed is 8 / √2 ≈ 5.7 m/s.",
  ),
  "physics-301/thermal": practice(
    "A 1 m steel bar warms by 25 K. Its expansion coefficient is 12 × 10⁻⁶/K and its modulus is 200 GPa. How far could it expand freely? What stress develops if both ends stay fixed?",
    "Free expansion is 1 × 12 × 10⁻⁶ × 25 = 0.00030 m, or 0.30 mm. Fully restraining that strain gives 200,000 MPa × 0.00030 = 60 MPa of compression, assuming elastic behavior.",
  ),
  "physics-301/pipe": practice(
    "A duct carries 0.010 m³/s. You want the average air speed to stay at or below 2.5 m/s. What is the smallest cross-sectional area that meets this target?",
    "Rearrange Q = Av to get A = Q/v. The minimum area is 0.010 / 2.5 = 0.004 m², or 40 cm². A smaller area would push the speed above the target at this flow rate.",
  ),
  "physics-401/rodspeed": practice(
    "A pulse travels down a 2 m steel rod at 5060 m/s and reflects from the far end. How long after the tap should a sensor at the near end hear the echo?",
    "The pulse covers 4 m on the round trip. The delay is 4 / 5060 ≈ 0.000791 s, or 0.79 ms. A sensor at the far end would detect the first arrival in half that time.",
  ),
  "physics-401/modeshape": practice(
    "A simply supported beam has a first bending frequency of 128 Hz at a span of 0.60 m. Move the supports to give a 0.90 m span, keeping the same section and material. Where is the new first mode relative to a 60 Hz drive?",
    "For this model, frequency varies as 1/L². The new estimate is 128 × (0.60 / 0.90)² ≈ 57 Hz, just below the drive. To estimate the vibration amplitude you still need the forcing and damping.",
  ),
  "physics-401/impact": practice(
    "A spring stop absorbs 4.0 J with no losses. Its stiffness is 1,000,000 N/m. Estimate its maximum compression and peak force. What happens to the peak if you halve the stiffness at the same energy?",
    "Solve ½kδ² = 4.0 J for δ. The compression is √(8 / 1,000,000) ≈ 2.83 mm. Multiplying by k gives 2.83 kN. Since peak force is √(2k × energy), halving k reduces the peak to 2.00 kN and increases travel to 4.00 mm.",
  ),
  "physics-401/resonance": practice(
    "A steady force deflects a bracket by 0.4 mm. Now apply a sinusoidal force of the same amplitude at the natural frequency. Estimate steady-state displacement amplitude for damping ratios of 0.05 and 0.10.",
    "At frequency ratio r = 1, the displacement multiplier is 1/(2ζ). It falls from 10 to 5 as damping doubles. The amplitudes are 0.4 × 10 = 4 mm and 0.4 × 5 = 2 mm.",
  ),
  "physics-401/turn": practice(
    "A camera travels at 10 m/s around a circle of radius 2 m. The radius drops to 1 m. What speed would keep the inward acceleration unchanged?",
    "The initial acceleration is 10² / 2 = 50 m/s². Rearrange a = v²/r to get v = √(ar). On the smaller circle the speed should be √(50 × 1) ≈ 7.1 m/s.",
  ),

  "materials-201/creeprate": practice(
    "At 800 K the model takes 1000 h to reach 1% creep strain at 100 MPa. At this temperature the time varies as 1/σ⁵. How long would it take at 125 MPa?",
    "The stress ratio goes into the fifth power. The time is 1000 × (100 / 125)⁵ ≈ 328 h. A 25% increase in stress cuts the time to about a third. Rupture would require a separate estimate.",
  ),
  "materials-201/hardness": practice(
    "Two steel samples measure 180 HV and 220 HV. Use the lesson’s factor of 3 to estimate their ultimate tensile strengths in MPa. Can you tell which sample would stretch farther before breaking?",
    "The estimates are 3 × 180 = 540 MPa and 3 × 220 = 660 MPa. The indentation test gives no direct measurement of elongation. Compare tensile tests with the same gauge length to answer the second question.",
  ),
  "materials-201/leak": practice(
    "The edge-crack model gives a critical depth of 28 mm for a wall 8 mm thick. If the tensile stress doubles while toughness and the geometry factor stay fixed, which depth would the crack reach first?",
    "Critical depth varies as 1/σ². Doubling stress reduces the estimate to 28 / 4 = 7 mm, inside the 8 mm wall. The model now predicts instability before a through-wall leak. A real assessment also needs the crack shape and how it evolves.",
  ),
  "materials-201/thinning": practice(
    "An 8 kN load pulls on a 20 mm wide link. Its thickness starts at 6 mm and decreases uniformly by 0.10 mm each year. When does the average tensile stress reach 80 MPa?",
    "Since 80 MPa is 80 N/mm², the required area is 8000 / 80 = 100 mm². At 20 mm wide, that leaves 5 mm of thickness. Losing 1 mm at the given rate takes 10 years. Local pitting could raise stress sooner.",
  ),
  "materials-201/diffuse": practice(
    "A diffusion front reaches 1 mm after 4 hours. If the temperature stays constant, how much longer must the part stay in the furnace to reach 1.5 mm?",
    "Depth scales with the square root of time. The total time is 4 × 1.5² = 9 hours. Four have already passed, leaving 5 more hours.",
  ),
  "materials-201/face": practice(
    "A shaft breaks after months of cycling. Curved bands spread from a small surface nick. The last third of the fracture surface is rough and fibrous. What sequence would explain both regions, and where would you look for the origin?",
    "Trace the bands back toward the nick. They suggest a fatigue crack grew from that area over many cycles. The remaining section could then tear in a final overload. Check the suspected origin under magnification and compare it with the loading history.",
  ),
  "materials-301/coldwork": practice(
    "The bench estimates strength in MPa as 250 + 6c and elongation in percent as 40 × exp(−c/18), where c is percent cold work. A drawing calls for at least 350 MPa and 12% elongation. Compare c = 20 and c = 30.",
    "At 20% cold work, strength is 370 MPa and elongation is about 13.2%. Both meet the targets. At 30%, strength rises to 430 MPa but elongation falls to about 7.6%. Only the first condition meets both requirements in this model.",
  ),
  "materials-301/quench": practice(
    "A 20 mm bar needs at least 400 HV at its center. The surface measures 550 HV. The classroom curve estimates center hardness as 200 + 350 / (1 + (thickness / 20 mm)²) HV. What does the curve predict, and where would you test it?",
    "At 20 mm the denominator is 1 + 1² = 2. The center estimate is 200 + 350 / 2 = 375 HV, 25 HV below target. Check a representative cross section at the center because the surface cools faster.",
  ),
  "materials-301/lever": practice(
    "At a fixed temperature the solid contains 20% B by mass and the liquid contains 80%. A 12 kg sample contains 35% B overall. How much liquid is present? Check your result by counting kilograms of B.",
    "The liquid fraction is (35 − 20) / (80 − 20) = 0.25. That gives 3 kg of liquid and 9 kg of solid. Their B content is 3 × 0.80 + 9 × 0.20 = 4.2 kg, exactly 35% of 12 kg.",
  ),
  "materials-301/fiber": practice(
    "At 45° to the fibers, cos²θ and sin²θ both equal 0.5. Estimate strength using the lesson’s reciprocal model with strengths of 900 MPa along the fibers and 40 MPa across them. Would averaging the two strengths work?",
    "The estimate is 1 / (0.5 / 900 + 0.5 / 40) ≈ 77 MPa. The transverse term contributes much more to the denominator. An arithmetic average gives 470 MPa and misses that effect.",
  ),
  "materials-301/mixture": practice(
    "An ideal composite has continuous fibers with a modulus of 230 GPa in epoxy at 3.5 GPa. What fiber volume fraction would give a longitudinal modulus of 116.75 GPa?",
    "Let f be the fiber fraction. Then 116.75 = 230f + 3.5(1 − f). Subtract 3.5 and divide by 226.5 to get f = 0.50. This assumes the fibers and epoxy stretch together along the loading direction.",
  ),
  "materials-301/transition": practice(
    "A steel absorbs 80 J at 20 °C and 20 J at −20 °C in otherwise identical impact tests. A drawing calls for at least 40 J at −20 °C. Would the room-temperature result settle the question?",
    "Use the test at the specified temperature. The cold specimen absorbed 20 J, half the requirement. The warmer test illustrates how strongly impact energy can depend on temperature for this steel.",
  ),
  "materials-401/panel": practice(
    "Compare aluminum (E = 70 GPa, ρ = 2.7 g/cm³) with wood along the grain (10 GPa, 0.5 g/cm³). Which ranks higher for a light, stiff panel? Does the ranking change for an axial tie?",
    "For the panel, ∛E / ρ gives about 1.53 for aluminum and 4.31 for wood. For the tie, E / ρ gives 25.9 and 20 respectively. Wood leads in bending here, while aluminum leads in tension. The loading and adjustable dimensions determine which index to use.",
  ),
  "materials-401/sensitive": practice(
    "A fillet has Kt = 2.5. The smooth specimen has a fatigue strength of 300 MPa. For a notch sensitivity q = 0.50, what nominal stress amplitude gives the same fatigue life in this model?",
    "First find the fatigue notch factor Kf = 1 + q(Kt − 1) = 1 + 0.50 × 1.5 = 1.75. Divide the smooth fatigue strength by that factor to get 300 / 1.75 ≈ 171 MPa for the same life and loading conditions.",
  ),
  "materials-401/temper": practice(
    "A drawing says only “6061 sheet.” In this example the annealed sheet yields at 55 MPa and the T6 sheet at 275 MPa. The target is at least 200 MPa. What information is missing from the drawing?",
    "Specify the temper. Of these two examples, only 6061-T6 clears 200 MPa. For an actual order, include the product specification and thickness and check the minimum yield strength for that combination.",
  ),
  "materials-401/duty": practice(
    "A steel link works outdoors under repeated tension. Inspection finds deep pits near the eye. Why might checking the remaining area alone miss a problem? Name two kinds of evidence you would collect.",
    "Corrosion reduces the area and pits can concentrate the cyclic stress. A fatigue crack could start at a pit. Map the pit depths and look for cracks there, then obtain the load range and cycle history to assess fatigue.",
  ),
  "materials-401/scc": practice(
    "In the wet model, crack growth rises linearly from zero at 120 MPa to 0.04 mm/year at 200 MPa. Estimate growth over three years at 160 MPa. What does the dry comparison tell you?",
    "160 MPa is halfway between the two stresses, so the rate is 0.02 mm/year. Three years adds 0.06 mm. The dry model gives zero growth from this mechanism. The comparison shows why a test needs the relevant environment as well as the tensile stress.",
  ),

  "engineering-201/mises": practice(
    "A ductile material yields at 120 MPa in a tensile test. At one point the only stresses are 90 MPa of tension and 50 MPa of shear. Does the von Mises criterion predict yielding?",
    "Combine the stresses before comparing them with the tensile yield strength. The equivalent stress is √(90² + 3 × 50²) = √(15,600) ≈ 125 MPa. That exceeds 120 MPa even though each component is below 120 MPa.",
  ),
  "engineering-201/torsion": practice(
    "A solid circular shaft carries twice the original torque. Its radius is also doubled. How does the peak elastic shear stress compare with the original value?",
    "Use τ = Tr/J with J = πr⁴/2. Stress scales as T/r³, so the new stress is 2 / 2³ = ¼ of the original. Check that you used the same radius convention in both calculations.",
  ),
  "engineering-201/hoop": practice(
    "The pressure difference across a thin, closed cylinder is 1.5 MPa. Its radius is 200 mm and its wall is 5 mm thick. Which stress acts across a seam that runs along the axis, and how large is it?",
    "A lengthwise seam would open around the circumference. The hoop stress acts across it and equals pr/t = 1.5 × 200 / 5 = 60 MPa. The longitudinal stress of 30 MPa runs parallel to the seam.",
  ),
  "engineering-201/eccentric": practice(
    "A short post carries 12.5 MPa of average compression. An offset of 20 mm adds 37.5 MPa of bending stress at one edge. What stresses do you expect at both edges if you halve the offset?",
    "Bending scales with the offset, so its magnitude falls to 18.75 MPa. One edge sees 12.5 + 18.75 = 31.25 MPa of compression. The other sees 12.5 − 18.75 = −6.25 MPa, which means tension under this sign convention.",
  ),
  "engineering-201/pinshear": practice(
    "An 8 mm pin carries 4000 N. A revised joint shares that load equally across two shear planes. What average shear stress acts on each plane?",
    "Each plane carries 2000 N over π × 8² / 4 ≈ 50.3 mm². That gives 2000 / 50.3 ≈ 39.8 MPa, half the single-plane value. The equal split assumes symmetric loading.",
  ),
  "engineering-201/wear": practice(
    "A sliding pad loses 20 mm³ over a fixed travel distance. In a second trial the normal force rises by 50% and the surface hardness doubles. If the wear coefficient stays the same, how much material does the pad lose?",
    "Archard’s model scales the loss with force divided by hardness. The new volume is 20 × 1.5 / 2 = 15 mm³. If the new surface changes the wear coefficient, this simple ratio needs to be revised.",
  ),
  "engineering-301/whirl": practice(
    "A light shaft with a central disk has a first critical speed of 7330 rpm. The disk mass increases from 2 kg to 4 kg while the shaft and supports stay the same. Estimate the new speed.",
    "At fixed stiffness the frequency varies as 1/√m. Multiply by √(2 / 4) to get about 5180 rpm. This estimate assumes the disk dominates the moving mass.",
  ),
  "engineering-301/gears": practice(
    "A 30-tooth gear drives a 60-tooth gear. The input turns at 900 rpm and supplies 10 N·m. With 98% efficiency, find the output speed and torque. How can you check your result using power?",
    "The output speed is 900 × 30 / 60 = 450 rpm. The output torque is 10 × 2 × 0.98 = 19.6 N·m. Power is proportional to torque times speed, so the output fraction is (19.6 × 450) / (10 × 900) = 0.98.",
  ),
  "engineering-301/bearing": practice(
    "A ball bearing has a dynamic rating C = 20 kN and runs under a constant equivalent load of 5 kN at 1000 rpm. Estimate its L10 life in hours.",
    "The rating gives (20 / 5)³ = 64 million revolutions. At 1000 × 60 = 60,000 revolutions per hour, that is about 1067 h. L10 describes 90% survival in a population under the assumed conditions. An individual bearing can fail earlier.",
  ),
  "engineering-301/preload": practice(
    "A joint starts with 12 kN of preload. While it stays closed, the bolt takes 20% of an added separating load. How much clamp force remains at 10 kN of external load? When does the clamp force reach zero?",
    "The clamped members unload by the remaining 80%. At 10 kN, clamp force is 12 − 0.8 × 10 = 4 kN. Setting 12 − 0.8P = 0 gives P = 15 kN. Once the joint separates, the load sharing changes.",
  ),
  "engineering-301/coilspring": practice(
    "A spring made with 2 mm wire has a rate of 2500 N/m. The wire increases to 3 mm while the material, mean coil diameter and active coil count stay fixed. Estimate the new rate.",
    "Rate scales with wire diameter to the fourth power. The multiplier is (3 / 2)⁴ = 5.0625. The new rate is about 12,656 N/m. Wire stress and available travel still need separate checks.",
  ),
  "engineering-301/scale": practice(
    "A steel has fracture toughness 80 MPa√m and yield strength 400 MPa. A second condition raises yield strength to 800 MPa while toughness stays fixed. How does the characteristic length change? Could this alone predict failure?",
    "The characteristic length (K_IC / σ_y)² falls from (80 / 400)² = 0.040 m to (80 / 800)² = 0.010 m. Doubling yield strength quarters the length. To predict failure you also need the flaw size, geometry and loading.",
  ),
  "engineering-401/miner": practice(
    "Two loading blocks each contribute 0.20 to Miner’s sum. A third load would give a life of 10,000 cycles on its own. How many cycles at that load bring the linear damage sum to 1?",
    "The first two blocks contribute 0.40, leaving 0.60. Solve n / 10,000 = 0.60 to get 6000 cycles. Changing the order leaves the sum unchanged, although actual fatigue life can depend on load sequence.",
  ),
  "engineering-401/thermomech": practice(
    "A restrained steel bar starts at 40 MPa in tension. Heating adds 2.4 MPa of compression per kelvin. At what temperature rise does the net stress change sign? Check the result at rises of 15 K and 20 K.",
    "Take tension as positive. Setting 40 − 2.4ΔT = 0 gives ΔT ≈ 16.7 K. At 15 K the net stress is +4 MPa in tension. At 20 K it is −8 MPa in compression.",
  ),
  "engineering-401/interval": practice(
    "A crack-growth model predicts 0.86 million cycles from a 0.5 mm crack to the critical size and 0.38 million from a 2 mm crack. How many cycles does it predict between those two sizes? Can you use that number directly as an inspection interval?",
    "Both estimates end at the same critical size. Subtract them to get 0.48 million cycles, or about 480,000. An inspection plan also needs evidence about detection probability, growth-rate scatter and how well the model represents the loading.",
  ),
  "engineering-401/review": practice(
    "A slender strut under steady compression passes an average stress check. Its unsupported length doubles with the same section, material and end conditions. Which check would you revisit first, and by how much does the critical load change?",
    "Revisit buckling. The Euler load varies as 1/L² for these end conditions, so doubling the unsupported length cuts the critical load to one quarter. Average stress at a given load stays the same because the area is unchanged.",
  ),
  "engineering-401/clocks": practice(
    "A hot component has seen 30,000 cycles out of a fatigue life of 100,000 cycles and 1500 hours out of a creep rupture life of 2000 hours. What does the linear damage model predict?",
    "Divide each exposure by its own reference life before adding. The fatigue fraction is 0.30 and the creep fraction is 0.75, giving 1.05. The sum crosses the model’s limit of 1. Actual damage can also depend on how the cycles and hot holds interact.",
  ),
};
