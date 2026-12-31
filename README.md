<img src="images/icon.png" alt="Nyílászáró kártya ikon" width="96">

# Nyílászáró kártya

Home Assistant-kártya, amely az összes ablak és ajtó nyitásérzékelőjét egy listában mutatja, az aktuális állapottal. A Shelly BLU DoorWindow ZB (SBDW-103C) érzékelőknél az is látszik, hogy a nyitott ablak döntött vagy nyitott.

*Every window and door contact sensor in one Home Assistant card. [English summary](#english) below.*

![A kártya világos és sötét témában](images/preview.png)

## Mit tud

- Magától megtalálja az ablak-, ajtó-, garázskapu- és egyéb nyitásérzékelőket, nem kell egyenként felvenni őket.
- Minden sorban az állapothoz illő ikon és szöveg látszik: zárva, nyitva, nem elérhető.
- Az SBDW-103C érzékelőknél: **Nyitva (döntött)** vagy **Nyitva (nyitott)**, külön ikonnal.
- Elöl vannak a nyitottak, azon belül betűrendben.
- Minden sorban látszik az utolsó változás időpontja, jobbra vagy balra igazítva.
- A fejlécben látszik, hány nyílászáró van nyitva; a cím és az összesítés külön-külön elrejthető.
- Érzékelőnként választható, hogy a kártya vagy az entitás saját ikonja látszódjon.
- Koppintásra megnyílik az érzékelő részletes nézete.
- A Home Assistant aktív témájának színeit és betűméretét követi, világos és sötét módban is.
- Magyarul és angolul is használható, az alapértelmezett a magyar.

A képek mintaadatokkal készültek.

<!-- ha-marketplace:exclude-start -->
## Telepítés

### Home Assistant 2026.11 vagy újabb (Marketplace)

A HACS a 2026.11-es verziótól Marketplace néven a Home Assistant része.

[![Megnyitás a Home Assistantban](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=LouiS22&repository=nyilaszaro-card&category=plugin)

Vagy kézzel:

1. **Beállítások → Marketplace → Hozzáadás hivatkozásból**.
2. Hivatkozás: `https://github.com/LouiS22/nyilaszaro-card`. Ha a típust is kéri, válaszd az **Irányítópult** lehetőséget.
3. Nyisd meg a **Nyílászáró kártya** oldalát, és telepítsd.
4. Frissítsd a böngészőt, és add hozzá a kártyát egy irányítópulthoz.

### Home Assistant 2026.2–2026.10 (HACS)

1. HACS → jobb felső ⋮ → **Custom repositories**.
2. Repository: `https://github.com/LouiS22/nyilaszaro-card`, Type: **Dashboard** → **Add**.
3. Keresd meg a **Nyílászáró kártya** kártyát, majd **Download**.
4. Frissítsd a böngészőt, és add hozzá a kártyát egy irányítópulthoz.

### Kézi telepítés

Másold a `dist/nyilaszaro-card.js` fájlt a `/config/www/` mappába, és vedd fel erőforrásként: `/local/nyilaszaro-card.js`, JavaScript-modul.

Frissítéskor cseréld le a fájlt, és írd az új verziószámot az erőforrás címének végére, például `/local/nyilaszaro-card.js?v=0.3.4`. Így a böngésző biztosan az új fájlt tölti be.
<!-- ha-marketplace:exclude-end -->

## Beállítás

A kártya beállítás nélkül is működik. Minden beállítás elérhető a vizuális szerkesztőben.

<img src="images/editor.png" alt="A kártya vizuális szerkesztője" width="640">

Vagy YAML-ban, például:

```yaml
type: custom:nyilaszaro-card
show_title: false
last_changed_align: left
exclude:
  - binary_sensor.huto_ajto
```

| A szerkesztőben | YAML-kulcs | Alapérték | Leírás |
|---|---|---|---|
| Cím | `title` | Ablakok és ajtók | A kártya címe |
| Cím megjelenítése | `show_title` | `true` | A cím megjelenítése |
| Összesítés megjelenítése | `show_summary` | `true` | Az összesítés megjelenítése, például „4 nyitva” |
| Nyelv | `language` | `hu` | A kártya nyelve: `hu` (magyar) vagy `en` (angol) |
| Sorrend | `sort` | `state` | Sorrend: `state` (nyitottak elöl) vagy `name` (betűrend) |
| Utolsó változás megjelenítése | `show_last_changed` | `true` | Az utolsó változás időpontjának megjelenítése |
| Utolsó változás igazítása | `last_changed_align` | `right` | Az időpont helye: `right` (jobbra, az állapot alatt) vagy `left` (balra, a név alatt) |
| Helyiség megjelenítése | `show_area` | `false` | A helyiség megjelenítése a név alatt |
| Megjelenített érzékelőtípusok | `device_classes` | mind | Megjelenített típusok: `window`, `door`, `garage_door`, `opening` |
| További érzékelők | `include` | – | További érzékelők, amelyeknek nincs beállítva a típusa |
| Kihagyott érzékelők | `exclude` | – | Kihagyott érzékelők, például a hűtőajtó |
| Saját ikonnal megjelenő érzékelők | `entity_icons` | – | Érzékelők, amelyek az entitás saját ikonjával jelennek meg |

A rejtett entitások és az érzékelőkből készített csoportok nem kerülnek a listába.

## Fejléc és sorrend

- **Összesítés:** ha van nyitott ablak vagy ajtó, a számuk látszik („4 nyitva”). Ha nincs, de valamelyik érzékelő nem elérhető, akkor azok száma („1 ismeretlen”). A „Minden zárva” csak akkor jelenik meg, ha tényleg minden érzékelő zárt állapotot jelez.
- **Elrejtés:** a cím és az összesítés külön kapcsolható. Ha mindkettő ki van kapcsolva, a fejléc sem foglal helyet.
- **Sorrend:** alapból elöl vannak a nyitottak (a döntöttek is), utánuk a nem elérhetők, végül a zártak, mindhárom csoport betűrendben.

## SBDW-103C: döntött vagy nyitott

A kártya a Zigbee2MQTT által küldött `handle_position` értéket olvassa, az MQTT-integráción keresztül. Ehhez nem kell semmit beállítani, csak ennyi szükséges:

- a Zigbee2MQTT Home Assistant-integrációja be van kapcsolva,
- az eszköz **Handle position** érzékelője nincs letiltva a Home Assistantban.

Ha a sorban csak **Nyitva** látszik, a `handle_position` érték hiányzik, vagy még nem érkezett meg.

## Utolsó változás

- Az időpont azt mutatja, mikor nyitották vagy zárták utoljára az ablakot vagy ajtót. Az SBDW-103C-nél a döntött és a nyitott állás közötti váltás is változásnak számít.
- A Home Assistant és a Zigbee2MQTT újraindítása nem írja felül: a kártya az elmúlt 10 nap előzményeiből keresi meg a valódi változást.
- A **legutóbb dec. 20.** azt jelenti, hogy az előzményekben nincs változás, tehát az állapot legalább azóta tart.
- Ha az érzékelő előzményeit nem rögzíted (recorder), a Home Assistant saját időpontja látszik, amely újraindításkor átállítódik.

### Az utolsó változás igazítása

A szerkesztőben az **Utolsó változás igazítása** mezőben választhatsz:

- **Jobbra, az állapot alatt** (`last_changed_align: right`): ez az alapértelmezett.
- **Balra, a név alatt** (`last_changed_align: left`): az állapot marad a jobb oldalon. Ha a helyiség is látszik, az időpont egy sorba kerül vele.

![Az utolsó változás jobbra és balra igazítva](images/align.png)

## Nevek és ikonok

- **Név:** a kártya az eszköz nevét mutatja. Ha mást szeretnél, nevezd át az eszközt a Home Assistantban.
- **Ablak vagy ajtó:** a Zigbee2MQTT minden nyitásérzékelőt ajtónak jelöl, ezért a kártya a nevet is figyeli: a „Konyhaablak” ablakikont kap. Ha a névből nem derül ki, állítsd át az entitás beállításaiban a **Megjelenítés mint** mezőt ablakra.

### Saját ikon

Érzékelőnként eldöntheted, hogy a kártya ikonja vagy az entitáshoz a Home Assistantban rendelt ikon látszódjon. A szerkesztőben vedd fel az érzékelőt a **Saját ikonnal megjelenő érzékelők** közé, vagy YAML-ban:

```yaml
type: custom:nyilaszaro-card
entity_icons:
  - binary_sensor.bejarati_ajto
```

- Az ikont az entitás beállításaiban, az **Ikon** mezőben adhatod meg. Ha ott nincs megadva, a Home Assistant alapértelmezett ikonja látszik.
- Az ikon színe továbbra is az állapotot mutatja. A saját ikon alakja döntött állásnál nem változik, ezt a szín és a szöveg jelzi.

## Betűméret

A kártya a Home Assistant és az aktív téma betűbeállításait követi, a beépített kártyákkal egyező méretben. Ha témában átállítod például a `ha-font-size-scale` változót, a kártya szövege is vele változik.

Keskeny helyen, például két hasábos nézetben, az állapot a név alá kerül.

## Színek

| Témaváltozó | Mit színez |
|---|---|
| `success-color` | Zárva |
| `warning-color` | Nyitva (döntött) |
| `error-color` | Nyitva |
| `secondary-text-color` | Nem elérhető |

Az ikonok ezekből a színekből, a `primary-text-color` színnel keverve készülnek, hogy világos és sötét témában is jól látsszanak.

## English

Lists every window, door, garage door and other opening sensor with its current state and a matching icon. Shelly BLU DoorWindow ZB (SBDW-103C) sensors connected through Zigbee2MQTT also show whether an open window is tilted or fully open, read from the `handle_position` MQTT sensor. Open ones are listed first, and every row shows when the sensor last changed. The card is in Hungarian by default; set `language: en` for English.

<!-- ha-marketplace:exclude-start -->
Install:

- **Home Assistant 2026.11 or newer:** **Settings → Marketplace → Add from link**, enter `https://github.com/LouiS22/nyilaszaro-card`, then install it.
- **2026.2–2026.10:** HACS → ⋮ → **Custom repositories** → the same address, type **Dashboard** → **Download**.
<!-- ha-marketplace:exclude-end -->

Add this to a dashboard:

```yaml
type: custom:nyilaszaro-card
language: en
```

| In the editor | YAML key | Default | Description |
|---|---|---|---|
| Title | `title` | Windows and doors | Card title |
| Show title | `show_title` | `true` | Show the title |
| Show summary | `show_summary` | `true` | Show the summary, for example "4 open" |
| Language | `language` | `hu` | `hu` (Hungarian) or `en` (English) |
| Order | `sort` | `state` | `state` (open first) or `name` (alphabetical) |
| Show last change | `show_last_changed` | `true` | Show when the sensor last changed |
| Last change alignment | `last_changed_align` | `right` | `right` (below the state) or `left` (below the name) |
| Show area | `show_area` | `false` | Show the area below the name |
| Sensor types to show | `device_classes` | all | `window`, `door`, `garage_door`, `opening` |
| Additional sensors | `include` | – | Additional sensors that have no type set |
| Excluded sensors | `exclude` | – | Sensors to leave out |
| Sensors shown with their own icon | `entity_icons` | – | Sensors shown with the icon set for the entity in Home Assistant |

## Változások

Lásd: [CHANGELOG.md](CHANGELOG.md).

## Licenc

[MIT](LICENSE)
