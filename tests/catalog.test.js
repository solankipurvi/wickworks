import test from "node:test";
import assert from "node:assert/strict";
import { APPLIANCES, DEVICES, findDevice, getGuide, getSymptoms, getSymptom, normalizeModel } from "../shared/catalog.js";

test("the demo catalog contains coffee makers, table fans, and countertop blenders", () => {
  assert.deepEqual(APPLIANCES.map((appliance) => appliance.id), ["coffee-maker", "desk-fan", "blender"]);
  assert.ok(DEVICES.length >= 3);
  assert.ok(DEVICES.every((device) => APPLIANCES.some((appliance) => appliance.id === device.applianceId)));
});

test("model lookup tolerates case and separators but stays within the selected appliance", () => {
  assert.equal(findDevice("cm 120", "coffee-maker")?.id, "cm-120");
  assert.equal(findDevice("Demo Drip CM-240", "coffee-maker")?.model, "CM-240");
  assert.equal(findDevice("CM_500", "coffee-maker")?.id, "cm-500");
  assert.equal(findDevice("tf 310", "desk-fan")?.id, "tf-310");
  assert.equal(findDevice("BL.220", "blender")?.id, "bl-220");
  assert.equal(findDevice("TF-210", "blender"), null);
});

test("unknown and empty model identifiers never produce a device match", () => {
  assert.equal(findDevice(""), null);
  assert.equal(findDevice("UNLISTED-999"), null);
  assert.equal(findDevice(null), null);
});

test("unknown symptoms use conservative guidance for the selected appliance", () => {
  assert.equal(getGuide("coffee-maker", "made-up-symptom").title, "Something else");
  assert.equal(getSymptom("desk-fan", "made-up-symptom").id, "other");
  assert.match(getGuide("blender", "made-up-symptom").stop, /cannot diagnose unknown faults/i);
  assert.equal(getSymptoms("desk-fan").at(-1).id, "other");
});

test("every advertised symptom has a bounded guide for its appliance", () => {
  for (const appliance of APPLIANCES) {
    for (const symptom of getSymptoms(appliance.id)) {
      const guide = getGuide(appliance.id, symptom.id);
      assert.equal(guide.steps.length, 3, `${appliance.id}/${symptom.id} should have three steps`);
      if (symptom.id !== "other") assert.notEqual(guide.title, "Something else", `${appliance.id}/${symptom.id} should not use the fallback`);
    }
  }
});

test("model normalization retains only uppercase letters and digits", () => {
  assert.equal(normalizeModel(" cm-120 / test "), "CM120TEST");
});

test("coffee-maker leak guidance prioritizes safe shutdown and avoids a test cycle", () => {
  const guide = getGuide("coffee-maker", "leak");
  assert.match(guide.steps[0].detail, /unplug/i);
  assert.match(guide.steps[2].detail, /Do not run a test cycle/i);
  assert.match(guide.stop, /leave it unplugged/i);
});

test("fan cleaning guidance never asks users to reach through or remove the guard", () => {
  const guide = getGuide("desk-fan", "weak-airflow");
  assert.match(guide.steps[1].detail, /Never insert fingers or tools through the grille/i);
  assert.match(guide.stop, /Do not dismantle it/i);
});

test("blender leak guidance protects against electrical and blade hazards", () => {
  const guide = getGuide("blender", "blender-leak");
  assert.match(guide.steps[0].detail, /only if the plug, your hands, and the surrounding area are dry/i);
  assert.match(guide.steps[1].detail, /Do not touch the blades/i);
  assert.match(guide.steps[2].detail, /Do not use the blender to test/i);
});
