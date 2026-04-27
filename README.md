# 🕉️ Typing Temple

> Test your typing speed in an ancient Indian temple with 5 levels and raga music.

An immersive typing speed test wrapped in the aesthetic of ancient Indian temple architecture — terracotta pillars, golden mandalas, flickering sconce flames, and a Raga Yaman tanpura drone that plays while you type.

## ✨ Features

- **🏛️ Temple Architecture** — Terracotta pillars with gold capitals, CSS flames, rotating SVG mandala, stone-textured panels
- **⌨️ Precision Typing** — Character-by-character tracking with gold highlight cursor, green/red feedback, and shake animation on errors
- **📊 Live Stats** — WPM counter, SVG accuracy ring ("Purity Score"), and 60-second countdown timer
- **🚪 5 Temple Levels** — Sanskrit shlokas → Indian proverbs → Tagore/Vivekananda quotes → Coding terms → Mixed philosophical text
- **🎵 Raga Yaman Drone** — Web Audio API tanpura drone (C2-G2-C3-C4) with cycling melody on Raga Yaman scale
- **🔊 Typing Sounds** — Stone-tap noise on correct keystroke, bell tone on errors
- **🏆 Rank System** — Initiate → Pilgrim → Scholar → Sage → Guru based on WPM
- **📸 Share Results** — Canvas-generated result card with rank and stats
- **🏅 Leaderboard** — Top 10 scores persisted via localStorage

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Structure | HTML5 |
| Styling | Vanilla CSS (temple architecture, flames, mandala) |
| Logic | Vanilla JavaScript |
| Audio | Web Audio API (raga drone, keystroke sounds) |
| Fonts | Google Fonts — Tiro Devanagari Sanskrit + Poppins |
| Storage | localStorage |

## 🚀 Getting Started

```bash
# Open directly or serve
python -m http.server 8080
# Visit http://localhost:8080
```

## 📁 Project Structure

```
typingtemple/
├── index.html    ← Temple frame, level select, typing panel, results
├── style.css     ← Pillars, flames, mandala, stone textures
├── app.js        ← Typing engine, levels, raga audio, leaderboard
└── README.md
```

## 🎨 Design

- **Palette**: Terracotta #9a3412, Gold #f59e0b, Ivory #fefce8, Dark Stone #1c1917
- **Typography**: Tiro Devanagari Sanskrit (headers) + Poppins (body)
- **Decorative**: SVG mandala with 8 petals, CSS flame sconces, stone-line grid background
- **Sacred, not kitsch**: Restrained color use, tasteful borders, architectural proportions

## 📜 License

MIT

---

*Built for the VishwaNova Weboreel Hackathon — Syntax Squad*
