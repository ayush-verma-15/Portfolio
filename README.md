# AyushOS

**My portfolio, built as a pixel-art desktop.**

[Open the live desktop](https://ayush-verma-portfolio-henna.vercel.app/) · [Browse projects](https://ayush-verma-portfolio-henna.vercel.app/portfolio/) · [Download my résumé](https://ayush-verma-portfolio-henna.vercel.app/resume.pdf)

Hi, I'm **Ayush Verma**, a Computer Science and Engineering student at GLA University, Mathura, graduating in 2027. I build full-stack web apps and explore how AI can help with everyday tasks.

I built AyushOS so you can explore my work the way you'd explore a computer. Open a project, keep my résumé beside it, or put on a track while you look around.

## Try it out

- **Projects** — Start with [RailGaadi](https://github.com/ayush-verma-15/RailGaadi), a railway information app, or browse the other project case studies.
- **Search** — Press `Ctrl + K` or `⌘ + K` to find an app or project. Use the arrow keys to choose a result and press Enter to open it.
- **Music Player** — Play an original instrumental and watch the pixel character move to the beat. Minimize the player to keep listening.
- **Notes & Whiteboard** — Jot down an idea or sketch a diagram. Notes stay in your browser on this device.

## How it works

AyushOS uses **Next.js App Router, React, TypeScript, and Tailwind CSS**. The desktop runs in the browser and needs no database or API keys.

| If you're curious about… | Start here |
| --- | --- |
| Opening, minimizing, and switching windows | [Window manager](lib/window-manager.ts) |
| How search ranks results | [Search logic](lib/search.ts) |
| How the mini player and full player stay in sync | [Music player](components/desktop/MusicPlayer.tsx) |
| Editing projects, skills, and education | [Portfolio data](data/portfolio.ts) |

## Run locally

Use Node.js 22 LTS or newer and npm.

```bash
git clone https://github.com/ayush-verma-15/Portfolio.git
cd Portfolio
npm ci
npm run dev
```

Open [localhost on port 3000](http://127.0.0.1:3000).

Run `npm test` for unit tests and `npm run typecheck` for TypeScript checks. For browser tests, install Chromium with `npx playwright install chromium`, then run `npm run test:e2e`.

---

I'm open to internships in full-stack development and backend engineering. [Connect on LinkedIn](https://www.linkedin.com/in/ayush-verma-58990928b/) · [GitHub](https://github.com/ayush-verma-15)
