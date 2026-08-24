# HavNav Tech Stack and Coding Structure

HavNav is an indoor hospital navigation, directory, and operations web application. This document explains the technologies used in the repository, how the code is organized, and how the main runtime pieces fit together.

## Product speech

### Presentation script

HavNav is a digital indoor navigation platform designed for hospitals. Its purpose is to make complex hospital buildings easier to understand and easier to move through for patients, visitors, and staff.

In a hospital, finding the correct department, room, lift, or emergency facility can be difficult, especially when the building has multiple floors and routes may change during maintenance. HavNav brings the hospital directory, interactive maps, and route planning into one application.

The user can search for a destination, view where it is located, switch between floors, and receive a route from their current location to the selected space. The application also supports operational information such as room and facility details, route closures, maintenance conditions, and role-based access. QR code support can connect a physical location in the hospital directly to its digital destination.

The navigation engine represents the hospital as a graph of connected spaces and corridors. When a user requests a route, HavNav uses the A* pathfinding algorithm to calculate an efficient path. Before returning the result, the system applies active route closures, so a blocked corridor or unavailable connection can be excluded from the route. This makes the navigation logic suitable for real hospital conditions rather than only static map demonstrations.

The frontend combines a practical directory and navigation interface with an interactive three-dimensional hospital model. The 3D model helps users understand the relationship between floors and spaces, while the floor map and navigation panel provide a clear, task-focused way to follow the route. The interface is responsive so it can be used on both desktop screens and mobile devices.

From a technical perspective, the application is built with TypeScript and React. We use TanStack Start for the full-stack application model and server rendering, TanStack Router for type-safe navigation between pages, and Vite for development and production builds. Three.js, React Three Fiber, and Drei power the interactive 3D hospital presentation. Tailwind CSS provides styling, Radix UI provides accessible interface primitives, and Lucide React supplies the icons.

The business logic is separated from the user interface. Shared TypeScript services handle navigation, directory operations, maintenance rules, QR resolution, and role-based access control. Data is accessed through repository interfaces, which currently use in-memory mock repositories for development. This boundary allows a production database and authentication provider to be introduced later without redesigning the navigation algorithms or coupling storage directly to the UI.

In summary, HavNav is not just a map. It is a structured hospital navigation and operations platform that combines reliable route calculation, live route constraints, directory information, QR entry points, and an understandable visual model of the building. The technology choices support a maintainable foundation that can grow from a working prototype into a production hospital system.

### Short version

HavNav is an indoor hospital navigation platform that helps patients, visitors, and staff find departments, rooms, facilities, and emergency locations across multiple floors. Users can search for a destination, view it on a map or interactive 3D model, and receive a route that accounts for active closures and maintenance conditions.

The product is built with TypeScript and React, using TanStack Start for the full-stack framework, TanStack Router for type-safe routing, and Vite for the build system. Three.js, React Three Fiber, and Drei provide the 3D hospital model. Tailwind CSS and Radix UI support the interface, while TanStack Query manages client-side server state. The shared navigation layer uses graph-based modelling and the A* algorithm, with repository interfaces keeping the business logic independent from the current in-memory data source.

The result is a clear and extensible foundation for safer, more accessible movement through complex hospital environments.

## Stack at a glance

| Area                   | Technology                               | Purpose                                                               |
| ---------------------- | ---------------------------------------- | --------------------------------------------------------------------- |
| Language               | TypeScript 5.8                           | Strictly typed application, domain, and server code                   |
| UI                     | React 19                                 | Component-based user interface                                        |
| Application framework  | TanStack Start                           | Full-stack React framework with server rendering and server functions |
| Routing                | TanStack Router                          | Type-safe route tree and application navigation                       |
| Build and development  | Vite 8                                   | Development server, module bundling, and production builds            |
| Server runtime/build   | Nitro                                    | Server output used by the TanStack Start build configuration          |
| Styling                | Tailwind CSS 4, `tw-animate-css`         | Utility styling and animations                                        |
| UI primitives          | Radix UI                                 | Accessible dialogs, menus, forms, navigation, and other primitives    |
| Icons                  | Lucide React                             | Interface icons                                                       |
| 3D/map presentation    | Three.js, React Three Fiber, Drei        | Interactive hospital model and 3D presentation components             |
| Client data utilities  | TanStack Query                           | Query client and server-state caching                                 |
| Forms and validation   | React Hook Form, Zod, Hookform resolvers | Form state, schemas, and validation integration                       |
| Charts and interaction | Recharts, Embla Carousel, Vaul, Sonner   | Charts, carousels, drawers, and notifications                         |
| Code quality           | ESLint, Prettier                         | Linting and formatting                                                |
| Hosting integration    | Lovable Vite/TanStack configuration      | Shared Vite/TanStack defaults and Lovable synchronization support     |
| Current data source    | In-memory mock repositories              | Development data behind repository interfaces                         |

## Repository structure

```text
.
├── frontend/
│   └── src/
│       ├── components/
│       │   ├── hospinav/       # Hospital navigation feature components
│       │   └── ui/             # Reusable Radix-based UI components
│       ├── hooks/               # Reusable React hooks
│       ├── lib/                 # Frontend utilities and feature helpers
│       ├── routes/              # Route components/pages
│       ├── router.tsx           # TanStack Router and QueryClient setup
│       ├── routeTree.gen.ts     # Generated TanStack route tree
│       └── styles.css           # Global application styles
├── backend/
│   ├── server.ts                # Server/SSR request wrapper
│   ├── start.ts                 # TanStack Start middleware and CSRF setup
│   ├── error-capture.ts         # Server error capture helpers
│   └── error-page.ts             # Server error response page
├── database/
│   ├── repositories/             # Repository contracts/interfaces
│   └── data/mock/                # In-memory hospital data and adapters
├── shared/
│   ├── ai/                       # Intent parsing types and logic
│   ├── auth/                     # RBAC policy evaluation
│   ├── navigation/               # Graph, A*, Dijkstra, and route constraints
│   ├── qr/                       # QR code resolution
│   ├── services/                 # Directory, maintenance, and navigation services
│   └── types/                    # Shared domain, navigation, QR, and AI types
├── legacy/                       # Original standalone prototype, retained for reference
├── requirements/                 # Product requirements and architecture notes
├── public/                       # Static public files
├── vite.config.ts                # Vite/TanStack Start project configuration
├── tsconfig.json                 # TypeScript compiler configuration
├── eslint.config.js              # ESLint configuration
└── package.json                  # Scripts and dependencies
```

## How the application is assembled

```mermaid
flowchart TD
    Browser[Browser] --> Routes[React route components]
    Routes --> Components[HavNav and reusable UI components]
    Routes --> Query[TanStack QueryClient]
    Query --> Services[Shared services]
    Services --> Repositories[Repository interfaces]
    Repositories --> Mock[In-memory mock repositories]
    Services --> Navigation[Graph and A* navigation]
    Browser --> Start[TanStack Start request handling]
    Start --> Middleware[Error and CSRF middleware]
    Middleware --> SSR[SSR server wrapper]
```

The frontend and backend share TypeScript domain contracts from `shared/`. Storage access is intentionally expressed through interfaces in `database/repositories/`, so a persistent database adapter can replace the mock implementation without coupling storage details to UI components or navigation algorithms.

## Frontend architecture

- `frontend/src/routes/` contains the application pages registered with TanStack Router. The generated route tree is kept in `routeTree.gen.ts`.
- `frontend/src/router.tsx` creates a router and a TanStack Query `QueryClient` for each router instance.
- `frontend/src/components/hospinav/` contains the product-specific UI, including the app shell, search, floor switching, floor maps, navigation panels, space details, and 3D model presentation.
- `frontend/src/components/ui/` contains reusable UI primitives built around Radix UI and styled for the application.
- `frontend/src/lib/` contains frontend-facing utilities and hospital feature helpers.
- The `@/*` TypeScript/Vite alias resolves to `frontend/src/*`.

## Backend and request handling

TanStack Start owns the full-stack request model. The project configuration points its server entry to `backend/server.ts`.

`backend/start.ts` installs two request middleware layers:

1. An error middleware that preserves known HTTP status errors and converts unexpected failures into a server error response.
2. CSRF middleware that protects server-function requests.

The backend currently provides server-side wrappers and error handling. It does not yet expose a production database-backed API.

## Domain and navigation layer

The `shared/` directory is deliberately framework-light so its logic can be reused from either the browser or server boundary.

- `shared/navigation/graph.ts` models the hospital navigation graph.
- `shared/navigation/astar.ts` calculates routes using A*.
- `shared/navigation/dijkstra.ts` provides an additional shortest-path implementation.
- `shared/navigation/routeConstraints.ts` contains route restrictions and options.
- `shared/services/navigationService.ts` loads and caches the graph, merges active route closures, and delegates pathfinding to the A* engine.
- `shared/services/directoryService.ts` and `maintenanceService.ts` provide domain operations for directory and maintenance workflows.
- `shared/ai/intentParser.ts` handles navigation-related intent parsing.
- `shared/qr/qrCodeResolver.ts` resolves QR-driven navigation targets.
- `shared/auth/rbac.ts` evaluates role-based access rules.
- `shared/types/` is the shared contract boundary for domain objects, navigation, AI, and QR data.

## Data and persistence status

The application currently uses mock data held in memory:

- Hospital, department, doctor, room, and facility data is defined in `database/data/mock/hospitalData.ts`.
- The navigation graph is defined in `database/data/mock/mockGraph.ts`.
- `database/data/mock/mockRepositories.ts` implements the repository interfaces for those data sets and route closures.
- Repository contracts such as `IMapRepository`, `IRoomRepository`, and `IRouteClosureRepository` define the replacement boundary for future persistence.

There is no configured SQL/NoSQL database, ORM, migration system, or external authentication provider in the current codebase.

## Configuration conventions

- The project is an ES module package (`"type": "module"`).
- TypeScript uses `moduleResolution: "Bundler"`, `noEmit: true`, strict checking, and an ES2022 target.
- Vite configuration is provided through `@lovable.dev/vite-tanstack-config`. Do not duplicate the plugins already supplied by that package.
- `vite.config.ts` supplies the frontend source directory, `@` alias, and `backend/server` server entry.
- Generated files such as `frontend/src/routeTree.gen.ts` should normally be changed by the route tooling rather than edited manually.

## Development commands

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Create a production build:

```bash
npm run build
```

Create a development-mode build:

```bash
npm run build:dev
```

Preview a production build:

```bash
npm run preview
```

Run linting:

```bash
npm run lint
```

Format the repository:

```bash
npm run format
```

## Important boundaries

- Put product UI in `frontend/src/components/` and pages in `frontend/src/routes/`.
- Put reusable business rules and contracts in `shared/`, keeping them independent of React where practical.
- Access hospital data through repository interfaces and services instead of importing mock data directly into UI components.
- Keep server-only request behavior in `backend/`.
- Treat `legacy/` as reference material unless a migration is explicitly planned.
- Keep published Git history intact because this project is synchronized with Lovable.

For the shorter project overview, see [README.md](README.md). More focused notes are available in [frontend/README.md](frontend/README.md), [backend/README.md](backend/README.md), [database/README.md](database/README.md), and [shared/README.md](shared/README.md).
