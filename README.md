# Arrow Escape — Daily Brain Puzzle

A commercially viable, highly engaging, visually stunning, and production-ready mobile puzzle game built with **React Native**, **Expo SDK 52**, **TypeScript (Strict Mode)**, **Expo Router**, **Zustand**, **React Native Reanimated**, and **React Native SVG**.

---

## 🌟 Overview & Highlights

- **100% Offline-First Architecture**: Fully playable without authentication, backend infrastructure, or active internet connectivity.
- **Deterministic Core Game Engine**: Rigorous swept-path simulation, snake-like body-following advancement, atomic state transitions, undo/redo, blocker detection, and hint guidance.
- **Procedural Reverse-Construction Generator**: Guaranteed 100% solvable puzzles via constructive reverse-solution placement.
- **Independent Solver & Validator**: Monotonic zero-in-degree dependency solver and bounded state-space BFS search.
- **1,000 Validated Levels**: Handcrafted onboarding tutorial levels (1–20) and 20 distinct chapters scaling up to level 1,000.
- **12 Game Modes**: Classic Adventure, Daily Challenge, Endless Mode, Zen Mode, Time Attack, Survival, Expert Challenge, Shape Escape, Rotation Puzzle, Locked Arrows, Color Escape, and Weekly Themed Events.
- **15 Premium Themes**: Minimal Classic, Dark Neon, Ocean Blue, Sunset Gradient, Candy Pop, Forest Zen, Space Galaxy, Pastel Dream, Retro Arcade, Black & Gold, Crystal Glacier, Cyberpunk 2099, Sakura Blossom, Winter Snow, and Paper Sketch.
- **Custom Level Creator**: In-app grid puzzle designer with solver verification and shareable alphanumeric challenge codes.
- **Smart AdMob Orchestrator**: 120s cooldown intervals, gameplay protection, zero intrusive ads during tutorial/early gameplay, and rewarded ads for hints and continues.

---

## 📁 Project Architecture

```
arrow-puzzle/
├── app/                           # Expo Router application screens & navigation
│   ├── _layout.tsx                # Root provider and stack configuration
│   ├── (tabs)/                    # Bottom tab navigation
│   │   ├── _layout.tsx            # Tab bar layout
│   │   ├── index.tsx              # Home dashboard & Continue Playing
│   │   ├── modes.tsx              # Game mode catalog (12 modes)
│   │   ├── daily.tsx              # Daily challenge countdown & calendar
│   │   ├── shop.tsx               # Theme store & in-app purchases
│   │   └── profile.tsx            # Player stats, XP, and achievements
│   ├── game.tsx                   # Main gameplay screen
│   ├── chapters.tsx               # 20 Chapters selection
│   ├── levels.tsx                 # 50-level grid per chapter
│   ├── missions.tsx               # Daily and weekly missions
│   ├── creator.tsx                # Custom level editor & validator
│   ├── enter-code.tsx             # Challenge code entry
│   └── settings.tsx               # Audio, haptics, and accessibility
├── src/
│   ├── components/                # Modular reusable UI components
│   │   ├── game/
│   │   │   ├── GameBoard.tsx      # SVG canvas with smooth arrow rendering
│   │   │   ├── GameHeader.tsx     # Progress, level info, and pause
│   │   │   └── GameToolbar.tsx    # Undo, Restart, Hint, and Path Preview
│   │   └── modals/
│   │       ├── VictoryModal.tsx   # 3-star celebration, score, and next level
│   │       └── PauseModal.tsx     # In-game pause menu and sound toggles
│   ├── constants/                 # Directions, vectors, and 15 theme definitions
│   ├── database/                  # Universal persistence service (AsyncStorage/SQLite)
│   ├── game/
│   │   ├── engine/                # ArrowEngine: collision, swept path, atomic moves
│   │   ├── generator/             # Reverse-construction procedural generator & Mulberry32 PRNG
│   │   ├── solver/                # PuzzleSolver: dependency graph & state search
│   │   ├── validator/             # LevelValidator: canonical hashing & difficulty scoring
│   │   ├── levels/                # Handcrafted tutorial levels & LevelManager
│   │   ├── shapes/                # 16 Board silhouettes (Heart, Star, Butterfly, Cat, etc.)
│   │   ├── scoring/               # ScoreCalculator: stars, combos, and coin rewards
│   │   └── creator/               # CustomLevelService: code encoder & decoder
│   ├── services/
│   │   ├── ads/                   # Smart AdMob frequency controller
│   │   ├── billing/               # Google Play Billing catalog & restoration
│   │   ├── audio/                 # Zero-latency procedural WebAudio synthesizer
│   │   ├── haptics/               # Expo Haptics tactile feedback
│   │   └── analytics/             # Privacy-conscious analytics abstraction
│   ├── stores/                    # Zustand stores (Wallet, Progression, Game, Settings, Missions)
│   ├── theme/                     # Design tokens (colors, radii, shadows)
│   └── types/                     # Strict TypeScript interfaces
├── scripts/
│   └── validate-levels.ts         # Automated CLI validation script for 1,000 levels
├── tests/
│   ├── engine.test.ts             # Unit tests for arrow mechanics, undo, redo, hints
│   ├── generator.test.ts          # Unit tests for procedural generator & solvability
│   └── creator.test.ts            # Unit tests for custom level sharing & validation
└── package.json
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js (v18+ or v24+)
- npm or yarn

### Installation

```bash
# Install dependencies
npm install
```

### Running the App

```bash
# Start Expo development server
npm start

# Run on Android emulator / device
npm run android

# Run on iOS simulator / device
npm run ios

# Run in Web browser
npm run web
```

### Running Tests & Validation

```bash
# Run all unit tests
npm test

# Run TypeScript typecheck
npm run typecheck

# Validate sample & milestone levels across all 20 chapters
npm run validate:levels
```

---

## 🎯 Gameplay Mechanics

1. **Tap Arrow**: Tapping an arrow initiates an exit attempt.
2. **Swept Path Verification**: The arrow advances head-first along its direction vector. Body segments follow snake-like into vacated cells. If any segment collides with an active arrow or obstacle, the move fails, triggering a subtle shake and highlighting the blockers.
3. **Successful Escape**: If the path is clear, the arrow glides off the board, audio/haptic feedback plays, combo increments, and the board state updates atomically.
4. **Assistance**:
   - **Undo**: Reverts moves step-by-step.
   - **Hint**: Finds a verified legal move and displays the exit path.
   - **Path Preview**: Toggles dotted exit trail.

---

## 📄 License

ISC License. Commercial use permitted.
