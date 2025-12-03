# React Stress Test

A tool to stress test React rendering performance with virtualized vs non-virtualized tables.

## Features

- Generate up to 10 million rows across 10 tables
- Toggle between virtualized (react-window) and non-virtualized rendering
- Async data generation with progress bar
- Measures generation time

## Live Demo

https://jvanderberg.github.io/react-stress-test/

## Run Locally

```bash
bun install
bun run --hot server.ts
```

Open http://localhost:3000

## Build

```bash
bun run build.ts
```

Output in `dist/`

## Stack

- React 19
- Bun (bundler + dev server)
- react-window (virtualization)
