# Bhasha IME

Type Roman spellings in 23 Indic languages using 24 layouts, including both Marathi scripts. English passes through unchanged. F9 switches between English and the selected layout while Bhasha is active. Choose a different shortcut if your OS reserves F9.

| Directory | Purpose |
| --- | --- |
| [website](website) | Next.js website, documentation and writing pad |
| [desktop-app](desktop-app) | macOS input methods and pad, Linux IBus engine, Windows composer |
| [chrome-extension](chrome-extension) | Chrome MV3 extension |
| [npm](npm) | Publishable TypeScript and React library, @bhashaime/core |
| [packages/engine](packages/engine) | Shared C++17 rules, language registry and WebAssembly generator |

## Development

Use Node 22 or newer, npm, zip and a C++17 compiler. Run commands from the repository root. The website resolves the local workspace through the root lockfile.

- `npm ci` installs the workspaces.
- `npm run dev` builds the library and starts the website.
- `npm run build` builds the website and packages the extension under dist.
- `npm run build:desktop` builds the DMG, EXE and DEB on macOS with Zig 0.13 and puts them in `website/public/downloads`.
- `npm run build:mac` builds the macOS apps. See the [desktop instructions](desktop-app/README.md) for system input.
- `npm test` runs the TypeScript and native tests. macOS also replays the Gujarati passage.
- `npm run test:extension` runs the Chromium typing test after `npx playwright install chromium`.
- `npm run typecheck` and `npm run lint` check library sources.

After changing engine rules or the [layout registry](packages/engine/languages.json), run `python3 packages/engine/generate.py` with Zig 0.13 on PATH or set ZIG to its executable path. Check in the regenerated files and rebuild. Ordinary builds use the embedded WebAssembly module.

## npm releases

The repository root is private. Only [npm](npm) is published. Keep NPM_TOKEN in the ignored root .env for local publishing. Website and extension builds need no token.

1. Set a fresh version with `npm version minor --workspace ./npm --no-git-tag-version` or choose an appropriate patch or major version.
2. Run tests and `npm run pack:npm` to inspect the tarball under dist.
3. Run `npm run publish:dry-run` for an offline packaging rehearsal.
4. For an authorized release, use either `npm run publish:npm` locally or create a GitHub release with the repository secret NPM_TOKEN configured. Both target the public npm registry.

Local publishing builds the archive before loading the token. Registry credentials are scoped to the publish process. The offline dry run does not verify token permissions or version availability.
