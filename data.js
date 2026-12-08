/*
 * Alle vaste gegevens van de voorspellingscompetitie.
 * Nieuw seizoen? Voeg een jaar toe onder `seasons`.
 * Een afgerond seizoen krijgt `answers`; een lopend seizoen krijgt `live: true`.
 */
window.F1DATA = {
  questions: {
    1: { title: "Wie wordt wereldkampioen?", kind: "coureur" },
    2: { title: "Welk team wordt constructeurskampioen?", kind: "team" },
    3: { title: "Wie eindigt op dezelfde plek als vorig jaar?", kind: "coureur" },
    4: { title: "Wie pakt de meeste pole positions?", kind: "coureur" },
    5: { title: "Wie wint de meeste sprintraces?", kind: "coureur" },
    6: { title: "Wie valt het vaakst uit?", kind: "coureur" },
    7: { title: "Welk team maakt de snelste pitstop?", kind: "team" },
    8: { title: "Wie rijdt de beste inhaalrace?", kind: "coureur", hint: "van startplek op de grid naar plaats in de uitslag" },
    9: { title: "Wie wint voor het eerst een Grand Prix?", kind: "coureur", hint: "niemand mag ook" },
    10: { title: "Wie verliest zijn stoeltje tijdens het seizoen?", kind: "coureur", hint: "niemand mag ook" },
    11: { title: "Wie is de positieve verrassing?", kind: "coureur of team" },
    12: { title: "Wie is de grootste flop?", kind: "coureur of team" },
    13: { title: "Wat is je gekke voorspelling?", kind: "vrij in te vullen" }
  },

  // Vragen 11 t/m 13 beslist de groep samen; die staan niet op de site.
  groupQuestions: [11, 12, 13],

  teams: {
    mercedes:     { name: "Mercedes",      color: "#27F4D2" },
    red_bull:     { name: "Red Bull",      color: "#3671C6" },
    ferrari:      { name: "Ferrari",       color: "#E8002D" },
    mclaren:      { name: "McLaren",       color: "#FF8000" },
    aston_martin: { name: "Aston Martin",  color: "#229971" },
    alpine:       { name: "Alpine",        color: "#FF87BC" },
    williams:     { name: "Williams",      color: "#64C4FF" },
    rb:           { name: "Racing Bulls",  color: "#6692FF" },
    sauber:       { name: "Sauber",        color: "#52E252" },
    audi:         { name: "Audi",          color: "#F50537" },
    haas:         { name: "Haas",          color: "#B6BABD" },
    cadillac:     { name: "Cadillac",      color: "#D4AF37" }
  },

  seasons: {
    2027: {
      live: true,
      questions: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
      sources: {
        1: [{ label: "Stand coureurs · formula1.com", url: "https://www.formula1.com/en/results/2027/drivers" }],
        2: [{ label: "Stand constructeurs · formula1.com", url: "https://www.formula1.com/en/results/2027/team" }],
        3: [
          { label: "Stand coureurs 2027 · formula1.com", url: "https://www.formula1.com/en/results/2027/drivers" },
          { label: "Eindstand 2026 · formula1.com", url: "https://www.formula1.com/en/results/2026/drivers" }
        ],
        4: [{ label: "Polesitters per race · Wikipedia", url: "https://en.wikipedia.org/wiki/2027_Formula_One_World_Championship#Grands_Prix" }],
        5: [{ label: "Sprintwinnaars per race · Wikipedia", url: "https://en.wikipedia.org/wiki/2027_Formula_One_World_Championship#Grands_Prix" }],
        6: [{ label: "Uitslagen per race (Ret) · Wikipedia", url: "https://en.wikipedia.org/wiki/2027_Formula_One_World_Championship#World_Drivers'_Championship_standings" }],
        7: [{ label: "DHL Fastest Pit Stop Award · officieel", url: "https://inmotion.dhl/en/formula-1/fastest-pit-stop-award" }],
        8: [{ label: "Uitslagen per race · formula1.com", url: "https://www.formula1.com/en/results/2027/races" }],
        9: [{ label: "Racewinnaars · formula1.com", url: "https://www.formula1.com/en/results/2027/races" }],
        10: [{ label: "Wissels tijdens het seizoen · Wikipedia", url: "https://en.wikipedia.org/wiki/2027_Formula_One_World_Championship#Mid-season_changes" }]
      },
      // Vraag 10 vul je met de hand in zodra een coureur zijn stoeltje kwijtraakt.
      // Voorbeeld: { name: "Jack Doohan", code: "DOO", team: "alpine", detail: "na 6 races vervangen", url: "https://..." }
      manual: {
        10: []
      }
    },

    2026: {
      questions: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
      asked: [1, 2, 9, 10],
      answers: {
        3: {
          items: [
            { name: "Max Verstappen", code: "VER", team: "red_bull", detail: "P2" },
            { name: "Oliver Bearman", code: "BEA", team: "haas", detail: "P13" }
          ],
          note: "Allebei op dezelfde plek als in 2025. Eén plek ernaast: Russell (P3, was P4), Hamilton (P5, was P6) en Leclerc (P6, was P5).",
          sources: [
            { label: "Eindstand 2026 · formula1.com", url: "https://www.formula1.com/en/results/2026/drivers" },
            { label: "Eindstand 2025 · formula1.com", url: "https://www.formula1.com/en/results/2025/drivers" }
          ]
        },
        4: {
          items: [{ name: "Kimi Antonelli", code: "ANT", team: "mercedes", detail: "8 poles" }],
          note: "Voor George Russell (6) en Lando Norris (4), uit 23 kwalificaties.",
          sources: [{ label: "Polesitters per race · Wikipedia", url: "https://en.wikipedia.org/wiki/2026_Formula_One_World_Championship#Grands_Prix" }]
        },
        5: {
          items: [{ name: "George Russell", code: "RUS", team: "mercedes", detail: "3 zeges" }],
          note: "Drie van de zes sprints. Norris, Antonelli en Verstappen wonnen er elk één.",
          sources: [{ label: "Sprintwinnaars per race · Wikipedia", url: "https://en.wikipedia.org/wiki/2026_Formula_One_World_Championship#Grands_Prix" }]
        },
        6: {
          items: [{ name: "Lance Stroll", code: "STR", team: "aston_martin", detail: "14× uit" }],
          note: "Voor Valtteri Bottas (11) en Fernando Alonso (9). Telt Grands Prix waarin een coureur startte maar niet finishte.",
          sources: [{ label: "Uitslagen per race (Ret) · Wikipedia", url: "https://en.wikipedia.org/wiki/2026_Formula_One_World_Championship#World_Drivers'_Championship_standings" }]
        },
        7: {
          items: [{ name: "Racing Bulls", team: "rb", sub: "Liam Lawson · GP Qatar", detail: "1,91 s" }],
          note: "Snelste stop van het seizoen volgens DHL. Daarna Williams (1,95 s, Albon in Abu Dhabi). De DHL-prijs zelf, op punten per race, ging naar Mercedes.",
          sources: [{ label: "DHL Fastest Pit Stop Award · officieel", url: "https://inmotion.dhl/en/formula-1/fastest-pit-stop-award" }]
        },
        8: {
          items: [{ name: "Max Verstappen", code: "VER", team: "red_bull", sub: "GP Brazilië · P21 → P2", detail: "+19 plekken" }],
          note: "Daarna Kimi Antonelli in Italië (P19 → P1, +18).",
          sources: [
            { label: "Uitslagen per race · formula1.com", url: "https://www.formula1.com/en/results/2026/races" },
            { label: "Van P21 naar P2 · NL Times", url: "https://nltimes.nl/2026/11/08/max-verstappen-storms-21st-second-brazilian-grand-prix" }
          ]
        },
        1: {
          items: [{ name: "Kimi Antonelli", code: "ANT", team: "mercedes", detail: "442 pt" }],
          note: "Voor Max Verstappen (341 pt) en George Russell (294 pt). Titel binnen in Mexico-Stad, vier races voor het einde.",
          sources: [{ label: "Eindstand coureurs 2026 · formula1.com", url: "https://www.formula1.com/en/results/2026/drivers" }]
        },
        2: {
          items: [{ name: "Mercedes", team: "mercedes", detail: "736 pt" }],
          note: "Voor Ferrari (545 pt) en Red Bull (485 pt).",
          sources: [{ label: "Eindstand constructeurs 2026 · formula1.com", url: "https://www.formula1.com/en/results/2026/team" }]
        },
        9: {
          items: [{ name: "Kimi Antonelli", code: "ANT", team: "mercedes", detail: "GP China · 15 maart" }],
          note: "Eerste zege in zijn 26e Grand Prix. Alle andere winnaars van 2026 hadden al eens gewonnen.",
          sources: [
            { label: "Racewinnaars 2026 · formula1.com", url: "https://www.formula1.com/en/results/2026/races" },
            { label: "Verslag GP China · formula1.com", url: "https://www.formula1.com/en/latest/article/antonelli-beats-russell-for-maiden-f1-victory-in-china-as-hamilton-takes.5aJsWCPiRhp2euZctEwEYA" }
          ]
        },
        10: {
          items: [{ name: "Esteban Ocon", code: "OCO", team: "haas", detail: "eruit in Mexico-Stad" }],
          note: "Haas zette Ocon tijdens het GP-weekend van Mexico-Stad uit de auto. Ryo Hirakawa reed die race, Rafael Câmara de laatste vier. Isack Hadjar miste drie races, maar hield zijn stoeltje.",
          sources: [
            { label: "Hirakawa vervangt Ocon · formula1.com", url: "https://www.formula1.com/en/latest/article/hirakawa-to-replace-ocon-at-haas-for-remainder-of-mexico-city-grand-prix-weekend.2cl5jN0g3rZ2pIYQvc00xM" },
            { label: "Coureurs per race 2026 · Wikipedia", url: "https://en.wikipedia.org/wiki/2026_Formula_One_World_Championship#Mid-season_changes" }
          ]
        }
      }
    },

    2025: {
      questions: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
      asked: [1, 2, 9, 10],
      answers: {
        3: {
          items: [{ name: "Nico Hülkenberg", code: "HUL", team: "sauber", detail: "P11" }],
          note: "Net als in 2024 elfde. Zeven coureurs zaten er één plek naast, onder wie Norris (P1, was P2) en Verstappen (P2, was P1).",
          sources: [
            { label: "Eindstand 2025 · formula1.com", url: "https://www.formula1.com/en/results/2025/drivers" },
            { label: "Eindstand 2024 · formula1.com", url: "https://www.formula1.com/en/results/2024/drivers" }
          ]
        },
        4: {
          items: [{ name: "Max Verstappen", code: "VER", team: "red_bull", detail: "8 poles" }],
          note: "Voor Lando Norris (7) en Oscar Piastri (6), uit 24 kwalificaties.",
          sources: [{ label: "Polesitters per race · Wikipedia", url: "https://en.wikipedia.org/wiki/2025_Formula_One_World_Championship#Grands_Prix" }]
        },
        5: {
          items: [
            { name: "Lando Norris", code: "NOR", team: "mclaren", detail: "2 zeges · gedeeld" },
            { name: "Max Verstappen", code: "VER", team: "red_bull", detail: "2 zeges · gedeeld" }
          ],
          note: "Zes sprints. Hamilton (China) en Piastri (Qatar) wonnen er elk één.",
          sources: [{ label: "Sprintwinnaars per race · Wikipedia", url: "https://en.wikipedia.org/wiki/2025_Formula_One_World_Championship#Grands_Prix" }]
        },
        6: {
          items: [
            { name: "Liam Lawson", code: "LAW", team: "rb", detail: "5× uit · gedeeld" },
            { name: "Gabriel Bortoleto", code: "BOR", team: "sauber", detail: "5× uit · gedeeld" },
            { name: "Fernando Alonso", code: "ALO", team: "aston_martin", detail: "5× uit · gedeeld" }
          ],
          note: "Daarna Sainz, Antonelli en Albon met 4 keer. Telt Grands Prix waarin een coureur startte maar niet finishte; diskwalificaties tellen niet mee.",
          sources: [{ label: "Uitslagen per race (Ret) · Wikipedia", url: "https://en.wikipedia.org/wiki/2025_Formula_One_World_Championship#World_Drivers'_Championship_standings" }]
        },
        7: {
          items: [{ name: "McLaren", team: "mclaren", sub: "Oscar Piastri · GP Italië", detail: "1,91 s" }],
          note: "Snelste stop van het seizoen volgens DHL. Daarna McLaren (1,94 s, Hongarije) en Red Bull (1,95 s, São Paulo). De DHL-prijs zelf, op punten per race, ging naar Ferrari.",
          sources: [{ label: "DHL Fastest Pit Stop Award 2025 · officieel", url: "https://inmotion.dhl/en/formula-1/fastest-pit-stop-award-2025" }]
        },
        8: {
          items: [
            { name: "Max Verstappen", code: "VER", team: "red_bull", sub: "GP São Paulo · P19 → P3", detail: "+16 · gedeeld" },
            { name: "Nico Hülkenberg", code: "HUL", team: "sauber", sub: "GP Groot-Brittannië · P19 → P3", detail: "+16 · gedeeld" }
          ],
          note: "Verstappen startte in São Paulo uit de pitstraat; de uitslag geeft hem startplek 19, en die telt. Daarna Antonelli (Las Vegas) en Bearman (Nederland) met +14.",
          sources: [
            { label: "Verstappen van pitstraat naar P3 · formula1.com", url: "https://www.formula1.com/en/latest/article/norris-wins-thrilling-sao-paulo-gp-from-antonelli-as-verstappen-climbs-to-third.4T0Y5xGNn1MOVegzhGTqAx" },
            { label: "Uitslagen per race · formula1.com", url: "https://www.formula1.com/en/results/2025/races" }
          ]
        },
        1: {
          items: [{ name: "Lando Norris", code: "NOR", team: "mclaren", detail: "423 pt" }],
          note: "Twee punten voor Max Verstappen (421 pt). Oscar Piastri werd derde (410 pt). Beslist in de laatste race in Abu Dhabi.",
          sources: [{ label: "Eindstand coureurs 2025 · formula1.com", url: "https://www.formula1.com/en/results/2025/drivers" }]
        },
        2: {
          items: [{ name: "McLaren", team: "mclaren", detail: "833 pt" }],
          note: "Voor Mercedes (469 pt) en Red Bull (451 pt).",
          sources: [{ label: "Eindstand constructeurs 2025 · formula1.com", url: "https://www.formula1.com/en/results/2025/team" }]
        },
        9: {
          none: true,
          items: [],
          note: "Niemand. Alle vier de winnaars van 2025 (Norris, Piastri, Verstappen, Russell) hadden al eerder een Grand Prix gewonnen.",
          sources: [{ label: "Racewinnaars 2025 · formula1.com", url: "https://www.formula1.com/en/results/2025/races" }]
        },
        10: {
          items: [
            { name: "Jack Doohan", code: "DOO", team: "alpine", detail: "na 6 races" },
            { name: "Liam Lawson", code: "LAW", team: "red_bull", detail: "na 2 races" }
          ],
          note: "Alpine verving Doohan vanaf Imola door Franco Colapinto. Red Bull zette Lawson na twee races terug naar Racing Bulls; Yuki Tsunoda nam zijn plek in. Beide antwoorden zijn goed.",
          sources: [
            { label: "Colapinto vervangt Doohan · formula1.com", url: "https://www.formula1.com/en/latest/article/alpine-confirm-colapinto-to-replace-doohan-for-next-five-rounds-as-team-opt.4lH96VnGHyC45S3yjeJOMK" },
            { label: "Tsunoda vervangt Lawson · formula1.com", url: "https://www.formula1.com/en/latest/article/breaking-tsunoda-to-replace-lawson-at-red-bull-from-japanese-gp-as-new.49qawI5Q4YYPhhMJpHqUiO" }
          ]
        }
      }
    }
  }
};
