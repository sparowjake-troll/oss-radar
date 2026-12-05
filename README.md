# OSS Radar

A searchable map of about 2,400 open-source repos (AI agents, voice, vision, frontend, infra) that tells you what it takes to use each one, not only how popular it is.

For every repo:

- **Licence, in plain words.** Can you use it commercially, host it for others, or sell a closed version?
- **Hardware.** Recommended RAM and GPU memory, and whether it runs on a laptop.
- **Setup difficulty.** Trivial to Expert, with a rough setup time.
- **Health.** Active, maintained, slowing, stale or archived, based on the last push.

Live: https://oss-radar.agents-demo.workers.dev

## Run it

```
npm install
npm run dev
```

The data is a single static file, `public/repos.json`, packed as `{cols, rows}`. It is refreshed from the GitHub API every 6 hours.

## Stack

Vite, React 19, TypeScript, Tailwind CSS v4, lucide icons. There is no backend. Filtering runs in the browser.

## Notes

The licence readings are a guide, not legal advice. Always read the repo's LICENSE file before you ship.

MIT licensed.
