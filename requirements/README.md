# Requirements And Architecture

## Current delivery

- Preserve the existing HavNav navigation experience.
- Keep the React/TanStack application buildable and deployable.
- Keep the legacy DOM prototype available for comparison.
- Isolate storage behind repository interfaces.
- Keep server error handling and CSRF middleware in the backend boundary.

## Planned evolution

1. Replace `database/data/mock` adapters with a persistent database adapter.
2. Expose backend services through authenticated API/server functions.
3. Move shared contracts into versioned packages if frontend and backend become separate deployables.
4. Add integration tests for route calculation, access control, directory search, and closure updates.
