# pet-park

A 3D multiplayer web playground where each visitor spawns as a random pet on a shared map and can wander, jump, and bump into other players.

> **Status:** Pre-alpha. Under active construction.

Inspired by OpenAI's Codex Pet — built to be free, open source, and shareable with a single link.

## Stack

- **Frontend:** Vite + React + React Three Fiber + TypeScript
- **Game server:** Node.js + Colyseus
- **Hosting:** Vercel (web) + Fly.io (game server)

## Project layout

```
pet-park/
├── apps/
│   ├── web/        # R3F client
│   └── server/     # Colyseus game server
└── packages/
    └── shared/     # Types & constants shared by client and server
```

## Development

Setup is pending — see `CLAUDE.md` for the planned roadmap.

## License

MIT — see [LICENSE](./LICENSE).
