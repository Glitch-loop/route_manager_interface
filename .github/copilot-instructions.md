# Project context

This is a Next.js application written in Typescript and React.

This project is part of a project called Twister being the manager
dashborad.

## Structure

- `src/app/`: pages and feature-specific components.
- `src/shared/`: shared components, DTOs, hooks, and utilities.
- `src/core/`: domain entities and repository interfaces.
- `src/infrastructure/`: data sources and repository implementations.

### Features and routing
- Feature routes live under `src/app/<feature>/page.tsx`.
- Keep feature-specific components near their page.
- The root `src/app/layout.tsx` provides the shared layout and
  renders the current page through `children`.

## Guidelines
- Check for existing shared components and utilities before creating new ones.
- Follow the existing patterns in the relevant feature.
- Preserve the existing Spanish user-facing language.
- Run relevant checks and report their results.

## Code style
- Prefer existing TypeScript types and shared utilities.
- Keep React components focused and readable.
- The project uses cammel case for naming the variables: cammelCase.
- The project uses snake case for naming folders: snake_case. 
- Always use static importing; `@/src/...`

## Data source
- Backend link: `https://api.perezgo.com`
  - Also, documentation of the backend: `https://api.perezgo.com/docs#/`