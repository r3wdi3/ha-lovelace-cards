# Home Assistant Energy Cards v1.3.1

Modulaire Lovelace-kaarten voor Zonneplan, PV-opwek en Victron. De broncode staat per kaart onder `src/cards/`; `npm run build` maakt het ene HACS-bestand `dist/ha-lovelace-cards.js`.

## Hersteld in v1.3.1

- Klikbare Zonneplan-kwartierkolommen zijn terug.
- Het geselecteerde kwartier krijgt een duidelijke rand en toont tijd, prijs en kale prijs.
- Kwartieren die goedkoper zijn dan het geselecteerde kwartier worden gemarkeerd.
- De goedkoopste aaneengesloten periode wordt berekend; standaard vier kwartieren (één uur).
- De Victron MultiPlus-II-kaart is als vierde module toegevoegd.
- Alle zichtbare versies, de bundelheader en `package.json` staan op `1.3.1`.
- De regressietest controleert expliciet kaartregistratie, kwartierinteractie, Victron-aggregatie en versies.
- De workflow gebruikt Node.js 24 en uploadt het releasebestand met GitHub CLI, zonder de verouderde Node.js 20-actions uit de oude workflow.

## Kaarten

- `custom:zonneplan-price-card`
- `custom:zonneplan-sustainability-card`
- `custom:opwek-forecast-card`
- `custom:victron-efficiency-card`

## Bouwen en testen

```bash
npm ci
npm test
```

`npm test` bouwt eerst `dist/ha-lovelace-cards.js` en controleert daarna:

1. JavaScript-syntaxis;
2. registratie van alle vier kaarten;
3. aanwezigheid en berekening van de kwartierselectie;
4. tijdgewogen Victron-aggregatie;
5. de 50W-stand-byregel;
6. versieconsistentie;
7. de releaseworkflow.

## Zonneplan-prijskaart

```yaml
type: custom:zonneplan-price-card
entity: sensor.zonneplan_current_electricity_tariff
show_bare_price: true
cheap_block_quarters: 4
```

Klik of tik op een kwartierkolom. Nogmaals klikken wist de selectie. Met toetsenbord werkt `Enter` of de spatiebalk. `cheap_block_quarters` bepaalt de lengte van de goedkoopste aaneengesloten periode.

## Victron-kaart

```yaml
type: custom:victron-efficiency-card
title: Victron MultiPlus-II Efficiëntie
subtitle: Omvormer & accu · 5-minutenwaarden

efficiency_entity: sensor.victron_omvormer_efficientie
power_entity: sensor.jk_bms_power

hours_to_show: 24
aggregation_minutes: 5
power_threshold: 50
refresh_interval: 60
chart_height: 330

efficiency_color: "#34d399"
charge_color: "#38bdf8"
discharge_color: "#818cf8"
inactive_color: "#64748b"
positive_label: Laden
negative_label: Ontladen
show_legend: true
show_stats: true
```

De kaart haalt Home Assistant-historie op, berekent tijdgewogen vijfminutenwaarden en zet efficiëntie op `0%` wanneer `abs(accuvermogen) < power_threshold`. Het gemiddelde rendement gebruikt alleen actieve blokken.

Rapporteert jouw BMS de richting omgekeerd, wissel dan alleen de labels:

```yaml
positive_label: Ontladen
negative_label: Laden
```

## Publiceren via GitHub/HACS

1. Vervang de repository-inhoud door deze mapstructuur.
2. Commit en push naar een branch.
3. Open een pull request; de build- en regressietest starten automatisch.
4. Merge pas als de check groen is.
5. Publiceer release/tag `v1.3.1`.
6. De workflow bouwt opnieuw en voegt `dist/ha-lovelace-cards.js` toe aan de release.
7. Werk de repository in HACS bij.
8. Voer in Home Assistant een harde browserrefresh uit.

De HACS-resource blijft:

```text
/hacsfiles/ha-lovelace-cards/ha-lovelace-cards.js
```

Voeg eventueel `?v=1.3.1` toe om browsercache te omzeilen.
