import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

// A kártya böngészőben fut; a logikához ennyi helyettesítő elég.
const registry = new Map();
globalThis.HTMLElement ??= class {};
globalThis.window ??= globalThis;
globalThis.customElements ??= {
  get: (name) => registry.get(name),
  define: (name, element) => registry.set(name, element),
};

const { changeText, collectRows, lastChange, normalizeConfig, statusText } = await import(
  "../dist/nyilaszaro-card.js"
);
const Card = registry.get("nyilaszaro-card");
const [entry] = window.customCards;

/** Olyan hass objektum, amilyet a frontend ad át */
function makeHass(devices = [], loose = {}) {
  const hass = { states: {}, entities: {}, devices: {}, areas: {} };
  const add = (id, state, attributes, extra = {}) => {
    hass.states[id] = { entity_id: id, state, attributes };
    hass.entities[id] = { entity_id: id, platform: "mqtt", labels: [], ...extra };
  };
  devices.forEach((device, index) => {
    const { name, contact, position, sensor = `sensor.d${index}_handle_position` } = device;
    const device_id = `d${index}`;
    hass.devices[device_id] = {
      id: device_id,
      name,
      model: "BLU DoorWindow ZB",
      model_id: "SBDW-103C",
      ...device.device,
    };
    add(
      `binary_sensor.d${index}`,
      contact,
      { device_class: "door", friendly_name: `${name} Contact` },
      { device_id, name: "Contact" },
    );
    if (position) add(sensor, position, {}, { device_id, platform: device.platform ?? "mqtt" });
  });
  for (const [id, { state = "off", hidden, ...attributes }] of Object.entries(loose)) {
    add(id, state, { friendly_name: id, ...attributes }, { platform: "template", hidden });
  }
  return hass;
}
const rowsOf = (hass, config = {}) => collectRows(hass, normalizeConfig(config));
const textOf = (device, language) =>
  statusText(rowsOf(makeHass([{ name: "Ablak", ...device }]))[0].status, language);

test("az SBDW-103C nyitott állapota mellett látszik a döntött vagy nyitott", () => {
  assert.equal(textOf({ contact: "on", position: "tilted" }), "Nyitva (döntött)");
  assert.equal(textOf({ contact: "on", position: "open" }), "Nyitva (nyitott)");
  assert.equal(textOf({ contact: "off", position: "closed" }), "Zárva");
  assert.equal(textOf({ contact: "on", position: "tilted" }, "en"), "Open (tilted)");
});

test("a zárt állapotot nem írja felül a késve érkező döntésérték", () => {
  assert.equal(textOf({ contact: "off", position: "tilted" }), "Zárva");
  assert.equal(textOf({ contact: "on", position: "closed" }), "Nyitva");
  assert.equal(textOf({ contact: "on", position: "unavailable" }), "Nyitva");
  assert.equal(textOf({ contact: "on" }), "Nyitva");
  assert.equal(textOf({ contact: "unavailable", position: "tilted" }), "Nem elérhető");
});

test("a régebbi modellnevet és az átnevezett entitást is felismeri", () => {
  const device = { model: "BLU DoorWindow ZB (SBDW-103C)", model_id: null };
  assert.equal(textOf({ contact: "on", position: "tilted", device }), "Nyitva (döntött)");
  assert.equal(
    textOf({ contact: "on", position: "tilted", sensor: "sensor.dontes" }),
    "Nyitva (döntött)",
  );
});

test("más modellnél és más integrációnál nincs kiegészítés", () => {
  const device = { model: "Door sensor", model_id: "MCCGQ11LM" };
  assert.equal(textOf({ contact: "on", position: "tilted", device }), "Nyitva");
  assert.equal(textOf({ contact: "on", position: "tilted", platform: "zha" }), "Nyitva");
});

test("csak a nyílászárók kerülnek a listába", () => {
  const hass = makeHass([], {
    "binary_sensor.ablak": { device_class: "window" },
    "binary_sensor.ajto": { device_class: "door" },
    "binary_sensor.garazs": { device_class: "garage_door" },
    "binary_sensor.egyeb": { device_class: "opening" },
    "binary_sensor.mozgas": { device_class: "motion" },
    "binary_sensor.rejtett": { device_class: "window", hidden: true },
    "binary_sensor.csoport": { device_class: "window", entity_id: ["binary_sensor.ablak"] },
    "cover.kapu": { device_class: "door" },
  });
  const ids = (config) => rowsOf(hass, config).map(({ entity }) => entity.split(".")[1]);
  assert.deepEqual(ids(), ["ablak", "ajto", "egyeb", "garazs"]);
  assert.deepEqual(ids({ device_classes: [] }), ids());
  assert.deepEqual(ids({ device_classes: ["window"] }), ["ablak"]);
  assert.deepEqual(ids({ include: ["binary_sensor.mozgas"], exclude: ["binary_sensor.ajto"] }), [
    "ablak",
    "egyeb",
    "garazs",
    "mozgas",
  ]);
});

test("az ikon a típust és a nevet is figyelembe veszi", () => {
  const hass = makeHass([{ name: "Nappali ablak" }, { name: "Erkélyajtó" }, { name: "0x00158d" }]);
  const kinds = Object.fromEntries(rowsOf(hass).map(({ name, kind }) => [name, kind]));
  assert.deepEqual(kinds, { "Nappali ablak": "window", Erkélyajtó: "door", "0x00158d": "door" });
});

test("elöl a nyitottak, azon belül magyar ábécé szerint", () => {
  const hass = makeHass([
    { name: "Zuhanyzó", contact: "on", position: "tilted" },
    { name: "Étkező", contact: "off" },
    { name: "Előszoba", contact: "off" },
    { name: "Dolgozó", contact: "unavailable" },
    { name: "Ágyas szoba", contact: "on", position: "open" },
  ]);
  const names = (config) => rowsOf(hass, config).map(({ name }) => name);
  assert.deepEqual(names(), ["Ágyas szoba", "Zuhanyzó", "Dolgozó", "Előszoba", "Étkező"]);
  assert.deepEqual(names({ sort: "name" }), [
    "Ágyas szoba",
    "Dolgozó",
    "Előszoba",
    "Étkező",
    "Zuhanyzó",
  ]);
});

const at = (text) => Date.parse(`2026-12-30T${text}Z`);
const row = (s, text) => ({ s, lu: at(text) / 1000 });
const since = (state, text, history) => {
  const { at: time, before } = lastChange(
    { state, last_changed: new Date(at(text)).toISOString() },
    history,
  );
  return [new Date(time).toISOString().slice(11, 16), before];
};

test("az újraindítás nem számít változásnak", () => {
  const history = [row("on", "06:00"), row("off", "08:00"), row("unavailable", "11:59")];
  assert.deepEqual(since("off", "12:00", history), ["08:00", false]);
  assert.deepEqual(since("off", "12:00", [...history, row("off", "12:00")]), ["08:00", false]);
  assert.deepEqual(since("on", "12:00", history), ["12:00", false]);
  assert.deepEqual(since("unavailable", "11:59", history), ["11:59", false]);
});

test("az előzmények előtti váltásnak csak a legkésőbbi időpontja ismert", () => {
  const history = [row("off", "06:00"), row("unavailable", "11:59"), row("off", "12:00")];
  assert.deepEqual(since("off", "12:00", history), ["06:00", true]);
  assert.deepEqual(since("off", "05:00", [row("off", "06:00")]), ["05:00", false]);
  assert.deepEqual(since("off", "12:00", undefined), ["12:00", false]);
});

test("az időpont rövid, és a beállított időzónát követi", () => {
  const hass = {
    locale: { time_zone: "server", time_format: "24" },
    config: { time_zone: "Europe/Budapest" },
  };
  const now = Date.parse("2026-12-30T20:00:00Z");
  const text = (iso, before = false, language = "hu") =>
    changeText({ at: Date.parse(iso), before }, language, hass, now);
  assert.equal(text("2026-12-30T18:40:00Z"), "ma 19:40");
  assert.equal(text("2026-12-29T23:05:00Z"), "ma 0:05");
  assert.equal(text("2026-12-29T22:55:00Z"), "tegnap 23:55");
  assert.equal(text("2026-12-28T18:40:00Z"), "dec. 28. 19:40");
  assert.equal(text("2025-12-28T18:40:00Z"), "2025. dec. 28. 19:40");
  assert.equal(text("2026-12-20T18:40:00Z", true), "legutóbb dec. 20.");
  assert.equal(text("2026-12-30T18:40:00Z", false, "en"), "today 19:40");
});

test("csak a kiválasztott érzékelők kapják az entitás ikonját", () => {
  const hass = makeHass([], {
    "binary_sensor.a": { device_class: "window", icon: "mdi:sofa" },
    "binary_sensor.b": { device_class: "window", icon: "mdi:sofa" },
    "binary_sensor.c": { device_class: "window", icon: "mdi:sofa" },
    "binary_sensor.d": { device_class: "window" },
  });
  hass.entities["binary_sensor.b"].icon = "mdi:bed";
  const icons = (config) => rowsOf(hass, config).map(({ icon }) => icon);
  assert.deepEqual(icons(), ["", "", "", ""]);
  const entity_icons = ["binary_sensor.b", "binary_sensor.c", "binary_sensor.d", "binary_sensor.x"];
  assert.deepEqual(icons({ entity_icons }), ["", "mdi:bed", "mdi:sofa", "default"]);
  const missing = rowsOf(hass, { include: ["binary_sensor.x"], entity_icons })[0];
  assert.deepEqual([missing.status, missing.icon], ["missing", ""]);
  assert.throws(() => normalizeConfig({ entity_icons: {} }), /entity_icons/);
});

test("hibás beállítás érthető hibát ad", () => {
  assert.throws(() => normalizeConfig(undefined), /Hiányzó/);
  assert.throws(() => normalizeConfig({ sort: "x" }), /sort/);
  assert.throws(() => normalizeConfig({ language: "de" }), /language/);
  assert.throws(() => normalizeConfig({ last_changed_align: "x" }), /last_changed_align/);
  assert.throws(() => normalizeConfig({ device_classes: ["motion"] }), /device_classes/);
  assert.throws(() => normalizeConfig({ include: {} }), /include/);
});

test("a szerkesztő feliratai követik a kiválasztott nyelvet", () => {
  const editor = Card.getConfigForm();
  assert.equal(editor.computeLabel({ name: "sort" }), "Sorrend");
  const before = editor.schema;
  editor.assertConfig({ language: "en" });
  assert.equal(editor.computeLabel({ name: "sort" }), "Order");
  assert.notEqual(editor.schema, before);
});

test("a README minden beállítást leír magyarul és angolul", async () => {
  const readme = await readFile(new URL("../README.md", import.meta.url), "utf8");
  const parts = readme.split("## English");
  ["hu", "en"].forEach((language, index) => {
    const editor = Card.getConfigForm();
    editor.assertConfig({ language });
    const fields = editor.schema.flatMap((field) => field.schema ?? [field]);
    for (const field of fields) {
      const row = `| ${editor.computeLabel(field)} | \`${field.name}\` |`;
      assert.ok(parts[index].includes(row), `${language}: ${row}`);
      for (const { value } of field.selector.select?.options ?? []) {
        assert.ok(parts[index].includes(`\`${value}\``), `${language}: ${value}`);
      }
    }
  });
});

test("a kártyaválasztó csak nyitásérzékelőhöz ajánlja", () => {
  const hass = makeHass([{ name: "Ablak", contact: "off", position: "closed" }]);
  assert.ok(entry.getEntitySuggestion(hass, "binary_sensor.d0"));
  assert.equal(entry.getEntitySuggestion(hass, "sensor.d0_handle_position"), null);
  assert.equal(entry.getEntitySuggestion(hass, "binary_sensor.nincs"), null);
});
