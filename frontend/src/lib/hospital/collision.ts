import { FLOORS, CORRIDOR, CANVAS } from "./floors";
import { RING } from "./graph";
import type { SpaceDef } from "./types";

export interface ColliderBox {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  type: "wall" | "furniture" | "exterior";
  label?: string;
}

const SCALE = 0.048;
export const modelX = (x: number) => (x - CANVAS.w / 2) * SCALE;
export const modelZ = (y: number) => (y - CANVAS.h / 2) * SCALE;

const WALL_THICKNESS = 0.16;
export const AVATAR_RADIUS = 0.28;

/**
 * Builds the static wall & boundary colliders for a given floor.
 * Note: Doorways are intentionally excluded from colliders so doorways remain 100% walkable!
 */
export function buildFloorWallColliders(floorId: string): ColliderBox[] {
  const colliders: ColliderBox[] = [];
  const floor = FLOORS.find((f) => f.id === floorId) ?? FLOORS[0]!;

  const ringMinX = modelX(RING.x1);
  const ringMaxX = modelX(RING.x2);
  const ringMinZ = modelZ(RING.yTop);
  const ringMaxZ = modelZ(RING.yBottom);

  // 1. Exterior Boundary Walls (with main entrance & ambulance entrance gaps on Ground floor)
  const isGround = floor.id === "G";
  const mainEntranceLeft = modelX(60);
  const mainEntranceRight = modelX(200);
  const ambEntranceLeft = modelX(250);
  const ambEntranceRight = modelX(370);

  // North exterior wall
  if (isGround) {
    // Leave gap for Main Entrance
    if (ringMinX < mainEntranceLeft) {
      colliders.push({
        id: `ext-north-1-${floor.id}`,
        minX: ringMinX,
        maxX: mainEntranceLeft,
        minZ: ringMinZ - WALL_THICKNESS / 2,
        maxZ: ringMinZ + WALL_THICKNESS / 2,
        type: "exterior",
        label: "North Exterior Wall Left",
      });
    }
    if (mainEntranceRight < ringMaxX) {
      colliders.push({
        id: `ext-north-2-${floor.id}`,
        minX: mainEntranceRight,
        maxX: ringMaxX,
        minZ: ringMinZ - WALL_THICKNESS / 2,
        maxZ: ringMinZ + WALL_THICKNESS / 2,
        type: "exterior",
        label: "North Exterior Wall Right",
      });
    }
  } else {
    colliders.push({
      id: `ext-north-${floor.id}`,
      minX: ringMinX,
      maxX: ringMaxX,
      minZ: ringMinZ - WALL_THICKNESS / 2,
      maxZ: ringMinZ + WALL_THICKNESS / 2,
      type: "exterior",
      label: "North Exterior Wall",
    });
  }

  // South exterior wall
  if (isGround) {
    // Leave gap for Ambulance Entrance
    if (ringMinX < ambEntranceLeft) {
      colliders.push({
        id: `ext-south-1-${floor.id}`,
        minX: ringMinX,
        maxX: ambEntranceLeft,
        minZ: ringMaxZ - WALL_THICKNESS / 2,
        maxZ: ringMaxZ + WALL_THICKNESS / 2,
        type: "exterior",
        label: "South Exterior Wall Left",
      });
    }
    if (ambEntranceRight < ringMaxX) {
      colliders.push({
        id: `ext-south-2-${floor.id}`,
        minX: ambEntranceRight,
        maxX: ringMaxX,
        minZ: ringMaxZ - WALL_THICKNESS / 2,
        maxZ: ringMaxZ + WALL_THICKNESS / 2,
        type: "exterior",
        label: "South Exterior Wall Right",
      });
    }
  } else {
    colliders.push({
      id: `ext-south-${floor.id}`,
      minX: ringMinX,
      maxX: ringMaxX,
      minZ: ringMaxZ - WALL_THICKNESS / 2,
      maxZ: ringMaxZ + WALL_THICKNESS / 2,
      type: "exterior",
      label: "South Exterior Wall",
    });
  }

  // West exterior wall
  colliders.push({
    id: `ext-west-${floor.id}`,
    minX: ringMinX - WALL_THICKNESS / 2,
    maxX: ringMinX + WALL_THICKNESS / 2,
    minZ: ringMinZ,
    maxZ: ringMaxZ,
    type: "exterior",
    label: "West Exterior Wall",
  });

  // East exterior wall
  colliders.push({
    id: `ext-east-${floor.id}`,
    minX: ringMaxX - WALL_THICKNESS / 2,
    maxX: ringMaxX + WALL_THICKNESS / 2,
    minZ: ringMinZ,
    maxZ: ringMaxZ,
    type: "exterior",
    label: "East Exterior Wall",
  });

  // 2. Interior Room Walls (Left, Right, Back, and Front split by doorway)
  for (const space of floor.spaces) {
    // Skip outdoor spaces on G
    if (["drop-off-zone", "accessible-parking", "car-parking-a", "car-parking-b"].includes(space.id)) {
      continue;
    }

    const left = modelX(space.x);
    const right = modelX(space.x + space.w);
    const north = modelZ(space.y);
    const south = modelZ(space.y + space.h);

    const centerX = (left + right) / 2;
    const width = right - left;
    const doorWidth = Math.min(1.4, width * 0.35);

    const doorZ = space.door === "top" ? north : south;
    const farZ = space.door === "top" ? south : north;

    const minZ = Math.min(north, south);
    const maxZ = Math.max(north, south);

    // Left Wall
    colliders.push({
      id: `wall-left-${space.id}`,
      minX: left - WALL_THICKNESS / 2,
      maxX: left + WALL_THICKNESS / 2,
      minZ,
      maxZ,
      type: "wall",
      label: `${space.name} Left Wall`,
    });

    // Right Wall
    colliders.push({
      id: `wall-right-${space.id}`,
      minX: right - WALL_THICKNESS / 2,
      maxX: right + WALL_THICKNESS / 2,
      minZ,
      maxZ,
      type: "wall",
      label: `${space.name} Right Wall`,
    });

    // Back Wall
    colliders.push({
      id: `wall-back-${space.id}`,
      minX: left,
      maxX: right,
      minZ: farZ - WALL_THICKNESS / 2,
      maxZ: farZ + WALL_THICKNESS / 2,
      type: "wall",
      label: `${space.name} Back Wall`,
    });

    // Front Wall Left of Door
    const doorLeftX = centerX - doorWidth / 2;
    if (doorLeftX > left + 0.1) {
      colliders.push({
        id: `wall-front-l-${space.id}`,
        minX: left,
        maxX: doorLeftX,
        minZ: doorZ - WALL_THICKNESS / 2,
        maxZ: doorZ + WALL_THICKNESS / 2,
        type: "wall",
        label: `${space.name} Front Wall Left`,
      });
    }

    // Front Wall Right of Door
    const doorRightX = centerX + doorWidth / 2;
    if (right > doorRightX + 0.1) {
      colliders.push({
        id: `wall-front-r-${space.id}`,
        minX: doorRightX,
        maxX: right,
        minZ: doorZ - WALL_THICKNESS / 2,
        maxZ: doorZ + WALL_THICKNESS / 2,
        type: "wall",
        label: `${space.name} Front Wall Right`,
      });
    }
  }

  return colliders;
}

/**
 * Extracts collider bounding boxes for major furniture pieces placed in a space.
 * Placed along perimeter walls to maintain an open, walkable central path (>1.2m)
 * from the room doorway to room nodes.
 */
export function getSpaceFurnitureColliders(space: SpaceDef): ColliderBox[] {
  const colliders: ColliderBox[] = [];
  const left = modelX(space.x);
  const right = modelX(space.x + space.w);
  const north = modelZ(space.y);
  const south = modelZ(space.y + space.h);
  const centerX = (left + right) / 2;
  const width = right - left;

  const farZ = space.door === "top" ? south : north;
  const leftZoneX = left + Math.min(0.85, width * 0.25);
  const rightZoneX = right - Math.min(0.85, width * 0.25);
  const backOffset = space.door === "top" ? -0.85 : 0.85;
  const backZoneZ = farZ + backOffset;

  const addBox = (id: string, cx: number, cz: number, hw: number, hd: number, label: string) => {
    colliders.push({
      id: `${space.id}-${id}`,
      minX: cx - hw,
      maxX: cx + hw,
      minZ: cz - hd,
      maxZ: cz + hd,
      type: "furniture",
      label,
    });
  };

  const roomType = space.type;
  const spaceId = space.id;

  if (roomType === "emergency") {
    addBox("exam-1", leftZoneX, backZoneZ, 0.45, 0.9, "Emergency Examination Bed");
    addBox("exam-2", rightZoneX, backZoneZ, 0.45, 0.9, "Emergency Examination Bed");
  } else if (roomType === "icu" || spaceId === "nicu") {
    addBox("bed-1", leftZoneX, backZoneZ, 0.55, 1.05, "ICU Bed");
    addBox("bed-2", rightZoneX, backZoneZ, 0.55, 1.05, "ICU Bed");
  } else if (roomType === "ot" || spaceId.includes("surgery") || spaceId.includes("recovery")) {
    addBox("ot-table", centerX, backZoneZ, 0.5, 1.05, "Operating Table");
  } else if (roomType === "radiology" || spaceId.includes("imaging") || spaceId.includes("cathlab")) {
    addBox("mri", leftZoneX + 0.4, backZoneZ, 0.85, 1.25, "MRI / CT Scanner");
    addBox("desk", rightZoneX, backZoneZ + 0.4, 0.7, 0.45, "Control Desk");
  } else if (roomType === "pharmacy") {
    addBox("counter", centerX, backZoneZ, 0.95, 0.4, "Pharmacy Counter");
  } else if (roomType === "lab" || spaceId.includes("bloodbank") || spaceId.includes("echo")) {
    addBox("bench-1", leftZoneX, backZoneZ, 0.95, 0.42, "Laboratory Workstation");
    addBox("bench-2", rightZoneX, backZoneZ, 0.95, 0.42, "Laboratory Workstation");
  } else if (roomType === "department" || spaceId.includes("dermatology") || spaceId.includes("orthopedics")) {
    addBox("desk", leftZoneX, backZoneZ, 0.7, 0.45, "Doctor Desk");
    addBox("exam", rightZoneX, backZoneZ, 0.45, 0.85, "Examination Table");
  } else if (roomType === "room" || spaceId.includes("ward") || spaceId.includes("daycare")) {
    addBox("bed-1", leftZoneX, backZoneZ, 0.55, 1.05, "Hospital Bed");
    if (width > 3.0) {
      addBox("bed-2", rightZoneX, backZoneZ, 0.55, 1.05, "Hospital Bed");
    }
  } else if (roomType === "reception" || roomType === "billing") {
    addBox("reception-desk", centerX, backZoneZ, 1.25, 0.45, "Reception Desk");
  } else if (roomType === "waiting" || spaceId.includes("lounge")) {
    addBox("waiting-bench", centerX, backZoneZ, 1.0, 0.35, "Waiting Bench");
  }

  return colliders;
}

/**
 * Builds the comprehensive colliders for a floor (both walls and solid furniture).
 */
export function buildFloorColliders(floorId: string): ColliderBox[] {
  const walls = buildFloorWallColliders(floorId);
  const floor = FLOORS.find((f) => f.id === floorId) ?? FLOORS[0]!;
  const furniture: ColliderBox[] = [];

  for (const space of floor.spaces) {
    if (["drop-off-zone", "accessible-parking", "car-parking-a", "car-parking-b"].includes(space.id)) {
      continue;
    }
    furniture.push(...getSpaceFurnitureColliders(space));
  }

  return [...walls, ...furniture];
}

// Global cache of colliders per floor
const floorCollidersCache = new Map<string, ColliderBox[]>();

export function getFloorColliders(floorId: string): ColliderBox[] {
  let cached = floorCollidersCache.get(floorId);
  if (!cached) {
    cached = buildFloorColliders(floorId);
    floorCollidersCache.set(floorId, cached);
  }
  return cached;
}

/**
 * Resolves avatar movement against all static colliders on the specified floor.
 * Uses a circle-AABB continuous sliding solver with relaxation iterations.
 *
 * @param intendedX - Target X position before collision
 * @param intendedZ - Target Z position before collision
 * @param floorId - Floor identifier ('G', 'F1', 'F2', 'F3')
 * @param radius - Avatar collision radius (default AVATAR_RADIUS = 0.28m)
 * @returns { x, z, collided } with resolved position and collision status
 */
export function resolveAvatarCollision(
  intendedX: number,
  intendedZ: number,
  floorId: string,
  radius: number = AVATAR_RADIUS,
): { x: number; z: number; collided: boolean } {
  const colliders = getFloorColliders(floorId);
  let resolvedX = intendedX;
  let resolvedZ = intendedZ;
  let hasCollided = false;

  // 3 relaxation passes to handle corner pinching and multi-wall contacts smoothly
  for (let pass = 0; pass < 3; pass++) {
    for (const box of colliders) {
      // Find closest point on AABB to current circle center
      const clampedX = Math.max(box.minX, Math.min(resolvedX, box.maxX));
      const clampedZ = Math.max(box.minZ, Math.min(resolvedZ, box.maxZ));

      const dx = resolvedX - clampedX;
      const dz = resolvedZ - clampedZ;
      const distSq = dx * dx + dz * dz;

      // Inside or touching the circle
      if (distSq < radius * radius) {
        hasCollided = true;
        const dist = Math.sqrt(distSq);

        if (dist > 1e-4) {
          // Push out along normal by penetration distance
          const penetration = radius - dist;
          const nx = dx / dist;
          const nz = dz / dist;
          resolvedX += nx * penetration;
          resolvedZ += nz * penetration;
        } else {
          // Circle center is inside the box: find shortest exit axis
          const distToMinX = Math.abs(resolvedX - box.minX);
          const distToMaxX = Math.abs(box.maxX - resolvedX);
          const distToMinZ = Math.abs(resolvedZ - box.minZ);
          const distToMaxZ = Math.abs(box.maxZ - resolvedZ);

          const minDist = Math.min(distToMinX, distToMaxX, distToMinZ, distToMaxZ);

          if (minDist === distToMinX) {
            resolvedX = box.minX - radius;
          } else if (minDist === distToMaxX) {
            resolvedX = box.maxX + radius;
          } else if (minDist === distToMinZ) {
            resolvedZ = box.minZ - radius;
          } else {
            resolvedZ = box.maxZ + radius;
          }
        }
      }
    }
  }

  return { x: resolvedX, z: resolvedZ, collided: hasCollided };
}
