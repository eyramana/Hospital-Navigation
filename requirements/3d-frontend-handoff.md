# HavNav 3D Frontend Handoff

This document defines the complete frontend surface of the current hospital 3D model. Enhance the renderer or replace its geometry while preserving the integration contract below.

## Current entry point

The model is mounted from `frontend/src/routes/index.tsx`:

```tsx
<Hospital3DModel className="h-[52vh] w-full lg:h-[68vh]" />
```

The view is selected by the page-level `viewMode` state. The model receives only an optional CSS class:

```ts
export function Hospital3DModel({ className }: { className?: string })
```

## Files that make up the 3D frontend

### Renderer

- `frontend/src/components/hospinav/Hospital3DModel.tsx`
- Creates the React Three Fiber `Canvas`.
- Renders floor slabs, corridor bands, space blocks, room blocks, route lines, and the simulated navigation marker.
- Provides orbit controls and reset-view control.
- Reads selection, floor, route, closure, and simulation state from `useHospinav()`.

### Layout geometry

- `frontend/src/lib/hospital/floors.ts`
- Defines the 1000 x 600 logical floor canvas.
- Defines all four floors and every `SpaceDef` rectangle.
- Defines corridor position, floor levels, vertical connectors, room numbers, and block assignments.

### Room geometry and route nodes

- `frontend/src/lib/hospital/graph.ts`
- `roomRects(space)` converts room numbers inside a space into sub-rectangles.
- `RING`, corridor nodes, route edges, vertical connections, and A* route calculation are defined here.
- The 3D model uses the route node coordinates to draw the navigation line and walker.

### Interaction state

- `frontend/src/lib/hospital/store.tsx`
- Provides `useHospinav()` through `HospinavProvider`.
- Supplies `activeFloorId`, `route`, `simIndex`, `selectedSpaceId`, `selectSpace`, and `closures` to the renderer.
- Also controls route recalculation, floor following, and navigation simulation.

### Shared types

- `frontend/src/lib/hospital/types.ts`
- `SpaceDef` is the main layout input type.
- `SpaceType` controls the semantic category and default 3D color.
- `GraphNode` and `RouteResult` supply navigation geometry.

### Host page and styling

- `frontend/src/routes/index.tsx` mounts the model and provides the 3D/2D switch.
- `frontend/src/styles.css` makes the canvas fill its wrapper through `.hospital-3d-model canvas`.
- `package.json` provides `three`, `@react-three/fiber`, `@react-three/drei`, `three-stdlib`, and their TypeScript types.

## Renderer data contract

The current scene expects these values:

```ts
type RendererState = {
  activeFloorId: string;
  route: RouteResult | null;
  simIndex: number;
  selectedSpaceId: string | null;
  selectSpace: (id: string | null) => void;
  closures: Record<string, Status>;
};
```

The model translates 2D layout coordinates into Three.js coordinates as follows:

```ts
const SCALE = 0.01;
const modelX = (x: number) => (x - CANVAS.w / 2) * SCALE;
const modelZ = (y: number) => (y - CANVAS.h / 2) * SCALE;
const floorY = (level: number) => (level - 1.5) * 1.45;
```

This means the existing layout remains the source of truth. A new renderer can preserve the same `SpaceDef` and `GraphNode` coordinates while changing the visual style, materials, camera, labels, lighting, or level presentation.

## Current scene layers

1. Scene background and lights.
2. One slab mesh for each floor.
3. One corridor mesh for each floor.
4. One `SpaceBlock` mesh for every space on every floor.
5. Smaller room meshes generated from `roomRects(space)`.
6. A yellow route line from `route.nodes`.
7. A glowing walker sphere at the current `simIndex` node.
8. A ground grid and HTML overlay labels.

## Safe enhancement boundary

You can replace or extend `HospitalScene`, `SpaceBlock`, and the camera settings without changing navigation. Preserve these behaviors when reconnecting:

- Clicking a space calls `selectSpace(space.id)`.
- Closed or restricted spaces reduce opacity.
- Only the active floor is selectable.
- Route points use `route.nodes` coordinates and their floor levels.
- The walker uses `simIndex` and follows the route across floors.
- `OrbitControls` remains available through the reset button, or the replacement camera exposes an equivalent reset action.
- The public export remains `Hospital3DModel` unless the host route is updated.

## Reconnection procedure

1. Develop the enhanced renderer against the existing `SpaceDef`, `GraphNode`, and `RouteResult` types.
2. Keep the component at `frontend/src/components/hospinav/Hospital3DModel.tsx`, or export the same component from a replacement file.
3. Run `npm run lint` and `npm run build`.
4. Replace the current renderer only after the enhanced component renders all floors without runtime errors.
5. Verify selection, floor switching, route display, route simulation, closures, and reset camera behavior.

## What is not included yet

The current model has no imported CAD/BIM asset, measured wall geometry, real doors, windows, furniture, medical equipment meshes, textures, or physically verified dimensions. Those can be added later without changing the navigation state contract, provided each visual object can still be associated with a `spaceId` or `nodeId` where interaction is required.