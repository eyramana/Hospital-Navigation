# Backend

Server-side concerns live here:

- `server.ts`: SSR request wrapper and catastrophic error normalization
- `start.ts`: TanStack Start middleware and CSRF protection
- `error-capture.ts` and `error-page.ts`: server error handling

The current application is a TanStack Start deployment with in-memory data. API modules can be added here as persistence is introduced.
