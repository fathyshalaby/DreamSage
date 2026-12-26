# Contributing to DreamSage

Thanks for helping. DreamSage is a local-first dream and daytime journal. Patterns must stay grounded in the user's own logged nights.

## Setup

```
npm install
npm run dev
```

The app opens at [http://localhost:8081](http://localhost:8081). No Supabase keys are required.

## Checks

```
npm test
npm run typecheck
npm run lint
npm run build
```

## Guidelines

- Keep local mode working with no environment variables.
- Do not invent clinical claims. Pattern copy should describe counts, frequencies, and uncertainty.
- Prefer small, tested changes to the correlation engine in `mobile/src/lib/patterns.ts`.
- Native iPhone and Android builds go through Expo. Do not commit generated `ios/` or `android/` folders.
- Open a pull request with a short summary of the user-facing change and the checks you ran.
