# F1 Voorspellingen

Statische website met de goede antwoorden van onze jaarlijkse F1-voorspellingscompetitie. Elke vraag heeft een link naar een betrouwbare bron. Het lopende seizoen toont een live tussenstand.

## Bestanden

| Bestand | Wat |
| --- | --- |
| `index.html` | De pagina |
| `styles.css` | Opmaak in de stijl van de tv-graphics, mobile first |
| `data.js` | Vragen, teamkleuren, antwoorden 2025 en 2026, bronnen en handmatige antwoorden 2027 |
| `app.js` | Tonen van de antwoorden en ophalen van de live data |
| `data/dhl-pitstops.json` | Officiële pitstoptijden van DHL, bijgewerkt door de GitHub Action |
| `scripts/fetch_dhl.py` | Haalt de DHL-tijden op |
| `assets/` | Site icon en social card; bronnen in `assets/src/`, opnieuw maken met `python scripts/render_assets.py` (Windows, Edge) |
| `.github/workflows/dhl-pitstops.yml` | Draait het script elke drie uur |

## Live data (2027)

De site haalt de data in de browser op. Er is geen server of API-sleutel nodig.

| Vraag | Bron live data | Berekening |
| --- | --- | --- |
| 1, 2 | Jolpica-F1 standen | Nummer 1 van de stand |
| 3 | Jolpica-F1 standen 2027 en 2026 | Zelfde plek nu als in de eindstand van vorig jaar |
| 4 | Jolpica-F1 kwalificatie | Aantal keer P1 in de kwalificatie |
| 5 | Jolpica-F1 sprints | Aantal sprintzeges |
| 6 | Jolpica-F1 uitslagen | Gestart maar niet gefinisht (geen DNS of diskwalificatie) |
| 7 | DHL (via `data/dhl-pitstops.json`) | Snelste stop van het seizoen volgens DHL. Zolang DHL nog geen tijden van het nieuwe seizoen heeft: indicatie uit OpenF1. |
| 8 | Jolpica-F1 uitslagen | Startplek min eindplaats, met de startplek uit de uitslagen (zie hieronder) |
| 9 | Jolpica-F1 uitslagen | Racewinnaar zonder eerdere GP-zege |
| 10 | Met de hand | `manual[10]` in `data.js`; de site toont signalen uit de data |

Vragen 11 t/m 13 beslist de groep samen. Die staan niet op de site.

## Vraag 10 bijwerken

Zet een coureur die zijn stoeltje kwijtraakt in `data.js` onder `seasons[2027].manual[10]`:

```js
manual: {
  10: [
    { name: "Naam Coureur", code: "ABC", team: "haas", detail: "na 6 races", sub: "vervangen door ..." }
  ]
}
```

## Start uit de pitstraat (vraag 8)

De startplek in de uitslagen is leidend. Een start uit de pitstraat telt met de plek die de database geeft (Verstappen in São Paulo 2025: P19). Alleen als de database startplek 0 geeft, telt de laatste plek.

## Waarom DHL via een GitHub Action?

DHL publiceert de pitstoptijden als JSON, maar staat niet toe dat een browser die rechtstreeks ophaalt. Daarom haalt `scripts/fetch_dhl.py` de tijden op en zet de Action ze als `data/dhl-pitstops.json` in de repository. GitHub Pages publiceert de nieuwe versie dan vanzelf. Met **Actions → DHL-pitstoptijden bijwerken → Run workflow** start je hem met de hand.

Let op: GitHub zet geplande Actions uit in een repository waar 60 dagen niets gebeurt. Start hem in maart dan één keer met de hand.

## Na een wijziging

Verhoog in `index.html` het nummer achter `?v=` bij `styles.css`, `data.js` en `app.js`. Dan laden telefoons de nieuwe versie meteen en niet pas na tien minuten.

## Lokaal bekijken

```powershell
python -m http.server 5500
```

Open daarna http://localhost:5500. Met `?live=2026#2026` test je de live weergave met de data van 2026. Voor de DHL-tijden lokaal: `python scripts/fetch_dhl.py`.

## Na het seizoen

Zet de definitieve antwoorden van 2027 onder `answers` (zoals bij 2026), haal `live: true` weg en voeg 2028 toe met `live: true`. Pas in `sources` de jaartallen aan. De DHL-link van een afgelopen seizoen verhuist naar `.../fastest-pit-stop-award-2027`; zet die bij het antwoord van vraag 7.

## Online zetten met GitHub Pages

1. Maak een repository op GitHub en zet deze bestanden erin.
2. Ga naar **Settings → Pages**, kies **Deploy from a branch**, branch `main`, map `/ (root)`.
3. De site staat na een minuut op `https://<gebruikersnaam>.github.io/<repository>/`.
