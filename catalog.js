export const APPLIANCES = [
  {
    id: "coffee-maker",
    name: "Drip coffee maker",
    shortName: "Coffee maker",
    description: "Reservoir · filter basket · carafe",
    icon: "☕",
    image: "./assets/demo-drip-coffee-maker.svg",
    models: ["CM-120", "CM-240", "CM-500"]
  },
  {
    id: "desk-fan",
    name: "Table fan",
    shortName: "Table fan",
    description: "Portable household fan",
    icon: "✺",
    image: "./assets/demo-table-fan.svg",
    models: ["TF-210", "TF-310", "TF-520"]
  },
  {
    id: "blender",
    name: "Countertop blender",
    shortName: "Blender",
    description: "Removable jar with lid",
    icon: "◈",
    image: "./assets/demo-blender.svg",
    models: ["BL-100", "BL-220", "BL-350"]
  }
];

export const DEVICES = [
  { id: "cm-120", applianceId: "coffee-maker", model: "CM-120", name: "Demo Drip 120", kind: "12-cup drip coffee maker", icon: "☕", demo: true },
  { id: "cm-240", applianceId: "coffee-maker", model: "CM-240", name: "Demo Drip Compact", kind: "compact drip coffee maker", icon: "☕", demo: true },
  { id: "cm-500", applianceId: "coffee-maker", model: "CM-500", name: "Demo Drip Daily", kind: "programmable drip coffee maker", icon: "☕", demo: true },
  { id: "tf-210", applianceId: "desk-fan", model: "TF-210", name: "Demo Air Table", kind: "three-speed table fan", icon: "✺", demo: true },
  { id: "tf-310", applianceId: "desk-fan", model: "TF-310", name: "Demo Air Quiet", kind: "oscillating table fan", icon: "✺", demo: true },
  { id: "tf-520", applianceId: "desk-fan", model: "TF-520", name: "Demo Air Compact", kind: "compact table fan", icon: "✺", demo: true },
  { id: "bl-100", applianceId: "blender", model: "BL-100", name: "Demo Blend One", kind: "countertop blender", icon: "◈", demo: true },
  { id: "bl-220", applianceId: "blender", model: "BL-220", name: "Demo Blend Plus", kind: "multi-speed countertop blender", icon: "◈", demo: true },
  { id: "bl-350", applianceId: "blender", model: "BL-350", name: "Demo Blend Compact", kind: "compact countertop blender", icon: "◈", demo: true }
];

// Fictional profile traits only; never electrical ratings or manufacturer claims.
const PROFILE_TRAITS = {
  "CM-120": ["12-cup carafe", "Removable filter basket", "External water reservoir"],
  "CM-240": ["Compact body", "Removable filter basket", "Manual brew control"],
  "CM-500": ["Programmable brew control", "Carafe", "Removable filter basket"],
  "TF-210": ["Three speed settings", "Tabletop base", "Fixed protective guard"],
  "TF-310": ["Oscillation control", "Tabletop base", "Fixed protective guard"],
  "TF-520": ["Compact tabletop body", "External controls", "Fixed protective guard"],
  "BL-100": ["Removable jar", "Lid", "Jar seating interlock"],
  "BL-220": ["Multiple speed settings", "Removable jar and lid", "Jar seating interlock"],
  "BL-350": ["Compact body", "Removable jar and lid", "Jar seating interlock"]
};
DEVICES.forEach((device) => { device.specifications = PROFILE_TRAITS[device.model]; });

const SYMPTOMS_BY_APPLIANCE = {
  "coffee-maker": [
    { id: "slow-brew", title: "Brews slowly", description: "A full pot takes longer than usual.", icon: "◷" },
    { id: "no-brew", title: "Won’t start brewing", description: "No brewing cycle begins.", icon: "⏻" },
    { id: "leak", title: "Water is leaking", description: "You’ve noticed water around the machine.", icon: "⌁" },
    { id: "taste", title: "Coffee tastes different", description: "The taste or smell has changed.", icon: "✧" },
    { id: "noise", title: "Making an unusual noise", description: "A new or persistent sound has appeared.", icon: "♫" },
    { id: "other", title: "Something else", description: "Not sure which option fits.", icon: "⋯" }
  ],
  "desk-fan": [
    { id: "fan-no-power", title: "Won’t turn on", description: "The fan does not respond to its controls.", icon: "⏻" },
    { id: "weak-airflow", title: "Airflow feels weak", description: "It runs, but moves less air than usual.", icon: "〰" },
    { id: "fan-noise", title: "Rattling or unusual noise", description: "A new sound starts while it is running.", icon: "♫" },
    { id: "fan-wobble", title: "Shaking or wobbling", description: "The fan or its base seems unstable.", icon: "⌁" },
    { id: "other", title: "Something else", description: "Not sure which option fits.", icon: "⋯" }
  ],
  blender: [
    { id: "blender-no-start", title: "Won’t start", description: "The blender does not begin a cycle.", icon: "⏻" },
    { id: "blender-leak", title: "Jar is leaking", description: "Liquid appears around the jar or base.", icon: "⌁" },
    { id: "blender-noise", title: "Unusual sound or smell", description: "Stop using it if this happens.", icon: "♫" },
    { id: "blender-lock", title: "Jar won’t seat", description: "The jar or lid does not fit easily.", icon: "◈" },
    { id: "other", title: "Something else", description: "Not sure which option fits.", icon: "⋯" }
  ]
};

const GENERAL_GUIDE = {
  title: "Something else",
  intro: "We don’t have a verified guide for every symptom. Here are safe next steps without guessing at a repair.",
  steps: [
    { title: "Check for immediate warning signs", detail: "Stop using the appliance if you see smoke, sparks, a damaged cord, a burning smell, or water around electrical parts.", check: "Is there any sign that makes continued use unsafe?", source: "Safety-first guidance." },
    { title: "Find the exact model’s official manual", detail: "Use the manufacturer’s support page or search for the exact model number. Follow only instructions that match your model.", check: "Have you found the official manual for your exact model?", source: "The demo catalog does not contain manufacturer manuals." },
    { title: "Ask a qualified repair professional", detail: "If the problem involves internal parts, electrical components, or anything you are unsure about, leave the appliance unplugged and seek qualified help.", check: "Would a technician be the safer next step?", source: "When in doubt, do not dismantle the appliance." }
  ],
  stop: "This app cannot diagnose unknown faults. Do not open the appliance or try internal electrical repairs."
};

const GUIDES = {
  "coffee-maker": {
    "slow-brew": {
      title: "Brews slowly",
      intro: "A slow brew can have simple causes. Try these external checks, one at a time.",
      steps: [
        { title: "Check the water reservoir", detail: "Switch off the machine. Make sure the removable reservoir is filled above its minimum line and seated flat in place.", check: "Does the reservoir sit securely and have enough water?", source: "General external check; confirm your model’s manual." },
        { title: "Check the filter basket", detail: "Once the machine has cooled, check that the basket is seated correctly and the filter is not overflowing or packed too tightly. Use the filter type recommended for your machine.", check: "Is the basket correctly placed and the filter clear?", source: "General routine check; confirm your model’s manual." },
        { title: "Look up the manufacturer’s cleaning instructions", detail: "Mineral buildup can affect brewing. Follow the exact descaling process and product recommended by your manufacturer; do not improvise a cleaning mixture.", check: "After manufacturer-approved cleaning, has brewing improved?", source: "Follow the official manual for the exact model." }
      ],
      stop: "If the issue continues after routine care, or you notice a burning smell, smoke, sparks, a damaged cord, or heat where it shouldn’t be, stop using the appliance and contact a qualified repair professional."
    },
    "no-brew": {
      title: "Won’t start brewing",
      intro: "Try only these simple external checks. Don’t open the casing or troubleshoot internal power components.",
      steps: [
        { title: "Check for immediate warning signs", detail: "If the plug, cord, outlet, or appliance looks damaged, or you notice moisture, smoke, or a burning smell, stop. Do not touch wet or damaged electrical parts.", check: "Are the plug, cord, and area around the outlet dry and undamaged?", source: "Basic visual check; do not touch damaged or wet parts." },
        { title: "Reseat removable parts", detail: "Switch off and unplug the cooled machine. Check that the removable carafe and filter basket are in their normal positions, then reconnect only if the cord and plug are undamaged.", check: "Are the removable parts seated as intended?", source: "General external check; confirm your model’s manual." },
        { title: "Check for an active timer or pause setting", detail: "If your machine has a timer, display, or pause function, consult the official manual to confirm the setting and start procedure.", check: "Does the official start procedure resolve the issue?", source: "Refer to the official manual for the exact model." }
      ],
      stop: "If the appliance still will not start, or the cord, plug, outlet, or appliance is damaged, stop and seek qualified help. Never open the appliance or test internal electrical parts."
    },
    leak: {
      title: "Water is leaking",
      intro: "Water and electricity are a dangerous combination. Stop the brewing cycle and keep the appliance unplugged until it is dry and safe to inspect externally.",
      steps: [
        { title: "Stop and unplug if it is safe", detail: "If there is no smoke, sparking, or exposed wiring, switch the machine off and unplug it by holding the plug—not pulling the cord. Keep water away from the outlet.", check: "Is the machine safely off and unplugged?", source: "Immediate precaution. If you see sparks or exposed wiring, do not touch the appliance." },
        { title: "Check removable parts once cool", detail: "When the appliance is cool and dry, check whether the removable reservoir, carafe, or drip tray is cracked, overfilled, or sitting out of place.", check: "Can you identify an external, removable part that is out of place?", source: "External visual check only. Do not remove panels." },
        { title: "Do not run a test cycle while wet", detail: "Do not run a test cycle while the appliance or surrounding area is wet. Let the outside and counter dry. Check the official manual for approved cleaning and reassembly steps. If water may have entered the machine body, leave it unplugged and contact a technician.", check: "Is the source of the leak clearly external and resolved?", source: "Safety-first guidance; use a qualified technician if uncertain." }
      ],
      stop: "If water entered the appliance body, the source is unclear, or any electrical part may be wet, leave it unplugged and contact a qualified repair professional. Do not run another cycle to test it."
    },
    taste: {
      title: "Coffee tastes different",
      intro: "A changed taste can come from routine cleaning or water. Follow your manufacturer’s approved cleaning steps.",
      steps: [
        { title: "Check the water and coffee", detail: "Try fresh drinking water and fresh coffee, and check that the storage container has not picked up an unusual smell.", check: "Does fresh water and coffee improve the taste?", source: "Basic ingredient check." },
        { title: "Clean removable parts", detail: "After switching off and cooling, wash only the removable parts that your manufacturer says are dishwasher-safe or hand-washable.", check: "Are the removable parts clean and fully rinsed?", source: "Refer to the official manual for care instructions." },
        { title: "Use the approved descaling process", detail: "If your model requires descaling, use only the method and product stated by its manufacturer. Do not mix cleaning chemicals.", check: "Does the taste return to normal after approved care?", source: "Follow the official manual for the exact model." }
      ],
      stop: "If you notice a burning, chemical, or electrical smell, stop using the appliance. Don’t drink anything that tastes or smells unusual."
    },
    noise: {
      title: "Making an unusual noise",
      intro: "Some brewing sounds are normal, but a new or persistent sound deserves care. Don’t open the machine to investigate.",
      steps: [
        { title: "Stop the cycle if the sound is alarming", detail: "If the sound is accompanied by smoke, sparks, a burning smell, or visible damage, switch off and unplug only if it is safe to do so.", check: "Are there any immediate warning signs?", source: "Safety check. Do not touch exposed wiring or wet parts." },
        { title: "Check the machine’s stable position", detail: "Once cool and unplugged, place the machine on a stable, level, dry surface. Check that removable parts are seated as the manual describes.", check: "Is the machine level and are removable parts seated?", source: "External check; confirm your model’s manual." },
        { title: "Compare with the official manual", detail: "Some pumps and heating cycles make ordinary sounds. Check the manufacturer’s description for your exact model; don’t remove covers to investigate.", check: "Does the sound match the normal operating description?", source: "Refer to the official manual for the exact model." }
      ],
      stop: "If the noise is new and persistent, or comes with heat, smoke, sparks, a burning smell, or poor operation, stop using the appliance and ask a qualified technician."
    }
  },
  "desk-fan": {
    "fan-no-power": {
      title: "Fan won’t turn on",
      intro: "Keep checks external. Never open the fan or touch its wiring or blades.",
      steps: [
        { title: "Look for damage before touching it", detail: "Check from a safe distance for a damaged cord, loose plug, moisture, smoke, or a burning smell. If you notice any of these, leave the fan off and seek qualified help.", check: "Are the fan and surrounding area dry and visibly undamaged?", source: "Visual safety check only." },
        { title: "Check the external controls", detail: "If the fan and cord look undamaged and dry, confirm the speed selector is not in the off position. Do not force a stiff or broken control.", check: "Is a normal speed setting selected?", source: "General external check; confirm the official manual." },
        { title: "Try only the manual’s normal start procedure", detail: "Follow the exact model’s official instructions. If it still does not start, stop there—do not open it or attempt an internal reset unless the manual explicitly describes a user control.", check: "Does the official start procedure work?", source: "Refer to the official manual for the exact model." }
      ],
      stop: "If it remains unresponsive, or any electrical part is damaged, stop using the fan and contact a qualified repair professional."
    },
    "weak-airflow": {
      title: "Airflow feels weak",
      intro: "A dusty outer grille can restrict airflow. Do not remove the guard or reach inside.",
      steps: [
        { title: "Switch off and unplug if safe", detail: "Turn the fan off and unplug it by the plug only if the cord and outlet are dry and undamaged. Let the blades come to a complete stop.", check: "Is the fan safely off and disconnected?", source: "Basic precaution before routine cleaning." },
        { title: "Check the outside of the grille", detail: "Look for visible dust or objects around the outside. Clean only the exterior with a dry soft cloth or brush if the manual allows. Never insert fingers or tools through the grille.", check: "Is the exterior grille clear without reaching inside?", source: "Exterior cleaning only; follow the official manual." },
        { title: "Check placement and settings", detail: "Place the fan on a level, stable surface with clear space around its air intake and outlet. Use the normal speed control as described in the manual.", check: "Is the fan stable with clear space around it?", source: "General placement check; confirm the official manual." }
      ],
      stop: "If airflow remains weak, the guard is loose, or dust is trapped inside, leave the fan unplugged and ask a qualified technician. Do not dismantle it."
    },
    "fan-noise": {
      title: "Fan is rattling or making an unusual noise",
      intro: "Stop the fan before checking its position. Never run it with a loose or missing guard.",
      steps: [
        { title: "Turn it off and unplug if safe", detail: "Switch it off and unplug by holding the plug if the cord and outlet are dry and undamaged. Wait for all movement to stop.", check: "Has the fan stopped completely?", source: "Basic precaution before an external check." },
        { title: "Check its position and nearby objects", detail: "Place the fan on a level, stable surface and move loose objects away from the housing. Do not shake the fan, reach through the guard, or spin the blades by hand.", check: "Is the fan stable and clear of loose objects?", source: "External check only." },
        { title: "Inspect the guard from outside", detail: "Without removing anything, look for a visibly loose, bent, or damaged guard. Do not use the fan if a guard or blade appears damaged.", check: "Does the guard look intact and secure?", source: "Visual check only; confirm the official manual." }
      ],
      stop: "If the sound continues or anything is loose, damaged, hot, or smells burnt, keep the fan unplugged and contact a qualified technician."
    },
    "fan-wobble": {
      title: "Fan is shaking or wobbling",
      intro: "A fan that is unstable can fall or contact nearby objects. Stop it before checking.",
      steps: [
        { title: "Switch it off and let it stop", detail: "Turn the fan off and unplug it if safe. Wait until all movement has stopped before moving or checking its position.", check: "Is the fan switched off and stationary?", source: "Basic safety precaution." },
        { title: "Place it on a level surface", detail: "Set the fan upright on a firm, level surface with clear space around it. Do not put anything under the base to prop it up.", check: "Does the fan sit evenly on a stable surface?", source: "External placement check." },
        { title: "Look for visible damage", detail: "From outside, check whether the base, feet, or guard look cracked, loose, or bent. Do not tighten hidden parts or remove the guard.", check: "Are the base and guard visibly intact?", source: "Visual check only; confirm the official manual." }
      ],
      stop: "Do not use a fan with a damaged base, loose guard, or persistent wobble. Leave it unplugged and seek qualified repair."
    }
  },
  blender: {
    "blender-no-start": {
      title: "Blender won’t start",
      intro: "Blender blades are sharp. Keep hands away from the blades and never bypass a safety interlock.",
      steps: [
        { title: "Stop and check for warning signs", detail: "If the cord or housing is damaged, liquid has reached the base, or you notice smoke or a burning smell, stop using it. Unplug only if the plug and area are dry and safe to touch.", check: "Are the blender and surrounding area dry and undamaged?", source: "Visual safety check only." },
        { title: "Check removable parts while unplugged", detail: "With the blender unplugged, check that the jar and lid are seated in their normal positions. Keep hands away from the blade assembly and do not force a lock.", check: "Are the jar and lid positioned as the official manual shows?", source: "External check; follow the exact model’s manual." },
        { title: "Check the normal controls and fill guidance", detail: "Use only the start sequence and fill limits shown in the official manual. If the appliance may have overheated, leave it off and allow it to cool as the manual directs; do not open it.", check: "Does the manufacturer’s normal procedure resolve it?", source: "Refer to the official manual for the exact model." }
      ],
      stop: "If it still will not start, do not bypass the lid or jar interlock or open the base. Seek qualified help."
    },
    "blender-leak": {
      title: "Blender jar is leaking",
      intro: "Stop using it. Liquid near the powered base can be hazardous, and the blade assembly can cut.",
      steps: [
        { title: "Stop and disconnect only if safe", detail: "Switch off. Unplug only if the plug, your hands, and the surrounding area are dry and undamaged. If liquid reached the base or outlet, do not touch it.", check: "Is the area dry and safe to approach?", source: "Immediate safety precaution." },
        { title: "Check the jar from the outside", detail: "Once the jar is removed according to its manual and the appliance is disconnected, look for a visible crack or liquid trail. Do not touch the blades or turn the blade assembly.", check: "Can you see an external crack or leak source?", source: "Visual check only; keep clear of the blade assembly." },
        { title: "Do not run a test blend", detail: "Do not use the blender to test a suspected leak. Follow the manufacturer’s instructions for replacing a user-serviceable jar or seal; never dismantle the blade assembly.", check: "Is the jar intact and the leak source safely addressed?", source: "Use only manufacturer-approved replacement parts and instructions." }
      ],
      stop: "If liquid reached the motor base, the jar is cracked, or the source is unclear, do not use the blender. Keep it disconnected if safe and seek qualified help."
    },
    "blender-noise": {
      title: "Blender has an unusual sound or smell",
      intro: "Stop immediately. Do not repeat a test run or inspect the blades.",
      steps: [
        { title: "Switch off immediately", detail: "Turn the blender off. If there is smoke, sparking, liquid near the base, or a damaged cord, do not touch it. Otherwise unplug by the plug only if it is dry and safe.", check: "Is the blender safely off?", source: "Immediate safety precaution." },
        { title: "Let it cool without opening it", detail: "Keep the blender on a stable surface and allow it to cool as the manufacturer directs. Do not remove the base, touch the blades, or try another cycle.", check: "Is it off and left undisturbed?", source: "Do not inspect internal parts." },
        { title: "Contact the manufacturer or a technician", detail: "Describe the sound or smell and provide the exact model number. Ask the manufacturer or a qualified technician for the next step.", check: "Have you found the right support contact?", source: "Use the official support channel for the exact model." }
      ],
      stop: "Do not use the blender again until the cause has been assessed. Burning smells, smoke, sparks, or liquid at the base require qualified help."
    },
    "blender-lock": {
      title: "Blender jar won’t seat",
      intro: "Never force the jar or try to bypass a safety lock. Keep clear of the blades.",
      steps: [
        { title: "Unplug before adjusting the jar", detail: "Switch the blender off and unplug it if the plug and area are dry and undamaged. Keep hands away from the blade assembly.", check: "Is the blender disconnected?", source: "Basic precaution before handling removable parts." },
        { title: "Check removable parts for visible obstruction", detail: "Following the manual, look for food residue or a visibly misplaced removable part on the jar or exterior base. Do not reach into the blade assembly or use tools.", check: "Are the visible mating surfaces clear?", source: "External check only; do not insert tools." },
        { title: "Use the model’s normal locking sequence", detail: "Use only the jar alignment and locking method in the exact model’s manual. Do not force a part that resists or appears damaged.", check: "Does the jar seat normally without force?", source: "Refer to the official manual for the exact model." }
      ],
      stop: "If the jar or lock appears damaged or will not seat easily, do not operate the blender. Contact the manufacturer or a qualified technician."
    }
  }
};

export function normalizeModel(value) {
  return String(value ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function findAppliance(applianceId) {
  return APPLIANCES.find((appliance) => appliance.id === applianceId) ?? null;
}

export function getSymptoms(applianceId) {
  return SYMPTOMS_BY_APPLIANCE[applianceId] ?? [SYMPTOMS_BY_APPLIANCE["coffee-maker"].at(-1)];
}

export function findDevice(value, applianceId = null) {
  const normalized = normalizeModel(value);
  if (!normalized) return null;
  return DEVICES.find((device) => {
    if (applianceId && device.applianceId !== applianceId) return false;
    const model = normalizeModel(device.model);
    if (model === normalized) return true;
    const [, letters, digits] = model.match(/^([A-Z]+)(\d+)$/) ?? [];
    if (!letters || !digits) return false;
    const modelPattern = new RegExp(`(?:^|[^A-Z0-9])${letters}[^A-Z0-9]*${digits}(?:$|[^A-Z0-9])`, "i");
    return modelPattern.test(String(value ?? ""));
  }) ?? null;
}

export function getGuide(applianceId, symptomId) {
  if (symptomId === undefined) {
    symptomId = applianceId;
    applianceId = "coffee-maker";
  }
  return GUIDES[applianceId]?.[symptomId] ?? GENERAL_GUIDE;
}

export function getSymptom(applianceId, symptomId) {
  if (symptomId === undefined) {
    symptomId = applianceId;
    applianceId = "coffee-maker";
  }
  return getSymptoms(applianceId).find((symptom) => symptom.id === symptomId)
    ?? getSymptoms(applianceId).find((symptom) => symptom.id === "other");
}
