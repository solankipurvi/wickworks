// Shared safety messages and conservative hazard screening.
export const CLARIFICATIONS = {
  safety: "Do you notice damage, moisture, unusual heat, a burning smell, smoke, or sparks? If you are unsure, stop and get qualified help.",
  controls: "Is the external control moving normally, or does it feel stuck or damaged? Do not force it.",
  result: "After the listed check, is the original problem still happening?"
};
export const STOP_MESSAGE = "Stop using the appliance. Unplug only if safe. Do not force controls, open the casing, handle wiring or blades, or bypass safety features. Contact a qualified technician.";
export function hazardDetected(text) {
  return /smok|spark|burn|melt|fray|damag|exposed|electric shock|tingl|wet|moist|water near|stuck|jammed|unsafe|unsure|not sure|overheat|hot cord|open.{0,20}cas|bypass|interlock|touch.{0,15}blade/i.test(text);
}
