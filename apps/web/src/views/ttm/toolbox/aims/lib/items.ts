import type { AimsItem, Subscale } from "./types";

const id = (sub: Subscale, n: number) => `${sub}-${String(n).padStart(2, "0")}`;

export const AIMS_ITEMS: AimsItem[] = [
  // ----------------- PRONE (21) -----------------
  {
    id: id("prone", 1),
    subscale: "prone",
    index: 1,
    name: "Prone Lying (1)",
    descriptors: [
      "Weight on cheek, hands, forearms, and upper chest",
      "Head rotated to one side; physiological flexion",
      "Turns head to clear nose from surface",
    ],
  },
  {
    id: id("prone", 2),
    subscale: "prone",
    index: 2,
    name: "Prone Lying (2)",
    descriptors: [
      "Weight on hands, forearms, and chest",
      "Elbows behind shoulders and close to body; hips and knees flexed",
      "Lifts head asymmetrically to 45°; cannot maintain head in midline",
    ],
  },
  {
    id: id("prone", 3),
    subscale: "prone",
    index: 3,
    name: "Prone Prop",
    descriptors: [
      "Weight on hands, forearms, and chest",
      "Shoulders slightly abducted; elbows behind shoulders; hips/knees flexed",
      "Raises head to 45° in midline (need not be sustained indefinitely)",
    ],
  },
  {
    id: id("prone", 4),
    subscale: "prone",
    index: 4,
    name: "Forearm Support (1)",
    descriptors: [
      "Weight symmetrically distributed on forearms and trunk",
      "Elbows in line with shoulders (NOT behind); shoulders abducted",
      "Lifts and maintains head past 45°; chest elevated (head need not reach 90°; active chin tuck not present)",
    ],
  },
  {
    id: id("prone", 5),
    subscale: "prone",
    index: 5,
    name: "Prone Mobility",
    descriptors: [
      "Weight on forearms, abdomen, and thighs",
      "Head to 90°; forearm or immature extended arm support; hips abducted",
      "Uncontrolled weight shift onto one arm (trunk may or may not displace)",
    ],
    prompt: "May place toys appropriately to observe antigravity movements",
  },
  {
    id: id("prone", 6),
    subscale: "prone",
    index: 6,
    name: "Forearm Support (2)",
    descriptors: [
      "Weight on forearms, hands, and abdomen",
      "Elbows IN FRONT of shoulders; hips abducted and externally rotated",
      "Raises and maintains head in midline with active chin tuck and neck elongation; chest elevated",
    ],
  },
  {
    id: id("prone", 7),
    subscale: "prone",
    index: 7,
    name: "Extended Arm Support",
    descriptors: [
      "Weight on hands, lower abdomen, and thighs",
      "Arms extended; elbows in front of shoulders; legs approaching neutral",
      "Chin tucked, chest elevated; lateral weight shift; may flex/extend knees or play with feet together",
    ],
  },
  {
    id: id("prone", 8),
    subscale: "prone",
    index: 8,
    name: "Rolling Prone to Supine Without Rotation",
    descriptors: [
      "Weight on one side of body",
      "Shoulder in line with pelvis; trunk extension",
      "Movement initiated by head; rolls prone to supine WITHOUT trunk rotation",
    ],
  },
  {
    id: id("prone", 9),
    subscale: "prone",
    index: 9,
    name: "Swimming",
    descriptors: [
      "Weight on abdomen; symmetrical; scapulae adducted",
      "Arms abducted/externally rotated; legs abducted/extended; lumbar spine extended",
      "Raises head AND arms or legs (or both) from surface; active extensor pattern (some active trunk extension required)",
    ],
    note: "May rock forward, backward, or side to side; no forward motion of the body.",
  },
  {
    id: id("prone", 10),
    subscale: "prone",
    index: 10,
    name: "Reaching From Forearm Support",
    descriptors: [
      "Weight on one forearm, hand, and abdomen; forearm support",
      "Legs approaching neutral position",
      "Active weight shift to one side; controlled reach with free arm (no loss of balance)",
    ],
    prompt:
      "Object placed in midline or laterally to observe antigravity movements",
  },
  {
    id: id("prone", 11),
    subscale: "prone",
    index: 11,
    name: "Pivoting",
    descriptors: [
      "Weight on trunk, arms, and hands; head to 90°",
      "Legs abducted and externally rotated",
      "Pivots using BOTH arms and legs; lateral trunk flexion",
    ],
    prompt: "Place toy laterally to initiate movement",
  },
  {
    id: id("prone", 12),
    subscale: "prone",
    index: 12,
    name: "Rolling Prone to Supine With Rotation",
    descriptors: [
      "Weight on one side of body",
      "Shoulder NOT in line with pelvis; trunk rotation",
      "Movement initiated by shoulder, pelvis, or head; trunk rotation present",
    ],
  },
  {
    id: id("prone", 13),
    subscale: "prone",
    index: 13,
    name: "Four-Point Kneeling (1)",
    descriptors: [
      "Weight on hands and knees",
      "Legs flexed, abducted, externally rotated; lumbar lordosis",
      "Maintains position; may rock back and forth or diagonally; may propel by falling (rocking not required)",
    ],
  },
  {
    id: id("prone", 14),
    subscale: "prone",
    index: 14,
    name: "Propped Lying on Side",
    descriptors: [
      "Weight on elbow, forearm, leg, and one side of trunk",
      "Lateral head righting; lateral trunk flexion",
      "Dissociation of legs; shoulder stability; rotation within body axis; may use upper arm for reaching",
    ],
  },
  {
    id: id("prone", 15),
    subscale: "prone",
    index: 15,
    name: "Reciprocal Crawling",
    descriptors: [
      "Weight on opposite arm and leg",
      "Flexion of one hip with extension of the other; arm flexion; head to 90°; trunk rotation",
      "Reciprocal arm AND leg movements with trunk rotation (movement in both arms and legs must be observed)",
    ],
  },
  {
    id: id("prone", 16),
    subscale: "prone",
    index: 16,
    name: "Four-Point Kneeling to Sitting or Half-Sitting",
    descriptors: [
      "Weight on hands, leg, and foot on one side and other foot",
      "Weight-bearing leg flexed and externally rotated; arms abducted",
      "Weight shift with elongation of trunk on weight-bearing side; plays in/out of position (sitting not required)",
    ],
  },
  {
    id: id("prone", 17),
    subscale: "prone",
    index: 17,
    name: "Reciprocal Creeping (1)",
    descriptors: [
      "Weight on opposite hand and knee",
      "Legs abducted and externally rotated (immature posture); lumbar lordosis",
      "Weight shift side to side with lateral trunk flexion; reciprocal arm/leg movements; MUST MOVE FORWARD",
    ],
  },
  {
    id: id("prone", 18),
    subscale: "prone",
    index: 18,
    name: "Reaching From Extended Arm Support",
    descriptors: [
      "Weight on knees and one hand (modified four-point kneeling, one arm off surface)",
      "Weight-bearing arm extended",
      "Reaches with extended arm; rotation of head, shoulders, and trunk; weight-bearing arm may flex minimally",
    ],
    prompt: "May place toys appropriately to observe antigravity movements",
  },
  {
    id: id("prone", 19),
    subscale: "prone",
    index: 19,
    name: "Four-Point Kneeling (2)",
    descriptors: [
      "Weight on hands and knees",
      "Legs flexed, hips ALIGNED UNDER PELVIS; flattening of lumbar spine",
      "Abdominal muscles active; MUST rock or creep forward to pass",
    ],
  },
  {
    id: id("prone", 20),
    subscale: "prone",
    index: 20,
    name: "Modified Four-Point Kneeling",
    descriptors: [
      "Weight on hands, one knee, and opposite foot",
      "Modified quadruped: one leg flexed at hip so foot is plantigrade",
      "Plays in position; may move forward (not a transitional movement to independent standing)",
    ],
  },
  {
    id: id("prone", 21),
    subscale: "prone",
    index: 21,
    name: "Reciprocal Creeping (2)",
    descriptors: [
      "Weight on opposite hand and knee",
      "Elbows and knees aligned under shoulders and hips; lumbar spine FLAT (no lordosis)",
      "Reciprocal arm and leg movements with trunk rotation",
    ],
  },

  // ----------------- SUPINE (9) -----------------
  {
    id: id("supine", 1),
    subscale: "supine",
    index: 1,
    name: "Supine Lying (1)",
    descriptors: [
      "Weight on face, side of head, and trunk",
      "Head rotated to one side; physiological flexion",
      "Head rotation; mouth to hand; random arm and leg movements (stretching)",
    ],
  },
  {
    id: id("supine", 2),
    subscale: "supine",
    index: 2,
    name: "Supine Lying (2)",
    descriptors: [
      "Weight on side of head, trunk, and buttocks",
      "Physiological flexion diminishing; head rotated to one side; hips abducted and externally rotated",
      "Head rotation TOWARD midline (cannot maintain midline); nonobligatory ATNR may be present; random movements",
    ],
    prompt: "May use visual stimulus for head rotation",
  },
  {
    id: id("supine", 3),
    subscale: "supine",
    index: 3,
    name: "Supine Lying (3)",
    descriptors: [
      "Weight symmetrically distributed on head, trunk, and buttocks",
      "Head IN MIDLINE; arms flexed and abducted or at side; legs flexed or extended",
      "Bilateral or reciprocal kicking; moves arms but UNABLE to bring hands to midline",
    ],
  },
  {
    id: id("supine", 4),
    subscale: "supine",
    index: 4,
    name: "Supine Lying (4)",
    descriptors: [
      "Weight symmetrically distributed on head, trunk, and buttocks",
      "Head in midline with chin tuck; arms resting on chest",
      "Neck flexors active (chin tuck); BRINGS HANDS TO MIDLINE (need not grasp); bilateral or reciprocal kicking",
    ],
    prompt: "May use toy to observe progression of hands to midline",
  },
  {
    id: id("supine", 5),
    subscale: "supine",
    index: 5,
    name: "Hands to Knees",
    descriptors: [
      "Weight symmetrically distributed on head, trunk, and pelvis",
      "Hips abducted and externally rotated; knees flexed",
      "Reaches hand(s) to knees; chin tuck; ABDOMINAL MUSCLES MUST BE ACTIVE (passive wide-abduction posture does not pass)",
    ],
  },
  {
    id: id("supine", 6),
    subscale: "supine",
    index: 6,
    name: "Active Extension",
    descriptors: [
      "Weight on one side of body",
      "Hyperextension of neck and spine; shoulders protracted",
      "Pushes into extension with one or both legs (playful — distinguish from hypertonic arching); may roll to side accidentally",
    ],
  },
  {
    id: id("supine", 7),
    subscale: "supine",
    index: 7,
    name: "Hands to Feet",
    descriptors: [
      "Weight on head and trunk",
      "Hand contact with one or both feet; hips flexed >90°; knees semi-flexed or extended",
      "Chin tuck; lifts legs and brings feet to hands; can maintain legs in midrange; pelvic mobility present",
    ],
  },
  {
    id: id("supine", 8),
    subscale: "supine",
    index: 8,
    name: "Rolling Supine to Prone Without Rotation",
    descriptors: [
      "Weight on one side of body; head up",
      "Trunk elongated on weight-bearing side; SHOULDER IN LINE WITH PELVIS",
      "Lateral head righting; rolling initiated from head, shoulder, or hip; trunk moves as one unit (no rotation)",
    ],
  },
  {
    id: id("supine", 9),
    subscale: "supine",
    index: 9,
    name: "Rolling Supine to Prone With Rotation",
    descriptors: [
      "Weight on one side of body; head up",
      "Trunk elongated on weight-bearing side; SHOULDER AND PELVIS NOT ALIGNED",
      "Lateral head righting; dissociated movement in legs; trunk rotation present",
    ],
  },

  // ----------------- SIT (12) -----------------
  {
    id: id("sit", 1),
    subscale: "sit",
    index: 1,
    name: "Sitting With Support",
    descriptors: [
      "Weight on buttocks and legs; hip and trunk flexion",
      "Lifts and maintains head in midline briefly (more than head-bobbing)",
      "Upper cervical spine extension",
    ],
    prompt: "Examiner supports infant around upper trunk",
  },
  {
    id: id("sit", 2),
    subscale: "sit",
    index: 2,
    name: "Sitting With Propped Arms",
    descriptors: [
      "Weight on buttocks, legs, and hands",
      "Head up, shoulders elevated; hips flexed/abducted/externally rotated; knees flexed; lumbar and thoracic spine rounded",
      "Maintains head in midline; supports weight on arms briefly",
    ],
    prompt:
      "Examiner places infant in sitting position; infant must maintain independently",
  },
  {
    id: id("sit", 3),
    subscale: "sit",
    index: 3,
    name: "Pull to Sit",
    descriptors: [
      "Weight on buttocks and lumbar spine",
      "Arms flexed; hips and knees flexed; feet may be off surface",
      "Chin tucked; head in line with or in front of body; may assist movement with abdominals and arm flexion",
    ],
    prompt: "Examiner pulls infant to sit by holding the wrists",
  },
  {
    id: id("sit", 4),
    subscale: "sit",
    index: 4,
    name: "Unsustained Sitting",
    descriptors: [
      "Weight on buttocks and legs; head in midline",
      "Shoulders in front of hips; thoracic spine extended; lumbar flexion; hips flexed and externally rotated",
      "Head extension; scapular adduction and humeral extension; cannot maintain position indefinitely",
    ],
    prompt:
      "Examiner places infant in sitting position; infant must maintain briefly without falling immediately",
  },
  {
    id: id("sit", 5),
    subscale: "sit",
    index: 5,
    name: "Sitting With Arm Support",
    descriptors: [
      "Weight on buttocks, legs, and hands; head up",
      "Lumbar spine rounded; thoracic spine extended; extended arm support; hips flexed/abducted/externally rotated",
      "Head movements free from trunk; propped on extended arms; cannot move in/out of position",
    ],
    prompt: "Examiner places infant in sitting position",
  },
  {
    id: id("sit", 6),
    subscale: "sit",
    index: 6,
    name: "Unsustained Sitting Without Arm Support",
    descriptors: [
      "Weight on buttocks and legs; elbows flexed",
      "Thoracic spine extended; hips flexed/abducted/externally rotated with wide base of support",
      "Maintains sitting alone briefly but cannot indefinitely (still may require supervision)",
    ],
    prompt: "Examiner places infant in sitting position",
  },
  {
    id: id("sit", 7),
    subscale: "sit",
    index: 7,
    name: "Weight Shift in Unsustained Sitting",
    descriptors: [
      "Weight on buttocks and legs",
      "Hips flexed, abducted, and externally rotated; arms free",
      "Weight shift forward, backward, or sideways; beginning to right body back to midline; cannot be left alone",
    ],
    prompt:
      "Examiner places infant in sitting position; may use toys to elicit weight shift",
  },
  {
    id: id("sit", 8),
    subscale: "sit",
    index: 8,
    name: "Sitting Without Arm Support (1)",
    descriptors: [
      "Weight on buttocks and legs",
      "Shoulders aligned over hips; arms free; wide base of support",
      "Arms move away from body; can play with a toy; CAN BE LEFT ALONE in sitting (trunk rotation not required)",
    ],
  },
  {
    id: id("sit", 9),
    subscale: "sit",
    index: 9,
    name: "Reach With Rotation in Sitting",
    descriptors: [
      "Weight on buttocks and legs",
      "Trunk rotated; elongation of trunk on reaching side",
      "Sits independently; reaches for toy with trunk rotation (any direction); rotation must be seen within the trunk",
    ],
    prompt:
      "Examiner may place infant in sitting; may use toys to encourage infant to reach",
  },
  {
    id: id("sit", 10),
    subscale: "sit",
    index: 10,
    name: "Sitting to Prone",
    descriptors: [
      "Weight on hands, forearms, and trunk",
      "Trunk flexed anteriorly or sideways over lower extremities; legs flexed/abducted/externally rotated",
      "Moves out of sitting to achieve prone lying; pulls with arms; legs inactive (immature performance OK)",
    ],
    prompt: "Examiner may place infant in sitting position",
  },
  {
    id: id("sit", 11),
    subscale: "sit",
    index: 11,
    name: "Sitting to Four-Point Kneeling",
    descriptors: [
      "Weight on both hands and one foot",
      "Moves from an independent sitting position to four-point kneeling",
      "Actively LIFTS pelvis, buttocks, and unweighted leg to assume four-point kneeling (controlled — cannot 'flop' into prone)",
    ],
  },
  {
    id: id("sit", 12),
    subscale: "sit",
    index: 12,
    name: "Sitting Without Arm Support (2)",
    descriptors: [
      "Weight on buttocks",
      "Variety of postures with dissociation of legs (e.g., W-sit, side-sit); narrow base of support",
      "Position of legs varies; infant MOVES IN AND OUT OF POSITIONS easily (must assume independently)",
    ],
  },

  // ----------------- STAND (16) -----------------
  {
    id: id("stand", 1),
    subscale: "stand",
    index: 1,
    name: "Supported Standing (1)",
    descriptors: [
      "Bears weight intermittently",
      "Head flexed forward; hips behind shoulders; hips and knees flexed; feet may be close together",
      "Does NOT slip through examiner's hands; intermittent hip and knee flexion may be present",
    ],
    prompt: "Supported by examiner under axillae",
  },
  {
    id: id("stand", 2),
    subscale: "stand",
    index: 2,
    name: "Supported Standing (2)",
    descriptors: [
      "Weight on feet or toes",
      "Head in line with body; hips behind shoulders; hips flexed and abducted",
      "Variable movement of legs (bend/straighten knees, hyperextend knees, stamp one foot)",
    ],
    prompt: "Supported by examiner under the axillae",
  },
  {
    id: id("stand", 3),
    subscale: "stand",
    index: 3,
    name: "Supported Standing (3)",
    descriptors: [
      "Weight on feet",
      "Head in midline; hips in line with shoulders; hips abducted and externally rotated",
      "Active control of trunk; variable leg movements; HEELS DOWN at some point during observation; spontaneous leg movement",
    ],
    prompt: "Supported by examiner at chest level",
  },
  {
    id: id("stand", 4),
    subscale: "stand",
    index: 4,
    name: "Pulls to Stand With Support",
    descriptors: [
      "Weight on arms and feet; arms on support",
      "Hips abducted and externally rotated; leans on support; lumbar lordosis",
      "Pushes down with arms and EXTENDS KNEES to achieve standing (legs need not be symmetrical; may push with legs)",
    ],
    prompt:
      "May use toys to encourage standing — do NOT place infant in standing position",
  },
  {
    id: id("stand", 5),
    subscale: "stand",
    index: 5,
    name: "Pulls to Stand / Stands",
    descriptors: [
      "Weight on feet (some arm support)",
      "Hips flexed/abducted/externally rotated; lumbar lordosis; broad stance",
      "MUST INDEPENDENTLY ASSUME STANDING; shifts weight side to side; may lift one leg; no trunk rotation",
    ],
    prompt: "May use toys to encourage infant to stand",
  },
  {
    id: id("stand", 6),
    subscale: "stand",
    index: 6,
    name: "Supported Standing With Rotation",
    descriptors: [
      "Weight on feet; one-arm support",
      "Hips abducted; trunk rotated",
      "Releases one hand and reaches with rotation of trunk and pelvis (infant must have pulled to stand independently)",
    ],
    prompt: "May use toys to elicit trunk rotation",
  },
  {
    id: id("stand", 7),
    subscale: "stand",
    index: 7,
    name: "Cruising Without Rotation",
    descriptors: [
      "Weight on feet (some arm support)",
      "Legs abducted and externally rotated; wide base of support",
      "Cruises sideways WITHOUT trunk rotation (plantigrade some of the time; must have pulled to stand independently)",
    ],
  },
  {
    id: id("stand", 8),
    subscale: "stand",
    index: 8,
    name: "Half-Kneeling",
    descriptors: [
      "Weight on one flexed knee and the opposite foot; arm support",
      "Half-kneeling posture",
      "May assume standing or play in position",
    ],
  },
  {
    id: id("stand", 9),
    subscale: "stand",
    index: 9,
    name: "Controlled Lowering From Standing",
    descriptors: [
      "Weight on feet; one-arm support",
      "Holds onto support with one hand",
      "CONTROLLED lowering from standing (not an accidental fall; need not return to standing; must have assumed standing independently)",
    ],
    prompt: "May use toys to elicit antigravity movements",
  },
  {
    id: id("stand", 10),
    subscale: "stand",
    index: 10,
    name: "Cruising With Rotation",
    descriptors: [
      "Weight on feet (some arm support)",
      "Semi-turned in direction of movement",
      "Cruises WITH rotation (must have pulled to stand independently)",
    ],
    prompt: "May use toys to encourage cruising",
  },
  {
    id: id("stand", 11),
    subscale: "stand",
    index: 11,
    name: "Stands Alone",
    descriptors: [
      "Weight on feet",
      "Scapular adduction; lumbar lordosis; hips abducted and externally rotated",
      "Stands alone MOMENTARILY; balance reactions in feet (dorsiflexion or intermittent toe-grasping); arms in high or medium guard",
    ],
  },
  {
    id: id("stand", 12),
    subscale: "stand",
    index: 12,
    name: "Early Stepping",
    descriptors: [
      "Weight on feet",
      "Scapular adduction; lumbar lordosis; legs abducted and externally rotated",
      "Walks independently; moves quickly with short steps; MUST TAKE 5 INDEPENDENT STEPS (may still fall often)",
    ],
  },
  {
    id: id("stand", 13),
    subscale: "stand",
    index: 13,
    name: "Standing From Modified Squat",
    descriptors: [
      "Weight on feet",
      "Squat position",
      "Moves from standing to squat to standing with controlled flexion and extension of hips and knees (need not maintain squat)",
    ],
  },
  {
    id: id("stand", 14),
    subscale: "stand",
    index: 14,
    name: "Standing From Quadruped Position",
    descriptors: [
      "Weight on hands and feet",
      "Hands and feet support",
      "Assumes standing independently from quadruped; pushes quickly with hands (no props used)",
    ],
    prompt: "Examiner may position infant in supine to elicit this item",
  },
  {
    id: id("stand", 15),
    subscale: "stand",
    index: 15,
    name: "Walks Alone",
    descriptors: [
      "Weight on feet",
      "Arms medium/low guard or at side; lumbar lordosis; legs neutral or slightly abducted",
      "Walks independently as the main method of locomotion (pattern may still be immature)",
    ],
  },
  {
    id: id("stand", 16),
    subscale: "stand",
    index: 16,
    name: "Squat",
    descriptors: [
      "Weight on feet",
      "Squat posture; trunk forward",
      "Maintains position by balance reactions in feet and position of trunk; plays in this position",
    ],
  },
];

export const SUBSCALE_INFO: Record<Subscale, { label: string; count: number }> =
  {
    prone: { label: "Prone", count: 21 },
    supine: { label: "Supine", count: 9 },
    sit: { label: "Sit", count: 12 },
    stand: { label: "Stand", count: 16 },
  };

export const TOTAL_ITEMS = 58;

export function itemsBySubscale(sub: Subscale): AimsItem[] {
  return AIMS_ITEMS.filter((i) => i.subscale === sub).sort(
    (a, b) => a.index - b.index,
  );
}
