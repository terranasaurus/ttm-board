import type { HineItem, HineSectionId } from "./types";

export const SECTION_INFO: Record<
  HineSectionId,
  { label: string; max: number; order: number }
> = {
  cranial: { label: "Cranial nerve function", max: 15, order: 1 },
  posture: { label: "Posture", max: 18, order: 2 },
  movements: { label: "Movements", max: 6, order: 3 },
  tone: { label: "Tone", max: 24, order: 4 },
  reflexes: { label: "Reflexes & reactions", max: 15, order: 5 },
};

export const SECTION_ORDER: HineSectionId[] = [
  "cranial",
  "posture",
  "movements",
  "tone",
  "reflexes",
];

/**
 * The 26 scored HINE items (max 78). Descriptors are transcribed from the
 * official Mac Keith Press proforma (v 09.03.26). A score of 2 is always
 * permitted even where the proforma prints no score-2 descriptor
 * ("not optimal but not poor enough to score 1").
 */
export const HINE_ITEMS: HineItem[] = [
  // ── Cranial nerve function (5 items, max 15) ──────────────────────────
  {
    id: "cn_facial",
    section: "cranial",
    name: "Facial appearance",
    instruction: "At rest and when crying or stimulated.",
    options: [
      {
        score: 3,
        label: "Smiles or reacts to stimuli by closing eyes and grimacing",
      },
      {
        score: 1,
        label: "Closes eyes but not tightly; poor facial expression",
      },
      { score: 0, label: "Expressionless; does not react to stimuli" },
    ],
  },
  {
    id: "cn_eye",
    section: "cranial",
    name: "Eye movements",
    options: [
      { score: 3, label: "Normal conjugate eye movements" },
      {
        score: 1,
        label: "Intermittent deviation of eyes or abnormal movements",
      },
      { score: 0, label: "Continuous deviation of eyes or abnormal movements" },
    ],
  },
  {
    id: "cn_visual",
    section: "cranial",
    name: "Visual response",
    instruction: "Ability to follow a black/white target.",
    options: [
      { score: 3, label: "Follows the target in a complete arc" },
      {
        score: 1,
        label: "Follows target in an incomplete or asymmetrical arc",
      },
      { score: 0, label: "Does not follow the target" },
    ],
  },
  {
    id: "cn_auditory",
    section: "cranial",
    name: "Auditory response",
    instruction: "Test each side separately with a rattle out of view.",
    options: [
      { score: 3, label: "Reacts to stimuli from both sides" },
      {
        score: 1,
        label: "Doubtful reaction to stimuli or asymmetry of response",
      },
      { score: 0, label: "No response" },
    ],
  },
  {
    id: "cn_suck",
    section: "cranial",
    name: "Sucking / swallowing",
    instruction:
      "Watch infant suck on breast/bottle; if older, ask about feeding.",
    options: [
      { score: 3, label: "Good suck and swallowing" },
      { score: 1, label: "Poor suck and/or swallow" },
      { score: 0, label: "No sucking reflex, no swallowing" },
    ],
  },

  // ── Posture (6 items, max 18) ─────────────────────────────────────────
  {
    id: "po_head",
    section: "posture",
    name: "Head (in sitting)",
    instruction: "Supported low at the trunk/hips if needed.",
    options: [
      { score: 3, label: "Straight, in midline" },
      { score: 1, label: "Slightly to side, or backward, or forward" },
      { score: 0, label: "Markedly to side, or backward, or forward" },
    ],
  },
  {
    id: "po_trunk",
    section: "posture",
    name: "Trunk (in sitting)",
    instruction: "Supported at the hips if needed.",
    options: [
      { score: 3, label: "Straight" },
      { score: 1, label: "Slightly curved or bent to side" },
      { score: 0, label: "Very rounded, rocking back, or bent sideways" },
    ],
  },
  {
    id: "po_arms",
    section: "posture",
    name: "Arms (at rest)",
    options: [
      {
        score: 3,
        label: "Neutral position — central, straight or slightly bent",
      },
      {
        score: 1,
        label:
          "Slight internal/external rotation, or intermittent dystonic posture",
      },
      { score: 0, label: "Marked rotation, dystonic or hemiplegic posture" },
    ],
  },
  {
    id: "po_hands",
    section: "posture",
    name: "Hands",
    options: [
      { score: 3, label: "Hands open" },
      { score: 1, label: "Intermittent adducted thumb or fisting" },
      { score: 0, label: "Persistent adducted thumb or fisting" },
    ],
  },
  {
    id: "po_legs",
    section: "posture",
    name: "Legs (sitting / supine / standing)",
    instruction: "Assess in available positions; record the mean.",
    options: [
      {
        score: 3,
        label:
          "Sits with straight back, legs straight/slightly bent (or neutral)",
      },
      {
        score: 1,
        label:
          "Straight back but knees bent 15–20°, or internal/external rotation at hips",
      },
      {
        score: 0,
        label:
          "Cannot sit straight unless knees markedly bent; fixed extension/flexion or contractures",
      },
    ],
  },
  {
    id: "po_feet",
    section: "posture",
    name: "Feet (supine / standing)",
    options: [
      { score: 3, label: "Central, neutral; toes straight" },
      {
        score: 1,
        label: "Slight rotation, or intermittent tiptoe / toes up / curling",
      },
      {
        score: 0,
        label: "Marked rotation, or persistent tiptoe / toes up / curling",
      },
    ],
  },

  // ── Movements (2 items, max 6) ────────────────────────────────────────
  {
    id: "mv_quantity",
    section: "movements",
    name: "Quantity",
    instruction: "Watch infant lying in supine.",
    options: [
      { score: 3, label: "Normal" },
      { score: 1, label: "Excessive or sluggish" },
      { score: 0, label: "Minimal or none" },
    ],
  },
  {
    id: "mv_quality",
    section: "movements",
    name: "Quality",
    instruction: "Observe spontaneous voluntary motor activity.",
    options: [
      { score: 3, label: "Free, alternating and smooth" },
      { score: 1, label: "Jerky, or slight tremor" },
      {
        score: 0,
        label:
          "Cramped-synchronised, extensor spasms, athetoid, ataxic, very tremulous, myoclonic or dystonic",
      },
    ],
  },

  // ── Tone (8 items, max 24) ────────────────────────────────────────────
  {
    id: "to_scarf",
    section: "tone",
    name: "Scarf sign",
    instruction:
      "Pull the arm across the chest; note elbow position relative to midline.",
    options: [
      {
        score: 3,
        label:
          "Elbow reaches just before / just past the midline (normal resistance)",
      },
      {
        score: 1,
        label:
          "Elbow goes past contralateral cheek / mid-clavicle (mild hypotonia)",
      },
      {
        score: 0,
        label: "Elbow reaches beyond contralateral chest wall (no resistance)",
      },
    ],
  },
  {
    id: "to_shoulder",
    section: "tone",
    name: "Passive shoulder elevation",
    instruction: "Lift arm vertically alongside the head; note resistance.",
    options: [
      { score: 3, label: "Resistance, easily overcome" },
      {
        score: 2,
        label: "Resistance difficult to overcome (extends fully with time)",
      },
      { score: 1, label: "No resistance" },
      { score: 0, label: "Resistance, not overcomeable" },
    ],
  },
  {
    id: "to_pronation",
    section: "tone",
    name: "Pronation / supination",
    instruction: "Rotate forearm at the wrist through 180°; note resistance.",
    options: [
      { score: 3, label: "Full pronation and supination, no resistance" },
      {
        score: 1,
        label: "Resistance to full pronation/supination, overcomeable",
      },
      {
        score: 0,
        label: "Full pronation/supination not possible, marked resistance",
      },
    ],
  },
  {
    id: "to_hip",
    section: "tone",
    name: "Hip adductors",
    instruction:
      "Legs extended, abduct as far as possible; note the angle between legs.",
    options: [
      { score: 3, label: "Range 150–80°" },
      { score: 2, label: "150–160°" },
      { score: 1, label: ">170°" },
      { score: 0, label: "<80°" },
    ],
  },
  {
    id: "to_popliteal",
    section: "tone",
    name: "Popliteal angle",
    instruction: "Flex hips onto abdomen, then extend knees; note angle.",
    options: [
      { score: 3, label: "Range 150–100°" },
      { score: 2, label: "150–160°" },
      { score: 1, label: "~90° or >170°" },
      { score: 0, label: "<80°" },
    ],
  },
  {
    id: "to_ankle",
    section: "tone",
    name: "Ankle dorsiflexion",
    instruction:
      "Knee extended, dorsiflex the ankle; note angle between foot and leg.",
    options: [
      { score: 3, label: "Range 30–85°" },
      { score: 2, label: "20–30°" },
      { score: 1, label: "<20° or 90°" },
      { score: 0, label: ">90°" },
    ],
  },
  {
    id: "to_pulltosit",
    section: "tone",
    name: "Pull to sit",
    instruction: "Pull to sit by the wrists (support head if necessary).",
    options: [
      { score: 3, label: "Head comes up in line with the body / no head lag" },
      { score: 1, label: "Some head lag" },
      { score: 0, label: "Complete head lag" },
    ],
  },
  {
    id: "to_ventral",
    section: "tone",
    name: "Ventral suspension",
    instruction: "Hold horizontally; note position of back, limbs and head.",
    options: [
      { score: 3, label: "Head, back and limbs held against gravity" },
      { score: 1, label: "Some antigravity; head briefly to plane of body" },
      { score: 0, label: "Head and limbs hang; back rounded" },
    ],
  },

  // ── Reflexes & reactions (5 items, max 15) ────────────────────────────
  {
    id: "re_armprotect",
    section: "reflexes",
    name: "Arm protection",
    instruction:
      "Pull infant up by one arm from supine; note opposite arm reaction.",
    options: [
      {
        score: 3,
        label:
          "Arm and hand extend (active response, hand opens, weight-bears)",
      },
      { score: 1, label: "Arm semi-flexed (partial response)" },
      { score: 0, label: "Arm fully flexed (no active response)" },
    ],
  },
  {
    id: "re_vertical",
    section: "reflexes",
    name: "Vertical suspension",
    instruction: "Hold under the axillae, feet off surface.",
    options: [
      { score: 3, label: "Kicks symmetrically" },
      { score: 1, label: "Kicks one leg more, or poor kicking" },
      { score: 0, label: "No kicking even if stimulated, or scissoring" },
    ],
  },
  {
    id: "re_lateral",
    section: "reflexes",
    name: "Lateral tilting",
    instruction: "Hold vertically near the hips and tilt sideways ~45°.",
    options: [
      {
        score: 3,
        label: "Brisk response — trunk curves with leg and shoulder elevation",
      },
      { score: 2, label: "Some upward movement but not full" },
      { score: 1, label: "Trunk maintained horizontal with no upward curving" },
      { score: 0, label: "Child flops downward" },
    ],
  },
  {
    id: "re_parachute",
    section: "reflexes",
    name: "Forward parachute",
    instruction: "Hold up and tilt forward briskly toward a surface.",
    parachuteRule: true,
    options: [
      { score: 3, label: "Present and symmetrical (after 6 months)" },
      {
        score: 2,
        label: "Partial response (hands not open / arms not fully down)",
      },
      { score: 1, label: "Absent after 6 months" },
      {
        score: 0,
        label: "Before 6 months corrected age — score 0 for all infants",
      },
    ],
  },
  {
    id: "re_tendon",
    section: "reflexes",
    name: "Tendon reflexes",
    instruction: "Biceps, knee, ankle — with the child relaxed.",
    options: [
      { score: 3, label: "Easily elicitable" },
      { score: 2, label: "Mildly brisk" },
      { score: 1, label: "Brisk" },
      { score: 0, label: "Clonus or absent" },
    ],
  },
];

/** Section 2 — motor milestones (recorded, NOT scored). */
export const MOTOR_MILESTONES: { id: string; label: string; norms: string }[] =
  [
    {
      id: "ms_head",
      label: "Head control",
      norms: "upright all the time normal from 5m",
    },
    { id: "ms_sitting", label: "Sitting", norms: "stable sit 7–8m; pivots 9m" },
    { id: "ms_grasp", label: "Voluntary grasp", norms: "pincer grasp" },
    {
      id: "ms_kick",
      label: "Ability to kick in supine",
      norms: "touches toes 5–6m",
    },
    {
      id: "ms_rolling",
      label: "Rolling",
      norms: "supine to prone and back ~6m",
    },
    { id: "ms_crawling", label: "Crawling", norms: "hands & knees 10m" },
    { id: "ms_standing", label: "Standing", norms: "unaided 12m" },
    { id: "ms_walking", label: "Walking", norms: "independently by 15m" },
  ];

/** Section 3 — behaviour (recorded, NOT scored). */
export const BEHAVIOUR_SCALES = {
  consciousState: {
    label: "Conscious state",
    options: [
      "1 — Unrousable",
      "2 — Drowsy",
      "3 — Sleep but wakes easily",
      "4 — Awake but no interest",
      "5 — Loses interest",
      "6 — Maintains interest",
    ],
  },
  emotionalState: {
    label: "Emotional state",
    options: [
      "1 — Irritable, not consolable",
      "2 — Irritable, carer can console",
      "3 — Irritable when approached",
      "4 — Neither happy nor unhappy",
      "5 — Happy and smiling",
    ],
  },
  socialOrientation: {
    label: "Social orientation",
    options: [
      "1 — Avoiding, withdrawn",
      "2 — Hesitant",
      "3 — Accepts approach",
      "4 — Friendly",
    ],
  },
} as const;
