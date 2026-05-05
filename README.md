# Mission Control

A live cockpit for my AI agent.

## What this is

I'm building a small AI-run business. My agent — **Senku** — runs on [OpenClaw](https://openclaw.ai) and handles tasks across research, content, scheduling, and follow-up. **Mission Control is the dashboard I built to see and verify what the agent is actually doing,** without having to ask.

The single thing this dashboard has to answer: **did the agent do the work it said it would?** Every screen is a window into the live state of my workspace, not a separate store that drifts. No mock data anywhere.

## Why this exists

Trust gap. I was scheduling things with Senku and had no way to know if they ran. Without trust I can't delegate income work — which is the whole point of having an agent. The cockpit closes the gap.

## Screens

| Screen | What it shows |
|---|---|
| **Tasks** | Three-column kanban (backlog · in-flight · done) of tasks I assign + a live execution-log strip from the OpenClaw runtime DB |
| **Calendar** | Cron jobs read live through `openclaw cron list --json`. Fail-loud when the source is offline — never fakes schedules |
| **Projects** | Markdown files with hooked tasks/docs/memories, resolved into a sidebar on the detail view |
| **Memory** | Two-column journal: dated daily memory files on the left, rendered markdown on the right. Plus the long-term `MEMORY.md` |
| **Docs** | Browse + grep search across everything the agent has written |
| **Team** | Mission, founder, chief-of-staff, planned departments — sourced from `team.json` |
| **Visual Office** | Pixel-art office. Senku's lab pulses live: green when working, amber when there's a backlog, red when offline |

## Tech

- **Next.js 16** (App Router) · **Tailwind 4** · **shadcn/ui**
- **chokidar** for filesystem watchers — one SSE per screen, push updates when files change
- **better-sqlite3** for read-only access to the OpenClaw runtime task DB
- **react-markdown** + **remark-gfm** for rendering markdown
- Lab-themed type system: Geist Sans (body) · Geist Mono (data) · Press Start 2P + VT323 (pixel + lab-readout flavor)

## Architecture pattern

Every screen follows the same shape:

1. A **REST endpoint** reads its slice of disk (or shells out to the OpenClaw CLI)
2. An **SSE endpoint** subscribes to a chokidar watcher on the same path; emits the fresh state on every change
3. A **client component** subscribes to the stream — what's on screen is what's on disk *right now*

If a source goes offline (cron MCP unreachable, watcher dies), the UI says so loudly with a red banner and a real reason. Never lies.

## Visual style

**Senku's lab** — dark charcoal-teal canvas, electric lab-green primary, warm amber accent, chalkboard chemistry-formula backgrounds, monospace for data, pixel-art mascot.

Architectural inspiration: an OpenClaw control-UI demo I saw on YouTube — fixed sidebar with pixel mascot, dark cards with colored left-border accents, ALL-CAPS pixel section dividers, status-dot pills everywhere. I kept that skeleton and repainted it in the lab palette.

## Running locally

This dashboard is calibrated to **my** OpenClaw workspace at `~/.openclaw/workspace/`. Out of the box it will not be useful for someone else — paths assume that location, several screens shell out to the local `openclaw` CLI, and `team.json` is mine. It's a personal tool I've made public as a portfolio artifact.

If you want to look around:

```bash
npm install
npm run dev
# http://localhost:3000
```

To adapt it to another OpenClaw setup, you'd need to:

- Have OpenClaw installed and a workspace at `~/.openclaw/workspace/`
- Provide your own `team.json`
- Optionally seed `tasks/`, `projects/`, `docs/` in the workspace

## Built with

- [OpenClaw](https://openclaw.ai)
- My agent **Senku**, who collaborated on every screen of this dashboard

---

*This is a portfolio piece and the live cockpit I use every day. The business behind it is the proof; the dashboard is how I see the proof.*
