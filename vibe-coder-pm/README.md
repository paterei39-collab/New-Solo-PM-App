# Vibe Coder PM

A production-grade, desktop-first project management application built for high-performance execution.

## Tech Stack
- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: TailwindCSS v4 + shadcn/ui
- **State Management**: Zustand
- **Persistence**: Dexie (IndexedDB) - Local Only
- **Drag & Drop**: dnd-kit

## Features
- **Project Organization**: Create unlimited projects.
- **Kanban Board**: Drag and drop tasks with "To Do", "In Progress", "Complete" statuses.
- **Subtasks**: Track progress with nested subtasks. Auto-completes when parent is done.
- **Vibe UI**: Clean, human-centric interface with Light/Dark/System modes.
- **Markdown Notes**: Per-project scratchpad.
- **Data Ownership**: Full Import/Export JSON support.

## Getting Started

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Run Development Server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

## Keyboard Shortcuts

| Key | Action |
| --- | --- |
| `N` | Create New Task |
| `Cmd/Ctrl + B` | Toggle Left Panel |
| `Cmd/Ctrl + J` | Toggle Right Panel |
| `Esc` | Close Modals / Settings |
| `/` | Focus Search (Coming Soon) |

## Future: Wrapping with Capacitor
To convert this web app into a native desktop/mobile app:

1. **Install Capacitor**
   ```bash
   npm install @capacitor/core @capacitor/cli
   npx cap init
   ```

2. **Configure Next.js for Static Export**
   Update `next.config.ts`:
   ```typescript
   const nextConfig = {
     output: 'export',
     images: { unoptimized: true }
   };
   export default nextConfig;
   ```

3. **Build and Sync**
   ```bash
   npm run build
   npx cap add android
   npx cap add ios
   npx cap sync
   ```

4. **Electron (Desktop)**
   For desktop native feel, consider wrapping with Electron or Tauri instead of Capacitor if mobile isn't the priority. Capacitor supports Electron via community plugins.
