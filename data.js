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
      // Reserve zolang de kalender niet in de database staat.
      firstRace: { name: "Bahrein", practice: "2027-03-12", date: "2027-03-14" },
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
          note: "Eén plek ernaast: Russell, Hamilton en Leclerc.",
          sources: [
            { label: "Eindstand 2026 · formula1.com", url: "https://www.formula1.com/en/results/2026/drivers" },
            { label: "Eindstand 2025 · formula1.com", url: "https://www.formula1.com/en/results/2025/drivers" }
          ]
        },
        4: {
          items: [{ name: "Kimi Antonelli", code: "ANT", team: "mercedes", detail: "8 poles" }],
          note: "Daarna Russell (6) en Norris (4).",
          sources: [{ label: "Polesitters per race · Wikipedia", url: "https://en.wikipedia.org/wiki/2026_Formula_One_World_Championship#Grands_Prix" }]
        },
        5: {
          items: [{ name: "George Russell", code: "RUS", team: "mercedes", detail: "3 zeges" }],
          note: "Norris, Antonelli en Verstappen wonnen er elk één.",
          sources: [{ label: "Sprintwinnaars per race · Wikipedia", url: "https://en.wikipedia.org/wiki/2026_Formula_One_World_Championship#Grands_Prix" }]
        },
        6: {
          items: [{ name: "Lance Stroll", code: "STR", team: "aston_martin", detail: "14× uit" }],
          note: "Daarna Bottas (11) en Alonso (9).",
          sources: [{ label: "Uitslagen per race (Ret) · Wikipedia", url: "https://en.wikipedia.org/wiki/2026_Formula_One_World_Championship#World_Drivers'_Championship_standings" }]
        },
        7: {
          items: [{ name: "Racing Bulls", team: "rb", sub: "Liam Lawson · GP Qatar", detail: "1,91 s" }],
          note: "Daarna Williams (1,95 s).",
          sources: [{ label: "DHL Fastest Pit Stop Award · officieel", url: "https://inmotion.dhl/en/formula-1/fastest-pit-stop-award" }]
        },
        8: {
          items: [{ name: "Max Verstappen", code: "VER", team: "red_bull", sub: "GP Brazilië · P21 → P2", detail: "+19 plekken" }],
          note: "Daarna Antonelli in Italië (+18).",
          sources: [
            { label: "Uitslagen per race · formula1.com", url: "https://www.formula1.com/en/results/2026/races" },
            { label: "Van P21 naar P2 · NL Times", url: "https://nltimes.nl/2026/11/08/max-verstappen-storms-21st-second-brazilian-grand-prix" }
          ]
        },
        1: {
          items: [{ name: "Kimi Antonelli", code: "ANT", team: "mercedes", detail: "442 pt" }],
          note: "Daarna Verstappen (341) en Russell (294).",
          sources: [{ label: "Eindstand coureurs 2026 · formula1.com", url: "https://www.formula1.com/en/results/2026/drivers" }]
        },
        2: {
          items: [{ name: "Mercedes", team: "mercedes", detail: "736 pt" }],
          note: "Daarna Ferrari (545) en Red Bull (485).",
          sources: [{ label: "Eindstand constructeurs 2026 · formula1.com", url: "https://www.formula1.com/en/results/2026/team" }]
        },
        9: {
          items: [{ name: "Kimi Antonelli", code: "ANT", team: "mercedes", detail: "GP China · 15 maart" }],
          sources: [
            { label: "Racewinnaars 2026 · formula1.com", url: "https://www.formula1.com/en/results/2026/races" },
            { label: "Verslag GP China · formula1.com", url: "https://www.formula1.com/en/latest/article/antonelli-beats-russell-for-maiden-f1-victory-in-china-as-hamilton-takes.5aJsWCPiRhp2euZctEwEYA" }
          ]
        },
        10: {
          items: [{ name: "Esteban Ocon", code: "OCO", team: "haas", detail: "eruit in Mexico-Stad" }],
          note: "Vervangen door Hirakawa en daarna Câmara.",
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
          sources: [
            { label: "Eindstand 2025 · formula1.com", url: "https://www.formula1.com/en/results/2025/drivers" },
            { label: "Eindstand 2024 · formula1.com", url: "https://www.formula1.com/en/results/2024/drivers" }
          ]
        },
        4: {
          items: [{ name: "Max Verstappen", code: "VER", team: "red_bull", detail: "8 poles" }],
          note: "Daarna Norris (7) en Piastri (6).",
          sources: [{ label: "Polesitters per race · Wikipedia", url: "https://en.wikipedia.org/wiki/2025_Formula_One_World_Championship#Grands_Prix" }]
        },
        5: {
          items: [
            { name: "Lando Norris", code: "NOR", team: "mclaren", detail: "2 zeges · gedeeld" },
            { name: "Max Verstappen", code: "VER", team: "red_bull", detail: "2 zeges · gedeeld" }
          ],
          note: "Hamilton en Piastri wonnen er elk één.",
          sources: [{ label: "Sprintwinnaars per race · Wikipedia", url: "https://en.wikipedia.org/wiki/2025_Formula_One_World_Championship#Grands_Prix" }]
        },
        6: {
          items: [
            { name: "Liam Lawson", code: "LAW", team: "rb", detail: "5× uit · gedeeld" },
            { name: "Gabriel Bortoleto", code: "BOR", team: "sauber", detail: "5× uit · gedeeld" },
            { name: "Fernando Alonso", code: "ALO", team: "aston_martin", detail: "5× uit · gedeeld" }
          ],
          note: "Daarna Sainz, Antonelli en Albon (4).",
          sources: [{ label: "Uitslagen per race (Ret) · Wikipedia", url: "https://en.wikipedia.org/wiki/2025_Formula_One_World_Championship#World_Drivers'_Championship_standings" }]
        },
        7: {
          items: [{ name: "McLaren", team: "mclaren", sub: "Oscar Piastri · GP Italië", detail: "1,91 s" }],
          note: "Daarna Red Bull (1,95 s).",
          sources: [{ label: "DHL Fastest Pit Stop Award 2025 · officieel", url: "https://inmotion.dhl/en/formula-1/fastest-pit-stop-award-2025" }]
        },
        8: {
          items: [
            { name: "Max Verstappen", code: "VER", team: "red_bull", sub: "GP São Paulo · P19 → P3", detail: "+16 · gedeeld" },
            { name: "Nico Hülkenberg", code: "HUL", team: "sauber", sub: "GP Groot-Brittannië · P19 → P3", detail: "+16 · gedeeld" }
          ],
          note: "Verstappen startte uit de pitstraat; de uitslag geeft hem P19.",
          sources: [
            { label: "Verstappen van pitstraat naar P3 · formula1.com", url: "https://www.formula1.com/en/latest/article/norris-wins-thrilling-sao-paulo-gp-from-antonelli-as-verstappen-climbs-to-third.4T0Y5xGNn1MOVegzhGTqAx" },
            { label: "Uitslagen per race · formula1.com", url: "https://www.formula1.com/en/results/2025/races" }
          ]
        },
        1: {
          items: [{ name: "Lando Norris", code: "NOR", team: "mclaren", detail: "423 pt" }],
          note: "Daarna Verstappen (421) en Piastri (410).",
          sources: [{ label: "Eindstand coureurs 2025 · formula1.com", url: "https://www.formula1.com/en/results/2025/drivers" }]
        },
        2: {
          items: [{ name: "McLaren", team: "mclaren", detail: "833 pt" }],
          note: "Daarna Mercedes (469) en Red Bull (451).",
          sources: [{ label: "Eindstand constructeurs 2025 · formula1.com", url: "https://www.formula1.com/en/results/2025/team" }]
        },
        9: {
          none: true,
          items: [],
          note: "Alle winnaars hadden al eerder gewonnen.",
          sources: [{ label: "Racewinnaars 2025 · formula1.com", url: "https://www.formula1.com/en/results/2025/races" }]
        },
        10: {
          items: [
            { name: "Jack Doohan", code: "DOO", team: "alpine", detail: "na 6 races" },
            { name: "Liam Lawson", code: "LAW", team: "red_bull", detail: "na 2 races" }
          ],
          note: "Doohan vervangen door Colapinto; Lawson terug naar Racing Bulls. Allebei goed.",
          sources: [
            { label: "Colapinto vervangt Doohan · formula1.com", url: "https://www.formula1.com/en/latest/article/alpine-confirm-colapinto-to-replace-doohan-for-next-five-rounds-as-team-opt.4lH96VnGHyC45S3yjeJOMK" },
            { label: "Tsunoda vervangt Lawson · formula1.com", url: "https://www.formula1.com/en/latest/article/breaking-tsunoda-to-replace-lawson-at-red-bull-from-japanese-gp-as-new.49qawI5Q4YYPhhMJpHqUiO" }
          ]
        }
      }
    }
  }
};
