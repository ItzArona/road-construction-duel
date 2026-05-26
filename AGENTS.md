# Repository Guidelines

## Project Structure & Module Organization

This is a Vite + React 18 single-page app for the road-building simulation. Source code lives in `src/`:

- `src/components/`: UI panels and reusable display components, with matching `.css` files nearby.
- `src/hooks/`: orchestration hooks such as `useRoadBuilder.js`.
- `src/context/`: global React Context and reducer state.
- `src/services/`: LLM calls, random movement, history, and path calculation logic.
- `src/utils/`: prompt generation, validation, and collision helpers.
- `src/styles/`: shared global styling.

Entry points are `index.html`, `src/main.jsx`, and `src/App.jsx`. Production output is written to `dist/` and should not be committed.

## Build, Test, and Development Commands

- `npm install`: install dependencies from `package-lock.json`.
- `npm run dev`: start the Vite dev server, normally at `http://localhost:5173`.
- `npm run build`: create the production bundle in `dist/`.
- `npm run preview`: serve the production build locally for verification.

There is no test script configured yet. Run `npm run build` before submitting changes.

## Coding Style & Naming Conventions

Use ES modules, React functional components, and hooks. Follow the existing style: 2-space indentation, single quotes for imports/strings, and semicolons in application code. Name React components in `PascalCase` (`PathCanvas.jsx`), hooks with `use` prefixes (`useRoadBuilder.js`), and service/util functions in `camelCase`.

Keep domain logic in `services/` or `utils/`; keep components focused on rendering and user interaction. Preserve the current industrial blueprint visual language when changing CSS.

## Testing Guidelines

No automated testing framework is currently installed. For logic-heavy changes, add tests with a project-appropriate setup such as Vitest and React Testing Library, then add a matching `npm test` script. Prefer colocated names like `pathCalculator.test.js` or `ComponentName.test.jsx`.

At minimum, manually verify random mode, LLM settings validation, canvas rendering, history saving/loading, and run `npm run build`.

## Commit & Pull Request Guidelines

Recent commits use Conventional Commit prefixes, often with Chinese descriptions, for example `fix: 添加Error Boundary和请求超时控制`, `docs: 添加隐私保护说明`, and `chore: 添加MIT许可证`. Continue using concise prefixes such as `fix:`, `feat:`, `docs:`, and `chore:`.

Pull requests should include a short summary, linked issue if applicable, screenshots or recordings for UI/canvas changes, and the commands used for verification. Note any changes to localStorage keys or API configuration behavior.

## Security & Configuration Tips

Never commit API keys, `.env*` files, logs, `node_modules/`, or `.claude/`. LLM API settings are intended to stay in browser `localStorage`; do not move secrets into source files or shared defaults.
