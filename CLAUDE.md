# pet-park

A 3D multiplayer web game where each visitor spawns as a random pet on a shared map and can walk/jump around. Inspired by OpenAI's Codex Pet site.

## v1 Scope (current)
- Up to 20 concurrent players per room
- Random pet assigned on join
- Random spawn position on the map
- Movement: WASD walk, Space jump, mouse for camera
- No chat, no minigames, no persistence, no auth

Anything beyond this list is v2+ and should not be implemented yet without an explicit go-ahead.

## Tech Stack

**Monorepo** (pnpm workspaces)
- `apps/web` — Vite + React + TypeScript + React Three Fiber (R3F)
- `apps/server` — Node.js + Colyseus + TypeScript
- `packages/shared` — shared types: room state schema, message types, constants

**Frontend**
- `@react-three/fiber`, `@react-three/drei`, `three`
- `colyseus.js` (client SDK)
- `zustand` for small client state (no Redux)

**Backend**
- `colyseus` — authoritative game server, ~20Hz tick rate
- TypeScript strict mode

**Assets**
- Pet models: prefer `.glb` exports from Codex Pet if obtainable
- Fallback: [Quaternius](https://quaternius.com/) CC0 pet pack
- GLTF must include `Idle`, `Walk`, `Jump` animations

**Hosting**
- Frontend → Vercel
- Game server → Fly.io (or Railway). **Not Vercel** — it does not support persistent WebSocket connections suitable for a game server.

## Architecture Principles

1. **Authoritative server.** Server holds the canonical state; clients send input, never positions. This is non-negotiable even though v1 has no anti-cheat — it keeps the model honest as features grow.
2. **State sync via Colyseus schema.** Diff-replicates to clients automatically. Don't roll your own WebSocket protocol.
3. **Client interpolation.** Render remote players interpolated between snapshots — never snap to latest position.
4. **Shared types.** Anything crossing the wire (room state, messages) lives in `packages/shared`. Never duplicate types between client and server.

## Roadmap

1. Monorepo skeleton + tooling (pnpm, tsconfig, biome/eslint, prettier)
2. R3F scene: ground, sky, lighting, one pet model loaded from `.glb`, camera follow
3. Local-only movement: WASD walk, Space jump, animation switching
4. Colyseus room: `Map<sessionId, {x, y, z, rotY, anim}>`
5. Multi-client sync + interpolation, name tag overlays
6. Random spawn position from a server-side spawn-area definition
7. Deploy: Vercel (web) + Fly.io (server)

Each step should ship as a small PR with a working demo.

## Conventions

- TypeScript strict mode everywhere
- Prefer named exports
- No premature optimization for 20 players — write the obvious code first
- Server tick rate: 20Hz unless profiling says otherwise
- Player input is sent as discrete commands (e.g. `{ moveX, moveZ, jump }`), not absolute positions

## User context

- Owner is new to web game development (background in web design).
- Communicate technical concepts in Vietnamese with English term-of-art kept in English.
- When proposing changes, lead with the recommendation and one main tradeoff so it's easy to redirect.
