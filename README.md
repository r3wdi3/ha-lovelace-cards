# Home Assistant Energy Cards

Modulaire broncode voor de drie Lovelace-kaarttypen uit het aangeleverde `ha-lovelace-cards.js`-bestand. Tijdens ontwikkeling blijft iedere kaart zelfstandig; voor Home Assistant en HACS wordt alles gebundeld tot één JavaScript-bestand.

## Kaarten

- `custom:opwek-forecast-card`
- `custom:zonneplan-price-card`
- `custom:zonneplan-sustainability-card`

## Mappen

```text
home-assistant-energy-cards/
├── .github/workflows/release.yml
├── dist/
│   └── ha-lovelace-cards.js
├── examples/dashboard.yaml
├── scripts/
│   ├── build.mjs
│   ├── verify.mjs
│   └── verify-source.mjs
├── src/
│   ├── cards/
│   │   ├── opwek-forecast-card.js
│   │   ├── zonneplan-price-card.js
│   │   └── zonneplan-sustainability-card.js
│   ├── components/card-registry.js
│   ├── constants/zonneplan.js
│   ├── styles/zonneplan-base-style.js
│   ├── utils/
│   │   ├── opwek.js
│   │   └── zonneplan.js
│   └── index.js
├── .gitignore
├── hacs.json
├── package-lock.json
└── package.json
```

## Ontwikkelen

Vereisten: Node.js 20 of nieuwer.

```bash
npm ci
npm test
```

`npm test` bouwt het distributiebestand en controleert of alle drie de custom elements en kaartpicker-items exact één keer worden geregistreerd.

Pas alleen bestanden onder `src/` aan. `dist/ha-lovelace-cards.js` is gegenereerd en wordt bij iedere build overschreven.

### Nieuwe kaart toevoegen

1. Maak `src/cards/mijn-nieuwe-card.js`.
2. Registreer de kaart via `registerCard()` uit `src/components/card-registry.js`.
3. Importeer de module in `src/index.js`.
4. Voeg de kaart toe aan `scripts/verify.mjs`.
5. Voer `npm test` uit.

## Bouwen

```bash
npm run build
```

Uitvoer:

```text
dist/ha-lovelace-cards.js
```

Het buildscript gebruikt alleen Node.js en heeft geen externe bundler of runtime-afhankelijkheden.

## GitHub en releases

1. Commit en push de volledige repository, inclusief `dist/` en `package-lock.json`.
2. Verhoog voor een nieuwe release de versie in `package.json`.
3. Voer `npm test` uit en commit de nieuwe build.
4. Maak en publiceer in GitHub een tag/release, bijvoorbeeld `v1.2.0`.
5. De meegeleverde workflow bouwt opnieuw, test de registratie en voegt `ha-lovelace-cards.js` als release-asset toe.

`hacs.json` verwijst naar die bestandsnaam, zodat HACS één resource installeert voor alle kaarten.

## Handmatig installeren

Kopieer `dist/ha-lovelace-cards.js` naar bijvoorbeeld:

```text
/config/www/community/home-assistant-energy-cards/ha-lovelace-cards.js
```

Registreer daarna één JavaScript-module:

```text
/local/community/home-assistant-energy-cards/ha-lovelace-cards.js?v=1.2.0
```

Verwijder oude losse resources pas nadat de gezamenlijke resource werkt; anders kan Home Assistant hetzelfde custom element dubbel proberen te registreren. De kaart-YAML zelf hoeft niet te veranderen. Zie `examples/dashboard.yaml`.

## Versiebeheer

Gebruik SemVer:

- patch (`1.2.1`) voor bugfixes;
- minor (`1.3.0`) voor compatibele functies of een nieuwe kaart;
- major (`2.0.0`) voor incompatibele YAML- of kaarttypewijzigingen.

Deze modularisering verandert de bestaande kaarttypen niet; zij is bedoeld als onderhoudbare basis voor volgende versies.
