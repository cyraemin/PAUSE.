# PAUSE.

> *A little corner of calm in a busy world.*

A small, cute, cozy, pixel-art nighttime sanctuary built to help university students take short, pressure-free breaks from everyday stress and mental fatigue through gentle breathing, creative play, and private gratitude notes. Treat it as your own space.
I built this with a clear motive in my mind to be able to use this myself.
**Live App:** [https://pause-studio-3534.ai.studio](https://pause-studio-3534.ai.studio)

![Status: Live](https://img.shields.io/badge/status-live-f6cf70?style=flat-square&labelColor=291f4f)
![React 19](https://img.shields.io/badge/React-19-8ec5eb?style=flat-square&labelColor=291f4f)
![TypeScript](https://img.shields.io/badge/TypeScript-5%2B-cbbcf6?style=flat-square&labelColor=291f4f)
![Tailwind CSS v4](https://img.shields.io/badge/Tailwind%20CSS-v4-e8a2be?style=flat-square&labelColor=291f4f)
![Gemini API](https://img.shields.io/badge/AI-Gemini%20(gemini--helium)-96c7a7?style=flat-square&labelColor=291f4f)

> **Important boundary:** PAUSE. is a casual wellbeing and creative break space—**not** a clinical mental health tool. It does not diagnose, track symptoms, offer therapy, or replace professional support. This is built just for fun and help you rewind a little.

*Last published: December 25, 2026.*

### Table of Contents

1. [Project Header](#1-project-header)
2. [About the Project](#2-about-the-project)
3. [Problem Statement](#3-problem-statement)
4. [Design Thinking Process](#4-design-thinking-process)
5. [Design Philosophy](#5-design-philosophy)
6. [Core Features](#6-core-features)
7. [Personal User Journey](#7-personal-user-journey)
8. [How AI Is Used](#8-how-ai-is-used)
9. [Technology Stack](#9-technology-stack)
10. [System Architecture](#10-system-architecture)
11. [Project Structure](#11-project-structure)
12. [Getting Started](#12-getting-started)
13. [How to Use](#13-how-to-use)
14. [Deployment](#14-deployment)
15. [Testing and Quality Assurance](#15-testing-and-quality-assurance)
16. [Privacy, Accessibility and Responsible AI](#16-privacy-accessibility-and-responsible-ai)
17. [Challenges and Learning Outcomes](#17-challenges-and-learning-outcomes)
18. [Known Limitations](#18-known-limitations)
19. [Future Improvements](#19-future-improvements)
20. [Credits and Acknowledgements](#20-credits-and-acknowledgements)

---

## 1. Project Header

- **Name:** PAUSE.
- **Tagline:** A little corner of calm in a busy world.
- **Live URL:** [https://pause-studio-3534.ai.studio](https://pause-studio-3534.ai.studio)
- **Concept:** A single cozy **Rooftop Conservatory** overlooking a peach-and-lavender evening sky, housing three interactive scenes—a glowing wishing star, a lamp-lit art desk, and a moonlit gratitude jar.

---

## 2. About the Project

PAUSE. is a full-stack web application designed for **university students** who want a quiet 1-to-5-minute reset between lectures, assignments, or late-night study sessions.

Unlike conventional wellbeing or productivity apps that ask users to create accounts, maintain daily streaks, log detailed metrics, or complete structured multi-step courses, PAUSE. removes friction completely:

- **No mandatory login** or onboarding wall.
- **No scores, streaks, timers, or leaderboards** inside play activities.
- **No open-ended chatbot** demanding emotional conversation.
- **Private by default**—saved gratitude notes remain in the user's own browser.

---

## 3. Problem Statement

University life often involves sustained cognitive load: back-to-back classes, deadlines, exams, group projects, and constant notifications. When students finally take a quick break, they often default to high-stimulation scrolling or feel guilty for not being productive.

At the same time, many wellness platforms introduce *new* responsibilities—streaks to protect, questionnaires to complete, or accounts to manage—which can make a quick breather feel like another task.

Students benefit from an immediately accessible space where a short pause requires zero setup, offers calm sensory grounding, and respects their privacy and time.

---

## 4. Design Thinking Process

This project follows a five-stage design thinking structure. **Note:** No formal user surveys, interviews, or usability studies have been conducted; student needs below reflect design assumptions based on everyday university life.

| Stage | Status | Summary |
| --- | --- | --- |
| **Empathise** | *Design assumption* | Considered how tired, distracted, or overwhelmed students typically want something gentle and effortless during brief study breaks. |
| **Define** | *Completed (framing)* | *How might a web app offer short, calming, creative breaks without adding accounts, rules, streaks, or visual clutter?* |
| **Ideate** | *Completed* | Grouped everyday relief into three gentle modes inside one unified setting: letting a thought rest (*Let It Fade*), light creative play (*Play & Unwind*), and noticing small positives (*Gratitude Jar*). |
| **Prototype** | *Completed* | Built a working full-stack React + TypeScript + Express + Gemini app set on a handcrafted pixel-art rooftop sanctuary with synthesized Web Audio soundscapes. |
| **Test** | *Partially completed* | Automated type checks, production build, dependency audit, and live server/API tests have been run (see [Section 15](#15-testing-and-quality-assurance)). Formal usability testing with students remains future work. |

---

## 5. Design Philosophy

PAUSE. is designed as a **cozy, handcrafted interactive scene** rather than a conventional dashboard website.

- **Cozy Pixel-Art Craft:** Every environment shares a consistent `320 × 180` integer pixel grid (`shape-rendering: crispEdges`) so sprites, props, clouds, and rooms belong to one coherent world—drawing general mood inspiration from peaceful indie games (such as *Spiritfarer*, *Unpacking*, *Coffee Talk*, and *A Short Hike*) using entirely original artwork.
- **Environmental Storytelling:** Instead of generic feature cards, the homepage opens onto a **Rooftop Conservatory** with hanging vines, warm fairy lights, a sleeping cat, a steaming teacup, and three clearly labelled interactive objects: the wishing star, the art desk, and the glass jar.
- **Pastel Twilight Palette:** Warm timber, honey gold, and peach horizon tones soften deep twilight indigo so the interface feels calm, inviting, and easy on tired eyes.
- **Gentle Sound Design:** All ambient loops (*Soft Rain*, *Ocean Waves*, *Night Ambience*, *Soft Keys*) and interaction chimes are synthesized with the browser's **Web Audio API**, avoiding fragile external audio files and starting only after user interaction.
- **Low Cognitive Load:** A minimal top bar links directly to the four views, animations stay subtle and compositor-friendly, and a **Reduce motion** toggle is always reachable in the footer.

### Colour Palette

| Role | Name | HEX |
| --- | --- | --- |
| Primary canvas | Deep Twilight | `#181330` |
| Sky gradient mid | Velvet Indigo | `#2c2254` |
| Horizon glow | Soft Peach | `#f5b89a` |
| Structural panel | Warm Timber | `#3b2738` |
| Primary text | Warm Cream | `#fbf2dc` |
| Secondary text | Soft Linen | `#e8d8b7` |
| Primary accent | Honey Gold | `#f6cf70` |
| Highlight accent | Starlight Cream | `#fce8a8` |
| Lavender accent | Twilight Lavender | `#cbbcf6` |
| Blush accent | Dusty Rose | `#e8a2be` |
| Nature / calm | Garden Sage | `#96c7a7` |
| Glass / water | Sky Blue | `#8ec5eb` |

### Typography

- **Display / Headings & Signposts:** `Silkscreen` (Google Fonts) — crisp, readable pixel-art character for titles and room labels.
- **Body & UI Controls:** `DM Sans` (Google Fonts) — warm, legible humanist sans-serif for paragraphs, affirmations, notes, and buttons.

---

## 6. Core Features

### Interactive Rooftop Conservatory (Homepage)
A layered `320 × 180` pixel-art sanctuary overlooking a twilight valley with subtle pointer parallax, drifting clouds, twinkling stars, flickering fairy lights, a sleeping cat with a wagging tail, and a steaming mug. Three interactive objects navigate directly into their rooms:
- **Glowing Wishing Star** → *Let It Fade*
- **Lamp-lit Art Desk** → *Play & Unwind*
- **Moonlit Glass Jar** → *Gratitude Jar*

On small screens, compact wooden signpost buttons appear directly beneath the scene for easy thumb navigation.

### 1. Let It Fade (*Starlight Balcony*)
- Optional *"What's on your mind?"* input with a **Skip writing & begin** option.
- Explicit **privacy opt-in checkbox** (unchecked by default) controlling whether the entered thought is shared with Gemini for tailored affirmations.
- Choice of **1, 2, or 5-minute** session length.
- Choice of **Guided rhythm** (4s inhale / 2s hold / 4s exhale) or **Own pace** natural breathing.
- Displays the thought inside a glowing pixel-art wishing star that gradually fades over the session alongside rotating affirmations, pause/resume/stop/mute/volume controls, and ambient audio.
- Ends with a gentle particle burst and the closing line: *"The sky has room for more than your worries. So does your day."*

### 2. Play & Unwind (*Cozy Art Desk*)
Three pressure-free mini-games framed beneath an evening window and warm brass lamp:
- **Bubble Pop:** Endless pastel bubbles drifting across an HTML5 Canvas with gentle wobble, pop particles, pentatonic Web Audio chimes, and keyboard support (`Space` / `Enter` or **Pop one**). Zero score or timer.
- **Colour Your World:** Five original interactive SVG scenes (*Moonlit Cat*, *Mushroom Cottage*, *Star Jar*, *Dreamy Teacup*, *Lantern Snail*), 14-colour pastel/twilight palette, undo history, two-step reset confirmation, keyboard-focusable regions, and PNG export on a solid midnight background.
- **Doodle Away:** Freeform HTML5 Canvas studio (`960 × 500`) with **Brush**, **Pixel**, **Glow**, and **Eraser** tools, adjustable brush size, 14-colour palette, undo/redo stacks, clear button, PNG export, and mood-based drawing prompts.

### 3. Gratitude Jar (*Moonlit Shelf*)
- A pixel-art glass mason jar on a cedar windowsill beside a potted sprout, stacked journals, and a flickering beeswax candle.
- Write one short note (up to 220 characters), choose one of **6 pastel paper colours**, and watch the folded note animate into the jar with a paper-rustle and soft glass-clink sound.
- Notes are persisted **immediately** in `localStorage` (before the drop animation completes, so navigating away never loses a note) and validated on load.
- Supports clicking individual folded notes inside the jar (mouse or keyboard), **Revisit random**, **View all**, and two-step inline deletion.

### 4. Optional Mood Check-In & Ambient Sound Bar
- Six expressive pixel-art mood companions (*Tired*, *Overwhelmed*, *Anxious*, *Low*, *Calm*, *Hopeful*). Selecting a mood suggests one gentle break spot via `/api/ai/recommend` (or offline fallback), skipping redundant requests if the same mood is clicked twice.
- Global ambient sound player (*Soft Rain*, *Ocean Waves*, *Night Ambience*, *Soft Keys*, *Silence*) with mute and volume controls persisted in `localStorage`.

---

## 7. Personal User Journey

*Illustrative scenario — not a claim of completed user testing.*

- **Between lectures:** My mind feels crowded after two dense classes, so I open PAUSE. and click **Overwhelmed** in the optional check-in. It suggests a quick break in **Bubble Pop**, so I switch on **Soft Rain** and pop a few bubbles for two minutes.
- **During a late study block:** A deadline worry keeps looping while I read. I click the glowing star into **Let It Fade**, type the worry (leaving the AI worry-sharing box unchecked so it stays local), choose a **2-minute** session at my own breathing pace, and watch the star quietly dim.
- **Before closing my laptop:** I click the **Gratitude Jar** on the moonlit shelf, choose *Dusty Pink* paper, and tuck away *"Finished my outline and made good tea."* Seeing it drop into the jar gives the evening a soft ending.

---

## 8. How AI Is Used

### Runtime AI Integration

- **Provider & Model:** Google Gemini API accessed exclusively from the Express backend (`server.ts`) using `@google/genai` (`ai.interactions.create`) with model **`gemini-helium`** and `store: false` on every call.
- **Structured JSON Outputs:** All three endpoints request schema-constrained JSON responses (`response_format` with `mime_type: "application/json"`), then sanitize and length-cap every returned field before sending it to the client.
- **Intentional Limits:**
  1. `POST /api/ai/recommend` — takes only the allow-listed `mood` word and suggests one activity (`fade`, `bubbles`, `colour`, `doodle`, or `jar`) with a brief headline and one gentle sentence.
  2. `POST /api/ai/affirmations` — generates 4 short, single-sentence, non-clinical affirmations. Personal worry text is **ignored by the server** unless `allowWorryContext === true` is explicitly sent by the user checking the consent box.
  3. `POST /api/ai/doodle-prompt` — takes `mood` (and optional `previousPrompt` to avoid repetition) and returns one cozy drawing prompt plus a low-pressure tip.
- **No General Chatbot:** Keeping AI narrow prevents overwhelming conversations, keeps breaks short, and ensures the app stays strictly non-clinical.
- **Error Handling & Offline Fallbacks:** If `GEMINI_API_KEY` is missing, invalid, rate-limited, or unreachable, the server and client seamlessly return curated offline fallback text (`src/lib/fallbacks.ts`) and clearly label the UI as `"Offline suggestion"`, `"Gentle reminder"`, or `"Offline idea"` instead of `"AI-suggested spot"`, `"Tailored affirmation"`, or `"AI idea"`.

### AI-Assisted Development

This project was prototyped and iterated with **Google AI Studio Build** (generating, refining, and debugging code alongside human product direction, aesthetic references, and prompt-driven design decisions). All build checks, live API checks, code audits, and security reviews reported in Section 15 were executed directly inside the project workspace. Human review remains essential for verifying visual taste, sound comfort, real-device mobile feel, and personal reflection notes before publication.

---

## 9. Technology Stack

| Technology | Category | Purpose | Reason for Selection |
| --- | --- | --- | --- |
| **React 19** | Frontend framework | Component-based UI, state management, and interactive scenes | Clean hook-based architecture with reliable event handling |
| **TypeScript** | Programming language | Type safety across frontend components, shared types, and Express backend | Catches mismatched props, mood values, and API response shapes early |
| **Tailwind CSS v4 (`@tailwindcss/vite`)** | Styling framework | Responsive layout, utility styling, and custom twilight design tokens | Fast styling with zero separate component CSS sprawl |
| **Node.js + Express** | Backend & API | Hosts dev/prod app and proxies `/api/ai/*` requests | Keeps `GEMINI_API_KEY` strictly server-side with lightweight middleware |
| **Gemini API (`@google/genai`, `gemini-helium`)** | AI model & SDK | Optional mood recommendations, affirmations, and doodle prompts | Fast, structured JSON outputs with `store: false` stateless privacy |
| **Inline SVG** | Graphics | Handcrafted `320 × 180` pixel-art sanctuary scenes, sprites, and 5 colouring pages | Razor-sharp integer pixel rendering at any resolution with zero broken image links |
| **HTML5 Canvas** | Graphics & Animation | Bubble Pop physics/particles, Doodle Away multi-brush studio, completion stars | Smooth pointer drawing, pixel/glow brushes, undo/redo snapshots, and PNG export |
| **Web Audio API** | Audio | Procedural rain, ocean, night ambience, soft keys, chimes, pops, and paper rustle | Zero external audio files required; instant mute and volume control |
| **`localStorage`** | Persistence | Private on-device storage for Gratitude Jar notes and sound/motion preferences | Works with zero accounts or external database setup |
| **Vite 8** | Build tool | Fast dev middleware and optimized production bundle | Native React + Tailwind CSS v4 integration |
| **Lucide React** | Icons | Clean minimal UI icons (volume, undo, redo, download, back arrow) | Consistent crisp affordance icons without clutter |
| **dotenv** | Configuration | Loads `.env` environment variables on the server | Standard, safe local secret handling |
| **Git** | Version control | Source history and GitHub publishing workflow | Standard collaboration and portfolio hosting |

*Note: `autoprefixer` is present in `package.json` `devDependencies` from the initial starter template, though Tailwind CSS v4 handles vendor prefixing directly.*

---

## 10. System Architecture

```mermaid
flowchart LR
    U[Student in Browser] --> UI[React UI: Rooftop Sanctuary & 3 Rooms]
    UI --> Audio[Web Audio API Engine]
    UI --> Games[SVG Colouring & HTML5 Canvas Games]
    UI --> LS[(Browser localStorage)]
    UI -->|POST /api/ai/*| API[Express Backend: server.ts]
    API -->|Validate & sanitize| Guard{API Key Valid?}
    Guard -->|Yes, store: false| Gemini[Gemini API: gemini-helium]
    Guard -->|No / Error| Fallback[Curated Offline Fallbacks]
    Gemini --> API
    Fallback --> API
    API -->|Sanitized JSON| UI
```

### Data Flow
1. **Mood & Prompt Requests:** The browser calls `POST /api/ai/recommend`, `POST /api/ai/affirmations`, or `POST /api/ai/doodle-prompt` via `src/lib/aiClient.ts`. The browser never imports `@google/genai` and never sees `GEMINI_API_KEY`.
2. **Privacy Boundary:** Personal worry text typed in *Let It Fade* stays in React memory inside the browser unless the user explicitly checks the consent box. Even when shared, `server.ts` passes `store: false` and never logs worry text.
3. **Local Persistence:** Gratitude Jar notes (`pause_gratitude_notes_v1`) and audio/motion preferences (`pause_preferences_v1`) are read from and saved directly to `localStorage`.

---

## 11. Project Structure

```text
.
├── .env.example                 # Placeholder environment variables (safe to commit)
├── .gitignore                   # Excludes node_modules, dist, .env, logs, and server.js
├── README.md                    # Project overview, technical docs, and design report
├── bun.lock                     # Installed dependency lockfile
├── index.html                   # HTML shell, OpenGraph metadata, Google Fonts
├── metadata.json                # App name, description, and capability flag
├── package.json                 # Project scripts and dependencies
├── server.ts                    # Express server, security headers, /api/ai/*, Vite/static serving
├── tsconfig.json                # TypeScript compiler settings
├── vite.config.ts               # Vite bundler configuration
└── src/
    ├── main.tsx                 # React entry point
    ├── index.css                # Twilight design tokens, timber panels, idle animations
    ├── App.tsx                  # Sanctuary shell, header, routing, mood dock, prefs
    ├── lib/
    │   ├── types.ts             # Shared TypeScript types, moods, sound tracks, palettes
    │   ├── fallbacks.ts         # Offline curated fallback copy
    │   ├── aiClient.ts          # Browser client calling /api/ai/* endpoints
    │   └── audio.ts             # Pure Web Audio API ambient & SFX synthesizer
    └── components/
        ├── NightSkyBackdrop.tsx # Subtle fixed twilight starfield
        ├── PixelArt.tsx         # Active PixelMoodIcon sprites and GlowingStarShape
        ├── SoundPlayerBar.tsx   # Ambient sound selector, mute, and volume bar
        ├── LetItFade.tsx        # Starlight Balcony breathing & fading-star scene
        ├── PlayUnwind.tsx       # Cozy Art Desk container & wooden tab switcher
        ├── GratitudeJar.tsx     # Moonlit Shelf jar, drop animation & localStorage CRUD
        ├── world/
        │   └── SanctuaryWorld.tsx # 320×180 interactive Rooftop Conservatory scene
        └── games/
            ├── BubblePop.tsx    # Endless pastel bubble HTML5 canvas game
            ├── ColourWorld.tsx  # 5 interactive SVG scenes + undo/reset/PNG export
            └── DoodleAway.tsx   # Multi-brush HTML5 canvas studio + AI mood prompts
```

---

## 12. Getting Started

### Prerequisites
- **Node.js `v22.6` or newer** (recommended so `npm start` runs `node server.ts` natively; on Node 20, use `npx tsx server.ts` for production start)
- **npm** (bundled with Node.js)
- **Optional:** A Gemini API key from Google AI Studio (the app runs fully with built-in offline fallbacks if no key is provided)

### Step-by-Step Setup

1. **Clone the repository** *https://github.com/cyraemin/PAUSE.*:
   ```bash
   git clone <your-repo-url>
   cd <your-project-folder>
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Create your environment file:**
   - **macOS / Linux:**
     ```bash
     cp .env.example .env
     ```
   - **Windows (PowerShell):**
     ```powershell
     Copy-Item .env.example .env
     ```

4. **Obtain a Gemini API key (optional for offline mode):**
   Visit Google AI Studio, create an API key, and paste it into your local `.env` file:
   ```env
   GEMINI_API_KEY="YOUR_OWN_GEMINI_API_KEY"
   PORT="3000"
   APP_URL="http://localhost:3000"
   ```
   *(Never commit `.env` to GitHub—it is ignored by `.gitignore`.)*

5. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open `http://localhost:3000` in your browser.

6. **Type-check and build for production:**
   ```bash
   npm run lint
   npm run build
   ```

7. **Run the production build locally:**
   - **macOS / Linux:**
     ```bash
     NODE_ENV=production npm start
     ```
   - **Windows (PowerShell):**
     ```powershell
     $env:NODE_ENV="production"; npm start
     ```

---

## 13. How to Use

- **Sanctuary Overlook:** Click or tap the **Glowing Star**, **Art Desk**, or **Gratitude Jar** directly in the evening balcony scene (or use the top bar links / mobile wooden signposts). Press `Escape` from any room to return.
- **Optional Mood Check-In:** Click any mood companion below the balcony for a quick suggestion, then click **Step inside**.
- **Ambient Audio:** Pick *Soft Rain*, *Ocean Waves*, *Night Ambience*, *Soft Keys*, or *Silence* in the bottom bar. Adjust volume with the slider or mute anytime from the top-right speaker icon.
- **Let It Fade:** Optionally write a thought (leave the AI checkbox unchecked to keep it purely local), choose 1/2/5 minutes and *Guided rhythm* or *Own pace*, and click **Begin pause**. Use **Pause**, **Resume**, **Stop**, mute, or volume anytime.
- **Play & Unwind:** Switch between **Bubble Pop** (click bubbles or press `Space`/`Enter`), **Colour Your World** (select a pastel shade, click/tab regions, **Undo**, two-step **Reset**, **Save PNG**), and **Doodle Away** (switch brushes/size, **Undo**/**Redo**, **Clear**, **Save**, or **New prompt**).
- **Gratitude Jar:** Write one small note, choose a paper colour, and click **Fold & drop in jar**. Click any note inside the jar, use **Revisit random**, or open **View all** to read or delete notes (two-step inline confirmation).

---

## 14. Deployment

Because PAUSE. uses an Express backend (`server.ts`) to keep `GEMINI_API_KEY` server-side, deploy it to a **Node.js hosting platform** (such as Google Cloud Run, Render, Railway, or Fly.io) rather than a static-only host.

1. Push the repository to GitHub (confirming `.env` is excluded).
2. Connect the repository to your Node.js host with:
   - **Build command:** `npm run build`
   - **Start command:** `NODE_ENV=production npm start` *(Node 22.6+; on Node 20 use `NODE_ENV=production npx tsx server.ts`)*
3. Set server-side environment variables in your host's secrets settings:
   - `GEMINI_API_KEY` *(optional; required only for live Gemini responses)*
   - `PORT` *(set automatically by most platforms; defaults to `3000`)*
   - `APP_URL` *(optional hosted URL)*
4. After deployment, verify `GET /` loads the sanctuary and `GET /api/health` returns `{"ok":true,"aiConfigured":true}` (or `false` if running in offline fallback mode).

> **Live deployment:** [https://pause-studio-3534.ai.studio](https://pause-studio-3534.ai.studio) *(published December 25, 2026)*. API keys are stored exclusively in server-side environment secrets and never included in this repository.

---

## 15. Testing and Quality Assurance

| Area | Method | Verified Result |
| --- | --- | --- |
| **TypeScript type & unused check** | `npm run lint` (`tsc --noEmit`) + `npx tsc --noEmit --noUnusedLocals --noUnusedParameters` | Passed with 0 errors and 0 unused locals/parameters |
| **Production build** | `npm run build` (`vite build`) | Passed cleanly with zero warnings after replacing `__dirname` with `import.meta.dirname` |
| **Dependency security audit** | `bun audit` | Passed — 0 vulnerabilities found across 258 packages |
| **Live backend & Gemini API** | `curl` against `http://localhost:3000` | `GET /api/health` returned `200`, all 3 `/api/ai/*` endpoints returned live `gemini-helium` JSON responses, invalid moods normalized cleanly, `allowWorryContext: false` ignored worry text, malformed JSON returned `400`, unknown `/api/*` returned JSON `404` |
| **Production offline fallback mode** | `PORT=3098 GEMINI_API_KEY="" NODE_ENV=production node server.ts` | `GET /api/health` returned `{"ok":true,"aiConfigured":false}` and all 3 `/api/ai/*` routes returned `HTTP 200` with `"source":"fallback"` |
| **Production server (`NODE_ENV=production npm start`)** | Tested in workspace shell | Verified serving built `dist/` static assets and JSON API routes cleanly |
| **Client bundle secret scan** | `grep` across `dist/` and source | Zero API keys, `GEMINI_API_KEY` references, or `@google/genai` imports in browser bundles |
| **Offline fallback module** | Direct Node v22 import of `src/lib/fallbacks.ts` | Returned valid recommendation, 4 affirmations, and non-repeating doodle prompts |
| **Audio playback, visual feel, touch drawing, PNG export** | Code review only (*not* tested in an automated headless browser or heard via speaker) | **Manual pass recommended** on desktop and phone before final submission |

---

## 16. Privacy, Accessibility and Responsible AI

- **Local-only notes:** Gratitude Jar notes and sound/motion preferences live strictly in browser `localStorage` and are validated on load so malformed data cannot crash the app. Clearing browser storage deletes notes permanently.
- **Server-side API key protection:** `GEMINI_API_KEY` is read solely in `server.ts` from `process.env` and never bundled into frontend code or exposed in UI inputs.
- **Explicit worry consent:** Worry text in *Let It Fade* stays in the browser by default and is only sent to Gemini if the user ticks the opt-in checkbox. All Gemini calls use `store: false`.
- **Server hardening:** Response headers (`X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`), disabled `x-powered-by`, 16 KB JSON body limit, allow-listed moods, sanitized strings, clean JSON errors, and pruned in-memory rate limiting (40 req/min/IP).
- **Accessibility:** Visible golden `focus-visible` outlines, keyboard access across navigation, colouring SVG shapes, jar notes, and Bubble Pop, `aria-live` updates on breathing cues and doodle prompts, high-contrast warm text, and both OS-level (`prefers-reduced-motion`) and manual **Reduce motion** support.
- **Audio & Breathing comfort:** Audio begins only after user interaction, includes global mute and volume controls, and *Let It Fade* offers an **Own pace** breathing option without forced timing.

---

## 17. Challenges and Learning Outcomes

Use these prompts to record your own genuine reflections after building and trying PAUSE.:

- *Translating a problem into a working product:* What decisions helped keep PAUSE. simple and pressure-free?
- *Design thinking and UI/UX:* How did moving from a card layout to a cohesive rooftop scene change the mood of the app?
- *AI integration:* What worked well or surprised you about constraining Gemini to short structured JSON outputs?
- *Interactive frontend development:* What did you learn from combining inline pixel-art SVG, HTML5 Canvas, and Web Audio synthesis?
- *Debugging and testing:* Which real bug or edge case taught you the most when auditing the app?
- *Responsible AI and privacy:* Why was making worry sharing opt-in (and keeping notes in `localStorage`) important to you?
- *AI-assisted development:* Where did AI speed up prototyping, and where did your own taste and judgment matter most?

---

## 18. Known Limitations

- Gratitude Jar notes are tied to a single browser's `localStorage` (no account sync or automatic backup).
- Exported drawings and colourings download as PNG files rather than saving inside an in-app gallery.
- Ambient sounds are synthesized procedurally via the Web Audio API, keeping the bundle lightweight and offline-safe, though simpler than studio field recordings.
- In-memory rate limiting on `/api/ai/*` resets when the server restarts.
- `npm start` requires Node.js 22.6+ to run `server.ts` directly (Node 20 users should run `npx tsx server.ts`).
- Formal usability testing with university students and cross-browser/screen-reader manual audits have not yet been performed.

---

## 19. Future Improvements

- **Optional JSON export/import** for backing up or moving Gratitude Jar notes between browsers.
- **Additional cozy mini-games or SVG scenes** (for example, a rainy library window or paper-boat pond).
- **More ambient soundscapes** (soft fireplace crackle, distant library page rustle, or gentle chimes).
- **Stronger offline support** (progressive web app caching for assets and mini-games when offline).
- **Expanded accessibility options** (dyslexia-friendly font toggle, customizable breathing ratios, and full screen-reader testing).
- **Multilingual support** for everyday labels and affirmations.
- **Real student usability testing** to gather honest feedback on pacing, readability, and calm atmosphere.

---

## 20. Credits and Acknowledgements

- **Built with:** React, TypeScript, Vite, Tailwind CSS, Express, Node.js, Lucide React (`ISC` license), dotenv, and `@google/genai` (Google Gemini API).
- **Typography:** *Silkscreen* and *DM Sans* served via Google Fonts (SIL Open Font License).
- **Artwork & Audio:** All pixel-art SVG scenes, colouring illustrations, sprites, and Web Audio API soundscapes were created specifically for PAUSE. with no external stock imagery or third-party audio clips.
- **AI-Assisted Development:** Prototyped and refined with Google AI Studio Build.
- **Project Licence:** No repository licence has been explicitly selected yet. Add a `LICENSE` file (for example, MIT) if you wish to share it open-source on GitHub.
