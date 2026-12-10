# Contributing to WorkLedger

Thank you for your interest in contributing to WorkLedger!

## Before You Start

WorkLedger follows a documentation-first workflow. Please read [PROJECT_INDEX.md](./PROJECT_INDEX.md) and the relevant specification documents under `docs/` before proposing architectural or feature changes.

## Local Development

1. Copy `.env.example` to `.env.local` (and `server/.env.example` to `server/.env` if running the backend).
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```

## Verification Checklist

Before opening a pull request, ensure all checks pass locally:

```bash
npm run lint    # ESLint checks
npm test        # Vitest unit test suite
npm run build   # TypeScript type-check and Vite production build
```

If you modified `server/`, also verify:

```bash
cd server && npm run build
```

## Pull Request Guidelines

- Keep pull requests focused on a single feature, bugfix, or refactor.
- Include unit tests for any new domain logic, service methods, or bug fixes.
- Ensure CI passes on all checks.
