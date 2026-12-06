# A.R.C. / JARVIS System Monitor (Frontend)

A high-performance, cross-platform desktop Task Manager frontend inspired by the **Stark Industries JARVIS Telemetry HUD**. Built specifically for Linux and Windows operating environments with a modern **card-based interface** (strictly zero traditional data tables for primary lists).

---

## Visual Identity: JARVIS Telemetry HUD
- **Canvas & Card Surfaces:**
  - `#070B12` deep obsidian canvas
  - `#0D1420` telemetry HUD cards
  - `#121C2D` elevated and hover panels
  - `1px solid rgba(56, 189, 248, 0.22)` cyan-tinted hairline borders
  - Tactical corner brackets and subtle holographic grids
- **Tactical Status Spectrum:**
  - Electric Cyan (`#00E5FF` / `#38BDF8`): Primary HUD telemetry accent
  - Emerald (`#10B981`): Healthy, running, and active states
  - Amber (`#F59E0B`): Moderate load, warnings, and suspended states
  - Crimson (`#EF4444`): High load, critical errors, and terminated states
- **Jitter-Free Typography:**
  - Modern sans-serif headings (`Rajdhani` and `Inter`) paired with `tabular-nums` monospace (`JetBrains Mono`) for PIDs, CPU %, memory (MB/GB), speeds (B/s, KB/s, MB/s), and real-time graph readouts to prevent layout shifts during live streaming telemetry.
- **Synthesized Web Audio Feedback:**
  - Built-in tactile audio synthesizer using pure Web Audio API (sine/triangle chirps, warnings, and clicks) with a one-click mute/unmute toggle in the top HUD bar.

---

## 2-Level Navigation & Layout
1. **Level 1: Main Dashboard (Command Matrix):**
   - Displays all **7 section cards** in a responsive card grid with live summary telemetry metrics:
     - **Processes:** Running apps & background workers count, aggregate CPU load, peak consumer
     - **Performance:** Live overall CPU, RAM, Disk, Network, GPU summary readouts
     - **App History:** Tracked apps & accumulated usage window summary
     - **Startup Apps:** Enabled vs. total startup items & high impact count
     - **Users:** Active user sessions & total user memory footprint
     - **Details:** Low-level technical process inspection entry & architecture counts
     - **Services:** Active/running vs. total system services summary
   - Top HUD bar features quick return to Dashboard (`Esc`), contextual search filter (`/`), telemetry pause/resume, audio synthesizer toggle, keyboard shortcuts guide (`?`), simulation mode preview, and global shortcut preferences modal.

2. **Level 2: Dedicated Section Screens:**
   - **Processes Section:** Individual process cards displaying process icon (with fallback icons), name, PID, status, CPU %, RAM (MB/GB), Disk I/O, Network speeds, GPU load & engine, power usage level & trend, start time, and user. Full search, sorting (CPU, RAM, Disk, Net, GPU, Name, PID), and status filtering. Clicking any card opens a deep-inspection drawer with priority control and "End Task".
   - **Performance Section:** Graphical cards for CPU, Memory, Disk, Network, and GPU with live auto-updating SVG line charts with glowing gradients, min/max corner indicators, and time intervals. Clicking any resource provides a deep dive into core counts, caches, bus speeds, uptime, VRAM, and thermal readouts.
   - **App History Section:** Cards showing app name, icon, accumulated CPU execution time, cumulative network bandwidth, metered data, and sorting controls.
   - **Startup Apps Section:** Boot launch cards showing name, publisher, startup impact (High, Medium, Low), command line, and an interactive Enable/Disable toggle.
   - **Users Section:** User session cards showing avatar, username, session status, process count, CPU, and memory consumption. Selecting a user card reveals an interactive drill-down of processes associated with that specific account.
   - **Details Section:** Technical descriptor cards with parent PID, executable path, priority, 64-bit / 32-bit architecture, and End Task actions.
   - **Services Section:** System daemon cards with status, startup type, description, and an accessible **3-dot contextual menu** (Start, Stop, Restart, Properties). Selecting **Properties** expands an inline dedicated panel inside the layout (no popup dialogs) with dependency trees, executable paths, and startup type switches.

---

## Configurable Global System Shortcut
Located in the **Settings** modal (accessible via gear icon or `S` key):
- Interactive hotkey recorder (e.g. `Ctrl + Alt + T` or `Super + Shift + M`).
- **Resilient Validation & OS Conflict Detection:**
  - **Windows Reserved Hotkey Guard:** Warns against and blocks intercepting `Ctrl + Shift + Esc` (hard-reserved by Windows Win32 for the OS Task Manager).
  - **OS Conflict Detection:** Detects conflicts with OS desktop locks (e.g. `Win + L` / `Super + L`) or kernel SAS (`Ctrl + Alt + Del`).
  - **Platform Profiles (Windows & Linux):** Toggle between Windows 10/11 and Linux (Wayland / X11) with platform-specific security notes (such as Wayland XDG Desktop Portal requirements).

---

## Data Resilience & Simulation Modes
The application models structured telemetry matching the `ProcessDto` contract and handles `null` or missing values with an **"Unavailable" / "N/A"** indicator instead of hiding the card:
- Switch simulation modes dynamically from the top HUD bar dropdown:
  - **Normal Live:** Real-time fluctuations and sliding line charts
  - **Loading Skeletons:** Preview full skeleton shimmer cards
  - **Empty State:** Preview tactical empty view with filter reset
  - **Missing Metrics (N/A):** Forces optional metrics to `null` to verify robust "Unavailable" indicators
  - **Severed Link (Error):** Simulates a daemon communication failure with an IPC reconnect button

---

## Keyboard Navigation Quick Reference
- `1` : Main Dashboard
- `2` : Processes View
- `3` : Performance Subsystems
- `4` : Application History
- `5` : Startup Boot Apps
- `6` : User Sessions
- `7` : System Services
- `8` : Details Inspector
- `Esc` : Return to Dashboard / Close Drawers / Deselect
- `/` : Focus Search Input
- `?` : Toggle Keyboard Shortcuts Guide
- `Tab` / `Shift+Tab` : Navigate card and button focus outlines
- `Enter` / `Space` : Open card inspection / trigger action

---

## Build & Run Instructions
```bash
# Install dependencies
npm install

# Run Vite development server
npm run dev

# Run TypeScript type-check and production build
npm run build
```
