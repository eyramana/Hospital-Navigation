import {
  buildFloorWallColliders,
  buildFloorColliders,
  getFloorColliders,
  resolveAvatarCollision,
  AVATAR_RADIUS,
  modelX,
  modelZ,
} from "../../frontend/src/lib/hospital/collision";
import { FLOORS, CORRIDOR } from "../../frontend/src/lib/hospital/floors";

console.log("=================================================");
console.log("       HAV NAV COLLISION SYSTEM TEST SUITE        ");
console.log("=================================================\n");

let passed = 0;
let total = 0;

function assert(condition: boolean, message: string) {
  total++;
  if (condition) {
    passed++;
    console.log(`[PASS] ${message}`);
  } else {
    console.error(`[FAIL] ${message}`);
    process.exitCode = 1;
  }
}

// 1. Verify colliders generated for all 4 floors
console.log("--- TEST 1: Multi-Floor Collider Generation ---");
for (const floor of FLOORS) {
  const colliders = getFloorColliders(floor.id);
  assert(colliders.length > 20, `Floor ${floor.id} has ${colliders.length} colliders (>20)`);
  const walls = colliders.filter((c) => c.type === "wall" || c.type === "exterior");
  const furniture = colliders.filter((c) => c.type === "furniture");
  assert(walls.length > 10, `Floor ${floor.id} has ${walls.length} wall colliders`);
  assert(furniture.length > 0, `Floor ${floor.id} has ${furniture.length} furniture colliders`);
}

// 2. Verify Central Corridor is completely open and free of blocking colliders
console.log("\n--- TEST 2: Central Corridor Navigability ---");
for (const floor of FLOORS) {
  const colliders = getFloorColliders(floor.id);
  const corridorZ = modelZ(CORRIDOR.y);
  // Test 10 points along corridor spine
  let corridorBlocked = false;
  for (let x = 100; x <= 900; x += 80) {
    const mx = modelX(x);
    for (const c of colliders) {
      if (mx >= c.minX && mx <= c.maxX && corridorZ >= c.minZ && corridorZ <= c.maxZ) {
        corridorBlocked = true;
        console.error(`Collider ${c.id} (${c.label}) blocks corridor at x=${x}`);
      }
    }
  }
  assert(!corridorBlocked, `Floor ${floor.id} central corridor spine is completely unobstructed`);
}

// 3. Verify Door Openings are Walkable
console.log("\n--- TEST 3: Room Doorway Walkability ---");
for (const floor of FLOORS) {
  let allDoorsWalkable = true;
  for (const space of floor.spaces) {
    if (["drop-off-zone", "accessible-parking", "car-parking-a", "car-parking-b"].includes(space.id)) continue;
    const left = modelX(space.x);
    const right = modelX(space.x + space.w);
    const centerX = (left + right) / 2;
    const north = modelZ(space.y);
    const south = modelZ(space.y + space.h);
    const doorZ = space.door === "top" ? north : south;

    // Doorway center point should NOT be inside any wall collider
    const colliders = getFloorColliders(floor.id);
    for (const c of colliders) {
      if (c.type === "wall" && centerX >= c.minX && centerX <= c.maxX && doorZ >= c.minZ && doorZ <= c.maxZ) {
        allDoorsWalkable = false;
        console.error(`Door of ${space.id} is blocked by ${c.id}`);
      }
    }
  }
  assert(allDoorsWalkable, `Floor ${floor.id}: All room doorways are walkable and unobstructed`);
}

// 4. Verify Avatar Collision Against Solid Walls (Avatar cannot pass through wall)
console.log("\n--- TEST 4: Wall Collision Resolution & Penetration Prevention ---");
{
  const floorId = "G";
  const space = FLOORS[0]!.spaces.find((s) => s.id === "emergency-dept")!;
  const leftWallX = modelX(space.x);
  const midZ = modelZ(space.y + space.h / 2);

  // Intend to move into the left wall
  const targetX = leftWallX; // directly on the wall position

  const res = resolveAvatarCollision(targetX, midZ, floorId, AVATAR_RADIUS);
  assert(res.collided, "Collision detected when moving into emergency left wall");
  // Avatar must be pushed safely outside the wall boundary
  assert(
    Math.abs(res.x - leftWallX) >= AVATAR_RADIUS - 0.01,
    `Avatar pushed safely to edge of wall without passing through (res.x: ${res.x.toFixed(3)})`
  );
}

// 5. Verify Wall Sliding Behavior (Avatar slides along wall instead of freezing)
console.log("\n--- TEST 5: Smooth Wall Sliding Behavior ---");
{
  const floorId = "G";
  const space = FLOORS[0]!.spaces.find((s) => s.id === "emergency-dept")!;
  const leftWallX = modelX(space.x);
  const startZ = modelZ(space.y + space.h / 2);

  // Diagonal move pushing into left wall while walking forward along Z
  const targetX = leftWallX; // exactly on wall
  const targetZ = startZ + 0.5; // forward 0.5m

  const res = resolveAvatarCollision(targetX, targetZ, floorId, AVATAR_RADIUS);
  assert(res.collided, "Diagonal move against wall triggered collision");
  // X should be pushed away from wall, but Z forward movement must be preserved (sliding!)
  assert(Math.abs(res.z - targetZ) < 0.01, `Forward Z sliding preserved during wall contact (z: ${res.z.toFixed(3)})`);
  assert(Math.abs(res.x - leftWallX) >= AVATAR_RADIUS - 0.01, "Avatar maintained collision clearance radius from wall");
}

// 6. Verify Furniture Collision (Avatar cannot walk through solid furniture)
console.log("\n--- TEST 6: Furniture Collision Detection ---");
{
  const floorId = "G";
  const space = FLOORS[0]!.spaces.find((s) => s.id === "emergency-dept")!;
  const colliders = getFloorColliders(floorId);
  const examBed = colliders.find((c) => c.type === "furniture" && c.label?.includes("Examination Bed"));

  assert(Boolean(examBed), "Examination bed collider exists in Emergency Dept");
  if (examBed) {
    const bedCenterX = (examBed.minX + examBed.maxX) / 2;
    const bedCenterZ = (examBed.minZ + examBed.maxZ) / 2;

    const res = resolveAvatarCollision(bedCenterX, bedCenterZ, floorId, AVATAR_RADIUS);
    assert(res.collided, "Walking directly into center of hospital examination bed triggered collision");
    // Avatar must be pushed outside the bed bounds
    const isInsideBed =
      res.x > examBed.minX && res.x < examBed.maxX && res.z > examBed.minZ && res.z < examBed.maxZ;
    assert(!isInsideBed, "Avatar is pushed outside the furniture bounding box");
  }
}

// 7. Verify All 4 Floors Support Collision
console.log("\n--- TEST 7: Cross-Floor Collision Uniformity ---");
for (const fid of ["G", "F1", "F2", "F3"]) {
  const colliders = getFloorColliders(fid);
  const extWalls = colliders.filter((c) => c.type === "exterior");
  assert(extWalls.length >= 4, `Floor ${fid} has complete exterior wall colliders (${extWalls.length})`);
}

console.log("\n=================================================");
console.log(`TEST SUMMARY: ${passed} / ${total} TESTS PASSED`);
console.log("=================================================");
if (passed === total) {
  console.log("ALL COLLISION & INTERIOR GEOMETRY TESTS PASSED!\n");
} else {
  process.exit(1);
}
