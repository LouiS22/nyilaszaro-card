/**
 * Nyílászáró kártya – az ablakok és ajtók nyitásérzékelői egy listában.
 * Openings card – every window and door contact sensor in one list.
 *
 * License: MIT
 */
export const VERSION = "0.3.4";

const CARD_TYPE = "nyilaszaro-card";
const DEFAULT_LANGUAGE = "hu";

/* ------------------------------------------------------------------ */
/* Nyelvek / Languages                                                 */
/* ------------------------------------------------------------------ */

const TEXTS = {
  hu: {
    card_name: "Nyílászárók",
    card_description: "Az összes ablak és ajtó nyitásérzékelője egy listában, az aktuális állapottal.",
    title: "Ablakok és ajtók",
    closed: "Zárva",
    open: "Nyitva",
    tilted_detail: "döntött",
    open_detail: "nyitott",
    unavailable: "Nem elérhető",
    unknown: "Ismeretlen",
    missing: "Nem található",
    empty: "Nincs ablak- vagy ajtónyitás-érzékelő.",
    summary: (open, uncertain) =>
      open ? `${open} nyitva` : uncertain ? `${uncertain} ismeretlen` : "Minden zárva",
    today: "ma",
    yesterday: "tegnap",
    at_latest: (time) => `legutóbb ${time}`,
    err_config: "Hiányzó kártyabeállítás",
    err_option: (name, allowed) => `Hibás érték: ${name} (lehetséges: ${allowed})`,
    err_list: (name) => `Hibás érték: ${name} (listát kell megadni)`,
    form: {
      title: "Cím",
      language: "Nyelv",
      sort: "Sorrend",
      show_title: "Cím megjelenítése",
      show_summary: "Összesítés megjelenítése",
      show_last_changed: "Utolsó változás megjelenítése",
      last_changed_align: "Utolsó változás igazítása",
      show_area: "Helyiség megjelenítése",
      device_classes: "Megjelenített érzékelőtípusok",
      include: "További érzékelők",
      exclude: "Kihagyott érzékelők",
      entity_icons: "Saját ikonnal megjelenő érzékelők",
    },
    help: {
      title: "Üresen hagyva az alapértelmezett cím látszik.",
      language: "Alapértelmezett: magyar.",
      sort: "Alapértelmezett: nyitottak elöl.",
      last_changed_align: "Alapértelmezett: jobbra.",
      device_classes: "Ha egyik sincs bejelölve, mindegyik típus látszik.",
      include: "Olyan nyitásérzékelők, amelyeknek nincs beállítva a típusa.",
      exclude: "Ezek nem jelennek meg a listában, például a hűtőajtó.",
      entity_icons:
        "Ezeknél az entitás Home Assistantban beállított ikonja látszik, a többinél a kártyáé.",
    },
    options: {
      hu: "Magyar",
      en: "English",
      name: "Név szerint",
      state: "Nyitottak elöl",
      right: "Jobbra, az állapot alatt",
      left: "Balra, a név alatt",
      window: "Ablak",
      door: "Ajtó",
      garage_door: "Garázskapu",
      opening: "Egyéb nyílászáró",
    },
  },
  en: {
    card_name: "Windows and doors",
    card_description: "Every window and door contact sensor in one list, with its current state.",
    title: "Windows and doors",
    closed: "Closed",
    open: "Open",
    tilted_detail: "tilted",
    open_detail: "fully open",
    unavailable: "Unavailable",
    unknown: "Unknown",
    missing: "Not found",
    empty: "No window or door contact sensors.",
    summary: (open, uncertain) =>
      open ? `${open} open` : uncertain ? `${uncertain} unknown` : "All closed",
    today: "today",
    yesterday: "yesterday",
    at_latest: (time) => `by ${time}`,
    err_config: "Missing card configuration",
    err_option: (name, allowed) => `Invalid value: ${name} (allowed: ${allowed})`,
    err_list: (name) => `Invalid value: ${name} (must be a list)`,
    form: {
      title: "Title",
      language: "Language",
      sort: "Order",
      show_title: "Show title",
      show_summary: "Show summary",
      show_last_changed: "Show last change",
      last_changed_align: "Last change alignment",
      show_area: "Show area",
      device_classes: "Sensor types to show",
      include: "Additional sensors",
      exclude: "Excluded sensors",
      entity_icons: "Sensors shown with their own icon",
    },
    help: {
      title: "Leave empty for the default title.",
      language: "Default: Hungarian.",
      sort: "Default: open first.",
      last_changed_align: "Default: right.",
      device_classes: "If none is ticked, all types are shown.",
      include: "Contact sensors that have no type set.",
      exclude: "These are left out of the list, for example a fridge door.",
      entity_icons:
        "These use the icon set for the entity in Home Assistant, the others use the card's icon.",
    },
    options: {
      hu: "Magyar",
      en: "English",
      name: "By name",
      state: "Open first",
      right: "Right, below the state",
      left: "Left, below the name",
      window: "Window",
      door: "Door",
      garage_door: "Garage door",
      opening: "Other opening",
    },
  },
};

const textsFor = (language) => TEXTS[language] ?? TEXTS[DEFAULT_LANGUAGE];

/* ------------------------------------------------------------------ */
/* Beállítások / Configuration                                         */
/* ------------------------------------------------------------------ */

const DEVICE_CLASSES = ["window", "door", "garage_door", "opening"];
const SORTS = ["state", "name"];
const ALIGNS = ["right", "left"];

const DEFAULTS = {
  language: DEFAULT_LANGUAGE,
  sort: "state",
  show_title: true,
  show_summary: true,
  show_last_changed: true,
  last_changed_align: "right",
  show_area: false,
  device_classes: DEVICE_CLASSES,
  include: [],
  exclude: [],
  entity_icons: [],
};

export function normalizeConfig(config) {
  if (!config || typeof config !== "object") {
    throw new Error(TEXTS[DEFAULT_LANGUAGE].err_config);
  }
  const given = Object.fromEntries(
    Object.entries(config).filter(([, value]) => value !== undefined && value !== null),
  );
  const result = { ...DEFAULTS, ...given };
  const texts = textsFor(result.language);
  const check = (name, value, allowed) => {
    if (!allowed.includes(value)) throw new Error(texts.err_option(name, allowed.join(", ")));
  };
  check("language", result.language, Object.keys(TEXTS));
  check("sort", result.sort, SORTS);
  check("last_changed_align", result.last_changed_align, ALIGNS);
  for (const name of ["device_classes", "include", "exclude", "entity_icons"]) {
    if (typeof result[name] === "string") result[name] = [result[name]];
    if (!Array.isArray(result[name])) throw new Error(texts.err_list(name));
  }
  // A szerkesztőben az üres választás az alapértelmezést jelenti
  if (!result.device_classes.length) result.device_classes = DEVICE_CLASSES;
  result.device_classes.forEach((value) => check("device_classes", value, DEVICE_CLASSES));
  return result;
}

/* ------------------------------------------------------------------ */
/* Érzékelők / Sensors                                                 */
/* ------------------------------------------------------------------ */

// A Zigbee2MQTT ezen az eszközön küldi a handle_position értéket (closed, tilted, open)
const TILT_MODEL = "SBDW-103C";
const TILT_KEY = "handle_position";
const TILT_VALUES = ["closed", "tilted", "open"];

const isTiltDevice = (device) =>
  // Régebbi Zigbee2MQTT a modell nevében, zárójelben adja meg a típusszámot
  Boolean(device && (device.model_id === TILT_MODEL || device.model?.includes(TILT_MODEL)));

/** A döntést jelző MQTT-entitások eszközönként: { device_id: entity_id } */
export function findTiltEntities(hass) {
  const found = {};
  for (const entity of Object.values(hass.entities ?? {})) {
    if (
      entity.platform !== "mqtt" ||
      !entity.entity_id.startsWith("sensor.") ||
      !isTiltDevice(hass.devices?.[entity.device_id])
    ) {
      continue;
    }
    if (entity.entity_id.includes(TILT_KEY)) {
      found[entity.device_id] = entity.entity_id;
    } else if (TILT_VALUES.includes(hass.states[entity.entity_id]?.state)) {
      // Átnevezett entitást az értékéről ismerünk fel
      found[entity.device_id] ??= entity.entity_id;
    }
  }
  return found;
}

const plain = (text) =>
  String(text ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

// Az integrációk által adott, semmitmondó entitásnevek: ilyenkor az eszköz neve kell
const GENERIC_NAMES = new Set(
  ["contact", "door", "window", "opening", "garage door", "door/window"].concat(
    ["kontakt", "erintkezo", "ajto", "ablak", "nyilik", "nyilas", "garazskapu"],
  ),
);

function kindOf(deviceClass, name) {
  if (deviceClass === "window") return "window";
  if (deviceClass === "garage_door") return "garage";
  // A Zigbee2MQTT minden nyitásérzékelőt ajtónak jelöl, ezért a név is számít
  const text = plain(name);
  const window = /ablak|window/.test(text);
  const door = /ajto|door|kapu|gate/.test(text);
  if (window !== door) return window ? "window" : "door";
  return deviceClass === "door" ? "door" : "window";
}

function statusOf(stateObj, tilt) {
  if (!stateObj) return "missing";
  if (stateObj.state === "off") return "closed";
  if (stateObj.state === "on") {
    return tilt === "tilted" ? "tilted" : tilt === "open" ? "fully_open" : "open";
  }
  return stateObj.state === "unavailable" ? "unavailable" : "unknown";
}

const isContact = (hass, entityId, deviceClasses) => {
  const attributes = hass.states[entityId]?.attributes;
  return (
    entityId.startsWith("binary_sensor.") &&
    deviceClasses.includes(attributes.device_class) &&
    // A csoportok tagjai külön is szerepelnek
    !Array.isArray(attributes.entity_id) &&
    !hass.entities?.[entityId]?.hidden
  );
};

/** A kártya sorai: { entity, tilt, name, area, kind, icon, status } */
export function collectRows(hass, config) {
  const tiltEntities = findTiltEntities(hass);
  const ids = new Set(
    Object.keys(hass.states).filter((id) => isContact(hass, id, config.device_classes)),
  );
  config.include.forEach((id) => ids.add(id));
  config.exclude.forEach((id) => ids.delete(id));

  const perDevice = {};
  for (const id of ids) {
    const deviceId = hass.entities?.[id]?.device_id;
    if (deviceId) perDevice[deviceId] = (perDevice[deviceId] ?? 0) + 1;
  }

  const rows = [...ids].map((id) => {
    const stateObj = hass.states[id];
    const entry = hass.entities?.[id];
    const device = hass.devices?.[entry?.device_id];
    const friendly = stateObj?.attributes.friendly_name ?? id;
    const deviceName = device?.name_by_user || device?.name;
    const name =
      deviceName && perDevice[entry.device_id] === 1 && GENERIC_NAMES.has(plain(entry.name))
        ? deviceName
        : friendly;
    const areaId =
      entry?.area_id ?? device?.area_id ?? hass.devices?.[device?.parent_device_id]?.area_id;
    const tilt = tiltEntities[entry?.device_id];
    return {
      entity: id,
      tilt,
      name,
      area: (config.show_area && hass.areas?.[areaId]?.name) || "",
      kind: kindOf(stateObj?.attributes.device_class, name),
      // Az entitás ikonja, vagy "default", ha nincs egyedi: ilyenkor a Home Assistant választ
      icon:
        stateObj && config.entity_icons.includes(id)
          ? entry?.icon || stateObj.attributes.icon || "default"
          : "",
      status: statusOf(stateObj, hass.states[tilt]?.state),
    };
  });

  const byName = new Intl.Collator(config.language, { numeric: true, sensitivity: "base" });
  const rank = ({ status }) => (OPEN.has(status) ? 0 : status === "closed" ? 2 : 1);
  return rows.sort(
    (a, b) =>
      (config.sort === "state" ? rank(a) - rank(b) : 0) ||
      byName.compare(a.name, b.name) ||
      a.entity.localeCompare(b.entity),
  );
}

const OPEN = new Set(["open", "tilted", "fully_open"]);

export function statusText(status, language) {
  const texts = textsFor(language);
  if (status === "tilted") return `${texts.open} (${texts.tilted_detail})`;
  if (status === "fully_open") return `${texts.open} (${texts.open_detail})`;
  return texts[status];
}

/* ------------------------------------------------------------------ */
/* Utolsó változás / Last change                                       */
/* ------------------------------------------------------------------ */

// A felvevő (recorder) alapból ennyi napot őriz meg
const HISTORY_DAYS = 10;
const NO_STATE = new Set(["unavailable", "unknown"]);

/**
 * Az utolsó valódi állapotváltás: { at, before }.
 *
 * A last_changed magában nem elég: a Home Assistant vagy a Zigbee2MQTT
 * újraindítása után akkor is friss, ha az ablakhoz senki sem nyúlt. Ezért az
 * előzményekben visszafelé megkeressük, mióta tart a mostani állapot, a
 * kieséseket átugorva. Ha a váltás az előzmények kezdete előtt történt,
 * akkor before igaz, és az at a legkorábbi ismert időpont.
 */
export function lastChange(stateObj, history = []) {
  const reported = Date.parse(stateObj.last_changed);
  let at = reported;
  for (const { s: state, lc, lu } of [...history].reverse()) {
    if (state === stateObj.state) at = Math.min(at, (lc ?? lu) * 1000);
    else if (!NO_STATE.has(state)) return { at, before: false };
  }
  return { at, before: reported - at > 1000 };
}

/** Az időpont rövid alakja: ma 19:40, tegnap 8:05, dec. 28. 19:40 */
export function changeText({ at, before }, language, hass, now = Date.now()) {
  const texts = textsFor(language);
  const { time_zone: zone, time_format: clock } = hass.locale ?? {};
  const timeZone = zone === "server" ? hass.config?.time_zone : undefined;
  const format = (time, options, locale = language) =>
    new Intl.DateTimeFormat(locale, { timeZone, ...options }).format(time);
  const dayOf = (time) =>
    Date.parse(format(time, { year: "numeric", month: "2-digit", day: "2-digit" }, "en-CA"));

  const time = {
    hour: "numeric",
    minute: "2-digit",
    hourCycle: { 12: "h12", 24: "h23" }[clock],
  };
  const daysAgo = Math.round((dayOf(now) - dayOf(at)) / 86400000);
  let text;
  if (daysAgo === 0 || daysAgo === 1) {
    text = `${daysAgo ? texts.yesterday : texts.today} ${format(at, time)}`;
  } else {
    const thisYear = format(at, { year: "numeric" }) === format(now, { year: "numeric" });
    text = format(at, {
      year: thisYear ? undefined : "numeric",
      month: "short",
      day: "numeric",
      ...(before ? {} : time),
    });
  }
  return before ? texts.at_latest(text) : text;
}

/* ------------------------------------------------------------------ */
/* Ikonok / Icons                                                      */
/* ------------------------------------------------------------------ */

const ICONS = {
  window: {
    closed: ["M4 21V3h16v18z", "M12 3v18", "M4 11h16"],
    tilted: ["M3 21V3h18v18z", "M3 21 7 8.5h10L21 21", "M12 8.5V21"],
    open: ["M7.5 5h9v14h-9z", "M7.5 5 2.5 3v18l5-2", "M16.5 5l5-2v18l-5-2"],
  },
  door: {
    closed: ["M2.5 21h19", "M6 21V3h12v18", "M15 11.5v1.5"],
    tilted: ["M2.5 21h19", "M5 21V3h14v18", "M5 21 8.5 8.5h7L19 21", "M14 14v1.5"],
    open: ["M2.5 21h19", "M12 4h6v17", "M12 21V3L5 5v16", "M9.5 11.5V13"],
  },
  garage: {
    closed: ["M3 21V8l9-5 9 5v13", "M7 21V11h10v10", "M7 14.3h10M7 17.6h10"],
    open: ["M3 21V8l9-5 9 5v13", "M7 11h10"],
  },
};

function iconPaths(kind, status) {
  const set = ICONS[kind];
  if (status === "tilted") return set.tilted ?? set.open;
  return OPEN.has(status) ? set.open : set.closed;
}

function drawIcon(svg, kind, status) {
  svg.replaceChildren(
    ...iconPaths(kind, status).map((d) => {
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", d);
      return path;
    }),
  );
}

/* ------------------------------------------------------------------ */
/* Kártya / Card                                                       */
/* ------------------------------------------------------------------ */

const STYLE = `
  :host { display: block; }
  ha-card { padding: 12px 0; }
  [hidden] { display: none !important; }
  .header {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 0 12px;
    padding: 4px 16px 8px;
  }
  .title {
    margin: 0;
    color: var(--ha-card-header-color, var(--primary-text-color));
    font-family: var(--ha-card-header-font-family, inherit);
    font-size: var(--ha-card-header-font-size, var(--ha-font-size-2xl, 24px));
    font-weight: var(--ha-font-weight-normal, 400);
    line-height: var(--ha-line-height-condensed, 1.2);
    overflow-wrap: anywhere;
  }
  .summary { flex: none; color: var(--secondary-text-color); font-size: var(--ha-font-size-m, 14px); }
  ul {
    container-type: inline-size;
    list-style: none;
    margin: 0;
    padding: 0;
    font-size: var(--ha-font-size-m, 14px);
  }
  button {
    display: flex;
    align-items: center;
    gap: 12px;
    box-sizing: border-box;
    width: 100%;
    min-height: 52px;
    padding: 6px 16px;
    border: 0;
    background: none;
    color: var(--primary-text-color);
    font: inherit;
    font-size: var(--ha-font-size-m, 14px);
    line-height: var(--ha-line-height-normal, 1.6);
    text-align: start;
    cursor: pointer;
  }
  button:disabled { cursor: default; }
  button:focus-visible { outline: 2px solid var(--ha-color-focus, var(--primary-color)); outline-offset: -2px; }
  @media (hover: hover) {
    button:enabled:hover { background: rgba(127, 127, 127, 0.1); }
  }
  .icon {
    --tone: var(--secondary-text-color, #727272);
    position: relative;
    flex: none;
    display: grid;
    place-items: center;
    width: 40px;
    height: 40px;
    color: var(--tone);
    /* A szövegszínnel keverve az ikon világos és sötét témában is jól látszik */
    color: color-mix(in srgb, var(--tone) 70%, var(--primary-text-color));
  }
  .icon::before {
    content: "";
    position: absolute;
    inset: 0;
    border-radius: 50%;
    background: var(--tone);
    opacity: 0.16;
  }
  .closed .icon { --tone: var(--success-color, #43a047); }
  .tilted .icon { --tone: var(--warning-color, #ffa600); }
  .open .icon, .fully_open .icon { --tone: var(--error-color, #db4437); }
  ha-state-icon { position: relative; --mdc-icon-size: 24px; }
  svg {
    position: relative;
    width: 24px;
    height: 24px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.8;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .body { flex: 1; display: flex; align-items: center; gap: 12px; min-width: 0; }
  .text { flex: 1; min-width: 0; }
  .name { display: block; font-weight: var(--ha-font-weight-medium, 500); overflow-wrap: anywhere; }
  .meta { display: block; color: var(--secondary-text-color); }
  .area:not(:last-child)::after { content: " · "; }
  .meta, .state .changed {
    font-size: var(--ha-font-size-s, 12px);
    font-weight: var(--ha-font-weight-normal, 400);
    line-height: var(--ha-line-height-condensed, 1.2);
  }
  .state { flex: none; max-width: 50%; text-align: end; color: var(--secondary-text-color); }
  .status, .state .changed { display: block; }
  .open .status, .tilted .status, .fully_open .status {
    color: var(--primary-text-color);
    font-weight: var(--ha-font-weight-medium, 500);
  }
  /* Keskeny helyen az állapot a név alá kerül; az em miatt a határ a betűmérettel együtt nő */
  @container (max-width: 22em) {
    .body { flex-direction: column; align-items: stretch; gap: 0; }
    .state { max-width: none; text-align: start; }
  }
  .empty { margin: 0; padding: 8px 16px; color: var(--secondary-text-color); }
`;

/** A vizuális szerkesztő mezői */
function formSchema(texts) {
  const select = (values, extra = { mode: "dropdown" }) => ({
    select: { ...extra, options: values.map((value) => ({ value, label: texts.options[value] })) },
  });
  const contacts = { entity: { multiple: true, filter: { domain: "binary_sensor" } } };
  return [
    { name: "title", selector: { text: {} } },
    { name: "show_title", default: DEFAULTS.show_title, selector: { boolean: {} } },
    { name: "show_summary", default: DEFAULTS.show_summary, selector: { boolean: {} } },
    {
      type: "grid",
      name: "",
      schema: [
        { name: "language", default: DEFAULTS.language, selector: select(Object.keys(TEXTS)) },
        { name: "sort", default: DEFAULTS.sort, selector: select(SORTS) },
      ],
    },
    {
      name: "show_last_changed",
      default: DEFAULTS.show_last_changed,
      selector: { boolean: {} },
    },
    {
      name: "last_changed_align",
      default: DEFAULTS.last_changed_align,
      selector: select(ALIGNS),
    },
    { name: "show_area", default: DEFAULTS.show_area, selector: { boolean: {} } },
    {
      name: "device_classes",
      selector: select(DEVICE_CLASSES, { mode: "list", multiple: true }),
    },
    { name: "include", selector: contacts },
    { name: "exclude", selector: contacts },
    { name: "entity_icons", selector: contacts },
  ];
}

class NyilaszaroCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._rows = new Map();
    this._changes = new Map();
  }

  static getStubConfig() {
    return {};
  }

  static getConfigForm() {
    let texts = textsFor(DEFAULT_LANGUAGE);
    return {
      schema: formSchema(texts),
      computeLabel: (schema) => texts.form[schema.name],
      computeHelper: (schema) => texts.help[schema.name],
      // A feliratok a szerkesztőben kiválasztott nyelvet követik; a szerkesztő
      // csak új séma hatására rajzolja újra őket.
      assertConfig(config) {
        const selected = textsFor(config?.language);
        if (selected === texts) return;
        texts = selected;
        if (this?.schema) this.schema = formSchema(texts);
      },
    };
  }

  setConfig(config) {
    this._config = normalizeConfig(config);
    this._shown = undefined;
    if (this._hass) this._update();
  }

  set hass(hass) {
    const old = this._hass;
    this._hass = hass;
    if (!this._config) return;
    if (["states", "entities", "devices", "areas"].some((key) => old?.[key] !== hass[key])) {
      this._update();
    }
  }

  get hass() {
    return this._hass;
  }

  getCardSize() {
    return 1 + Math.max(1, this._rows.size);
  }

  getGridOptions() {
    // Sorok nélkül a kártya magassága a lista hosszához igazodik
    return { columns: 12, min_columns: 6 };
  }

  _update() {
    const config = this._config;
    const rows = collectRows(this._hass, config);
    if (config.show_last_changed) {
      this._trackChanges(rows.flatMap(({ entity, tilt }) => (tilt ? [entity, tilt] : [entity])));
      rows.forEach((row) => (row.changed = this._changedText(row)));
    }
    // Csak akkor nyúlunk a kártyához, ha a tartalma változott
    const shown = JSON.stringify(rows);
    if (shown === this._shown) return;
    this._shown = shown;

    if (!this._card) this._build();
    const texts = textsFor(config.language);
    this._card.lang = config.language;
    this._title.textContent = config.title ?? texts.title;
    this._title.hidden = !config.show_title || !this._title.textContent;
    const open = rows.filter(({ status }) => OPEN.has(status)).length;
    const closed = rows.filter(({ status }) => status === "closed").length;
    this._summary.textContent = texts.summary(open, rows.length - open - closed);
    this._summary.hidden = !config.show_summary || !rows.length;
    this._header.hidden = this._title.hidden && this._summary.hidden;
    this._empty.textContent = texts.empty;
    this._empty.hidden = rows.length > 0;

    const previous = this._rows;
    this._rows = new Map(
      rows.map((row) => [row.entity, this._fill(previous.get(row.entity) ?? this._newRow(row), row)]),
    );
    previous.forEach((item, entity) => {
      if (!this._rows.has(entity)) item.root.remove();
    });
    // Csak az elmozdult sorokat tesszük át; az áthelyezett sor elveszítené a fókuszt
    const focused = this.shadowRoot.activeElement;
    [...this._rows.values()].forEach(({ root }, index) => {
      if (this._list.children[index] !== root) {
        this._list.insertBefore(root, this._list.children[index] ?? null);
      }
    });
    if (focused?.isConnected && this.shadowRoot.activeElement !== focused) {
      focused.focus({ preventScroll: true });
    }
  }

  /** Követi, mikor váltottak állapotot az entitások; amit nem látott, azt lekérdezi */
  _trackChanges(ids) {
    const unseen = [];
    for (const id of ids) {
      const stateObj = this._hass.states[id];
      const known = this._changes.get(id);
      if (!stateObj || known?.seen === stateObj.last_changed) continue;
      const { state, last_changed: seen } = stateObj;
      if (known && known.state !== state && !NO_STATE.has(known.state) && !NO_STATE.has(state)) {
        this._changes.set(id, { seen, state, ...lastChange(stateObj) });
      } else {
        // Azonos állapotnál a korábbi időpont látszik, amíg a válasz megérkezik
        this._changes.set(id, known?.state === state ? { ...known, seen } : { seen, state });
        unseen.push(id);
      }
    }
    if (unseen.length) this._loadChanges(unseen);
  }

  async _loadChanges(ids) {
    let history = {};
    try {
      history = await this._hass.callWS({
        type: "history/history_during_period",
        start_time: new Date(Date.now() - HISTORY_DAYS * 86400000).toISOString(),
        entity_ids: ids,
        minimal_response: true,
        no_attributes: true,
        significant_changes_only: false,
      });
    } catch {
      // Előzmények nélkül a Home Assistant által adott időpont marad
    }
    for (const id of ids) {
      const stateObj = this._hass.states[id];
      const known = this._changes.get(id);
      // Ami közben megváltozott, arról már frissebb adatunk van
      if (stateObj && known.seen === stateObj.last_changed) {
        this._changes.set(id, { ...known, ...lastChange(stateObj, history[id]) });
      }
    }
    this._update();
  }

  _changedText({ entity, tilt, status }) {
    const changes = [this._changes.get(entity)];
    // Döntésből nyitásba váltani is változás
    if (status === "tilted" || status === "fully_open") changes.push(this._changes.get(tilt));
    if (status === "missing" || changes.some((change) => !change?.at)) return "";
    const latest = changes.reduce((a, b) => (b.at > a.at ? b : a));
    return changeText(latest, this._config.language, this._hass);
  }

  _build() {
    const element = (tag, className) => {
      const node = document.createElement(tag);
      if (className) node.className = className;
      return node;
    };
    const style = element("style");
    style.textContent = STYLE;
    this._card = element("ha-card");
    this._header = element("div", "header");
    this._title = element("h2", "title");
    this._summary = element("span", "summary");
    this._header.append(this._title, this._summary);
    this._list = element("ul");
    this._empty = element("p", "empty");
    this._card.append(this._header, this._list, this._empty);
    this.shadowRoot.replaceChildren(style, this._card);
  }

  _newRow({ entity }) {
    const root = document.createElement("li");
    root.innerHTML = `
      <button type="button">
        <span class="icon" aria-hidden="true"><svg viewBox="0 0 24 24"></svg></span>
        <span class="body">
          <span class="text"><span class="name"></span><span class="meta"><span class="area"></span></span></span>
          <span class="state"><span class="status"></span><span class="changed"></span></span>
        </span>
      </button>`;
    const find = (selector) => root.querySelector(selector);
    find("button").addEventListener("click", () => this._showMoreInfo(entity));
    return {
      root,
      button: find("button"),
      icon: find(".icon"),
      svg: find("svg"),
      name: find(".name"),
      meta: find(".meta"),
      area: find(".area"),
      state: find(".state"),
      status: find(".status"),
      changed: find(".changed"),
    };
  }

  _fill(item, { entity, name, area, kind, icon, status, changed }) {
    item.root.className = status;
    item.button.disabled = status === "missing";
    if (icon) {
      // A Home Assistant saját ikoneleme, így minden ikonkészlettel működik
      item.entityIcon ??= document.createElement("ha-state-icon");
      item.entityIcon.hass = this._hass;
      item.entityIcon.stateObj = this._hass.states[entity];
      item.icon.replaceChildren(item.entityIcon);
    } else {
      drawIcon(item.svg, kind, status);
      item.icon.replaceChildren(item.svg);
    }
    item.name.textContent = name;
    item.area.textContent = area;
    item.area.hidden = !area;
    item.status.textContent = statusText(status, this._config.language);
    // Amíg az időpont nem ismert, a helye üresen marad, hogy a sor ne ugorjon
    item.changed.textContent = changed || "\u00a0";
    item.changed.hidden = !this._config.show_last_changed || status === "missing";
    // Balra igazítva a név alá kerül, a helyiség mellé
    const left = this._config.last_changed_align === "left" && !item.changed.hidden;
    const place = left ? item.meta : item.state;
    if (item.changed.parentNode !== place) place.append(item.changed);
    return item;
  }

  _showMoreInfo(entityId) {
    this.dispatchEvent(
      new CustomEvent("hass-more-info", { bubbles: true, composed: true, detail: { entityId } }),
    );
  }
}

if (!customElements.get(CARD_TYPE)) {
  customElements.define(CARD_TYPE, NyilaszaroCard);

  window.customCards = window.customCards || [];
  window.customCards.push({
    type: CARD_TYPE,
    name: TEXTS[DEFAULT_LANGUAGE].card_name,
    description: TEXTS[DEFAULT_LANGUAGE].card_description,
    preview: true,
    documentationURL: "https://github.com/LouiS22/nyilaszaro-card",
    getEntitySuggestion: (hass, entityId) =>
      hass.states[entityId] && isContact(hass, entityId, DEVICE_CLASSES)
        ? { config: { type: `custom:${CARD_TYPE}` } }
        : null,
  });
}
