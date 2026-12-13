# xtreak

Habit tracker and daily reflection, modelled on a paper planner: a monthly
habits × days grid and a daily page with three goals, an hourly schedule,
mood, a note and a quote of the day.

React 19 micro-frontend (Rsbuild + Module Federation) mounted in
[mfex-shell](https://github.com/tuanhuydev/mfex-shell); data lives in
[mfex-api](https://github.com/tuanhuydev/mfex-api) under `/xtreak`.

```bash
pnpm install
pnpm dev        # http://localhost:2003 (add ?mock or ?mock=seed to run without the shell)
pnpm lint && pnpm test && pnpm build
```

See [CLAUDE.md](CLAUDE.md) for architecture and the API contract.
