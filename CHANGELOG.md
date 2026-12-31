# Kiadási jegyzék

## 0.3.4 – 2026-12-31

### Javítva

- A dokumentáció beállítástáblázataiban a szerkesztő feliratai is szerepelnek, és az utolsó változás igazítása külön részt kapott. A kártya működése nem változott.

### In English

- The settings tables in the documentation now include the editor labels, and the alignment of the last change has its own section. The card itself is unchanged.

## 0.3.3 – 2026-12-31

### Új

- Választható, hogy az utolsó változás időpontja jobbra, az állapot alatt, vagy balra, a név alatt jelenjen meg (`last_changed_align`).

### In English

- The time of the last change can be shown on the right, below the state, or on the left, below the name (`last_changed_align`).

## 0.3.2 – 2026-12-31

### Új

- A fejlécben a cím és az összesítés külön-külön elrejthető (`show_title`, `show_summary`).

### Változott

- Ha az előzményekben nincs változás, az időpont előtt a „legkésőbb” helyett „legutóbb” áll.

### In English

- The title and the summary in the header can be hidden separately (`show_title`, `show_summary`). The Hungarian wording for changes older than the history was updated.

## 0.3.1 – 2026-12-31

### Javítva

- A betűméret, a betűvastagság és a sorköz a Home Assistant és az aktív téma beállításait követi, így a kártya szövege ugyanakkora, mint a beépített kártyáké. Korábban kisebb volt.
- Keskeny helyen az állapot a név alá kerül, így a nevek nem törnek szét.

### In English

- Font size, weight and line height now follow Home Assistant and the active theme, so the text matches the built-in cards. It used to be smaller. In narrow spaces the state moves below the name.

## 0.3.0 – 2026-12-31

### Új

- Érzékelőnként beállítható, hogy a kártya ikonja helyett az entitás saját, Home Assistantban hozzárendelt ikonja látszódjon (**Saját ikonnal megjelenő érzékelők**, `entity_icons`).

### In English

- Choose per sensor whether to show the icon set for the entity in Home Assistant instead of the card's own icon (`entity_icons`).

## 0.2.0 – 2026-12-30

### Új

- Minden sorban látszik az utolsó változás időpontja. A Home Assistant vagy a Zigbee2MQTT újraindítása nem számít változásnak. Kikapcsolható az **Utolsó változás megjelenítése** beállítással.

### Változott

- Alapértelmezetten a nyitottak vannak elöl, azon belül betűrendben. A korábbi, tisztán betűrendes lista a `sort: name` beállítással kapható vissza.

### In English

- Every row shows when the sensor last changed; restarts of Home Assistant or Zigbee2MQTT are not counted. Turn it off with `show_last_changed: false`. Open windows and doors are now listed first by default, then alphabetically; use `sort: name` for the previous order.

## 0.1.0 – 2026-12-30

### Új

- Az összes ablak- és ajtónyitás-érzékelő egy listában, állapottal és az állapothoz illő ikonnal.
- A Shelly BLU DoorWindow ZB (SBDW-103C) érzékelőknél a nyitott állapot mellett látszik, hogy az ablak döntött vagy nyitott.
- Vizuális szerkesztő magyarul és angolul.
- Home Assistant 2026.12.4-en és 2026.2.3-on tesztelve, szimulált érzékelőkkel.

### In English

- First release: every window and door contact sensor in one list, with its state and a matching icon. Shelly BLU DoorWindow ZB (SBDW-103C) sensors also show whether an open window is tilted or fully open. Visual editor in Hungarian and English. Tested on Home Assistant 2026.12.4 and 2026.2.3 with simulated sensors.
