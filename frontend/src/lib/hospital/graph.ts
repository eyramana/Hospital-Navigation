import { CORRIDOR, CORRIDOR_XS, FLOORS, PX_TO_M } from "./floors";
import type {
  GraphEdge,
  GraphNode,
  RoutePreference,
  RouteResult,
  RouteStep,
  SpaceDef,
  Status,
  QuickActionTarget,
} from "./types";

export const RING = { x1: 30, x2: 975, yTop: 30, yBottom: 575 };

/** Sub-room rectangles rendered inside a department/ward block. */
export function roomRects(space: SpaceDef) {
  const list = space.rooms ?? [];
  if (!list.length) return [];
  const perRow = Math.min(3, list.length);
  const rowCount = Math.ceil(list.length / perRow);
  const padX = 8;
  const padTop = space.door === "bottom" ? 26 : 30;
  const padBottom = space.door === "bottom" ? 30 : 26;
  const availW = space.w - padX * 2;
  const availH = space.h - padTop - padBottom;
  const rw = (availW - (perRow - 1) * 6) / perRow;
  const rh = (availH - (rowCount - 1) * 6) / rowCount;
  return list.map((room, i) => {
    const col = i % perRow;
    const row = Math.floor(i / perRow);
    return {
      room,
      x: space.x + padX + col * (rw + 6),
      y: space.y + padTop + row * (rh + 6),
      w: rw,
      h: rh,
    };
  });
}

const dist = (a: { x: number; y: number }, b: { x: number; y: number }) =>
  Math.hypot(a.x - b.x, a.y - b.y);

const SEGMENT_LETTERS = ["A", "B", "C", "D", "E", "F", "G", "H"];

export interface CorridorSegment {
  id: string;
  name: string;
  floorId: string;
}

function buildGraph() {
  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];
  const segments: CorridorSegment[] = [];
  const push = (n: GraphNode) => {
    nodes.push(n);
    return n;
  };
  const link = (
    a: GraphNode,
    b: GraphNode,
    opts: Partial<GraphEdge> & { distance?: number } = {},
  ) => {
    edges.push({
      id: `${a.id}__${b.id}`,
      source: a.id,
      destination: b.id,
      distance: opts.distance ?? dist(a, b),
      accessible: opts.accessible ?? true,
      stairs: opts.stairs ?? false,
      type: opts.type ?? "corridor",
      connectorId: opts.connectorId,
      corridorId: opts.corridorId,
    });
  };

  for (const floor of FLOORS) {
    const f = { floorId: floor.id, level: floor.level };
    const yNorth = CORRIDOR.north.y; // 222 (spacious 3.6m corridor)
    const ySouth = CORRIDOR.south.y; // 378 (spacious 3.6m corridor)

    // 1. South corridor spine (c-${floor.id}-${i})
    const spine = CORRIDOR_XS.map((x, i) =>
      push({
        id: `c-${floor.id}-${i}`,
        name: `${floor.name} South corridor`,
        x,
        y: ySouth,
        type: "corridor",
        ...f,
      }),
    );
    for (let i = 0; i < spine.length - 1; i++) {
      const id = `${floor.id}-S${i + 1}`;
      segments.push({
        id,
        name: `South Corridor ${SEGMENT_LETTERS[i]} · ${floor.name}`,
        floorId: floor.id,
      });
    }

    // 2. North corridor spine (cn-${floor.id}-${i})
    const spineNorth = CORRIDOR_XS.map((x, i) =>
      push({
        id: `cn-${floor.id}-${i}`,
        name: `${floor.name} North corridor`,
        x,
        y: yNorth,
        type: "corridor",
        ...f,
      }),
    );
    for (let i = 0; i < spineNorth.length - 1; i++) {
      const id = `${floor.id}-SN${i + 1}`;
      segments.push({
        id,
        name: `North Corridor ${SEGMENT_LETTERS[i]} · ${floor.name}`,
        floorId: floor.id,
      });
    }

    // 3. Wide open Cross-Corridors connecting North and South spines between core rooms
    // At x = 90 (West of Stairs 1), x = 190 (between Stairs 1 & Lift A), x = 490 (between AED & Lift B),
    // at x = 690 (between Lift B & Stairs 2), and at x = 890 (East of Stairs 2 / First Aid)
    const crossIndices = [0, 1, 4, 6, 8];
    for (let cIdx = 0; cIdx < crossIndices.length; cIdx++) {
      const idx = crossIndices[cIdx]!;
      const crossId = `${floor.id}-CX${cIdx + 1}`;
      link(spineNorth[idx]!, spine[idx]!, { corridorId: crossId });
      link(spine[idx]!, spineNorth[idx]!, { corridorId: crossId });
    }

    // 4. Outer bypass ring with safe wall margins (not clipping exterior walls)
    const ring = {
      nw: push({ id: `ring-${floor.id}-nw`, name: "North bypass corridor", x: 45, y: 45, type: "corridor", ...f }),
      ne: push({ id: `ring-${floor.id}-ne`, name: "North bypass corridor", x: 960, y: 45, type: "corridor", ...f }),
      w: push({ id: `ring-${floor.id}-w`, name: "West cross corridor", x: 45, y: ySouth, type: "corridor", ...f }),
      e: push({ id: `ring-${floor.id}-e`, name: "East cross corridor", x: 960, y: ySouth, type: "corridor", ...f }),
      sw: push({ id: `ring-${floor.id}-sw`, name: "South bypass corridor", x: 45, y: 565, type: "corridor", ...f }),
      se: push({ id: `ring-${floor.id}-se`, name: "South bypass corridor", x: 960, y: 565, type: "corridor", ...f }),
    };
    const ringPairs: [GraphNode, GraphNode, string][] = [
      [ring.nw, ring.ne, `${floor.id}-RN`],
      [ring.sw, ring.se, `${floor.id}-RS`],
      [ring.nw, ring.w, `${floor.id}-RW`],
      [ring.w, ring.sw, `${floor.id}-RW`],
      [ring.ne, ring.e, `${floor.id}-RE`],
      [ring.e, ring.se, `${floor.id}-RE`],
      [ring.w, spine[0]!, `${floor.id}-RW`],
      [ring.e, spine[spine.length - 1]!, `${floor.id}-RE`],
    ];
    for (const [a, b, cid] of ringPairs) {
      link(a, b, { corridorId: cid });
      link(b, a, { corridorId: cid });
    }
    segments.push(
      { id: `${floor.id}-RN`, name: `North bypass corridor · ${floor.name}`, floorId: floor.id },
      { id: `${floor.id}-RS`, name: `South bypass corridor · ${floor.name}`, floorId: floor.id },
    );

    // 5. Indoor Spaces & Doorways
    const connectorIds = ["stairs-1", "lift-a", "ramp-1", "lift-b", "stairs-2"];

    for (const space of floor.spaces) {
      const cx = space.x + space.w / 2;
      const type: GraphNode["type"] =
        space.type === "lift"
          ? "lift"
          : space.type === "stairs"
            ? "stairs"
            : space.type === "ramp"
              ? "ramp"
              : space.type === "entrance"
                ? "entrance"
                : space.type === "exit"
                  ? "exit"
                  : space.type === "department"
                    ? "department"
                    : "facility";

      const isOutdoor = ["drop-off-zone", "accessible-parking", "car-parking-a", "car-parking-b"].includes(space.id);
      const isVerticalConnector = connectorIds.includes(space.id);

      let nodeY: number;
      if (isOutdoor) {
        nodeY = space.door === "bottom" ? space.y + space.h : space.y;
      } else if (isVerticalConnector) {
        // Vertical connector nodes sit DIRECTLY INSIDE the lift/stair/ramp enclosure (cy = 300)
        nodeY = space.y + space.h / 2;
      } else if (space.y < 200) {
        // North wing rooms: corridor-side entry sits at yNorth
        nodeY = yNorth;
      } else {
        // South wing and central band facilities (AED, etc.): corridor-side entry sits at ySouth
        nodeY = ySouth;
      }

      const node = push({
        id: `n-${floor.id}-${space.id}`,
        name: space.name,
        x: cx,
        y: nodeY,
        type,
        spaceId: space.id,
        block: space.block,
        ...f,
      });

      // For vertical connectors, connect through their door (y=340) to a doorway entry node in the South corridor (ySouth=378)
      if (isVerticalConnector) {
        let entryNode = spine.find((s) => Math.abs(s.x - cx) < 2);
        if (!entryNode) {
          entryNode = push({
            id: `entry-${floor.id}-${space.id}`,
            name: `${space.name} Corridor Entry`,
            x: cx,
            y: ySouth,
            type: "corridor",
            ...f,
          });
        }
        link(node, entryNode, { type: "door", accessible: type !== "stairs", stairs: type === "stairs" });
        link(entryNode, node, { type: "door", accessible: type !== "stairs", stairs: type === "stairs" });
      }

      for (const r of roomRects(space)) {
        const rn = push({
          id: `r-${floor.id}-${space.id}-${r.room.no}`,
          name: `${space.name} Room ${r.room.no}`,
          x: r.x + r.w / 2,
          y: r.y + r.h / 2,
          type: "room",
          spaceId: space.id,
          block: space.block,
          ...f,
        });
        link(rn, node, { type: "door" });
        link(node, rn, { type: "door" });
      }
    }

    // 6. Connect Corridor Nodes in Monotonic Sequential X Order along each Corridor Line
    // This strictly eliminates "two steps back" glitches by ensuring any travel along
    // a corridor proceeds strictly in continuous, sequential order without backtracking.

    // North corridor sequential chain (y = yNorth)
    const northNodes = nodes.filter((n) => n.floorId === floor.id && Math.abs(n.y - yNorth) < 1);
    northNodes.sort((a, b) => a.x - b.x);
    for (let k = 0; k < northNodes.length - 1; k++) {
      const a = northNodes[k]!;
      const b = northNodes[k + 1]!;
      if (a.id === b.id) continue;
      const dx = b.x - a.x;
      const d = dx < 1 ? 1 : dx;
      const segNum = Math.min(8, Math.max(1, Math.floor(a.x / 100)));
      const cid = `${floor.id}-SN${segNum}`;
      link(a, b, { corridorId: cid, type: "corridor", distance: d });
      link(b, a, { corridorId: cid, type: "corridor", distance: d });
    }

    // South corridor sequential chain (y = ySouth)
    const southNodes = nodes.filter((n) => n.floorId === floor.id && Math.abs(n.y - ySouth) < 1);
    southNodes.sort((a, b) => a.x - b.x);
    for (let k = 0; k < southNodes.length - 1; k++) {
      const a = southNodes[k]!;
      const b = southNodes[k + 1]!;
      if (a.id === b.id) continue;
      const dx = b.x - a.x;
      const d = dx < 1 ? 1 : dx;
      const segNum = Math.min(8, Math.max(1, Math.floor(a.x / 100)));
      const cid = `${floor.id}-S${segNum}`;
      link(a, b, { corridorId: cid, type: "corridor", distance: d });
      link(b, a, { corridorId: cid, type: "corridor", distance: d });
    }

    if (floor.id === "G") {
      // Outdoor pedestrian walkway nodes along the sidewalk in front of the building
      const pDropoff = push({
        id: "p-walkway-dropoff",
        name: "Main Entrance Walkway",
        x: 130,
        y: 38,
        type: "outdoorPath",
        ...f,
      });
      const pAccessible = push({
        id: "p-walkway-accessible",
        name: "Accessible Parking Walkway",
        x: 290,
        y: 38,
        type: "outdoorPath",
        ...f,
      });
      const pParkA = push({
        id: "p-walkway-park-a",
        name: "Visitor Parking Walkway",
        x: 460,
        y: 38,
        type: "outdoorPath",
        ...f,
      });
      const pParkB = push({
        id: "p-walkway-park-b",
        name: "Staff Parking Walkway",
        x: 640,
        y: 38,
        type: "outdoorPath",
        ...f,
      });

      // Link sidewalk walkway segments together
      link(pDropoff, pAccessible, { type: "corridor", accessible: true });
      link(pAccessible, pDropoff, { type: "corridor", accessible: true });
      link(pAccessible, pParkA, { type: "corridor", accessible: true });
      link(pParkA, pAccessible, { type: "corridor", accessible: true });
      link(pParkA, pParkB, { type: "corridor", accessible: true });
      link(pParkB, pParkA, { type: "corridor", accessible: true });

      // Link parking spaces to their sidewalk nodes
      const nDropOff = nodes.find((n) => n.id === "n-G-drop-off-zone");
      if (nDropOff) {
        link(nDropOff, pDropoff, { type: "door", accessible: true });
        link(pDropoff, nDropOff, { type: "door", accessible: true });
      }
      const nAccPark = nodes.find((n) => n.id === "n-G-accessible-parking");
      if (nAccPark) {
        link(nAccPark, pAccessible, { type: "door", accessible: true });
        link(pAccessible, nAccPark, { type: "door", accessible: true });
      }
      const nParkA = nodes.find((n) => n.id === "n-G-car-parking-a");
      if (nParkA) {
        link(nParkA, pParkA, { type: "door", accessible: true });
        link(pParkA, nParkA, { type: "door", accessible: true });
      }
      const nParkB = nodes.find((n) => n.id === "n-G-car-parking-b");
      if (nParkB) {
        link(nParkB, pParkB, { type: "door", accessible: true });
        link(pParkB, nParkB, { type: "door", accessible: true });
      }

      // Link sidewalk into Main Entrance canopy
      const nMainEntrance = nodes.find((n) => n.id === "n-G-main-entrance");
      if (nMainEntrance) {
        link(pDropoff, nMainEntrance, { type: "door", accessible: true });
        link(nMainEntrance, pDropoff, { type: "door", accessible: true });
      }
    }
  }

  // vertical connections
  const connectorIds = ["stairs-1", "lift-a", "ramp-1", "lift-b", "stairs-2"];
  for (const cid of connectorIds) {
    const present = FLOORS.filter((f) => f.spaces.some((s) => s.id === cid));
    for (let i = 0; i < present.length - 1; i++) {
      const a = nodes.find((n) => n.id === `n-${present[i]!.id}-${cid}`)!;
      const b = nodes.find((n) => n.id === `n-${present[i + 1]!.id}-${cid}`)!;
      const stairs = cid.startsWith("stairs");
      const isRamp = cid.startsWith("ramp");
      const opts = {
        distance: stairs ? 120 : isRamp ? 180 : 80,
        accessible: !stairs,
        stairs,
        type: "vertical" as const,
        connectorId: cid,
      };
      link(a, b, opts);
      link(b, a, opts);
    }
  }

  return { nodes, edges, segments };
}

export const GRAPH = buildGraph();
export const NODES = new Map(GRAPH.nodes.map((n) => [n.id, n]));
export const CORRIDOR_SEGMENTS = GRAPH.segments;

const ADJ = (() => {
  const map = new Map<string, GraphEdge[]>();
  for (const e of GRAPH.edges) {
    const list = map.get(e.source) ?? [];
    list.push(e);
    map.set(e.source, list);
  }
  return map;
})();

export interface RouteOptions {
  preference: RoutePreference;
  /** ids of corridor segments / connectors / spaces that are not usable */
  blocked?: Set<string>;
}

const noStairs = (p: RoutePreference) =>
  p === "wheelchair" || p === "avoid-stairs" || p === "elder";

function edgeCost(e: GraphEdge, p: RoutePreference) {
  let cost = e.distance;
  // In a healthcare / hospital environment, stairs require heavy physical exertion and are
  // strongly discouraged for outpatient visitors (especially Orthopedics, surgery, and clinic patients).
  // Elevators (lifts) are the standard preferred vertical transport across floors unless blocked.
  if (e.stairs) {
    if (p === "prefer-lifts") cost *= 5;
    else if (p === "fastest") cost *= 3.5;
    else cost *= 3;
  }
  if (e.type === "vertical" && !e.stairs) {
    cost *= 0.6; // Elevators are fast, accessible, and effortless
  }
  if (p === "elder" && e.type === "corridor") cost *= 1.05;
  return cost;
}

function edgeUsable(e: GraphEdge, o: RouteOptions) {
  if (noStairs(o.preference) && e.stairs) return false;
  if (o.preference === "wheelchair" && !e.accessible) return false;
  if (o.blocked) {
    if (e.corridorId && o.blocked.has(e.corridorId)) return false;
    if (e.connectorId && o.blocked.has(e.connectorId)) return false;
    const s = NODES.get(e.source);
    const d = NODES.get(e.destination);
    if (s?.spaceId && o.blocked.has(s.spaceId)) return false;
    if (d?.spaceId && o.blocked.has(d.spaceId)) return false;
  }
  return true;
}

function heuristic(a: GraphNode, b: GraphNode) {
  return Math.hypot(a.x - b.x, a.y - b.y) + Math.abs(a.level - b.level) * 45;
}

/** A* shortest path across the multi-floor hospital graph. */
export function findPath(startId: string, endId: string, options: RouteOptions) {
  const start = NODES.get(startId);
  const goal = NODES.get(endId);
  if (!start || !goal) return null;
  if (startId === endId) return { nodes: [start], edges: [] as GraphEdge[] };

  const open = new Set<string>([startId]);
  const cameFrom = new Map<string, { node: string; edge: GraphEdge }>();
  const g = new Map<string, number>([[startId, 0]]);
  const f = new Map<string, number>([[startId, heuristic(start, goal)]]);

  while (open.size) {
    let current = "";
    let best = Infinity;
    for (const id of open) {
      const score = f.get(id) ?? Infinity;
      if (score < best) {
        best = score;
        current = id;
      }
    }
    if (current === endId) {
      const nodesPath: GraphNode[] = [NODES.get(current)!];
      const edgesPath: GraphEdge[] = [];
      let cur = current;
      while (cameFrom.has(cur)) {
        const prev = cameFrom.get(cur)!;
        edgesPath.unshift(prev.edge);
        cur = prev.node;
        nodesPath.unshift(NODES.get(cur)!);
      }
      return { nodes: nodesPath, edges: edgesPath };
    }
    open.delete(current);
    for (const e of ADJ.get(current) ?? []) {
      if (!edgeUsable(e, options)) continue;
      const tentative = (g.get(current) ?? Infinity) + edgeCost(e, options.preference);
      if (tentative < (g.get(e.destination) ?? Infinity)) {
        cameFrom.set(e.destination, { node: current, edge: e });
        g.set(e.destination, tentative);
        f.set(e.destination, tentative + heuristic(NODES.get(e.destination)!, goal));
        open.add(e.destination);
      }
    }
  }
  return null;
}

const floorName = (id: string) => FLOORS.find((f) => f.id === id)?.name ?? id;

function buildSteps(nodes: GraphNode[], edges: GraphEdge[]): RouteStep[] {
  const steps: RouteStep[] = [];
  let straight = 0;
  let lastVec: { x: number; y: number } | null = null;
  const add = (
    text: string,
    icon: RouteStep["icon"],
    floorId: string,
    distMeters?: number,
  ) =>
    steps.push(
      distMeters !== undefined
        ? { index: steps.length + 1, text, icon, floorId, distanceMeters: distMeters }
        : { index: steps.length + 1, text, icon, floorId },
    );

  const first = nodes[0]!;
  add(`Start at ${first.name} · ${floorName(first.floorId)}`, "start", first.floorId);

  const flush = (floorId: string) => {
    if (straight > 2) {
      const distM = Math.round(straight * PX_TO_M);
      add(`Walk straight for ${distM} m`, "straight", floorId, distM);
    }
    straight = 0;
  };

  for (let i = 0; i < edges.length; i++) {
    const e = edges[i]!;
    const a = nodes[i]!;
    const b = nodes[i + 1]!;
    if (e.type === "vertical") {
      flush(a.floorId);
      lastVec = null;
      const label = e.stairs ? `Take ${a.name}` : `Take ${a.name}`;
      add(`${label} to ${floorName(b.floorId)}`, e.stairs ? "stairs" : "lift", a.floorId);
      continue;
    }
    const vec = { x: b.x - a.x, y: b.y - a.y };
    const len = Math.hypot(vec.x, vec.y);
    if (len < 1) continue;
    if (lastVec) {
      const cross = lastVec.x * vec.y - lastVec.y * vec.x;
      const dot = lastVec.x * vec.x + lastVec.y * vec.y;
      const angle = Math.atan2(cross, dot) * (180 / Math.PI);
      if (Math.abs(angle) > 30) {
        flush(a.floorId);
        add(angle > 0 ? "Turn right" : "Turn left", angle > 0 ? "right" : "left", a.floorId);
      }
    }
    straight += len;
    lastVec = vec;
  }
  const last = nodes[nodes.length - 1]!;
  flush(last.floorId);
  add(`Arrive at ${last.name} · ${floorName(last.floorId)}`, "flag", last.floorId);
  return steps;
}

export function computeRoute(
  startId: string,
  endId: string,
  options: RouteOptions,
): RouteResult | null {
  const path = findPath(startId, endId, options);
  if (!path) return null;
  const px = path.edges.reduce((sum, e) => sum + e.distance, 0);
  const meters = Math.round(px * PX_TO_M);
  const stairsCount = path.edges.filter((e) => e.stairs).length;
  const liftCount = path.edges.filter((e) => e.type === "vertical" && !e.stairs).length;
  const verticalCount = stairsCount + liftCount;
  const minutes = Math.max(1, Math.round(meters / 65 + verticalCount * 0.8));
  const stepCount = Math.round(meters / 0.75);

  const floors: string[] = [];
  for (const n of path.nodes) if (floors[floors.length - 1] !== n.floorId) floors.push(n.floorId);
  const floorsToChange = Math.max(0, floors.length - 1);

  return {
    nodes: path.nodes,
    edges: path.edges,
    distance: meters,
    minutes,
    stepCount,
    floorsToChange,
    stairsCount,
    liftCount,
    steps: buildSteps(path.nodes, path.edges),
    floors,
    accessible: path.edges.every((e) => !e.stairs && e.accessible),
  };
}

export function findNearestQuickTarget(
  startId: string,
  targetType: QuickActionTarget,
  options: RouteOptions,
): { node: GraphNode; route: RouteResult } | null {
  const candidates = GRAPH.nodes.filter((node) => {
    if (!node.spaceId) return false;
    const space = FLOORS.find((f) => f.id === node.floorId)?.spaces.find((s) => s.id === node.spaceId);
    if (!space) return false;
    if (targetType === "pharmacy") return space.type === "pharmacy" || space.name.includes("Pharmacy");
    if (targetType === "washroom") return space.type === "toilet" || space.name.includes("Restrooms");
    if (targetType === "exit") return space.type === "exit" || space.name.includes("Exit");
    if (targetType === "helpdesk") return space.name.includes("Help Desk") || space.type === "reception";
    if (targetType === "entrance") return space.type === "entrance" || space.id === "main-entrance";
    if (targetType === "parking") return space.type === "parking";
    if (targetType === "accessibleParking") return space.type === "accessibleParking" || space.id === "accessible-parking";
    if (targetType === "emergency") return space.type === "emergency" || space.id === "emergency-dept";
    return false;
  });

  let bestRoute: RouteResult | null = null;
  let bestNode: GraphNode | null = null;

  for (const candidate of candidates) {
    const route = computeRoute(startId, candidate.id, options);
    if (route) {
      if (!bestRoute || route.distance < bestRoute.distance) {
        bestRoute = route;
        bestNode = candidate;
      }
    }
  }

  if (bestNode && bestRoute) {
    return { node: bestNode, route: bestRoute };
  }
  return null;
}

export function nodeForSpace(floorId: string, spaceId: string) {
  return NODES.get(`n-${floorId}-${spaceId}`);
}

export const statusLabel: Record<Status, string> = {
  open: "Open",
  closed: "Closed",
  maintenance: "Under maintenance",
  restricted: "Restricted",
};

