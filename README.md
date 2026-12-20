# Liquid Neumorphism – Designvorlage

Designvorlage für ruhige Werkzeuge: Flächen, die aus dem Hintergrund geprägt sind, und ein
einziger orangefarbener Akzent, der sich wie Flüssigkeit verhält. Hell und Dunkel inklusive.

- **`index.html`** – lebendige Übersicht: Grundregeln, Farben, Schrift, Schatten, alle Bausteine mit Live-Vorschau
- **`beispiele/fokus-widgets.html`** – voll funktionsfähige Beispiel-App (Fokus-Timer, Regenklang, Atemübung, Serie)

## Aufbau

| Datei | Inhalt |
|---|---|
| `kit/tokens.css` | Farben, Schatten, Radien, Abstände, Schrift, Bewegung als CSS-Variablen |
| `kit/components.css` | Bausteine mit Präfix `ln-` (Karte, Kapsel, Knopf, Leiste, Schalter, Segmentschalter, Balken, Röhrchen, Zifferblatt, Ring, Orb, Chip, Badge) |
| `kit/liquid.js` | Bewegung ohne Abhängigkeiten: `Liquid.flow`, `Liquid.tube`, `Liquid.blob`, `Liquid.seg`, `Liquid.toggle` |

## Verwenden

```html
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="kit/tokens.css">
<link rel="stylesheet" href="kit/components.css">

<body class="ln">
  <div class="ln-raise ln-card">
    <div class="ln-flow" id="fortschritt" aria-label="Fortschritt"></div>
    <button class="ln-switch" id="ruhe" aria-label="Nicht stören"></button>
  </div>
  <script src="kit/liquid.js"></script>
  <script>
    const balken = Liquid.flow(document.getElementById('fortschritt'), { value: .4, onChange: v => console.log(v) });
    Liquid.toggle(document.getElementById('ruhe'), an => console.log(an));
  </script>
</body>
```

## Grundregeln

1. **Eine Fläche, eine Farbe.** Tiefe nur über Licht (oben links) und Schatten (unten rechts).
2. **Erhaben oder eingelassen.** Antippbares steht hervor (`--raise`), Aufnehmendes ist eingelassen (`--sink`).
3. **Nur ein Akzent.** Orange heißt „aktiv, gefüllt, läuft“.
4. **Flüssigkeit bewegt sich nur, wenn etwas passiert.** `prefers-reduced-motion` stoppt alle Wellen.
5. **Kontrast vor Optik.** Text nur in `--ink`/`--mut`; Grenzen nicht allein über Schatten.
6. **Große Radien, Tippflächen ≥ 44 px.**

## Ansehen

Ohne Build-Schritt: `index.html` im Browser öffnen. Für eine Adresse im Netz in GitHub unter
*Settings → Pages* den Branch `main` (Ordner `/`) einschalten.

## Herkunft

Stil nach dem Konzept „Lull – Liquid Neumorphic Focus Widgets“ von Sk Murad Hosain
(github.com/uxmurad/Lull-Liquid-Neumorphic-Focus-Widgets). Das Original ist eine Animation ohne
Lizenz; diese Vorlage ist eine eigene Umsetzung und übernimmt keinen Code daraus.
