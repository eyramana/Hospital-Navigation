/**
 * Landmark and Reference analysis utilities for HAV NAV.
 * Grounded in real hospital checkpoints, departments, facilities,
 * and graph nodes across all 4 hospital floors.
 */

import { FLOORS, PX_TO_M } from "./floors";
import { NODES } from "./graph";
import { HOSPITAL_CHECKPOINTS, type HospitalCheckpoint } from "./qrRegistry";
import type { GraphNode, RouteResult, SpaceDef } from "./types";

export interface LandmarkInfo {
  id: string;
  name: string;
  type: string;
  floorId: string;
  x: number;
  y: number;
  distanceMeters: number;
  description?: string;
}

export interface CurrentLocationReference {
  currentArea: string;
  currentFloorId: string;
  nearestLandmark: LandmarkInfo | null;
  nextLandmarkAlongRoute: LandmarkInfo | null;
  nextInstruction: string | null;
  distanceToDestinationMeters: number | null;
  hasActiveRoute: boolean;
}

/**
 * Returns descriptive human-readable area name for given (x, y, floorId) coordinates.
 */
export function identifyCurrentArea(
  x: number,
  y: number,
  floorId: string
): string {
  const floor = FLOORS.find((f) => f.id === floorId);
  if (!floor) return `Floor ${floorId}`;

  // Check if position lies within any space boundary (+ 10px buffer)
  for (const space of floor.spaces) {
    if (
      x >= space.x - 10 &&
      x <= space.x + space.w + 10 &&
      y >= space.y - 10 &&
      y <= space.y + space.h + 10
    ) {
      const blockStr = space.block ? ` (Block ${space.block})` : "";
      return `${space.name}${blockStr} · Floor ${floor.name}`;
    }
  }

  // Check corridor spine or outdoor walkway
  if (floorId === "G") {
    if (y < 120) {
      return "Main Approach & Outdoor Walkway · Ground Level";
    }
  }

  return `Central Wayfinding Corridor · Floor ${floor.name}`;
}

/**
 * Finds the nearest useful landmark on the specified floor to (x, y).
 */
export function findNearestLandmark(
  x: number,
  y: number,
  floorId: string
): LandmarkInfo | null {
  // Use registered checkpoints first as they are verified wayfinding landmarks
  const floorCheckpoints = HOSPITAL_CHECKPOINTS.filter(
    (c) => c.floor === floorId
  );

  let best: LandmarkInfo | null = null;
  let minDistance = Infinity;

  for (const cp of floorCheckpoints) {
    const node = NODES.get(cp.nodeId);
    if (!node) continue;

    const dx = (node.x - x) * PX_TO_M;
    const dy = (node.y - y) * PX_TO_M;
    const dist = Math.hypot(dx, dy);

    if (dist < minDistance) {
      minDistance = dist;
      best = {
        id: cp.checkpointId,
        name: cp.name,
        type: cp.department,
        floorId,
        x: node.x,
        y: node.y,
        distanceMeters: Math.round(dist),
        description: cp.description,
      };
    }
  }

  // Fallback to floor spaces if no checkpoints matched
  if (!best) {
    const floor = FLOORS.find((f) => f.id === floorId);
    if (floor) {
      for (const space of floor.spaces) {
        const cx = space.x + space.w / 2;
        const cy = space.y + space.h / 2;
        const dx = (cx - x) * PX_TO_M;
        const dy = (cy - y) * PX_TO_M;
        const dist = Math.hypot(dx, dy);

        if (dist < minDistance) {
          minDistance = dist;
          best = {
            id: space.id,
            name: space.name,
            type: space.type,
            floorId,
            x: cx,
            y: cy,
            distanceMeters: Math.round(dist),
          };
        }
      }
    }
  }

  return best;
}

/**
 * Identifies the upcoming landmark along the active navigation route ahead of current progress.
 */
export function findNextLandmarkAlongRoute(
  route: RouteResult | null,
  currentSimIndex: number,
  currentProgressDistanceMeters: number
): LandmarkInfo | null {
  if (!route || route.nodes.length < 2) return null;

  // Search ahead in route nodes starting from next node
  const remainingNodes = route.nodes.slice(currentSimIndex + 1);

  for (let i = 0; i < remainingNodes.length; i++) {
    const node = remainingNodes[i]!;

    // A node is a useful landmark if it is a space, lift, stairs, entrance, or has an associated checkpoint
    const isLandmarkNode =
      node.type === "department" ||
      node.type === "facility" ||
      node.type === "lift" ||
      node.type === "stairs" ||
      node.type === "entrance" ||
      node.spaceId !== undefined;

    if (isLandmarkNode) {
      // Calculate remaining distance to this node along the path
      let distMeters = 0;
      for (let j = currentSimIndex; j <= currentSimIndex + i; j++) {
        if (j < route.nodes.length - 1) {
          const a = route.nodes[j]!;
          const b = route.nodes[j + 1]!;
          distMeters += Math.hypot(a.x - b.x, a.y - b.y) * PX_TO_M;
        }
      }

      return {
        id: node.id,
        name: node.name,
        type: node.type,
        floorId: node.floorId,
        x: node.x,
        y: node.y,
        distanceMeters: Math.max(1, Math.round(distMeters)),
      };
    }
  }

  // If near end of route, destination itself is the landmark
  const destNode = route.nodes[route.nodes.length - 1]!;
  const dist = Math.max(0, Math.round(route.distance - currentProgressDistanceMeters));
  return {
    id: destNode.id,
    name: destNode.name,
    type: "Destination",
    floorId: destNode.floorId,
    x: destNode.x,
    y: destNode.y,
    distanceMeters: dist,
  };
}
