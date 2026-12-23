# Runemark · LAB160

Verover je buurt door te bewegen. Laad een GPX- of FIT-bestand in en het land waar je doorkwam is van jou. Webapp zonder account: je routes en je rijk blijven in je browser.

## Spelregels

- **Te voet (Plunderaar):** verovert elk vakje op de route, en alles binnen een gesloten lus.
- **Fiets of water (Zeevaarder):** verkent de kaart en maakt je land weer fris als één tocht twee losse gebieden verbindt.
- **Binnen (Smid):** 1 steen per 10 minuten. Een fort geeft 7 dagen extra per niveau en vangt aanvallen op.
- Land verzwakt na 14 dagen en valt na 30. Elke maandag vallen de Franken en de Bretoenen aan.

## Code

Geen bouwstap. `public/` is de site.

- `game.js`: spelregels, zonder scherm
- `parse.js`: GPX en FIT lezen
- `i18n.js`: teksten in NL, EN, FR en DE
- `app.js` en `index.html`: kaart en scherm
- `vendor/`: MapLibre GL 5 (BSD-3-Clause), h3-js 4.5 (Apache-2.0), Inter (OFL)

Lokaal bekijken: `cd public && python3 -m http.server`. Testen: `node --test test/runemark.test.mjs`.

De achtergrondkaart komt van OpenFreeMap (OpenStreetMap). Die server ziet welk kaartdeel je bekijkt, niet je route.

## Online zetten met Cloudflare Pages

Workers & Pages, Create, Pages, Connect to Git, kies deze repo. Framework: None. Build command: leeg. Output directory: `public`.

## Koppeling met LAB160 Viking Workout

Een link naar `/#workout=<start in ms>,<seconden>` telt als binnentraining en levert stenen op. Dubbels worden genegeerd. De workout-app stuurt die link nog niet.

## Verhuizen naar een ander domein

Instellingen, *Bewaar een kopie*, en op het nieuwe adres *Kopie terugzetten*.

## Later

Strava-import, wereldkaart met een geheime zone rond thuis, stem van Claire.
